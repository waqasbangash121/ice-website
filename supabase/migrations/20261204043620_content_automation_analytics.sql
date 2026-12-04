-- Independent operational stores: deliberately no FK to rebuilt CMS projections.
create extension if not exists pgmq;

create table public.ice_content_topics (
  scope text not null, id text not null, intent_key text not null, payload jsonb not null,
  owner text not null, created_at timestamptz not null default now(), primary key(scope,id),
  unique(scope,intent_key), check(jsonb_typeof(payload)='object')
);
create table public.ice_content_jobs (
  scope text not null, id uuid not null, topic_id text not null, request_key uuid not null,
  state text not null default 'queued' check(state in ('queued','researching','generating','validating','ready','importing','draft-created','failed','cancelled','conflict')),
  payload jsonb not null, base jsonb, result jsonb, issues jsonb not null default '[]',
  actor text not null, attempt integer not null default 0, deliveries integer not null default 0,
  lease uuid, lease_until timestamptz, message_id bigint, cancel_requested boolean not null default false,
  error_code text, page_id text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key(scope,id), unique(scope,request_key), foreign key(scope,topic_id) references public.ice_content_topics(scope,id)
);
create index ice_content_jobs_topic on public.ice_content_jobs(scope,topic_id);
create index ice_content_jobs_pending on public.ice_content_jobs(scope,state,lease_until,created_at);
create table public.ice_content_job_artifacts (
  id bigint generated always as identity primary key, scope text not null, job_id uuid not null,
  stage text not null, attempt integer not null, artifact jsonb not null, created_at timestamptz not null default now(),
  foreign key(scope,job_id) references public.ice_content_jobs(scope,id) on delete cascade,
  unique(scope,job_id,stage,attempt), check(octet_length(artifact::text)<=200000)
);
create table public.ice_content_budget_reservations (
  scope text not null, job_id uuid not null, operation text not null, attempt integer not null,
  reserved_micros bigint not null check(reserved_micros>0), usage jsonb, created_at timestamptz not null default now(),
  primary key(scope,job_id,operation,attempt), foreign key(scope,job_id) references public.ice_content_jobs(scope,id) on delete cascade
);
create index ice_content_budget_period on public.ice_content_budget_reservations(scope,created_at);

create table public.ice_analytics_events (
  id bigint generated always as identity primary key, scope text not null, environment text not null check(environment in ('production','qa')),
  event_id uuid not null, navigation_id uuid not null, event_name text not null check(event_name in ('content_view','internal_link_click','quote_cta_click','phone_cta_click','quote_started','quote_review_reached')),
  visitor_id uuid not null, session_id uuid not null, content_id text not null, path text not null,
  revision text not null, service_id text, family text not null, target_id text,
  consent_version text not null check(consent_version='1'), created_at timestamptz not null default now(),
  unique(scope,environment,event_id)
);
create index ice_analytics_period on public.ice_analytics_events(scope,environment,created_at);
create index ice_analytics_content_period on public.ice_analytics_events(scope,environment,content_id,created_at);
create unique index ice_analytics_view_once on public.ice_analytics_events(scope,environment,navigation_id) where event_name='content_view';
create table public.ice_analytics_limits (
  scope text not null, identity_hash text not null, window_start timestamptz not null,
  events integer not null check(events>0), primary key(scope,identity_hash,window_start)
);

-- Private invoker functions. Current staff sessions are not Supabase Auth identities.
create function public.ice_content_enqueue(p_scope text,p_id uuid,p_request uuid,p_topic jsonb,p_actor text,p_base jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare existing public.ice_content_jobs; queue text := 'ice_content_'||substr(md5(p_scope),1,16); topic_id text := p_topic->>'id';
begin
  perform pg_advisory_xact_lock(hashtextextended('ice-content-enqueue:'||p_scope,0));
  select * into existing from public.ice_content_jobs where scope=p_scope and request_key=p_request;
  if found then
    if existing.payload <> p_topic or existing.base is distinct from p_base then raise exception 'request-conflict'; end if;
    return to_jsonb(existing);
  end if;
  if exists(select 1 from public.ice_content_jobs where scope=p_scope and state in ('queued','researching','generating','validating','importing') and not cancel_requested) then raise exception 'workspace-busy'; end if;
  if (select count(*) from public.ice_content_jobs where scope=p_scope)>1000 then raise exception 'job-limit'; end if;
  insert into public.ice_content_topics(scope,id,intent_key,payload,owner) values(p_scope,topic_id,p_topic->>'intentKey',p_topic,p_actor)
    on conflict(scope,id) do nothing;
  if exists(select 1 from public.ice_content_topics where scope=p_scope and id=topic_id and payload<>p_topic) then raise exception 'topic-conflict'; end if;
  insert into public.ice_content_jobs(scope,id,topic_id,request_key,payload,actor,base) values(p_scope,p_id,topic_id,p_request,p_topic,p_actor,p_base) returning * into existing;
  perform pgmq.create(queue);
  perform pgmq.send(queue,jsonb_build_object('jobId',p_id));
  return to_jsonb(existing);
end $$;

create function public.ice_content_claim(p_scope text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare queue text := 'ice_content_'||substr(md5(p_scope),1,16); message record; job public.ice_content_jobs;
begin
  perform pg_advisory_xact_lock(hashtextextended('ice-content-worker:'||p_scope,0));
  if exists(select 1 from public.ice_content_jobs where scope=p_scope and lease_until>now() and not cancel_requested) then return null; end if;
  if not exists(select 1 from pgmq.meta where queue_name=queue) then return null; end if;
  select * into message from pgmq.read(queue,90,1);
  if not found then return null; end if;
  select * into job from public.ice_content_jobs where scope=p_scope and id=(message.message->>'jobId')::uuid for update;
  if not found or job.cancel_requested or job.state in ('ready','draft-created','failed','cancelled','conflict') then
    perform pgmq.archive(queue,message.msg_id); return jsonb_build_object('skipped',true);
  end if;
  if job.deliveries>=12 then
    update public.ice_content_jobs set state='failed',error_code='delivery-limit',lease=null,lease_until=null,updated_at=now() where scope=p_scope and id=job.id;
    perform pgmq.archive(queue,message.msg_id); return jsonb_build_object('skipped',true);
  end if;
  update public.ice_content_jobs set lease=gen_random_uuid(),lease_until=now()+interval '90 seconds',message_id=message.msg_id,
    deliveries=deliveries+1,state=case when state='queued' then 'researching' else state end,updated_at=now()
    where scope=p_scope and id=job.id returning * into job;
  return to_jsonb(job);
end $$;

create function public.ice_content_finish(p_scope text,p_id uuid,p_lease uuid,p_state text,p_artifact jsonb,p_issues jsonb,p_attempt integer,p_error text default null)
returns boolean language plpgsql security invoker set search_path='' as $$
declare job public.ice_content_jobs; queue text := 'ice_content_'||substr(md5(p_scope),1,16);
begin
  select * into job from public.ice_content_jobs where scope=p_scope and id=p_id for update;
  if not found or job.lease is distinct from p_lease or job.lease_until<=now() or job.cancel_requested then return false; end if;
  if not ((job.state='researching' and p_state in ('generating','failed')) or (job.state='generating' and p_state in ('validating','failed')) or (job.state='validating' and p_state in ('generating','ready','failed'))) then raise exception 'invalid-job-transition'; end if;
  insert into public.ice_content_job_artifacts(scope,job_id,stage,attempt,artifact) values(p_scope,p_id,job.state,p_attempt,p_artifact)
    on conflict(scope,job_id,stage,attempt) do update set artifact=excluded.artifact;
  update public.ice_content_jobs set state=p_state,attempt=p_attempt,result=case when p_state in ('validating','ready') then p_artifact else result end,
    issues=p_issues,error_code=p_error,lease=null,lease_until=null,updated_at=now() where scope=p_scope and id=p_id;
  perform pgmq.archive(queue,job.message_id);
  if p_state in ('generating','validating') then perform pgmq.send(queue,jsonb_build_object('jobId',p_id)); end if;
  return true;
end $$;

create function public.ice_content_reserve(p_scope text,p_id uuid,p_lease uuid,p_operation text,p_attempt integer,p_amount bigint,p_daily bigint,p_monthly bigint,p_job_limit bigint)
returns boolean language plpgsql security invoker set search_path='' as $$
declare daily bigint; monthly bigint; job_total bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended('ice-content-budget:'||p_scope,0));
  if not exists(select 1 from public.ice_content_jobs where scope=p_scope and id=p_id and lease=p_lease and lease_until>now() and not cancel_requested) then return false; end if;
  -- A reservation is consumed before a network call; replay may have already spent it.
  if exists(select 1 from public.ice_content_budget_reservations where scope=p_scope and job_id=p_id and operation=p_operation and attempt=p_attempt) then return false; end if;
  select coalesce(sum(reserved_micros) filter(where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'),0),coalesce(sum(reserved_micros),0) into daily,monthly
    from public.ice_content_budget_reservations where scope=p_scope and created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
  select coalesce(sum(reserved_micros),0) into job_total from public.ice_content_budget_reservations where scope=p_scope and job_id=p_id;
  if p_amount<=0 or p_daily<=0 or p_monthly<=0 or p_job_limit<=0 or daily+p_amount>p_daily or monthly+p_amount>p_monthly or job_total+p_amount>p_job_limit then return false; end if;
  insert into public.ice_content_budget_reservations(scope,job_id,operation,attempt,reserved_micros) values(p_scope,p_id,p_operation,p_attempt,p_amount); return true;
end $$;

create function public.ice_content_import_claim(p_scope text,p_id uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare job public.ice_content_jobs;
begin
  update public.ice_content_jobs set state='importing',lease=gen_random_uuid(),lease_until=now()+interval '90 seconds',updated_at=now()
    where scope=p_scope and id=p_id and not cancel_requested and (state='ready' or (state='importing' and lease_until<=now())) returning * into job;
  return case when found then to_jsonb(job) else null end;
end $$;

create function public.ice_content_commit_draft(p_scope text,p_id uuid,p_lease uuid,p_workspace text,p_revision integer,p_payload jsonb,p_page_id text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare job public.ice_content_jobs;
begin
  select * into job from public.ice_content_jobs where scope=p_scope and id=p_id for update;
  if not found or job.state<>'importing' or job.cancel_requested or job.lease is distinct from p_lease or job.lease_until<=now() then return false; end if;
  if p_workspace<>(case when p_scope='main' then 'main' else p_scope||'main' end) then raise exception 'workspace-scope'; end if;
  if (p_payload->'pages'->p_page_id->>'status') is distinct from 'draft' or (p_payload->'pages'->p_page_id->'draft'->'generation'->>'importKey') is distinct from p_id::text then raise exception 'draft-only-import'; end if;
  update public.ice_documents set payload=p_payload,revision=p_revision+1 where namespace='workspace' and id=p_workspace and revision=p_revision;
  if not found then raise exception 'workspace-conflict'; end if;
  update public.ice_content_jobs set state='draft-created',page_id=p_page_id,lease=null,lease_until=null,updated_at=now() where scope=p_scope and id=p_id;
  return true;
end $$;

create function public.ice_analytics_ingest(p_event jsonb,p_identity text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare tally integer; bucket timestamptz:=date_trunc('minute',now());
begin
  insert into public.ice_analytics_limits(scope,identity_hash,window_start,events) values(p_event->>'scope',p_identity,bucket,1)
    on conflict(scope,identity_hash,window_start) do update set events=public.ice_analytics_limits.events+1 returning events into tally;
  if tally>120 then return false; end if;
  insert into public.ice_analytics_events(scope,environment,event_id,navigation_id,event_name,visitor_id,session_id,content_id,path,revision,service_id,family,target_id,consent_version)
  values(p_event->>'scope',p_event->>'environment',(p_event->>'eventId')::uuid,(p_event->>'navigationId')::uuid,p_event->>'eventName',(p_event->>'visitorId')::uuid,(p_event->>'sessionId')::uuid,p_event->>'contentId',p_event->>'path',p_event->>'revision',p_event->>'serviceId',p_event->>'family',p_event->>'targetId','1')
  on conflict do nothing;
  return found;
end $$;

create function public.ice_analytics_report(p_scope text,p_environment text,p_start timestamptz,p_end timestamptz)
returns jsonb language sql stable security invoker set search_path='' as $$
with events as (
 select * from public.ice_analytics_events where scope=p_scope and environment=p_environment and created_at>=p_start and created_at<p_end and p_end>p_start and p_end-p_start<=interval '90 days'
), pages as (
 select content_id,max(path) path,max(service_id) service_id,max(family) family,
 count(*) filter(where event_name='content_view') views,count(distinct visitor_id) visitors,count(distinct session_id) sessions,
 count(*) filter(where event_name='quote_cta_click') quote_clicks,count(*) filter(where event_name='phone_cta_click') phone_clicks,
 count(*) filter(where event_name='quote_started') quote_starts,count(*) filter(where event_name='quote_review_reached') quote_reviews,
 count(*) filter(where event_name='internal_link_click') internal_clicks,
 count(distinct navigation_id) filter(where event_name in ('quote_cta_click','phone_cta_click') and navigation_id in(select navigation_id from events where event_name='content_view')) cta_views,
 max(created_at) last_event
 from events group by content_id order by views desc limit 200
)
select jsonb_build_object('views',(select count(*) from events where event_name='content_view'),'visitors',(select count(distinct visitor_id) from events),'sessions',(select count(distinct session_id) from events),'rows',coalesce((select jsonb_agg(to_jsonb(pages)) from pages),'[]'::jsonb),'lastEvent',(select max(created_at) from events));
$$;

create function public.ice_content_retention(p_scope text) returns void language plpgsql security invoker set search_path='' as $$
begin
 delete from public.ice_analytics_events where scope=p_scope and created_at<now()-interval '90 days';
 delete from public.ice_analytics_limits where scope=p_scope and window_start<now()-interval '1 hour';
end $$;

do $$ declare name text; fn record; begin
 foreach name in array array['ice_content_topics','ice_content_jobs','ice_content_job_artifacts','ice_content_budget_reservations','ice_analytics_events','ice_analytics_limits'] loop
   execute format('alter table public.%I enable row level security',name);
   execute format('revoke all on public.%I from public,anon,authenticated',name);
   execute format('grant select,insert,update,delete on public.%I to service_role',name);
 end loop;
 for fn in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('ice_content_enqueue','ice_content_claim','ice_content_finish','ice_content_reserve','ice_content_import_claim','ice_content_commit_draft','ice_analytics_ingest','ice_analytics_report','ice_content_retention') loop
   execute format('revoke all on function %s from public,anon,authenticated',fn.signature);
   execute format('grant execute on function %s to service_role',fn.signature);
 end loop;
end $$;
grant usage on sequence public.ice_content_job_artifacts_id_seq,public.ice_analytics_events_id_seq to service_role;
revoke all on sequence public.ice_content_job_artifacts_id_seq,public.ice_analytics_events_id_seq from public,anon,authenticated;
grant usage on schema pgmq to service_role;
grant select on pgmq.meta to service_role;
grant execute on all functions in schema pgmq to service_role;
-- Queue creation uses service_role as invoker, not a public SECURITY DEFINER wrapper.
grant create on schema pgmq to service_role;
revoke all on schema pgmq from public,anon,authenticated;
revoke execute on all functions in schema pgmq from public,anon,authenticated;

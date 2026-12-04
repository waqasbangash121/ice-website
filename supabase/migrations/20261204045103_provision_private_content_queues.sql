-- PGMQ registers queue tables with its extension. Provisioning is a migration-owner
-- operation; runtime service_role must not own the extension or create queue DDL.
select pgmq.create('ice_content_'||substr(md5('main'),1,16));
do $$ declare queue text:='ice_content_'||substr(md5('main'),1,16); begin
 execute format('alter table pgmq.%I enable row level security','q_'||queue);
 execute format('alter table pgmq.%I enable row level security','a_'||queue);
 execute format('grant select,insert,update,delete on pgmq.%I,pgmq.%I to service_role','q_'||queue,'a_'||queue);
 execute format('grant usage,select on sequence pgmq.%I to service_role','q_'||queue||'_msg_id_seq');
end $$;
revoke create on schema pgmq from service_role;

create or replace function public.ice_content_enqueue(p_scope text,p_id uuid,p_request uuid,p_topic jsonb,p_actor text,p_base jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare existing public.ice_content_jobs; queue text := 'ice_content_'||substr(md5(p_scope),1,16); v_topic_id text := p_topic->>'id';
begin
  perform pg_advisory_xact_lock(hashtextextended('ice-content-enqueue:'||p_scope,0));
  select * into existing from public.ice_content_jobs where scope=p_scope and request_key=p_request;
  if found then
    if existing.payload <> p_topic or existing.base is distinct from p_base then raise exception 'request-conflict'; end if;
    return to_jsonb(existing);
  end if;
  if not exists(select 1 from pgmq.meta where queue_name=queue) then raise exception 'queue-not-provisioned'; end if;
  if exists(select 1 from public.ice_content_jobs where scope=p_scope and state in ('queued','researching','generating','validating','importing') and not cancel_requested) then raise exception 'workspace-busy'; end if;
  if exists(select 1 from public.ice_content_jobs where scope=p_scope and topic_id=v_topic_id and state='ready' and not cancel_requested) then raise exception 'proposal-awaiting-review'; end if;
  if (select count(*) from public.ice_content_jobs where scope=p_scope)>1000 then raise exception 'job-limit'; end if;
  insert into public.ice_content_topics(scope,id,intent_key,payload,owner) values(p_scope,v_topic_id,p_topic->>'intentKey',p_topic,p_actor) on conflict(scope,id) do nothing;
  if exists(select 1 from public.ice_content_topics where scope=p_scope and id=v_topic_id and payload<>p_topic) then raise exception 'topic-conflict'; end if;
  insert into public.ice_content_jobs(scope,id,topic_id,request_key,payload,actor,base) values(p_scope,p_id,v_topic_id,p_request,p_topic,p_actor,p_base) returning * into existing;
  perform pgmq.send(queue,jsonb_build_object('jobId',p_id)); return to_jsonb(existing);
end $$;

create or replace function public.ice_analytics_ingest(p_event jsonb,p_identity text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare tally integer; bucket timestamptz:=date_trunc('minute',now());
begin
  -- Bound total cardinality even when a client rotates browser identifiers.
  insert into public.ice_analytics_limits(scope,identity_hash,window_start,events) values(p_event->>'scope','global',bucket,1)
    on conflict(scope,identity_hash,window_start) do update set events=public.ice_analytics_limits.events+1 returning events into tally;
  if tally>2000 then return false; end if;
  insert into public.ice_analytics_limits(scope,identity_hash,window_start,events) values(p_event->>'scope',p_identity,bucket,1)
    on conflict(scope,identity_hash,window_start) do update set events=public.ice_analytics_limits.events+1 returning events into tally;
  if tally>120 then return false; end if;
  insert into public.ice_analytics_events(scope,environment,event_id,navigation_id,event_name,visitor_id,session_id,content_id,path,revision,service_id,family,target_id,consent_version)
  values(p_event->>'scope',p_event->>'environment',(p_event->>'eventId')::uuid,(p_event->>'navigationId')::uuid,p_event->>'eventName',(p_event->>'visitorId')::uuid,(p_event->>'sessionId')::uuid,p_event->>'contentId',p_event->>'path',p_event->>'revision',p_event->>'serviceId',p_event->>'family',p_event->>'targetId','1') on conflict do nothing;
  return found;
end $$;

drop function if exists public.ice_analytics_report(text,text,timestamptz,timestamptz);
create or replace function public.ice_analytics_report(p_scope text,p_environment text,p_start timestamptz,p_end timestamptz,p_filter jsonb default '{}')
returns jsonb language sql stable security invoker set search_path='' as $$
with events as (
 select * from public.ice_analytics_events where scope=p_scope and environment=p_environment and created_at>=p_start and created_at<p_end
 and p_end>p_start and p_end-p_start<=interval '90 days'
 and (nullif(p_filter->>'contentId','') is null or content_id=p_filter->>'contentId')
 and (nullif(p_filter->>'revision','') is null or revision=p_filter->>'revision')
 and (nullif(p_filter->>'serviceId','') is null or service_id=p_filter->>'serviceId')
 and (nullif(p_filter->>'family','') is null or family=p_filter->>'family')
), pages as (
 select e.content_id,max(e.path) path,max(e.service_id) service_id,max(e.family) family,
 count(*) filter(where event_name='content_view') views,count(distinct visitor_id) visitors,count(distinct session_id) sessions,
 count(*) filter(where event_name='quote_cta_click') quote_clicks,count(*) filter(where event_name='phone_cta_click') phone_clicks,
 count(*) filter(where event_name='quote_started') quote_starts,count(*) filter(where event_name='quote_review_reached') quote_reviews,
 count(*) filter(where event_name='internal_link_click') internal_clicks,
 count(distinct navigation_id) filter(where event_name in ('quote_cta_click','phone_cta_click') and navigation_id in(select v.navigation_id from events v where v.event_name='content_view' and v.content_id=e.content_id)) cta_views,
 max(created_at) last_event
 from events e group by e.content_id order by views desc limit 200
), versions as (
 select content_id,revision,count(*) filter(where event_name='content_view') views,count(*) filter(where event_name in ('quote_cta_click','phone_cta_click')) clicks from events group by content_id,revision order by views desc limit 500
), targets as (
 select content_id,target_id,count(*) clicks from events where event_name='internal_link_click' and target_id is not null group by content_id,target_id order by clicks desc limit 100
)
select jsonb_build_object('views',(select count(*) from events where event_name='content_view'),'visitors',(select count(distinct visitor_id) from events),'sessions',(select count(distinct session_id) from events),'rows',coalesce((select jsonb_agg(to_jsonb(pages)) from pages),'[]'::jsonb),'versions',coalesce((select jsonb_agg(to_jsonb(versions)) from versions),'[]'::jsonb),'targets',coalesce((select jsonb_agg(to_jsonb(targets)) from targets),'[]'::jsonb),'lastEvent',(select max(created_at) from events));
$$;
revoke all on function public.ice_analytics_report(text,text,timestamptz,timestamptz,jsonb) from public,anon,authenticated;
grant execute on function public.ice_analytics_report(text,text,timestamptz,timestamptz,jsonb) to service_role;

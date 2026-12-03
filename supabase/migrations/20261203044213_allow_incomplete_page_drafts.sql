-- Empty block assignments are valid while composing a draft.
-- Published placements retain the original enabled-block requirement and FK.
alter table public.ice_page_placements drop constraint if exists ice_page_placements_check;
alter table public.ice_page_placements add constraint ice_page_placements_check
  check (snapshot = 'draft' or not enabled or block_id is not null);

-- Initial published snapshots are placeholders until publishedRevision > 0.
-- Preserve invoker rights, fixed search_path and transactional projection behavior.
create or replace function public.ice_sync_domain_document() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare item record; variant text; entry jsonb; pos bigint;
begin
 if new.namespace='services' then
  insert into public.ice_services(id,revision,record) values(new.id,new.revision,new.payload)
  on conflict(id) do update set revision=excluded.revision,record=excluded.record;
 elsif new.namespace='staff' then
  insert into public.ice_staff_accounts(id,revision,record) values(new.id,new.revision,new.payload)
  on conflict(id) do update set revision=excluded.revision,record=excluded.record;
 elsif new.namespace='sessions' then
  insert into public.ice_staff_sessions(id,revision,record,expires_at) values(new.id,new.revision,new.payload,to_timestamp((new.payload->>'expires')::double precision/1000))
  on conflict(id) do update set revision=excluded.revision,record=excluded.record,expires_at=excluded.expires_at;
 elsif new.namespace='quotes' then
  insert into public.ice_quote_drafts(id,revision,record,expires_at) values(new.id,new.revision,new.payload,(new.payload->>'expiresAt')::timestamptz)
  on conflict(id) do update set revision=excluded.revision,record=excluded.record,expires_at=excluded.expires_at;
 elsif new.namespace='workspace' then
  -- Replace the relational projection atomically with the new complete workspace.
  delete from public.ice_cms_workspaces where id=new.id;
  insert into public.ice_cms_workspaces(id,revision,schema_version) values(new.id,new.revision,(new.payload->>'schemaVersion')::integer);
  insert into public.ice_blocks(workspace_id,id,record) select new.id,key,value from jsonb_each(new.payload->'blocks');
  insert into public.ice_templates(workspace_id,id,record) select new.id,key,value from jsonb_each(coalesce(new.payload->'templates','{}'));
  insert into public.ice_pages(workspace_id,id,record) select new.id,key,value from jsonb_each(new.payload->'pages');
  for item in select key,value from jsonb_each(coalesce(new.payload->'templates','{}')) loop
   foreach variant in array array['draft','published'] loop
    insert into public.ice_template_slots(workspace_id,template_id,snapshot,slot_id,position,block_type,rule,contract)
    select new.id,item.key,variant,e.value->>'id',e.ordinality,e.value->>'block',e.value->>'rule',e.value->>'contract'
    from jsonb_array_elements(coalesce(item.value->variant->'placements','[]')) with ordinality as e(value,ordinality);
   end loop;
  end loop;
  for item in select key,value from jsonb_each(new.payload->'pages') loop
   foreach variant in array array['draft','published'] loop
    insert into public.ice_page_placements(workspace_id,page_id,snapshot,slot_id,position,block_type,block_id,enabled)
    select new.id,item.key,variant,coalesce(e.value->>'slot',e.value->>'type'),e.ordinality,e.value->>'type',nullif(e.value->>'ref',''),(e.value->>'enabled')::boolean
    from jsonb_array_elements(coalesce(item.value->variant->'placements','[]')) with ordinality as e(value,ordinality)
    where variant='draft' or (item.value->>'publishedRevision')::integer > 0;
   end loop;
  end loop;
 end if;
 if new.namespace in ('workspace','services') then
  delete from public.ice_content_history where source_namespace=new.namespace and source_id=new.id;
  if new.namespace='services' then
   insert into public.ice_content_history(source_namespace,source_id,collection,record_id,version,action,actor,occurred_at)
   select new.namespace,new.id,'services',new.payload->'draft'->>'id',(e->>'version')::integer,e->>'action',e->>'actor',(e->>'at')::timestamptz
   from jsonb_array_elements(coalesce(new.payload->'history','[]')) e;
  else
   for item in select key,value from jsonb_each(new.payload) where key in ('blocks','pages','templates') loop
    insert into public.ice_content_history(source_namespace,source_id,collection,record_id,version,action,actor,occurred_at)
    select new.namespace,new.id,item.key,r.key,(e->>'version')::integer,e->>'action',e->>'actor',(e->>'at')::timestamptz
    from jsonb_each(item.value) r cross join lateral jsonb_array_elements(coalesce(r.value->'history','[]')) e;
   end loop;
  end if;
 end if;
 return new;
end;
$$;

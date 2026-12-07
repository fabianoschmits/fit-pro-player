-- Prepared only. Apply through the normal migration pipeline after SQL validation.
begin;
alter table public.training_cycles add column deleted_at timestamptz, add column deleted_by uuid references auth.users(id);
create table public.training_cycle_actor_states(
 cycle_id uuid not null references public.training_cycles(id),actor_id uuid not null references auth.users(id),
 archived_at timestamptz,revision bigint not null default 0 check(revision>=0),primary key(cycle_id,actor_id)
);
alter table public.training_cycle_actor_states enable row level security;
revoke all on public.training_cycle_actor_states from public,anon,authenticated;

-- Keep the audited prescription and authorization functions intact behind wrappers.
alter function public.training_cycles_context(uuid) rename to training_cycles_context_before_lifecycle;
revoke all on function public.training_cycles_context_before_lifecycle(uuid) from public,anon,authenticated;
create function public.training_cycles_context(p_student_id uuid default null) returns jsonb
language sql security definer set search_path=public,pg_temp as $$
 select coalesce(jsonb_agg(item.value||jsonb_build_object('archivedAt',a.archived_at,'actorStateRevision',coalesce(a.revision,0),'authorId',(select created_by from public.training_cycle_versions where cycle_id=c.id order by revision limit 1)) order by item.ordinality),'[]'::jsonb)
 from jsonb_array_elements(public.training_cycles_context_before_lifecycle(p_student_id)) with ordinality item(value,ordinality)
 join public.training_cycles c on c.id=(item.value->>'id')::uuid
 left join public.training_cycle_actor_states a on a.cycle_id=c.id and a.actor_id=auth.uid()
 where c.deleted_at is null
$$;
alter function public.save_training_cycle(jsonb,bigint,uuid,uuid) rename to save_training_cycle_before_lifecycle;
revoke all on function public.save_training_cycle_before_lifecycle(jsonb,bigint,uuid,uuid) from public,anon,authenticated;
create function public.save_training_cycle(p_cycle jsonb,p_expected_revision bigint,p_operation_id uuid,p_student_id uuid default null) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 perform public.assert_account_active();
 if auth.uid() is null or p_operation_id is null then raise exception 'authentication and operation required' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended('training-cycle-operation:'||auth.uid()||':'||p_operation_id,0));
 perform 1 from public.training_cycles where id=(p_cycle->>'id')::uuid for update;
 if exists(select 1 from public.training_cycles where id=(p_cycle->>'id')::uuid and deleted_at is not null) then
  if not exists(select 1 from jsonb_array_elements(public.training_cycles_context_before_lifecycle(p_student_id)) item where item->>'id'=p_cycle->>'id') then raise exception 'cycle access required' using errcode='42501';end if;
  raise exception 'cycle deleted' using errcode='55000';
 end if;
 return public.save_training_cycle_before_lifecycle(p_cycle,p_expected_revision,p_operation_id,p_student_id);
end $$;

create function public.training_cycle_lifecycle_command(p_command text,p_cycle_id uuid,p_archived boolean,p_expected_revision bigint,p_operation_id uuid,p_student_id uuid) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare actor uuid:=auth.uid();c public.training_cycles;a public.training_cycle_actor_states;author uuid;request jsonb;cached public.training_cycle_operations;response jsonb;
begin
 perform public.assert_account_active();
 if actor is null then raise exception 'authentication required' using errcode='42501';end if;
 if p_cycle_id is null or p_operation_id is null or p_expected_revision is null or p_expected_revision<0 or p_command not in ('archive','delete') or (p_command='archive' and p_archived is null) then raise exception 'invalid lifecycle request' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended('training-cycle-operation:'||actor||':'||p_operation_id,0));
 select * into c from public.training_cycles where id=p_cycle_id for update;
 if c.id is null then raise exception 'cycle access required' using errcode='42501';end if;
 if p_student_id is null then
  if c.owner_id<>actor and c.student_id is distinct from actor then raise exception 'cycle access required' using errcode='42501';end if;
 elsif c.student_id is distinct from p_student_id or c.professional_id is distinct from actor
  or not exists(select 1 from public.user_roles where user_id=actor and role='professional')
  or not exists(select 1 from public.professional_student_relationships r where r.id=c.relationship_id and r.professional_user_id=actor and r.student_user_id=p_student_id and r.status='active') then
  raise exception 'active relationship required' using errcode='42501';
 end if;
 request:=jsonb_build_object('command',p_command,'cycleId',p_cycle_id,'archived',p_archived,'expectedRevision',p_expected_revision,'student',p_student_id);
 select * into cached from public.training_cycle_operations where actor_id=actor and operation_id=p_operation_id;
 if cached.operation_id is not null then
  if cached.request<>request then raise exception 'operation reused' using errcode='22023';end if;
  return cached.response;
 end if;
 if c.deleted_at is not null then raise exception 'cycle deleted' using errcode='55000';end if;
 select created_by into author from public.training_cycle_versions where cycle_id=c.id order by revision limit 1;
 if p_command='archive' then
  if c.status not in ('completed','cancelled') and not(c.status='draft' and author=actor) then raise exception 'cycle cannot be archived' using errcode='55000';end if;
  insert into public.training_cycle_actor_states(cycle_id,actor_id) values(c.id,actor) on conflict do nothing;
  select * into a from public.training_cycle_actor_states where cycle_id=c.id and actor_id=actor for update;
  if a.revision<>p_expected_revision then raise exception 'actor revision conflict' using errcode='40001';end if;
  if (a.archived_at is not null)<>p_archived then
   update public.training_cycle_actor_states set archived_at=case when p_archived then clock_timestamp() else null end,revision=revision+1 where cycle_id=c.id and actor_id=actor returning * into a;
  end if;
 else
  if author is distinct from actor then raise exception 'draft author required' using errcode='42501';end if;
  if c.revision<>p_expected_revision then raise exception 'cycle revision conflict' using errcode='40001';end if;
  if c.status<>'draft' or c.confirmed_at is not null or c.pending_version_id is not null
   or exists(select 1 from public.training_cycle_versions v where v.cycle_id=c.id and (v.payload->>'confirmed'='true' or jsonb_array_length(coalesce(v.payload->'startedBlockIds','[]'::jsonb))>0))
   or exists(select 1 from public.workout_sessions s where s.prescription_snapshot @> jsonb_build_object('periodization',jsonb_build_object('cycleId',c.id)))
   or exists(select 1 from public.workout_executions e where e.payload @> jsonb_build_object('periodization',jsonb_build_object('cycleId',c.id))) then
   raise exception 'only an unused unconfirmed draft can be deleted' using errcode='55000';
  end if;
  update public.training_cycles set deleted_at=clock_timestamp(),deleted_by=actor,revision=revision+1 where id=c.id returning * into c;
  select * into a from public.training_cycle_actor_states where cycle_id=c.id and actor_id=actor;
 end if;
 response:=jsonb_build_object('cycleId',c.id,'cycleRevision',c.revision,'actorStateRevision',coalesce(a.revision,0),'authorId',(select created_by from public.training_cycle_versions where cycle_id=c.id order by revision limit 1),'archivedAt',a.archived_at,'deletedAt',c.deleted_at);
 insert into public.training_cycle_operations(actor_id,operation_id,request,response) values(actor,p_operation_id,request,response);
 return response;
end $$;
revoke all on function public.training_cycle_lifecycle_command(text,uuid,boolean,bigint,uuid,uuid) from public,anon,authenticated;
create function public.set_training_cycle_archived(p_cycle_id uuid,p_archived boolean,p_expected_actor_revision bigint,p_operation_id uuid,p_student_id uuid default null) returns jsonb
language sql security definer set search_path=public,pg_temp as $$select public.training_cycle_lifecycle_command('archive',p_cycle_id,p_archived,p_expected_actor_revision,p_operation_id,p_student_id)$$;
create function public.delete_training_cycle_draft(p_cycle_id uuid,p_expected_revision bigint,p_operation_id uuid,p_student_id uuid default null) returns jsonb
language sql security definer set search_path=public,pg_temp as $$select public.training_cycle_lifecycle_command('delete',p_cycle_id,null,p_expected_revision,p_operation_id,p_student_id)$$;
revoke all on function public.training_cycles_context(uuid),public.save_training_cycle(jsonb,bigint,uuid,uuid),public.set_training_cycle_archived(uuid,boolean,bigint,uuid,uuid),public.delete_training_cycle_draft(uuid,bigint,uuid,uuid) from public,anon,authenticated;
grant execute on function public.training_cycles_context(uuid),public.save_training_cycle(jsonb,bigint,uuid,uuid),public.set_training_cycle_archived(uuid,boolean,bigint,uuid,uuid),public.delete_training_cycle_draft(uuid,bigint,uuid,uuid) to authenticated;
commit;

-- Omitted keys preserve concurrent assignments; null explicitly clears only assignee.
begin;
create function public.ops_support_patch_ticket(p_ticket_id uuid,p_patch jsonb) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare previous public.support_tickets;updated public.support_tickets;assignee uuid;next_status public.support_ticket_status;next_priority public.support_ticket_priority;
begin
 perform public.assert_account_active();perform public.ops_require_admin();
 if p_patch is null or jsonb_typeof(p_patch)<>'object' or p_ticket_id is null
  or exists(select 1 from jsonb_object_keys(p_patch) k where k not in ('status','priority','assigned_admin_id'))
  or (p_patch?'status' and (jsonb_typeof(p_patch->'status')<>'string' or p_patch->>'status' not in ('unread','read','pending','answered','resolved','archived')))
  or (p_patch?'priority' and (jsonb_typeof(p_patch->'priority')<>'string' or p_patch->>'priority' not in ('low','normal','high','urgent')))
  or (p_patch?'assigned_admin_id' and jsonb_typeof(p_patch->'assigned_admin_id') not in ('string','null')) then
  raise exception 'invalid ticket patch' using errcode='22023';
 end if;
 select * into previous from public.support_tickets where id=p_ticket_id for update;
 if previous.id is null then raise exception 'ticket not found' using errcode='P0002';end if;
 assignee:=case when p_patch?'assigned_admin_id' then (p_patch->>'assigned_admin_id')::uuid else previous.assigned_admin_id end;
 if p_patch?'assigned_admin_id' and assignee is not null and not exists(select 1 from public.user_roles r join public.profiles p on p.id=r.user_id where r.user_id=assignee and r.role='admin' and p.suspended_at is null) then raise exception 'active admin assignee required' using errcode='22023';end if;
 next_status:=case when p_patch?'status' then (p_patch->>'status')::public.support_ticket_status else previous.status end;
 next_priority:=case when p_patch?'priority' then (p_patch->>'priority')::public.support_ticket_priority else previous.priority end;
 update public.support_tickets set status=next_status,priority=next_priority,assigned_admin_id=assignee,
 first_read_at=case when p_patch?'status' and next_status in ('read','pending','answered','resolved') then coalesce(first_read_at,clock_timestamp()) else first_read_at end,
 resolved_at=case when not(p_patch?'status') then resolved_at when next_status='resolved' then coalesce(resolved_at,clock_timestamp()) else null end,
 archived_at=case when not(p_patch?'status') then archived_at when next_status='archived' then coalesce(archived_at,clock_timestamp()) else null end,
 updated_at=clock_timestamp() where id=p_ticket_id returning * into updated;
 insert into public.support_ticket_events(ticket_id,actor_id,event_type,from_value,to_value) values(p_ticket_id,auth.uid(),'updated',to_jsonb(previous),to_jsonb(updated));
 return jsonb_build_object('id',updated.id,'status',updated.status,'priority',updated.priority,'assigned_admin_id',updated.assigned_admin_id,'updated_at',updated.updated_at);
end $$;
revoke all on function public.ops_support_patch_ticket(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.ops_support_patch_ticket(uuid,jsonb) to authenticated;
commit;

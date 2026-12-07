begin;
create function public.cancel_professional_link_request(p_request_id uuid) returns public.professional_link_requests
language plpgsql security definer set search_path=public,pg_temp as $$
declare request public.professional_link_requests;
begin
 perform public.assert_account_active();
 if auth.uid() is null then raise exception 'authentication required' using errcode='42501';end if;
 select * into request from public.professional_link_requests where id=p_request_id for update;
 if request.id is null or request.student_user_id is distinct from auth.uid() then raise exception 'request ownership required' using errcode='42501';end if;
 if request.status='cancelled' then return request;end if;
 if request.status<>'pending' then raise exception 'request already resolved' using errcode='55000';end if;
 update public.professional_link_requests set status='cancelled',resolved_at=clock_timestamp(),resolved_by=auth.uid(),relationship_id=null where id=request.id returning * into request;
 return request;
end $$;
revoke all on function public.cancel_professional_link_request(uuid) from public,anon,authenticated;
grant execute on function public.cancel_professional_link_request(uuid) to authenticated;
commit;

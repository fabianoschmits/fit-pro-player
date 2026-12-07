begin;
create function pg_temp.check_true(v boolean,m text) returns void language plpgsql as $$begin if v is distinct from true then raise exception 'assertion: %',m;end if;end$$;
insert into auth.users(id) values('12070000-0000-4000-8000-000000000001'),('12070000-0000-4000-8000-000000000002'),('12070000-0000-4000-8000-000000000003');

insert into public.professional_link_requests(id,professional_user_id,student_user_id) values('12070000-0000-4000-8000-000000000010','12070000-0000-4000-8000-000000000001','12070000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','12070000-0000-4000-8000-000000000003',true);
do $$begin begin perform public.cancel_professional_link_request('12070000-0000-4000-8000-000000000010');raise exception 'foreign cancel allowed';exception when insufficient_privilege then null;end;end$$;
select set_config('request.jwt.claim.sub','12070000-0000-4000-8000-000000000002',true);
do $$declare a public.professional_link_requests;b public.professional_link_requests;begin
 a:=public.cancel_professional_link_request('12070000-0000-4000-8000-000000000010');b:=public.cancel_professional_link_request(a.id);
 perform pg_temp.check_true(a.status='cancelled' and a.relationship_id is null and a.resolved_by=auth.uid(),'cancel contract');
 perform pg_temp.check_true(a.resolved_at=b.resolved_at,'repeat preserves resolution');
end$$;
rollback;

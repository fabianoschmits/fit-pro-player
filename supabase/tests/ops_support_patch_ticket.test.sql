begin;
create function pg_temp.check_true(v boolean,m text) returns void language plpgsql as $$begin if v is distinct from true then raise exception 'assertion: %',m;end if;end$$;
insert into auth.users(id) values('12070000-0000-4000-8000-000000000001'),('12070000-0000-4000-8000-000000000002'),('12070000-0000-4000-8000-000000000003');

insert into public.user_roles(user_id,role) values('12070000-0000-4000-8000-000000000001','admin'),('12070000-0000-4000-8000-000000000002','admin');
insert into public.support_tickets(id,user_id,category_id,subject,assigned_admin_id) select '12070000-0000-4000-8000-000000000010','12070000-0000-4000-8000-000000000003',id,'Synthetic ticket','12070000-0000-4000-8000-000000000002' from public.support_categories limit 1;
set local role authenticated;
select set_config('request.jwt.claim.sub','12070000-0000-4000-8000-000000000001',true);
do $$declare result jsonb;begin
 result:=public.ops_support_patch_ticket('12070000-0000-4000-8000-000000000010','{"status":"read"}');
 perform pg_temp.check_true(result->>'assigned_admin_id'='12070000-0000-4000-8000-000000000002','status preserves assignment');
 result:=public.ops_support_patch_ticket('12070000-0000-4000-8000-000000000010','{"assigned_admin_id":null}');
 perform pg_temp.check_true(result->>'assigned_admin_id' is null,'explicit unassign');
 begin perform public.ops_support_patch_ticket('12070000-0000-4000-8000-000000000010','{"unknown":true}');raise exception 'unknown key allowed';exception when invalid_parameter_value then null;end;
 begin perform public.ops_support_patch_ticket('12070000-0000-4000-8000-000000000010','{"status":null}');raise exception 'null status allowed';exception when invalid_parameter_value then null;end;
 perform set_config('request.jwt.claim.sub','12070000-0000-4000-8000-000000000003',true);
 begin perform public.ops_support_patch_ticket('12070000-0000-4000-8000-000000000010','{"status":"resolved"}');raise exception 'nonadmin allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
select pg_temp.check_true((select count(*) from public.support_ticket_events where ticket_id='12070000-0000-4000-8000-000000000010')=2,'atomic audit events');
rollback;

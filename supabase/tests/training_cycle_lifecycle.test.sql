begin;
create function pg_temp.check_true(v boolean,m text) returns void language plpgsql as $$begin if v is distinct from true then raise exception 'assertion: %',m;end if;end$$;
insert into auth.users(id) values('12070000-0000-4000-8000-000000000001'),('12070000-0000-4000-8000-000000000002'),('12070000-0000-4000-8000-000000000003');

set local role authenticated;
select set_config('request.jwt.claim.sub','12070000-0000-4000-8000-000000000001',true);
do $$declare saved jsonb;archived jsonb;deleted jsonb;op uuid:=gen_random_uuid();cid uuid:='12070000-0000-4000-8000-000000000010';begin
 saved:=public.save_training_cycle(jsonb_build_object('id',cid,'name','Synthetic draft','startDate','2027-01-01','timeZone','UTC','status','draft','blocks',jsonb_build_array(jsonb_build_object('id','b1','name','Base','type','adaptation','weeks',1,'progression',jsonb_build_object('mode','manual'),'plan',jsonb_build_object('rest',true,'routines','[]'::jsonb,'week','{}'::jsonb)))),0,gen_random_uuid());
 archived:=public.set_training_cycle_archived(cid,true,0,op);
 perform pg_temp.check_true((archived->>'actorStateRevision')::int=1 and archived->>'cycleRevision'=saved->>'revision','separate actor revision');
 perform pg_temp.check_true(archived=public.set_training_cycle_archived(cid,true,0,op),'archive replay');
 begin perform public.set_training_cycle_archived(cid,false,0,op);raise exception 'reused op allowed';exception when invalid_parameter_value then null;end;
 begin perform public.set_training_cycle_archived(cid,false,0,gen_random_uuid());raise exception 'stale revision allowed';exception when serialization_failure then null;end;
 perform public.set_training_cycle_archived(cid,false,1,gen_random_uuid());
 perform set_config('request.jwt.claim.sub','12070000-0000-4000-8000-000000000002',true);
 begin perform public.delete_training_cycle_draft(cid,(saved->>'revision')::bigint,gen_random_uuid());raise exception 'foreign delete allowed';exception when insufficient_privilege then null;end;
 perform pg_temp.check_true(public.training_cycles_context()='[]'::jsonb,'foreign read denied');
 perform set_config('request.jwt.claim.sub','12070000-0000-4000-8000-000000000001',true);
 op:=gen_random_uuid();deleted:=public.delete_training_cycle_draft(cid,(saved->>'revision')::bigint,op);
 perform pg_temp.check_true(deleted->>'deletedAt' is not null,'tombstone ACK');
 perform pg_temp.check_true(deleted=public.delete_training_cycle_draft(cid,(saved->>'revision')::bigint,op),'delete replay');
 perform pg_temp.check_true(public.training_cycles_context()='[]'::jsonb,'tombstone hidden');
 begin perform public.save_training_cycle(saved,(saved->>'revision')::bigint,gen_random_uuid());raise exception 'resurrected tombstone';exception when sqlstate '55000' then null;end;
end$$;
reset role;
select pg_temp.check_true((select count(*) from public.training_cycle_versions where cycle_id='12070000-0000-4000-8000-000000000010')=1,'versions preserved');
rollback;


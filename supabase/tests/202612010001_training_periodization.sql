begin;
create function pg_temp.assert_true(v boolean,m text) returns void language plpgsql as $$begin if v is distinct from true then raise exception 'assertion failed: %',m;end if;end$$;
insert into auth.users(id) values('12010000-0000-4000-8000-000000000001'),('12010000-0000-4000-8000-000000000002'),('12010000-0000-4000-8000-000000000003');
insert into public.user_roles(user_id,role) values('12010000-0000-4000-8000-000000000001','professional');
insert into public.professional_student_relationships(id,professional_user_id,student_user_id,status,accepted_at) values('12010000-0000-4000-8000-000000000010','12010000-0000-4000-8000-000000000001','12010000-0000-4000-8000-000000000002','active',now());
insert into public.programs(id,professional_user_id,title) values('12010000-0000-4000-8000-000000000020','12010000-0000-4000-8000-000000000001','Periodized program');
insert into public.program_versions(id,program_id,version_number,weekly_plan,published_at) values('12010000-0000-4000-8000-000000000021','12010000-0000-4000-8000-000000000020',1,'{}',now());
insert into public.program_assignments(id,program_id,version_id,professional_user_id,student_user_id,relationship_id,status) values('12010000-0000-4000-8000-000000000022','12010000-0000-4000-8000-000000000020','12010000-0000-4000-8000-000000000021','12010000-0000-4000-8000-000000000001','12010000-0000-4000-8000-000000000002','12010000-0000-4000-8000-000000000010','active');
set local role authenticated;
select set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000001',true);
do $$declare c jsonb:='{"id":"12010000-0000-4000-8000-000000000030","name":"Cycle","startDate":"2027-01-01","timeZone":"America/Sao_Paulo","status":"draft","blocks":[{"id":"b1","name":"Base","type":"adaptation","weeks":4,"progression":{"mode":"manual"},"plan":{"rest":true,"routines":[],"week":{},"programAssignmentId":"12010000-0000-4000-8000-000000000022","programVersionId":"12010000-0000-4000-8000-000000000021"}}]}'; saved jsonb;active jsonb;
begin
 c:=c||jsonb_build_object('startDate',to_char((now() at time zone 'America/Sao_Paulo')::date-28,'YYYY-MM-DD'));
 c:=jsonb_set(c,'{blocks,0,progression}','{"mode":"volume","weeklySets": [2,3,4,2]}'::jsonb);
 saved:=public.save_training_cycle(c,0,'12010000-0000-4000-8000-000000000040','12010000-0000-4000-8000-000000000002');
 perform pg_temp.assert_true(saved=public.save_training_cycle(c,0,'12010000-0000-4000-8000-000000000040','12010000-0000-4000-8000-000000000002'),'idempotent same response');
 begin perform public.save_training_cycle(c||'{"status":"active"}',1,gen_random_uuid(),'12010000-0000-4000-8000-000000000002');raise exception 'professional activation allowed';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000003',true);
 perform pg_temp.assert_true(public.training_cycles_context()='[]','other student cannot read');
 begin perform public.save_training_cycle(saved,1,gen_random_uuid());raise exception 'foreign write allowed';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000002',true);
 perform pg_temp.assert_true(public.training_cycles_context()->0->>'id'=saved->>'id' and public.training_cycles_context()->0->>'confirmed'='false','student sees unconfirmed professional proposal before activation');
 begin perform public.save_training_cycle(saved #- '{blocks,0,plan,rest}'||'{"status":"active"}',1,gen_random_uuid());raise exception 'unconfigured plan activated';exception when invalid_parameter_value then null;end;
 active:=public.save_training_cycle(saved||'{"status":"active"}',1,'12010000-0000-4000-8000-000000000041');
 perform pg_temp.assert_true(active->>'status'='active','student explicitly activates');
 perform pg_temp.assert_true(active->'blocks'->0->'progression'->'weeklySets'='[2,3,4,2]'::jsonb,'weekly volume progression array round trips');
 perform set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000001',true);
 perform pg_temp.assert_true(jsonb_array_length(public.get_professional_insights_context()->'items'->0->'coverage'->'periodization'->'days')=28,'authorized calendar days projected');
 perform pg_temp.assert_true(not exists(select 1 from jsonb_array_elements(public.get_professional_insights_context()->'items'->0->'coverage'->'periodization'->'days') d where d->>'planned'<>'0' or d->>'rest'<>'true'),'planned recovery is explicit rest evidence');
 perform pg_temp.assert_true(position('programAssignmentId' in (public.get_professional_insights_context()->'items'->0->'coverage'->'periodization')::text)=0,'minimal evidence omits prescription');
 perform set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000002',true);
 begin perform public.save_training_cycle(c||'{"name":"changed"}',0,'12010000-0000-4000-8000-000000000040','12010000-0000-4000-8000-000000000002');raise exception 'foreign operation replay accepted';exception when insufficient_privilege then null;end;
 begin perform public.save_training_cycle(active||'{"status":"draft"}',2,gen_random_uuid());raise exception 'started cycle returned to draft';exception when invalid_parameter_value then null;end;
 begin perform public.save_training_cycle(jsonb_set(active,'{blocks,0,weeks}','53'),2,gen_random_uuid());raise exception 'oversized cycle accepted';exception when invalid_parameter_value then null;end;
 begin perform public.save_training_cycle(active||'{"timeZone":"Imaginary/Place"}',2,gen_random_uuid());raise exception 'invalid zone accepted';exception when invalid_parameter_value then null;end;
 begin perform public.save_training_cycle(saved,1,gen_random_uuid());raise exception 'stale write allowed';exception when serialization_failure then null;end;
 begin perform public.save_training_cycle((c||'{"id":"12010000-0000-4000-8000-000000000031","status":"active"}') #- '{blocks,0,plan,programAssignmentId}' #- '{blocks,0,plan,programVersionId}',0,gen_random_uuid());raise exception 'second active allowed';exception when unique_violation then null;end;
 perform set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000001',true);
 saved:=public.save_training_cycle(active||'{"reviews":[{"action":"keep","note":"Professional review"}]}',2,gen_random_uuid(),'12010000-0000-4000-8000-000000000002');
 perform pg_temp.assert_true(saved->>'confirmed'='true','review-only professional write preserves confirmation');
 saved:=public.save_training_cycle(saved||'{"description":"Proposed future configuration"}',3,gen_random_uuid(),'12010000-0000-4000-8000-000000000002');
 perform pg_temp.assert_true(saved->>'pending'='true' and saved->>'confirmed'='false','professional config is pending');
 perform set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000002',true);
 active:=public.training_cycles_context()->0;
 perform pg_temp.assert_true(active->>'description'='' and active->'proposedVersion'->>'description'='Proposed future configuration' and active->>'confirmed'='true' and active->>'revision'='4','student keeps confirmed config while seeing pending version');
 active:=public.save_training_cycle(active||jsonb_build_object('reviews',active->'reviews'||'[{"action":"keep","note":"Student review"}]'::jsonb),4,gen_random_uuid());
 active:=public.training_cycles_context()->0;
 perform pg_temp.assert_true(active->'proposedVersion'->>'description'='Proposed future configuration','student review preserves pending config');
 active:=public.save_training_cycle(active->'proposedVersion'||jsonb_build_object('revision',5,'acceptProposedVersionId',active->'proposedVersion'->>'versionId'),5,gen_random_uuid());
 perform pg_temp.assert_true(active->>'description'='Proposed future configuration' and active->>'confirmed'='true' and public.training_cycles_context()->0->'proposedVersion'='null'::jsonb,'student explicitly accepts pending version');
 saved:=public.save_training_cycle(((c||'{"id":"12010000-0000-4000-8000-000000000031","status":"scheduled","startDate":"2027-01-01","reviews":[{"action":"keep","note":"Review","author":"forged","date":"1999-01-01"}]}') #- '{blocks,0,plan,programAssignmentId}') #- '{blocks,0,plan,programVersionId}',0,gen_random_uuid());
 perform pg_temp.assert_true(saved->>'confirmed'='true' and saved->'reviews'->0->>'author'='12010000-0000-4000-8000-000000000002' and saved->'reviews'->0->>'date'<>'1999-01-01','student confirms schedule and server stamps review');
 begin perform public.save_training_cycle((saved||'{"id":"12010000-0000-4000-8000-000000000032"}'),0,gen_random_uuid());raise exception 'overlapping schedule accepted';exception when unique_violation then null;end;
 perform public.save_training_cycle(saved||'{"id":"12010000-0000-4000-8000-000000000033","startDate":"2028-01-01","reviews":[]}',0,gen_random_uuid());
 begin perform public.save_training_cycle(saved||'{"reviews":[]}',1,gen_random_uuid());raise exception 'review deletion accepted';exception when invalid_parameter_value then null;end;
 perform public.revoke_professional_relationship('12010000-0000-4000-8000-000000000010');
 perform pg_temp.assert_true(jsonb_array_length(public.training_cycles_context())=3,'student retains local history');
 perform set_config('request.jwt.claim.sub','12010000-0000-4000-8000-000000000001',true);
 perform pg_temp.assert_true(public.training_cycles_context('12010000-0000-4000-8000-000000000002')='[]','revocation removes professional access');
 begin perform public.save_training_cycle(c,0,'12010000-0000-4000-8000-000000000040','12010000-0000-4000-8000-000000000002');raise exception 'revoked replay allowed';exception when insufficient_privilege then null;end;
 perform pg_temp.assert_true(not has_table_privilege('authenticated','public.training_cycle_versions','UPDATE'),'versions cannot be updated');
end$$;
reset role;
select pg_temp.assert_true((select count(*)=8 from public.training_cycle_versions),'old version retained');
select pg_temp.assert_true((select payload->>'status'='draft' from public.training_cycle_versions where revision=1 and cycle_id='12010000-0000-4000-8000-000000000030'),'old snapshot immutable');
rollback;

-- Focused final-review regression: authenticated SQL identities, no production data.
begin;
create function pg_temp.assert_true(v boolean,m text) returns void language plpgsql as $$begin if v is distinct from true then raise exception 'assertion failed: %',m;end if;end$$;
insert into auth.users(id) values('12020000-0000-4000-8000-000000000001'),('12020000-0000-4000-8000-000000000002');
insert into public.user_roles(user_id,role) values('12020000-0000-4000-8000-000000000001','professional');
insert into public.professional_student_relationships(id,professional_user_id,student_user_id,status,accepted_at) values('12020000-0000-4000-8000-000000000010','12020000-0000-4000-8000-000000000001','12020000-0000-4000-8000-000000000002','active',now());
set local role authenticated;
select set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000002',true);
do $$declare
 day date:=(now() at time zone 'America/Sao_Paulo')::date; c jsonb; prior jsonb; proposal jsonb; accepted jsonb; context jsonb; frozen jsonb; p jsonb;
begin
 c:=jsonb_build_object('id','12020000-0000-4000-8000-000000000030','name','Calendar regression','startDate',day-7,'timeZone','America/Sao_Paulo','status','active','blocks','[{"id":"a","name":"A","type":"adaptation","weeks":1,"plan":{"rest":true,"routines":[],"week":{}},"progression":{"mode":"manual"}}]'::jsonb);
 prior:=public.save_training_cycle(c,0,gen_random_uuid());
 perform set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000001',true);
 c:=c||jsonb_build_object('id','12020000-0000-4000-8000-000000000031','status','scheduled','startDate',day,'blocks',c->'blocks'||'[{"id":"b","name":"B","type":"deload","weeks":1,"plan":{"rest":true,"routines":[],"week":{}},"progression":{"mode":"manual"}}]'::jsonb);
 proposal:=public.save_training_cycle(c,0,gen_random_uuid(),'12020000-0000-4000-8000-000000000002');
 perform pg_temp.assert_true(proposal->>'confirmed'='false','dated professional proposal never auto-confirms');
 perform set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000002',true);
 accepted:=public.save_training_cycle(proposal,1,gen_random_uuid());
 perform pg_temp.assert_true(accepted->>'confirmed'='true' and prior->>'status'='active','elapsed prior active period does not block consecutive confirmed schedule');
 frozen:=accepted;
 begin perform public.save_training_cycle(jsonb_set(accepted,'{blocks,0,name}','"Retroactive"'),2,gen_random_uuid());raise exception 'started schedule editable';exception when invalid_parameter_value then null;end;
 begin perform public.save_training_cycle(accepted||jsonb_build_object('startDate',day+1),2,gen_random_uuid());raise exception 'started date editable';exception when invalid_parameter_value then null;end;
 begin perform public.save_training_cycle(accepted||'{"timeZone":"Asia/Tokyo"}',2,gen_random_uuid());raise exception 'frozen zone editable';exception when invalid_parameter_value then null;end;
 begin perform public.save_training_cycle(accepted||'{"status":"draft"}',2,gen_random_uuid());raise exception 'started schedule returned to draft';exception when invalid_parameter_value then null;end;
 begin perform public.save_training_cycle(accepted,1,gen_random_uuid());raise exception 'stale expected revision accepted';exception when serialization_failure then null;end;
 perform set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000001',true);
 proposal:=public.save_training_cycle(jsonb_set(accepted,'{blocks,1,name}','"Future confirmed separately"'),2,gen_random_uuid(),'12020000-0000-4000-8000-000000000002');
 perform set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000002',true);
 select item into context from jsonb_array_elements(public.training_cycles_context()) item where item->>'id'=accepted->>'id';
 perform pg_temp.assert_true(context->'blocks'=frozen->'blocks' and context->'proposedVersion'->'blocks'->1->>'name'='Future confirmed separately','future proposal preserves confirmed execution until acceptance');
 accepted:=public.save_training_cycle(context->'proposedVersion'||jsonb_build_object('acceptProposedVersionId',context->'proposedVersion'->>'versionId'),3,gen_random_uuid());
 perform pg_temp.assert_true(accepted->'blocks'->0=frozen->'blocks'->0,'acceptance preserves historical block');
 accepted:=public.save_training_cycle(accepted||jsonb_build_object('status','paused','pauses',jsonb_build_array(jsonb_build_object('start',day,'end',null))),4,gen_random_uuid());
 perform pg_temp.assert_true(accepted->>'status'='paused','started scheduled cycle can pause');
 begin perform public.save_training_cycle(jsonb_set(accepted,'{blocks,0,name}','"Paused retroactive"'),5,gen_random_uuid());raise exception 'pause unlocked a previously started block';exception when invalid_parameter_value then null;end;
 -- The same identifier cannot be claimed through another ownership path.
 perform set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000001',true);
 begin perform public.save_training_cycle(c,0,gen_random_uuid());raise exception 'same identifier claimed by another owner';exception when insufficient_privilege then null;end;
 perform pg_temp.assert_true(jsonb_array_length(public.training_cycles_context('12020000-0000-4000-8000-000000000002'))=1,'professional reads only own authorized cycle');
 perform set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000002',true);
 perform public.revoke_professional_relationship('12020000-0000-4000-8000-000000000010');
 perform set_config('request.jwt.claim.sub','12020000-0000-4000-8000-000000000001',true);
 perform pg_temp.assert_true(public.training_cycles_context('12020000-0000-4000-8000-000000000002')='[]','ended relationship prevents new professional reads');
end$$;
reset role;
do $$declare p jsonb;begin
 -- Exact same expected boundaries as the JS regression, including year rollover.
 foreach p in array array[
  '{"startDate":"2026-12-30","pauses":[{"start":"2026-12-30","end":"2027-01-02"}]}',
  '{"startDate":"2026-12-30","pauses":[{"start":"2027-01-05","end":"2027-01-08"}]}',
  '{"startDate":"2026-12-30","pauses":[{"start":"2027-01-06","end":"2027-01-09"}]}'
 ]::jsonb[] loop
  perform pg_temp.assert_true(public.training_cycle_boundary(p,7,true,'2027-01-15')='2027-01-09','pause delays next inclusive start');
  perform pg_temp.assert_true(public.training_cycle_boundary(p,7,false,'2027-01-15')=case when p->'pauses'->0->>'start'='2027-01-06' then '2027-01-06'::date else '2027-01-09'::date end,'exclusive end is not extended by pause on boundary');
 end loop;
 perform pg_temp.assert_true(public.training_cycle_boundary('{"startDate":"2026-12-30","pauses":[{"start":"2027-01-06","end":null}]}',7,true,'2027-01-08')='2027-01-08','open pause projects next start through today');
end$$;
rollback;

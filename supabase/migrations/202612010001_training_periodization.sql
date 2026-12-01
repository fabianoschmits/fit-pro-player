-- Dedicated periodization state. Prescriptions are immutable snapshots; no preferences or sessions are changed.
create table public.training_cycles (
 id uuid primary key, owner_id uuid not null references auth.users(id), student_id uuid references auth.users(id),
 professional_id uuid references auth.users(id), relationship_id uuid references public.professional_student_relationships(id),
 confirmed_at timestamptz, revision bigint not null default 0, status text not null check(status in ('draft','scheduled','active','paused','completed','cancelled')),
 current_version_id uuid, pending_version_id uuid, created_at timestamptz not null default now(),
 check ((professional_id is null and relationship_id is null) or (professional_id is not null and relationship_id is not null))
);
create unique index training_cycles_one_running on public.training_cycles(student_id) where status in ('active','paused');
create table public.training_cycle_versions (
 id uuid primary key, cycle_id uuid not null references public.training_cycles(id), revision bigint not null,
 payload jsonb not null, created_by uuid not null references auth.users(id), created_at timestamptz not null default now(), unique(cycle_id,revision)
);
alter table public.training_cycles add foreign key(current_version_id) references public.training_cycle_versions(id);
alter table public.training_cycles add foreign key(pending_version_id) references public.training_cycle_versions(id);
create table public.training_cycle_operations (
 actor_id uuid not null references auth.users(id), operation_id uuid not null, request jsonb not null,
 response jsonb not null, primary key(actor_id,operation_id)
);
alter table public.training_cycles enable row level security;
alter table public.training_cycle_versions enable row level security;
alter table public.training_cycle_operations enable row level security;
revoke all on public.training_cycles,public.training_cycle_versions,public.training_cycle_operations from public,anon,authenticated;

create function public.training_cycles_context(p_student_id uuid default null) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 perform public.assert_account_active();
 if auth.uid() is null then raise exception 'authentication required' using errcode='42501';end if;
 return coalesce((select jsonb_agg((case when p_student_id is not null and pv.id is not null then pv.payload||jsonb_build_object('pending',true) else v.payload||jsonb_build_object('proposedVersion',pv.payload) end)||jsonb_build_object('revision',c.revision) order by c.created_at,c.id) from public.training_cycles c join public.training_cycle_versions v on v.id=c.current_version_id left join lateral (select p.id,p.payload||jsonb_build_object('reviews',v.payload->'reviews'||coalesce((select jsonb_agg(r) from jsonb_array_elements(p.payload->'reviews') r where not exists(select 1 from jsonb_array_elements(v.payload->'reviews') current_review where current_review=r)),'[]'::jsonb)) payload from public.training_cycle_versions p where p.id=c.pending_version_id) pv on true
 where (p_student_id is null and (c.owner_id=auth.uid() or c.student_id=auth.uid())) or
 (p_student_id is not null and c.student_id=p_student_id and c.professional_id=auth.uid() and exists(select 1 from public.professional_student_relationships r where r.id=c.relationship_id and r.professional_user_id=auth.uid() and r.student_user_id=p_student_id and r.status='active'))),'[]'::jsonb);
end $$;

create function public.save_training_cycle(p_cycle jsonb,p_expected_revision bigint,p_operation_id uuid,p_student_id uuid default null) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare
 actor uuid:=auth.uid(); cid uuid; target uuid; rel uuid; professional uuid; old public.training_cycles;
 previous jsonb; result jsonb; req jsonb; cached public.training_cycle_operations;
 block jsonb; routine jsonb; exercise jsonb; pause jsonb; weeks integer:=0; count_blocks integer:=0; offset_days integer:=0;
 start_day date; today date; zone text; state text; vid uuid:=gen_random_uuid(); assignment uuid; version uuid; frozen jsonb; ids text[]:='{}'; rid text; pause_end date; prev_end date; old_block jsonb; proposed jsonb; day_entry record; routine_entry jsonb; block_start date; end_day date; other_cycle record; other_end date; confirmed boolean; review jsonb; safe_reviews jsonb:='[]'::jsonb; review_index integer:=0; pro_existing boolean:=false; pending_update boolean:=false; config_changed boolean:=false; config_keys text[]:=array['name','goal','description','startDate','timeZone','status','blocks','pauses'];
begin
 perform public.assert_account_active();
 if actor is null then raise exception 'authentication required' using errcode='42501';end if;
 if p_operation_id is null or p_expected_revision is null or p_expected_revision<0 or jsonb_typeof(p_cycle)<>'object' or octet_length(p_cycle::text)>262144 then raise exception 'invalid cycle request' using errcode='22023';end if;
 cid:=(p_cycle->>'id')::uuid;
 if cid is null then raise exception 'cycle id required' using errcode='22023';end if;
 req:=jsonb_build_object('cycle',p_cycle,'revision',p_expected_revision,'student',p_student_id);
 perform pg_advisory_xact_lock(hashtextextended('training-cycle-operation:'||actor||':'||p_operation_id,0));
 select * into cached from public.training_cycle_operations where actor_id=actor and operation_id=p_operation_id;
 -- Authorization is checked again before replay, including revoked professional access.
 select * into old from public.training_cycles where id=cid for update;
 if found then
  if p_student_id is null then
   if old.owner_id<>actor and old.student_id is distinct from actor then raise exception 'cycle ownership required' using errcode='42501';end if;
  elsif old.student_id<>p_student_id or old.professional_id is distinct from actor then raise exception 'cycle ownership required' using errcode='42501';end if;
  target:=old.student_id;rel:=old.relationship_id;professional:=old.professional_id;
 else
  target:=coalesce(p_student_id,actor);
  if p_student_id is not null then professional:=actor;end if;
 end if;
 if p_student_id is not null then
  if not exists(select 1 from public.user_roles where user_id=actor and role='professional') then raise exception 'professional required' using errcode='42501';end if;
  select r.id into rel from public.professional_student_relationships r where r.professional_user_id=actor and r.student_user_id=p_student_id and r.status='active' and (rel is null or r.id=rel) for share;
  if rel is null then raise exception 'active relationship required' using errcode='42501';end if;
 end if;
 if cached.operation_id is not null then
  if cached.request<>req then raise exception 'operation reused with different request' using errcode='22023';end if;return cached.response;
 end if;
 perform pg_advisory_xact_lock(hashtextextended('training-cycle-student:'||target,0));
 if coalesce(old.revision,0)<>p_expected_revision then raise exception 'cycle revision conflict' using errcode='40001';end if;
 state:=p_cycle->>'status';zone:=p_cycle->>'timeZone';
 if state is null or state not in ('draft','scheduled','active','paused','completed','cancelled') or zone is null or not exists(select 1 from pg_timezone_names where name=zone) then raise exception 'invalid status/time zone' using errcode='22023';end if;
 if old.status in ('active','paused','completed','cancelled') and state in ('draft','scheduled') then raise exception 'started cycle cannot return to proposal' using errcode='22023';end if;
 if old.status in ('completed','cancelled') and state<>old.status then raise exception 'terminal cycle cannot restart' using errcode='22023';end if;
 pro_existing:=p_student_id is not null and old.confirmed_at is not null and state=old.status;
 if p_student_id is not null and state not in ('draft','scheduled') and not pro_existing then raise exception 'student must explicitly activate proposal' using errcode='42501';end if;
 if coalesce(length(btrim(p_cycle->>'name')),0) not between 1 and 120 or length(coalesce(p_cycle->>'description',''))>4000 or length(coalesce(p_cycle->>'goal',''))>1000 then raise exception 'invalid cycle text' using errcode='22023';end if;
 if coalesce(p_cycle->>'startDate','') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'invalid calendar date' using errcode='22023';end if;
 start_day:=(p_cycle->>'startDate')::date;today:=(now() at time zone zone)::date;
 if to_char(start_day,'YYYY-MM-DD')<>p_cycle->>'startDate' then raise exception 'invalid calendar date' using errcode='22023';end if;
 if jsonb_typeof(p_cycle->'blocks') is distinct from 'array' or jsonb_array_length(p_cycle->'blocks') not between 1 and 12 then raise exception '1 to 12 blocks required' using errcode='22023';end if;
 select payload into previous from public.training_cycle_versions where id=old.current_version_id;
 config_changed:=(select jsonb_object_agg(k,coalesce(p_cycle->k,case when k='pauses' then '[]'::jsonb else '""'::jsonb end)) from unnest(config_keys) k) is distinct from (select jsonb_object_agg(k,previous->k) from unnest(config_keys) k);
 pending_update:=pro_existing and config_changed;
 if p_cycle ? 'acceptProposedVersionId' and nullif(p_cycle->>'acceptProposedVersionId','')::uuid is distinct from old.pending_version_id then raise exception 'proposal changed' using errcode='40001';end if;
 if pending_update and old.status in ('completed','cancelled') then raise exception 'terminal cycle only accepts reviews' using errcode='22023';end if;
 if previous is not null and (previous->>'startDate')::date<=today and (old.status not in ('draft','scheduled')) then
  if previous->>'startDate'<>p_cycle->>'startDate' or previous->>'timeZone'<>zone then raise exception 'started calendar is frozen' using errcode='22023';end if;
  for old_block in select value from jsonb_array_elements(previous->'blocks') loop
   block_start:=(previous->>'startDate')::date+offset_days;
   for pause in select value from jsonb_array_elements(coalesce(previous->'pauses','[]')) order by value->>'start' loop
    if (pause->>'start')::date<=block_start then block_start:=block_start+(coalesce((pause->>'end')::date,today)-(pause->>'start')::date);end if;
   end loop;
   if block_start<=today and not exists(select 1 from jsonb_array_elements(p_cycle->'blocks') with ordinality n(value,idx) where idx=count_blocks+1 and value=old_block) then raise exception 'started block is frozen' using errcode='22023';end if;
   offset_days:=offset_days+7*(old_block->>'weeks')::int;count_blocks:=count_blocks+1;
  end loop;
 end if;
 for block in select value from jsonb_array_elements(p_cycle->'blocks') loop
  rid:=block->>'id';
  if coalesce(length(rid),0) not between 1 and 100 or rid=any(ids) or coalesce(length(btrim(block->>'name')),0) not between 1 and 120 or coalesce(block->>'type','') not in ('adaptation','hypertrophy','strength','endurance','maintenance','deload','custom') or coalesce(block->>'weeks','') !~ '^[0-9]{1,2}$' or (block->>'weeks')::int not between 1 and 52 then raise exception 'invalid block' using errcode='22023';end if;
  ids:=array_append(ids,rid);weeks:=weeks+(block->>'weeks')::int;
  if coalesce(block->'progression'->>'mode','') not in ('manual','reps','load','volume') then raise exception 'invalid progression' using errcode='22023';end if;
  if block->'progression' ? 'unit' and block->'progression'->>'unit' not in ('kg','percent') then raise exception 'invalid progression unit' using errcode='22023';end if;
  if exists(select 1 from jsonb_each(block->'progression') p where p.key in ('repsMin','repsMax','increment') and (jsonb_typeof(p.value)<>'number' or p.value::text::numeric<0 or p.value::text::numeric>10000)) or (block->'progression'->>'repsMin')::numeric>(block->'progression'->>'repsMax')::numeric then raise exception 'invalid progression bounds' using errcode='22023';end if;
  if block->'progression'->>'mode'='volume' or block->'progression' ? 'weeklySets' then
   if jsonb_typeof(block->'progression'->'weeklySets') is distinct from 'array' then raise exception 'invalid weekly volume progression' using errcode='22023';end if;
   if jsonb_array_length(block->'progression'->'weeklySets')<>(block->>'weeks')::int or exists(select 1 from jsonb_array_elements(block->'progression'->'weeklySets') n where jsonb_typeof(n)<>'number' or n::text !~ '^[0-9]+$' or n::text::numeric not between 1 and 100) then raise exception 'invalid weekly volume progression' using errcode='22023';end if;
  end if;
  if jsonb_typeof(block->'plan'->'routines') is distinct from 'array' or jsonb_array_length(block->'plan'->'routines')>30 or jsonb_typeof(block->'plan'->'week') is distinct from 'object' then raise exception 'invalid frozen plan' using errcode='22023';end if;
  if state<>'draft' and jsonb_array_length(block->'plan'->'routines')=0 and coalesce(block->'plan'->'rest','false'::jsonb)<>'true'::jsonb then raise exception 'configured plan or explicit rest required' using errcode='22023';end if;
  if block->'plan'->'rest'='true'::jsonb and (jsonb_array_length(block->'plan'->'routines')<>0 or exists(select 1 from jsonb_each(block->'plan'->'week') w where w.value<>'null'::jsonb)) then raise exception 'rest plan must not prescribe workouts' using errcode='22023';end if;
  for routine in select value from jsonb_array_elements(block->'plan'->'routines') loop
   if coalesce(length(routine->>'id'),0) not between 1 and 100 or jsonb_typeof(routine->'ex') is distinct from 'array' or jsonb_array_length(routine->'ex')>100 then raise exception 'invalid routine' using errcode='22023';end if;
   for exercise in select value from jsonb_array_elements(routine->'ex') loop
    if jsonb_typeof(exercise)<>'object' or coalesce(length(exercise->>'id'),0) not between 1 and 100 then raise exception 'invalid exercise configuration' using errcode='22023';end if;
   end loop;
  end loop;
  if (select count(*)<>count(distinct r->>'id') from jsonb_array_elements(block->'plan'->'routines') r) then raise exception 'duplicate routine id' using errcode='22023';end if;
  if exists(select 1 from jsonb_each(block->'plan'->'week') w where w.key not in ('0','1','2','3','4','5','6') or (w.value<>'null'::jsonb and not exists(select 1 from jsonb_array_elements(block->'plan'->'routines') r where r->>'id'=w.value#>>'{}'))) then raise exception 'invalid week routine reference' using errcode='22023';end if;
  assignment:=nullif(block->'plan'->>'programAssignmentId','')::uuid;version:=nullif(block->'plan'->>'programVersionId','')::uuid;
  if professional is not null and coalesce(block->'plan'->'rest','false'::jsonb)<>'true'::jsonb then
   proposed:='{}'::jsonb;
   for day_entry in select key,value from jsonb_each_text(block->'plan'->'week') loop
    select r into routine_entry from jsonb_array_elements(block->'plan'->'routines') r where r->>'id'=day_entry.value;
    if routine_entry is not null and jsonb_array_length(routine_entry->'ex')>0 then
     proposed:=proposed||jsonb_build_object((array['sunday','monday','tuesday','wednesday','thursday','friday','saturday'])[day_entry.key::int+1],(select jsonb_agg((e-'id'-'weight')||jsonb_build_object('exerciseId',e->>'id','sets',coalesce(e->'sets','1'::jsonb),'reps',coalesce(e->'reps','1'::jsonb),'load',coalesce(e->'weight','0'::jsonb))) from jsonb_array_elements(routine_entry->'ex') e));
    end if;
   end loop;
   select v.weekly_plan into frozen from public.program_assignments a join public.program_versions v on v.id=a.version_id where a.id=assignment and v.id=version and a.professional_user_id=professional and a.student_user_id=target and a.relationship_id=rel and a.status='active' and v.published_at is not null;
   if frozen is null or frozen<>proposed then
    -- Retained student history remains valid after assignment/link revocation; its prescription cannot change.
    if p_student_id is not null or not exists(select 1 from jsonb_array_elements(previous->'blocks') b where b->>'id'=rid and b->'plan'=block->'plan') then raise exception 'authorized published assignment snapshot required' using errcode='42501';end if;
   end if;
  elsif professional is null and (assignment is not null or version is not null) then raise exception 'personal plan cannot forge program references' using errcode='42501';end if;
 end loop;
 if weeks>52 then raise exception 'maximum 52 weeks' using errcode='22023';end if;
 if jsonb_typeof(coalesce(p_cycle->'pauses','[]'))<>'array' or jsonb_array_length(coalesce(p_cycle->'pauses','[]'))>52 or jsonb_typeof(coalesce(p_cycle->'reviews','[]'))<>'array' or jsonb_array_length(coalesce(p_cycle->'reviews','[]'))>100 then raise exception 'invalid pauses/reviews' using errcode='22023';end if;
 for pause in select value from jsonb_array_elements(coalesce(p_cycle->'pauses','[]')) loop
  if coalesce(pause->>'start','') !~ '^\d{4}-\d{2}-\d{2}$' or (pause->>'start')::date<start_day or (prev_end is not null and (pause->>'start')::date<=prev_end) then raise exception 'invalid pause order' using errcode='22023';end if;
  if pause->>'end' is not null and (pause->>'end' !~ '^\d{4}-\d{2}-\d{2}$' or to_char((pause->>'end')::date,'YYYY-MM-DD')<>pause->>'end') then raise exception 'invalid pause end date' using errcode='22023';end if;
  if to_char((pause->>'start')::date,'YYYY-MM-DD')<>pause->>'start' then raise exception 'invalid pause start date' using errcode='22023';end if;
  pause_end:=nullif(pause->>'end','')::date;
  if pause_end is not null and pause_end<(pause->>'start')::date then raise exception 'invalid pause end' using errcode='22023';end if;
  if (pause->>'start')::date<today and previous is not null and not exists(select 1 from jsonb_array_elements(previous->'pauses') p where p=pause or (p->>'start'=pause->>'start' and p->>'end' is null and pause_end>=today)) then raise exception 'past pause is frozen' using errcode='22023';end if;
  prev_end:=coalesce(pause_end,'infinity'::date);
 end loop;
 if previous is not null and exists(select 1 from jsonb_array_elements(previous->'pauses') p where (p->>'start')::date<today and not exists(select 1 from jsonb_array_elements(coalesce(p_cycle->'pauses','[]')) n where n=p or (n->>'start'=p->>'start' and p->>'end' is null and (n->>'end')::date>=today))) then raise exception 'past pause cannot be removed' using errcode='22023';end if;
 safe_reviews:=coalesce(previous->'reviews','[]'::jsonb);
 if jsonb_array_length(coalesce(p_cycle->'reviews','[]'))<jsonb_array_length(safe_reviews) then raise exception 'review history is immutable' using errcode='22023';end if;
 for review in select value from jsonb_array_elements(coalesce(p_cycle->'reviews','[]')) loop
  if review_index<jsonb_array_length(coalesce(previous->'reviews','[]'::jsonb)) then
   if review is distinct from previous->'reviews'->review_index then raise exception 'review history is immutable' using errcode='22023';end if;
  else
   if coalesce(review->>'action','') not in ('keep','progression','volume','duration','other') or coalesce(length(btrim(review->>'note')),0) not between 1 and 4000 or (review->>'blockId' is not null and not (review->>'blockId'=any(ids))) then raise exception 'invalid review' using errcode='22023';end if;
   if old.pending_version_id is not null and exists(select 1 from public.training_cycle_versions pv, lateral jsonb_array_elements(pv.payload->'reviews') existing_review where pv.id=old.pending_version_id and existing_review=review) then
    safe_reviews:=safe_reviews||jsonb_build_array(review);
   else
    safe_reviews:=safe_reviews||jsonb_build_array(jsonb_build_object('blockId',review->>'blockId','versionId',old.current_version_id,'action',review->>'action','note',review->>'note','date',clock_timestamp(),'author',actor));
   end if;
  end if;
  review_index:=review_index+1;
 end loop;
 -- A professional scheduled proposal remains unconfirmed until the student saves it.
 confirmed:=(p_student_id is null and state in ('scheduled','active','paused')) or (pro_existing and not pending_update);
 end_day:=start_day+weeks*7;
 for pause in select value from jsonb_array_elements(coalesce(p_cycle->'pauses','[]')) loop
  if pause->>'end' is null then end_day:='infinity'::date;else end_day:=end_day+((pause->>'end')::date-(pause->>'start')::date);end if;
 end loop;
 if confirmed then
  for other_cycle in select v.payload from public.training_cycles tc join public.training_cycle_versions v on v.id=tc.current_version_id where tc.student_id=target and tc.id<>cid and tc.confirmed_at is not null and tc.status in ('scheduled','active','paused') loop
   select (other_cycle.payload->>'startDate')::date+7*sum((b->>'weeks')::integer)::integer into other_end from jsonb_array_elements(other_cycle.payload->'blocks') b;
   for pause in select value from jsonb_array_elements(other_cycle.payload->'pauses') loop
    if pause->>'end' is null then other_end:='infinity'::date;else other_end:=other_end+((pause->>'end')::date-(pause->>'start')::date);end if;
   end loop;
   if daterange(start_day,end_day,'[)') && daterange((other_cycle.payload->>'startDate')::date,other_end,'[)') then raise exception 'confirmed training cycle periods overlap' using errcode='23505';end if;
  end loop;
 end if;
 if state in ('active','paused') and exists(select 1 from public.training_cycles where student_id=target and id<>cid and status in ('active','paused')) then raise exception 'another cycle is active' using errcode='23505';end if;
 result:=jsonb_build_object('id',cid,'versionId',vid,'assignmentId',null,'ownerId',coalesce(old.owner_id,target),'studentId',target,'relationshipId',rel,'name',p_cycle->>'name','goal',coalesce(p_cycle->>'goal',''),'description',coalesce(p_cycle->>'description',''),'startDate',p_cycle->>'startDate','timeZone',zone,'status',state,'revision',p_expected_revision+1,'confirmed',confirmed,'blocks',p_cycle->'blocks','pauses',coalesce(p_cycle->'pauses','[]'),'reviews',safe_reviews);
 insert into public.training_cycles(id,owner_id,student_id,professional_id,relationship_id,status) values(cid,target,target,professional,rel,state) on conflict(id) do nothing;
 insert into public.training_cycle_versions(id,cycle_id,revision,payload,created_by) values(vid,cid,p_expected_revision+1,result,actor);
 update public.training_cycles set current_version_id=case when pending_update then current_version_id else vid end,
 pending_version_id=case when pending_update then vid when p_student_id is null and (config_changed or p_cycle ? 'acceptProposedVersionId') then null else pending_version_id end,
 revision=p_expected_revision+1,status=case when pending_update then status else state end,
 confirmed_at=case when pending_update then confirmed_at when confirmed then coalesce(confirmed_at,now()) else null end where id=cid;
 if pending_update then result:=result||jsonb_build_object('pending',true);end if;
 insert into public.training_cycle_operations values(actor,p_operation_id,req,result);
 return result;
end $$;
revoke all on function public.training_cycles_context(uuid),public.save_training_cycle(jsonb,bigint,uuid,uuid) from public,anon;
grant execute on function public.training_cycles_context(uuid),public.save_training_cycle(jsonb,bigint,uuid,uuid) to authenticated;





-- Minimal prescribed calendar evidence for two absence rules. Never projects cycle notes or personal plans.
create function public.professional_periodization_evidence(p_relationship_id uuid,p_time_zone text) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare c record; d date; first_day date; last_day date; elapsed integer; offset_weeks integer; b jsonb; p jsonb; routine jsonb; planned integer; paused boolean; days jsonb:='[]';
begin
 if auth.uid() is null or not exists(select 1 from public.professional_student_relationships r where r.id=p_relationship_id and r.professional_user_id=auth.uid() and r.status='active') then return null;end if;
 select v.payload,tc.status into c from public.training_cycles tc join public.training_cycle_versions v on v.id=tc.current_version_id where tc.relationship_id=p_relationship_id and tc.professional_id=auth.uid() and (tc.status in ('active','paused') or (tc.status='scheduled' and tc.confirmed_at is not null and (v.payload->>'startDate')::date<=(now() at time zone p_time_zone)::date)) order by (v.payload->>'startDate')::date desc,tc.id limit 1;
 if not found or c.payload->>'timeZone'<>p_time_zone then return null;end if;
 first_day:=(now() at time zone p_time_zone)::date-42;last_day:=(now() at time zone p_time_zone)::date;
 for d in select generate_series(first_day,last_day-1,'1 day'::interval)::date loop
  if d<(c.payload->>'startDate')::date then continue;end if;
  elapsed:=d-(c.payload->>'startDate')::date;paused:=false;
  for p in select value from jsonb_array_elements(c.payload->'pauses') loop
   if (p->>'start')::date<=d and (p->>'end' is null or (p->>'end')::date>d) then paused:=true;end if;
   elapsed:=elapsed-greatest(0,least(d,coalesce((p->>'end')::date,d))-(p->>'start')::date);
  end loop;
  offset_weeks:=0;b:=null;
  for p in select value from jsonb_array_elements(c.payload->'blocks') loop
   if elapsed>=offset_weeks*7 and elapsed<(offset_weeks+(p->>'weeks')::int)*7 then b:=p;exit;end if;
   offset_weeks:=offset_weeks+(p->>'weeks')::int;
  end loop;
  if b is null then continue;end if;
  -- Paused status without a dated pause is ambiguous, so it supplies no absence evidence.
  if c.status='paused' and not paused and d=last_day-1 then continue;end if;
  planned:=0;
  if not paused then
   select r into routine from jsonb_array_elements(b->'plan'->'routines') r where r->>'id'=b->'plan'->'week'->>extract(dow from d)::int::text;
   if routine is not null and jsonb_array_length(routine->'ex')>0 then planned:=1;end if;
  end if;
  days:=days||jsonb_build_array(jsonb_build_object('date',d,'planned',planned,'rest',planned=0,'blockType',b->>'type'));
 end loop;
 return jsonb_build_object('scope','authorized-professional-cycle','timeZone',p_time_zone,'start',first_day,'end',last_day,'days',days);
end $$;
revoke all on function public.professional_periodization_evidence(uuid,text) from public,anon,authenticated;
alter function public.get_professional_insights_context(int,int,uuid) rename to get_professional_insights_without_periodization;
revoke all on function public.get_professional_insights_without_periodization(int,int,uuid) from public,anon,authenticated;
create function public.get_professional_insights_context(p_offset int default 0,p_limit int default 20,p_student_id uuid default null) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare data jsonb;item jsonb;items jsonb:='[]';evidence jsonb;
begin
 data:=public.get_professional_insights_without_periodization(p_offset,p_limit,p_student_id);
 for item in select value from jsonb_array_elements(data->'items') loop
  evidence:=public.professional_periodization_evidence((item->'student'->>'relationshipId')::uuid,item->>'timeZone');
  if evidence is not null then item:=jsonb_set(item,'{coverage,periodization}',evidence);end if;
  items:=items||jsonb_build_array(item);
 end loop;
 return jsonb_set(data,'{items}',items);
end $$;
revoke all on function public.get_professional_insights_context(int,int,uuid) from public,anon;
grant execute on function public.get_professional_insights_context(int,int,uuid) to authenticated;

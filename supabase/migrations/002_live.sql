-- EduBox Live. Keep answers and invitations out of the client-facing schema.
create schema if not exists edu_live;
revoke all on schema edu_live from public, anon, authenticated;

create table edu_live.hosts (uid uuid primary key references auth.users(id) on delete cascade);
create table edu_live.rooms (
  id uuid primary key, host uuid not null references auth.users(id) on delete cascade,
  invite uuid not null unique default gen_random_uuid(),
  course text not null, lesson int not null, step int not null default 0,
  phase text not null default 'lobby' check(phase in ('lobby','teaching','open','closed','revealed','ended')),
  version int not null default 0, current_no int not null default 0,
  created_at timestamptz not null default now(), expires timestamptz not null default now()+interval '12 hours'
);
create index on edu_live.rooms(host,created_at desc);

create table edu_live.members (
  room uuid references edu_live.rooms on delete cascade, uid uuid not null,
  seat bigint generated always as identity, pulse text check(pulse in ('ok','slow','example')),
  primary key(room,uid)
);
create table edu_live.rounds (
  room uuid references edu_live.rooms on delete cascade, n int, lesson int not null,
  prompt text not null, choices jsonb not null, solution int, explanation text,
  last_seat bigint not null, eligible int not null, deadline timestamptz,
  primary key(room,n)
);
create table edu_live.answers (
  room uuid, n int, uid uuid, choice int not null, accepted_at timestamptz default clock_timestamp(),
  primary key(room,n,uid),
  foreign key(room,n) references edu_live.rounds on delete cascade,
  foreign key(room,uid) references edu_live.members on delete cascade
);

create table edu_live.questions (
  room uuid, id uuid, uid uuid not null, lesson int not null, body text not null,
  created_at timestamptz not null default clock_timestamp(),
  reply text, published boolean not null default false,
  primary key(room,id),
  foreign key(room,uid) references edu_live.members on delete cascade
);
create index on edu_live.questions(room,created_at desc);
alter table edu_live.questions enable row level security;
alter table edu_live.hosts enable row level security;
alter table edu_live.rooms enable row level security;
alter table edu_live.members enable row level security;
alter table edu_live.rounds enable row level security;
alter table edu_live.answers enable row level security;

create function edu_live.totals(q edu_live.rounds) returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object('eligible',q.eligible,'answered',count(*),
    'counts',(select jsonb_agg((select count(*) from edu_live.answers a
      where a.room=q.room and a.n=q.n and a.choice=i) order by i)
      from generate_series(0,jsonb_array_length(q.choices)-1) i))
  from edu_live.answers where room=q.room and n=q.n
$$;

-- Compare consecutive quizzes on the same lesson, only among people who answered both.
create function edu_live.comparison(q edu_live.rounds) returns jsonb
language sql stable set search_path='' as $$
  select case when count(*)>0 then jsonb_build_object('both',count(*),
    'before',count(*) filter(where a.choice=p.solution),
    'after',count(*) filter(where b.choice=q.solution)) end
  from edu_live.rounds p join edu_live.answers a on a.room=p.room and a.n=p.n
    join edu_live.answers b on b.room=a.room and b.uid=a.uid and b.n=q.n
  where p.room=q.room and p.n=q.n-1 and p.lesson=q.lesson
    and q.solution is not null and p.solution is not null
$$;

-- A role-specific projection is built on the server. The presentation window
-- receives exactly the public fields, even when authenticated as the host.
create function edu_live.snapshot(r edu_live.rooms, viewer uuid, mode text) returns jsonb
language plpgsql stable set search_path='' as $$
declare
  result jsonb; q edu_live.rounds; item jsonb; totals jsonb;
begin
  result := jsonb_build_object('id',r.id,'course',r.course,'lesson',r.lesson,'step',r.step,
    'phase',r.phase,'version',r.version,'now',clock_timestamp());
  if mode<>'present' then
    result := result || jsonb_build_object('questions',(
      select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'lesson',t.lesson,'body',t.body,
        'mine',t.uid=viewer,'reply',t.reply,'published',t.published) order by t.created_at desc),'[]'::jsonb)
      from edu_live.questions t where t.room=r.id and (mode='host' or t.uid=viewer or t.published)));
  end if;
  if mode='host' then
    result := result || jsonb_build_object('invite',r.invite,'signals',(
      select jsonb_build_object('total',count(*),'ok',count(*) filter(where pulse='ok'),
      'slow',count(*) filter(where pulse='slow'),'example',count(*) filter(where pulse='example'))
      from edu_live.members where room=r.id));
    if r.phase='ended' then
      result := result || jsonb_build_object('report',(
        select coalesce(jsonb_agg(jsonb_build_object('n',h.n,'lesson',h.lesson,'prompt',h.prompt,
        'choices',h.choices,'solution',h.solution,'stats',edu_live.totals(h),
        'pair',edu_live.comparison(h)) order by h.n),'[]'::jsonb)
        from edu_live.rounds h where h.room=r.id));
    end if;
  elsif mode='student' then
    result := result || jsonb_build_object('pulse',(select pulse from edu_live.members where room=r.id and uid=viewer));
  end if;
  if r.phase in ('open','closed','revealed') then
    select * into strict q from edu_live.rounds where room=r.id and n=r.current_no;
    item := jsonb_build_object('n',q.n,'prompt',q.prompt,'choices',q.choices,'deadline',q.deadline);
    if mode='student' then
      item := item || jsonb_build_object('eligible',(select seat<=q.last_seat from edu_live.members where room=r.id and uid=viewer),
        'mine',(select choice from edu_live.answers where room=r.id and n=q.n and uid=viewer));
    end if;
    if mode='host' or r.phase='revealed' then
      totals := edu_live.totals(q);
      item := item || jsonb_build_object('solution',q.solution,'explanation',q.explanation);
      if mode='host' or (totals->>'answered')::int>=5 then
        item := item || jsonb_build_object('stats',totals);
      end if;
      if mode='host' and r.phase<>'open' then
        item := item || jsonb_build_object('pair',edu_live.comparison(q));
      end if;
    end if;
    result := result || jsonb_build_object('question',item);
  end if;
  return result;
end $$;

create function edu_live.lesson_count(course text) returns int
language sql immutable as $$
  select case course when 'domain-storytelling-original' then 69 when 'design-patterns-original' then 54
    when 'ai-native-sdlc' then 54 when 'html-foundations' then 5 else 0 end
$$;

create function public.live_api(op text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  r edu_live.rooms; q edu_live.rounds; role_name text; is_host boolean;
  opt int; previous int; duration int; correct int; choices jsonb; target int;
  message text := btrim(args->>'prompt'); mode text := args->>'mode';
begin
  if actor is null then raise exception 'SIGN_IN'; end if;
  if length(args::text)>12000 then raise exception 'INVALID'; end if;
  select exists(select 1 from edu_live.hosts where uid=actor) into is_host;
  if op='list' then
    if not is_host then raise exception 'HOST_ONLY'; end if;
    return (select coalesce(jsonb_agg(x),'[]'::jsonb) from
      (select id,course,lesson,phase,created_at from edu_live.rooms where host=actor order by created_at desc limit 20) x);
  end if;
  if op='examples' then
    if not is_host then raise exception 'HOST_ONLY'; end if;
    return '[
      {"prompt":"매표원이 고객의 예약 내역을 확인합니다. 확인하는 액터는 누구인가요?",
       "choices":["고객","매표원","예약 내역","잘 모르겠음"],"solution":1,
       "explanation":"확인하는 주체가 매표원이고, 확인하는 대상은 예약 내역입니다."},
      {"prompt":"고객이 매표원에게 영화표를 보여 줍니다. 보여 주는 액터는 누구인가요?",
       "choices":["고객","매표원","영화표","잘 모르겠음"],"solution":0,
       "explanation":"영화표를 보여 주는 주체는 고객입니다. 동사에 따라 역할이 달라집니다."}
    ]'::jsonb;
  end if;
  if op='create' then
    if not is_host then raise exception 'HOST_ONLY'; end if;
    target := (args->>'lesson')::int;
    if not coalesce(target between 1 and edu_live.lesson_count(args->>'course'),false) then raise exception 'INVALID'; end if;
    insert into edu_live.rooms(id,host,course,lesson) values((args->>'id')::uuid,actor,args->>'course',target)
      on conflict(id) do nothing;
    return jsonb_build_object('id',(select id from edu_live.rooms where id=(args->>'id')::uuid and host=actor));
  end if;

  -- Serialize mutations with the close deadline. Keep the lock through the snapshot.
  if op='join' then
    select * into r from edu_live.rooms where invite=(args->>'invite')::uuid for update;
  else
    select * into r from edu_live.rooms where id=(args->>'id')::uuid for update;
  end if;
  if r.id is null then raise exception 'NOT_FOUND'; end if;
  if op='join' then
    if r.phase='ended' or clock_timestamp()>=r.expires then raise exception 'ENDED'; end if;
    if r.host=actor then raise exception 'USE_OTHER_BROWSER'; end if;
    insert into edu_live.members(room,uid) values(r.id,actor) on conflict do nothing;
    return jsonb_build_object('id',r.id);
  end if;

  if r.host=actor and is_host then
    role_name := case when mode='present' then 'present' when mode='host' then 'host' end;
  elsif mode='student' and exists(select 1 from edu_live.members where room=r.id and uid=actor) then
    role_name := 'student';
  end if;
  if role_name is null then raise exception 'FORBIDDEN'; end if;
  if r.current_no>0 then
    select * into q from edu_live.rounds where room=r.id and n=r.current_no;
  end if;
  if op='answer' and role_name='student' then
    opt := (args->>'choice')::int;
    select choice into previous from edu_live.answers where room=r.id and n=(args->>'n')::int and uid=actor;
    if found then
      if previous is distinct from opt then raise exception 'ALREADY_ANSWERED'; end if;
      return jsonb_build_object('accepted',true);
    end if;
  end if;
  if (r.phase<>'ended' and clock_timestamp()>=r.expires)
    or (r.phase='open' and clock_timestamp()>=q.deadline) then
    update edu_live.rooms set phase=case when clock_timestamp()>=expires then 'ended' else 'closed' end,
      version=version+1 where id=r.id returning * into r;
    if op<>'view' then return jsonb_build_object('error','EXPIRED'); end if;
  end if;
  if op='view' then return edu_live.snapshot(r,actor,role_name); end if;
  if op in ('ask','reply') then
    if r.phase in ('lobby','ended') then raise exception 'PHASE'; end if;
    if not coalesce(length(message) between 1 and 500,false) then raise exception 'INVALID'; end if;
    if op='ask' and role_name='student' then
      if (args->>'lesson')::int is distinct from r.lesson then raise exception 'STALE'; end if;
      if exists(select 1 from edu_live.questions where room=r.id and id=(args->>'qid')::uuid and uid=actor)
        then return '{}'::jsonb; end if;
      if (select count(*) from edu_live.questions where room=r.id and uid=actor and reply is null)>=3
        then raise exception 'WAIT_REPLY'; end if;
      insert into edu_live.questions(room,id,uid,lesson,body) values(r.id,(args->>'qid')::uuid,actor,r.lesson,message);
    elsif op='reply' and role_name='host' then
      update edu_live.questions set reply=message,published=coalesce((args->>'publish')::boolean,false)
        where room=r.id and id=(args->>'qid')::uuid and reply is null;
      if not found then raise exception 'STALE'; end if;
    else raise exception 'FORBIDDEN';
    end if;
    return '{}'::jsonb;
  end if;
  if role_name='student' then
    if op='answer' then
      if r.phase<>'open' or (args->>'n')::int is distinct from q.n then raise exception 'CLOSED'; end if;
      if not exists(select 1 from edu_live.members where room=r.id and uid=actor and seat<=q.last_seat)
        then raise exception 'OBSERVER'; end if;
      if not coalesce(opt between 0 and jsonb_array_length(q.choices)-1,false) then raise exception 'INVALID'; end if;
      insert into edu_live.answers(room,n,uid,choice) values(r.id,q.n,actor,opt);
      return jsonb_build_object('accepted',true);
    elsif op='signal' and r.phase not in ('lobby','ended') then
      if r.version is distinct from (args->>'version')::int then raise exception 'STALE'; end if;
      update edu_live.members set pulse=args->>'signal' where room=r.id and uid=actor;
      return '{}'::jsonb;
    end if;
    raise exception 'FORBIDDEN';
  end if;
  if role_name<>'host' then raise exception 'FORBIDDEN'; end if;
  if r.version is distinct from (args->>'version')::int then raise exception 'STALE'; end if;
  if op='start' and r.phase='lobby' then r.phase:='teaching';
  elsif op='move' and r.phase='teaching' then
    target := (args->>'lesson')::int;
    if not coalesce(target between 1 and edu_live.lesson_count(r.course),false) then raise exception 'INVALID'; end if;
    r.lesson:=target; r.step:=(args->>'step')::int;
    if r.step is null or r.step not between 0 and 100 then raise exception 'INVALID'; end if;
  elsif op='open' and r.phase='teaching' then
    choices:=args->'choices'; correct:=(args->>'solution')::int; duration:=coalesce((args->>'seconds')::int,0);
    if not coalesce(length(message) between 1 and 500,false) or jsonb_typeof(choices) is distinct from 'array'
      or jsonb_array_length(choices) not between 2 and 6
      or exists(select 1 from jsonb_array_elements(choices) v where jsonb_typeof(v)<>'string' or length(btrim(v#>>'{}')) not between 1 and 120)
      or (select count(distinct btrim(v)) from jsonb_array_elements_text(choices) v)<>jsonb_array_length(choices)
      or (correct is not null and correct not between 0 and jsonb_array_length(choices)-1)
      or duration not in (0,30,60,120,300) or length(args->>'explanation')>1000 then raise exception 'INVALID'; end if;
    r.current_no:=r.current_no+1; r.phase:='open';
    insert into edu_live.rounds(room,n,lesson,prompt,choices,solution,explanation,last_seat,eligible,deadline)
      select r.id,r.current_no,r.lesson,message,choices,correct,args->>'explanation',coalesce(max(seat),0),count(*),
        case when duration>0 then clock_timestamp()+make_interval(secs=>duration) end
      from edu_live.members where room=r.id;
  elsif op='close' and r.phase='open' then r.phase:='closed';
  elsif op='reveal' and r.phase='closed' then r.phase:='revealed';
  elsif op='resume' and r.phase in ('closed','revealed') then r.phase:='teaching';
  elsif op='end' and r.phase in ('lobby','teaching','closed','revealed') then r.phase:='ended';
  else raise exception 'PHASE'; end if;
  if op in ('move','open','resume') then update edu_live.members set pulse=null where room=r.id; end if;
  update edu_live.rooms set phase=r.phase,lesson=r.lesson,step=r.step,current_no=r.current_no,version=version+1
    where id=r.id returning * into r;
  return jsonb_build_object('version',r.version);
end $$;

revoke all on all tables in schema edu_live from public,anon,authenticated;
revoke execute on all functions in schema edu_live from public,anon,authenticated;
revoke execute on function public.live_api(text,jsonb) from public,anon;
grant execute on function public.live_api(text,jsonb) to authenticated;

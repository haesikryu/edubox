-- Short-lived WebRTC negotiation only. No media, recordings or public tables.
create table edu_live.speakers (
  room uuid primary key references edu_live.rooms(id) on delete cascade,
  stream uuid not null, until_at timestamptz not null
);
create table edu_live.calls (
  room uuid references edu_live.speakers(room) on delete cascade, uid uuid,
  call_id uuid not null, offer text, answer text, until_at timestamptz not null,
  primary key(room,uid), foreign key(room,uid) references edu_live.members on delete cascade
);
alter table edu_live.speakers enable row level security;
alter table edu_live.calls enable row level security;
revoke all on edu_live.speakers, edu_live.calls from public,anon,authenticated;

create function edu_live.stop_voice() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  delete from edu_live.speakers where room=new.id;
  return new;
end $$;
revoke execute on function edu_live.stop_voice() from public,anon,authenticated;
create trigger voice_end after update of phase on edu_live.rooms
  for each row when (new.phase='ended') execute function edu_live.stop_voice();

create function public.live_voice(op text, args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid(); rid uuid:=(args->>'id')::uuid;
  sid uuid:=(args->>'stream')::uuid; cid uuid:=(args->>'call')::uuid;
  owner_id uuid; seat_no bigint; active uuid; sdp text:=args->>'sdp';
  tick timestamptz:=clock_timestamp();
begin
  if actor is null then raise exception 'SIGN_IN'; end if;
  if octet_length(args::text)>20000 then raise exception 'INVALID'; end if;
  select host into owner_id from edu_live.rooms where id=rid
    and phase not in ('lobby','ended') and expires>tick for share;
  if not found then raise exception 'ENDED'; end if;
  if op in ('start','beat','answer','stop') then
    if actor<>owner_id or not exists(select from edu_live.hosts where uid=actor)
      then raise exception 'FORBIDDEN'; end if;
    if sid is null then raise exception 'INVALID'; end if;
    if op='stop' then
      delete from edu_live.speakers where room=rid and stream=sid;
      return '{}'::jsonb;
    end if;
    if op='start' then
      delete from edu_live.speakers where until_at<=tick or room=rid;
      insert into edu_live.speakers values(rid,sid,tick+interval '15 seconds');
      return '{}'::jsonb;
    end if;
    if op='beat' then
      update edu_live.speakers set until_at=tick+interval '15 seconds'
        where room=rid and stream=sid and until_at>tick;
      if not found then raise exception 'STALE'; end if;
      delete from edu_live.calls where room=rid and until_at<=tick;
      return jsonb_build_object('calls',(select coalesce(jsonb_agg(jsonb_build_object(
        'seat',m.seat,'call',c.call_id,'sdp',c.offer)),'[]'::jsonb)
        from edu_live.calls c join edu_live.members m using(room,uid)
        where c.room=rid and c.offer is not null and c.until_at>tick));
    end if;
  else
    select seat into seat_no from edu_live.members where room=rid and uid=actor;
    if not found then raise exception 'FORBIDDEN'; end if;
  end if;
  select stream into active from edu_live.speakers where room=rid and until_at>tick for share;
  if op='listen' then
    return jsonb_build_object('stream',active,'sdp',(select answer from edu_live.calls
      where room=rid and uid=actor and active=sid and call_id=cid and until_at>tick));
  end if;
  if active is null or active is distinct from sid then raise exception 'STALE'; end if;
  if op='ack' then
    delete from edu_live.calls where room=rid and uid=actor and call_id=cid;
  elsif cid is null or sdp is null or length(sdp) not between 10 and 16000 then
    raise exception 'INVALID';
  elsif op='offer' then
    insert into edu_live.calls values(rid,actor,cid,sdp,null,tick+interval '25 seconds')
      on conflict(room,uid) do update set call_id=excluded.call_id,offer=excluded.offer,
        answer=null,until_at=excluded.until_at;
  elsif op='answer' then
    update edu_live.calls c set answer=sdp,offer=null from edu_live.members m
      where c.room=rid and m.room=rid and c.uid=m.uid and m.seat=(args->>'seat')::bigint
        and c.call_id=cid and c.until_at>tick;
    if not found then raise exception 'STALE'; end if;
  else raise exception 'INVALID';
  end if;
  return '{}'::jsonb;
end $$;
revoke execute on function public.live_voice(text,jsonb) from public,anon;
grant execute on function public.live_voice(text,jsonb) to authenticated;

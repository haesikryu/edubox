-- Store edubox_livekit_url, edubox_livekit_key and edubox_livekit_secret only in Vault.
create extension if not exists pgcrypto with schema extensions;
alter table edu_live.rooms add column audio_mode text not null default 'direct'
  check (audio_mode in ('direct','livekit'));
alter table edu_live.members add column nickname text, add column joined_at timestamptz,
  add column last_seen timestamptz;
alter table edu_live.members alter column joined_at set default clock_timestamp();

create function edu_live.b64url(data bytea) returns text
language sql immutable set search_path='' as $$
  select translate(encode(data,'base64'),'+/='||chr(10),'-_')
$$;

-- Each mic session gets a different room. Only the verified owner can send audio.
create function edu_live.relay(rid uuid, sid uuid, probe boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  endpoint text; issuer text; secret text; speaking boolean; actor uuid:=auth.uid();
  payload text; stamp bigint:=floor(extract(epoch from clock_timestamp())); ready boolean;
begin
  if actor is null then raise exception 'SIGN_IN'; end if;
  if probe then
    if not exists(select from edu_live.hosts where uid=actor) then raise exception 'HOST_ONLY'; end if;
  else
    select r.host=actor and exists(select from edu_live.hosts where uid=actor) into speaking
      from edu_live.rooms r join edu_live.speakers s on s.room=r.id
      where r.id=rid and r.audio_mode='livekit' and s.stream=sid and s.until_at>clock_timestamp()
        and r.phase not in ('lobby','ended') and r.expires>clock_timestamp();
    if not found or (not speaking and not exists(select from edu_live.members where room=rid and uid=actor))
      then raise exception 'FORBIDDEN'; end if;
  end if;
  select max(decrypted_secret) filter(where name='edubox_livekit_url'),
    max(decrypted_secret) filter(where name='edubox_livekit_key'),
    max(decrypted_secret) filter(where name='edubox_livekit_secret')
    into endpoint, issuer, secret from vault.decrypted_secrets
    where name in ('edubox_livekit_url','edubox_livekit_key','edubox_livekit_secret');
  ready:=coalesce((endpoint ~ '^wss://[a-zA-Z0-9.-]+(:[0-9]+)?/?$' or endpoint='ws://127.0.0.1:7880')
    and length(issuer)>0 and length(secret)>0,false);
  if probe then return jsonb_build_object('ready',ready); end if;
  if not ready then raise exception 'RELAY_CONFIG'; end if;
  payload:='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' || edu_live.b64url(convert_to(jsonb_build_object(
    'iss',issuer,'sub',case when speaking then 'instructor' else
      edu_live.b64url(extensions.hmac(sid::text||actor::text,secret,'sha256')) end,
    'iat',stamp,'nbf',stamp-10,'exp',stamp+90,
    'video',jsonb_build_object('roomJoin',true,'room','edubox-'||rid||'-'||sid,
      'canPublish',speaking,'canSubscribe',not speaking,'canPublishData',false,
      'canPublishSources',case when speaking then '["microphone"]'::jsonb else '[]'::jsonb end)
  )::text,'UTF8'));
  return jsonb_build_object('url',endpoint,'token',payload||'.'||edu_live.b64url(extensions.hmac(payload,secret,'sha256')));
end $$;
revoke execute on function edu_live.b64url(bytea),edu_live.relay(uuid,uuid,boolean) from public,anon,authenticated;

-- Preserve 002's authorization, question handling and FOR UPDATE room lock.
alter function public.live_api(text,jsonb) set schema edu_live;
revoke execute on function edu_live.live_api(text,jsonb) from public,anon,authenticated;
create function public.live_api(op text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid(); rid uuid; result jsonb; transport text; label text;
  already_exists boolean; attendees jsonb; state text;
begin
  if actor is null then raise exception 'SIGN_IN'; end if;
  if length(args::text)>12000 then raise exception 'INVALID'; end if;
  if op='relay_config' then return edu_live.relay(null,null,true); end if;
  if op='relay_token' then return edu_live.relay((args->>'id')::uuid,(args->>'stream')::uuid,false); end if;
  if op='create' then
    rid:=(args->>'id')::uuid;
    transport:=coalesce(args->>'audio','direct');
    if transport not in ('direct','livekit') then raise exception 'INVALID'; end if;
    if transport='livekit' and not (edu_live.relay(null,null,true)->>'ready')::boolean
      then raise exception 'RELAY_CONFIG'; end if;
    perform pg_advisory_xact_lock(hashtextextended(rid::text,0));
    already_exists:=exists(select from edu_live.rooms where id=rid);
  end if;
  result:=edu_live.live_api(op,args);
  if op='create' and not already_exists and transport='livekit' then
    update edu_live.rooms set audio_mode=transport where id=rid and host=actor;
  elsif op='join' then
    rid:=(result->>'id')::uuid;
    select audio_mode into transport from edu_live.rooms where id=rid;
    if transport='livekit' and (select count(*) from edu_live.members where room=rid)>80
      then raise exception 'ROOM_FULL'; end if;
    label:=nullif(btrim(args->>'nickname'),'');
    if length(label)>24 or label ~ '[[:cntrl:]]' then raise exception 'NICKNAME'; end if;
    update edu_live.members set nickname=coalesce(label,nickname), last_seen=clock_timestamp()
      where room=rid and uid=actor;
  elsif op='view' then
    rid:=(result->>'id')::uuid;
    state:=result->>'phase';
    select audio_mode into transport from edu_live.rooms where id=rid;
    result:=result||jsonb_build_object('audio',transport);
    if args->>'mode'='student' and state<>'ended' then
      update edu_live.members set last_seen=clock_timestamp()
        where room=rid and uid=actor and (last_seen is null or last_seen<clock_timestamp()-interval '8 seconds');
      if transport='livekit' then
        result:=result||jsonb_build_object('stream',(select stream from edu_live.speakers
          where room=rid and until_at>clock_timestamp()));
      end if;
    elsif args->>'mode'='host' then
      select coalesce(jsonb_agg(jsonb_build_object(
        'name',m.nickname,'joined',m.joined_at,'seen',m.last_seen,
        'online',state<>'ended' and coalesce(m.last_seen>clock_timestamp()-interval '45 seconds',false),
        'response',case when state in ('open','closed','revealed') then
          case when m.seat>q.last_seat then 'observer' when a.uid is null then 'waiting' else 'sent' end end
      ) order by m.seat),'[]'::jsonb) into attendees
      from edu_live.members m left join edu_live.rounds q on q.room=m.room and q.n=(result#>>'{question,n}')::int
      left join edu_live.answers a on a.room=m.room and a.n=q.n and a.uid=m.uid where m.room=rid;
      result:=result||jsonb_build_object('attendees',attendees);
    end if;
  end if;
  return result;
end $$;
revoke execute on function public.live_api(text,jsonb) from public,anon;
grant execute on function public.live_api(text,jsonb) to authenticated;

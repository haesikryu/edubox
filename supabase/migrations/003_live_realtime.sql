-- Enable private Broadcast in Supabase. Only a version hint is sent.
create function edu_live.can_listen(topic text) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from edu_live.rooms r where 'live:'||r.id::text=topic
   and (r.host=auth.uid() or exists(select 1 from edu_live.members m where m.room=r.id and m.uid=auth.uid())))
$$;
revoke execute on function edu_live.can_listen(text) from public,anon;
grant usage on schema edu_live to authenticated;
grant execute on function edu_live.can_listen(text) to authenticated;
create policy edubox_receive on realtime.messages for select to authenticated
 using (extension='broadcast' and edu_live.can_listen((select realtime.topic())));

create function edu_live.notify() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform realtime.send(jsonb_build_object('version',new.version),'live.changed','live:'||new.id::text,true);
  return new;
exception when others then
  raise warning 'Live broadcast unavailable, using polling';
  return new;
end $$;
create trigger edubox_version after update of version on edu_live.rooms
for each row execute function edu_live.notify();

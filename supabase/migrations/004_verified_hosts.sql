-- Operator-managed list. Do not put personal email addresses in source control.
create table edu_live.host_emails (
  email text primary key check (email = lower(btrim(email)) and email <> '')
);
alter table edu_live.host_emails enable row level security;
revoke all on edu_live.host_emails from public,anon,authenticated;

-- Resolve the authenticated account on the server, not from browser input or metadata.
create function public.activate_live_host() returns boolean
language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null then return false; end if;
  insert into edu_live.hosts(uid)
    select u.id from auth.users u
    join edu_live.host_emails e on e.email=lower(u.email)
    where u.id=actor and u.email_confirmed_at is not null and u.is_anonymous is false
    on conflict do nothing;
  return exists(select 1 from edu_live.hosts where uid=actor);
end $$;
revoke execute on function public.activate_live_host() from public,anon;
grant execute on function public.activate_live_host() to authenticated;

-- Changing an email address invalidates the old host role.
create function edu_live.forget_host() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  delete from edu_live.hosts where uid=old.id;
  return new;
end $$;
revoke execute on function edu_live.forget_host() from public,anon,authenticated;
create trigger edu_live_email_change after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function edu_live.forget_host();

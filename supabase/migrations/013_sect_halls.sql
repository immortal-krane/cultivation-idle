-- Ascendant Dao: sects that players run together (2026-11-07). Release 1: founding, joining by an
-- invite code or from the list of open sects, leaving, removing a member, and the roster.
--
-- One sect to an account, as one friend code is (006). The founder is a member too, so a sect holds
-- twenty in all. Nothing reads or writes these tables directly: every call is one of the functions
-- below, which check who is asking. The invite code is shown only to the founder; an open sect is
-- joined from the list without one. `hidden` is the owner's, set from the dashboard: a hidden sect
-- leaves the list and cannot be joined.
--
-- Run this whenever you like: until it is run the Sects tab says sect halls are not open yet, and
-- everything else carries on. Safe to run more than once.

create table if not exists public.sect_halls (
  id           uuid        primary key references auth.users (id) on delete cascade,
  name         text        not null check (char_length(name) between 1 and 30 and name !~ '[[:cntrl:]]'),
  motto        text        not null default '' check (char_length(motto) <= 80 and motto !~ '[[:cntrl:]]'),
  founder_name text        not null check (char_length(founder_name) between 1 and 24 and founder_name !~ '[[:cntrl:]]'),
  realm        smallint    not null default 0 check (realm between 0 and 41),
  is_open      boolean     not null default true,
  code         text        not null unique check (code ~ '^[A-Z2-9]{8}$'),
  hidden       boolean     not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.sect_hall_members (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  hall_id    uuid        not null references public.sect_halls (id) on delete cascade,
  name       text        not null check (char_length(name) between 1 and 24 and name !~ '[[:cntrl:]]'),
  realm      smallint    not null default 0 check (realm between 0 and 41),
  joined_at  timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sect_hall_members_hall on public.sect_hall_members (hall_id);

alter table public.sect_halls enable row level security;
alter table public.sect_hall_members enable row level security;
revoke all on public.sect_halls, public.sect_hall_members from anon, authenticated;

-- A sect holds this many, founder included.
create or replace function public.sect_hall_size()
returns int language sql immutable set search_path = '' as $$ select 20 $$;

create or replace function public.new_hall_code()
returns text language plpgsql volatile set search_path = '' as $$
declare
  letters text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  made text := '';
begin
  for i in 1..8 loop
    made := made || substr(letters, 1 + floor(random() * length(letters))::int, 1);
  end loop;
  return made;
end;
$$;

-- Found a sect hall. Returns its invite code.
create or replace function public.found_sect_hall(hall_name text, founder text, founder_realm int, hall_motto text, open_to_all boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  made text;
  tries int := 0;
begin
  if me is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.sect_hall_members where user_id = me) then raise exception 'already in a sect'; end if;
  loop
    made := public.new_hall_code();
    begin
      insert into public.sect_halls (id, name, motto, founder_name, realm, is_open, code)
        values (me, left(trim(hall_name), 30), left(trim(coalesce(hall_motto, '')), 80), left(trim(founder), 24), greatest(0, least(41, founder_realm)), open_to_all, made);
      exit;
    exception when unique_violation then
      if exists (select 1 from public.sect_halls where id = me) then raise exception 'already in a sect'; end if;
      tries := tries + 1;
      if tries > 10 then raise exception 'could not make a code'; end if;
    end;
  end loop;
  insert into public.sect_hall_members (user_id, hall_id, name, realm) values (me, me, left(trim(founder), 24), greatest(0, least(41, founder_realm)));
  return made;
end;
$$;

-- The founder changes the name, the motto, or whether anyone may join from the list.
create or replace function public.update_sect_hall(hall_name text, hall_motto text, open_to_all boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  update public.sect_halls
    set name = left(trim(hall_name), 30), motto = left(trim(coalesce(hall_motto, '')), 80), is_open = open_to_all, updated_at = now()
    where id = me;
  if not found then raise exception 'not a founder'; end if;
end;
$$;

-- The founder's invite code, and a fresh one when the old has gone too far.
create or replace function public.sect_hall_code(fresh boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  made text;
begin
  if me is null then raise exception 'not signed in'; end if;
  if not fresh then
    select code into made from public.sect_halls where id = me;
    if made is null then raise exception 'not a founder'; end if;
    return made;
  end if;
  for i in 1..10 loop
    made := public.new_hall_code();
    begin
      update public.sect_halls set code = made, updated_at = now() where id = me;
      if not found then raise exception 'not a founder'; end if;
      return made;
    exception when unique_violation then
      null;
    end;
  end loop;
  raise exception 'could not make a code';
end;
$$;

-- Join a sect: by its invite code, or, with no code, an open sect by its id. Returns the sect's name.
create or replace function public.join_sect_hall(invite text, hall uuid, member_name text, member_realm int)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  target public.sect_halls%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.sect_hall_members where user_id = me) then raise exception 'already in a sect'; end if;
  if coalesce(trim(invite), '') <> '' then
    select * into target from public.sect_halls where code = upper(trim(invite)) for update;
    if target.id is null then raise exception 'no such code'; end if;
  else
    select * into target from public.sect_halls where id = hall for update;
    if target.id is null then raise exception 'no such sect'; end if;
    if not target.is_open then raise exception 'not open'; end if;
  end if;
  if target.hidden then raise exception 'no such sect'; end if;
  if (select count(*) from public.sect_hall_members where hall_id = target.id) >= public.sect_hall_size() then raise exception 'sect is full'; end if;
  insert into public.sect_hall_members (user_id, hall_id, name, realm) values (me, target.id, left(trim(member_name), 24), greatest(0, least(41, member_realm)));
  return target.name;
end;
$$;

-- Leave your sect. A founder cannot leave it: they disband it instead.
create or replace function public.leave_sect_hall()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.sect_halls where id = me) then raise exception 'founder must disband'; end if;
  delete from public.sect_hall_members where user_id = me;
end;
$$;

-- The founder disbands the sect: everyone in it is let go.
create or replace function public.disband_sect_hall()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from public.sect_halls where id = me;
  if not found then raise exception 'not a founder'; end if;
end;
$$;

-- The founder sends a member away.
create or replace function public.remove_sect_hall_member(member uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if member = me then raise exception 'founder must disband'; end if;
  delete from public.sect_hall_members where user_id = member and hall_id = me;
  if not found then raise exception 'not a member'; end if;
end;
$$;

-- Keep your name and realm current in your sect (called now and then from the game).
create or replace function public.touch_sect_hall(member_name text, member_realm int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  update public.sect_hall_members set name = left(trim(member_name), 24), realm = greatest(0, least(41, member_realm)), updated_at = now() where user_id = me;
  update public.sect_halls set founder_name = left(trim(member_name), 24), realm = greatest(0, least(41, member_realm)), updated_at = now() where id = me;
end;
$$;

-- Your sect and everyone in it, or null when you are in none. Member ids are for the founder's
-- "send away"; nothing else about any account is shown.
create or replace function public.my_sect_hall()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid;
begin
  if me is null then raise exception 'not signed in'; end if;
  select hall_id into hall from public.sect_hall_members where user_id = me;
  if hall is null then return null; end if;
  return (
    select json_build_object(
      'id', h.id, 'name', h.name, 'motto', h.motto, 'founder_name', h.founder_name, 'realm', h.realm,
      'is_open', h.is_open, 'created_at', h.created_at, 'mine', h.id = me, 'size', public.sect_hall_size(),
      'members', (
        select coalesce(json_agg(json_build_object('id', m.user_id, 'name', m.name, 'realm', m.realm, 'joined_at', m.joined_at, 'founder', m.user_id = h.id, 'me', m.user_id = me) order by m.user_id = h.id desc, m.realm desc, m.joined_at), '[]'::json)
        from public.sect_hall_members m where m.hall_id = h.id
      )
    )
    from public.sect_halls h where h.id = hall
  );
end;
$$;

-- The open sects anyone may join, largest and strongest first.
create or replace function public.open_sect_halls()
returns table (id uuid, name text, motto text, founder_name text, realm smallint, members int)
language sql
stable
security definer
set search_path = ''
as $$
  select h.id, h.name, h.motto, h.founder_name, h.realm, (select count(*)::int from public.sect_hall_members m where m.hall_id = h.id)
  from public.sect_halls h
  where h.is_open and not h.hidden
  order by 6 desc, h.realm desc, h.created_at
  limit 60;
$$;

revoke all on function public.new_hall_code(), public.sect_hall_size() from public, anon, authenticated;
revoke all on function public.found_sect_hall(text, text, int, text, boolean), public.update_sect_hall(text, text, boolean), public.sect_hall_code(boolean),
  public.join_sect_hall(text, uuid, text, int), public.leave_sect_hall(), public.disband_sect_hall(), public.remove_sect_hall_member(uuid),
  public.touch_sect_hall(text, int), public.my_sect_hall(), public.open_sect_halls() from public, anon;
grant execute on function public.found_sect_hall(text, text, int, text, boolean), public.update_sect_hall(text, text, boolean), public.sect_hall_code(boolean),
  public.join_sect_hall(text, uuid, text, int), public.leave_sect_hall(), public.disband_sect_hall(), public.remove_sect_hall_member(uuid),
  public.touch_sect_hall(text, int), public.my_sect_hall(), public.open_sect_halls() to authenticated;

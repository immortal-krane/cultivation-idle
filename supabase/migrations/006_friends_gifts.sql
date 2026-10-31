-- Ascendant Dao — friends and gifts (roadmap stage 9, second release).
--
-- Every account has a friend code. Give yours to someone, they enter it, you accept, and you are
-- friends. Friends may send each other one gift a day.
--
-- A gift on the server is only its KIND (a red envelope, a pill, a feast, beast feed, a letter):
-- what is inside is decided by the game when it is opened, from the receiver's own realm
-- (src/engine/systems/gifts.ts). Nothing of value travels between accounts, so nothing here can
-- move wealth from one account to another, however many accounts someone makes.
--
-- Nothing in these tables is read or written directly by players: every step is one of the
-- functions below, each of which checks who is calling (auth.uid()) and what they may do. They run
-- as their owner (SECURITY DEFINER) so they can see both sides of a friendship, with an empty
-- search_path, and only signed-in players may call them.
--
-- Safe to run more than once.

create table if not exists public.friend_codes (
  user_id     uuid        primary key references auth.users (id) on delete cascade,
  code        text        not null unique check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  name        text        not null check (char_length(name) between 1 and 24 and name !~ '[[:cntrl:]]'),
  created_at  timestamptz not null default now()
);

create table if not exists public.friend_requests (
  from_id     uuid        not null references auth.users (id) on delete cascade,
  to_id       uuid        not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (from_id, to_id),
  check (from_id <> to_id)
);

create table if not exists public.friends (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  friend_id   uuid        not null references auth.users (id) on delete cascade,
  since       timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table if not exists public.gifts (
  id          bigint      generated always as identity primary key,
  from_id     uuid        not null references auth.users (id) on delete cascade,
  to_id       uuid        not null references auth.users (id) on delete cascade,
  kind        text        not null check (kind in ('envelope', 'pill', 'feast', 'feed', 'letter')),
  line        smallint    not null default 0 check (line between 0 and 31),
  sent_on     date        not null default current_date,
  claimed     boolean     not null default false,
  created_at  timestamptz not null default now(),
  check (from_id <> to_id)
);

-- One gift a day from each friend to each friend.
create unique index if not exists gifts_one_a_day on public.gifts (from_id, to_id, sent_on);
create index if not exists gifts_waiting on public.gifts (to_id) where not claimed;

alter table public.friend_codes enable row level security;
alter table public.friend_requests enable row level security;
alter table public.friends enable row level security;
alter table public.gifts enable row level security;

-- No direct access at all: the functions below are the only way in.
revoke all on public.friend_codes, public.friend_requests, public.friends, public.gifts from anon, authenticated;

-- Your friend code, made the first time you ask, with the name your friends see.
create or replace function public.my_friend_code(display_name text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found text;
  letters text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  tries int := 0;
begin
  if me is null then raise exception 'not signed in'; end if;
  select code into found from public.friend_codes where user_id = me;
  if found is not null then
    update public.friend_codes set name = left(display_name, 24) where user_id = me;
    return found;
  end if;
  loop
    found := '';
    for i in 1..8 loop
      found := found || substr(letters, 1 + floor(random() * length(letters))::int, 1);
    end loop;
    begin
      insert into public.friend_codes (user_id, code, name) values (me, found, left(display_name, 24));
      return found;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 10 then raise exception 'could not make a code'; end if;
    end;
  end loop;
end;
$$;

-- Ask the owner of a code to be your friend. Returns their name.
create or replace function public.request_friend(friend_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  them uuid;
  them_name text;
begin
  if me is null then raise exception 'not signed in'; end if;
  select user_id, name into them, them_name from public.friend_codes where code = upper(trim(friend_code));
  if them is null then raise exception 'no such code'; end if;
  if them = me then raise exception 'that is your own code'; end if;
  if exists (select 1 from public.friends where user_id = me and friend_id = them) then raise exception 'already friends'; end if;
  -- Asked by each other: that is a yes from both.
  if exists (select 1 from public.friend_requests where from_id = them and to_id = me) then
    delete from public.friend_requests where from_id = them and to_id = me;
    insert into public.friends (user_id, friend_id) values (me, them), (them, me) on conflict do nothing;
    return them_name;
  end if;
  if (select count(*) from public.friend_requests where from_id = me) >= 50 then raise exception 'too many waiting'; end if;
  insert into public.friend_requests (from_id, to_id) values (me, them) on conflict do nothing;
  return them_name;
end;
$$;

-- Accept or turn down a request made to you.
create or replace function public.answer_friend(requester uuid, accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from public.friend_requests where from_id = requester and to_id = me;
  if not found then raise exception 'no such request'; end if;
  if accept then
    if (select count(*) from public.friends where user_id = me) >= 100 then raise exception 'too many friends'; end if;
    insert into public.friends (user_id, friend_id) values (me, requester), (requester, me) on conflict do nothing;
  end if;
end;
$$;

-- Stop being friends, both ways.
create or replace function public.remove_friend(friend uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from public.friends where (user_id = me and friend_id = friend) or (user_id = friend and friend_id = me);
end;
$$;

-- Your friends, the requests waiting on you, and whether you have sent each friend a gift today.
create or replace function public.my_friends()
returns table (id uuid, name text, since timestamptz, gifted_today boolean, waiting boolean)
language sql
security definer
set search_path = ''
as $$
  select f.friend_id, c.name, f.since,
         exists (select 1 from public.gifts g where g.from_id = auth.uid() and g.to_id = f.friend_id and g.sent_on = current_date),
         false
  from public.friends f join public.friend_codes c on c.user_id = f.friend_id
  where f.user_id = auth.uid()
  union all
  select r.from_id, c.name, r.created_at, false, true
  from public.friend_requests r join public.friend_codes c on c.user_id = r.from_id
  where r.to_id = auth.uid()
  order by 5 desc, 2;
$$;

-- Send a friend today's gift.
create or replace function public.send_gift(friend uuid, gift_kind text, gift_line smallint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.friends where user_id = me and friend_id = friend) then raise exception 'not friends'; end if;
  insert into public.gifts (from_id, to_id, kind, line) values (me, friend, gift_kind, gift_line);
exception when unique_violation then
  raise exception 'already sent today';
end;
$$;

-- The gifts waiting for you, with who sent them.
create or replace function public.my_gifts()
returns table (id bigint, from_name text, kind text, line smallint, sent_on date)
language sql
security definer
set search_path = ''
as $$
  select g.id, coalesce(c.name, 'A friend'), g.kind, g.line, g.sent_on
  from public.gifts g left join public.friend_codes c on c.user_id = g.from_id
  where g.to_id = auth.uid() and not g.claimed
  order by g.created_at
  limit 50;
$$;

-- Open a gift: true the first time, false if it was already opened (so it is only ever opened once).
create or replace function public.open_gift(gift_id bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  k text;
begin
  if me is null then raise exception 'not signed in'; end if;
  update public.gifts set claimed = true where id = gift_id and to_id = me and not claimed returning kind into k;
  return k;
end;
$$;

-- Only signed-in players may call them.
revoke execute on function public.my_friend_code(text), public.request_friend(text), public.answer_friend(uuid, boolean),
  public.remove_friend(uuid), public.my_friends(), public.send_gift(uuid, text, smallint), public.my_gifts(), public.open_gift(bigint)
  from public, anon;
grant execute on function public.my_friend_code(text), public.request_friend(text), public.answer_friend(uuid, boolean),
  public.remove_friend(uuid), public.my_friends(), public.send_gift(uuid, text, smallint), public.my_gifts(), public.open_gift(bigint)
  to authenticated;

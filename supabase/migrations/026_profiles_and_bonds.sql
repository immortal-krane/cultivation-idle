-- Ascendant Dao: profile cards and friendship ranks (2026-11-24).
--
-- Two things, both shown and nothing more. Neither gives a bonus, a reward or any power.
--
-- 1. Friendship ranks. Two friends hold a rank, from Acquaintance to Best Friend, worked out here
--    from what the database already records and one person cannot raise alone: the days since you
--    became friends (friends.since) and the gifts each of you has sent that the OTHER has opened
--    (gifts.claimed), both ways. The thresholds are in public.bond_rank() below and in
--    src/data/bonds.ts; a test checks they agree. my_friends() is unchanged.
--
-- 2. Profile cards, with no free text. A card is a name and title (already public), realm and stage,
--    race, path, the number of achievements, the fields a portrait is drawn from (element,
--    alignment, gender, and the name) and a status as a NUMBER into the game's fixed list
--    (src/data/profileStatus.ts). The database takes numbers and short fixed words only, and
--    refuses anything else. The bio a player writes stays on their device.
--      * On the Heavenly Ranking: four new columns on public.cultivators, written by the same
--        publish path as the rest of the row, so only players who joined the ranking show a card.
--      * For friends who are not on the ranking: a small public.profiles table, written only by its
--        owner through publish_profile(), read only by that player and their friends through
--        friend_profile(). Nobody reads the table directly.
--
-- Run this after 025. The game works without it: until it has run, ranks and cards are simply not
-- shown. Safe to run more than once.

-- == The ranking's card fields ==================================================================

alter table public.cultivators add column if not exists element   text;
alter table public.cultivators add column if not exists alignment text;
alter table public.cultivators add column if not exists gender    text;
alter table public.cultivators add column if not exists status    smallint;

alter table public.cultivators drop constraint if exists cultivators_card_element;
alter table public.cultivators add constraint cultivators_card_element
  check (element is null or element in ('metal', 'wood', 'water', 'fire', 'earth'));
alter table public.cultivators drop constraint if exists cultivators_card_alignment;
alter table public.cultivators add constraint cultivators_card_alignment
  check (alignment is null or alignment in ('righteous', 'neutral', 'demonic'));
alter table public.cultivators drop constraint if exists cultivators_card_gender;
alter table public.cultivators add constraint cultivators_card_gender
  check (gender is null or gender in ('male', 'female'));
-- A line from the game's fixed list. It has 20 today and only grows at the end; room for 64.
alter table public.cultivators drop constraint if exists cultivators_card_status;
alter table public.cultivators add constraint cultivators_card_status
  check (status is null or status between 0 and 63);

grant insert (element, alignment, gender, status) on public.cultivators to authenticated;
grant update (element, alignment, gender, status) on public.cultivators to authenticated;

-- == Profile cards for friends ==================================================================

create table if not exists public.profiles (
  user_id       uuid        primary key references auth.users (id) on delete cascade,
  title         text                 check (title is null or (char_length(title) <= 40 and title !~ '[[:cntrl:]]')),
  realm         smallint    not null check (realm between 0 and 99),
  stage         smallint    not null check (stage between 0 and 9),
  race          text        not null check (race in ('human', 'demon', 'divine', 'fox')),
  path          text        not null check (path ~ '^[a-zA-Z0-9_]{1,24}$'),
  achievements  smallint    not null check (achievements between 0 and 1000),
  element       text                 check (element is null or element in ('metal', 'wood', 'water', 'fire', 'earth')),
  alignment     text        not null check (alignment in ('righteous', 'neutral', 'demonic')),
  gender        text                 check (gender is null or gender in ('male', 'female')),
  status        smallint             check (status is null or status between 0 and 63),
  updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- No direct access at all, as with the friends tables (006): the functions below are the only way in.
revoke all on public.profiles from anon, authenticated;

-- Put your own card up, or bring it up to date. Only ever your own row (auth.uid()); numbers and
-- fixed words only, and anything outside them is refused.
create or replace function public.publish_profile(
  p_title text, p_realm int, p_stage int, p_race text, p_path text, p_achievements int,
  p_element text, p_alignment text, p_gender text, p_status int
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if p_realm is null or p_realm not between 0 and 99
     or p_stage is null or p_stage not between 0 and 9
     or p_achievements is null or p_achievements not between 0 and 1000
     or p_race is null or p_race not in ('human', 'demon', 'divine', 'fox')
     or p_path is null or p_path !~ '^[a-zA-Z0-9_]{1,24}$'
     or (p_element is not null and p_element not in ('metal', 'wood', 'water', 'fire', 'earth'))
     or p_alignment is null or p_alignment not in ('righteous', 'neutral', 'demonic')
     or (p_gender is not null and p_gender not in ('male', 'female'))
     or (p_status is not null and p_status not between 0 and 63)
     or (p_title is not null and (char_length(p_title) > 40 or p_title ~ '[[:cntrl:]]'))
  then raise exception 'bad profile'; end if;

  insert into public.profiles as pr (user_id, title, realm, stage, race, path, achievements, element, alignment, gender, status)
    values (me, p_title, p_realm, p_stage, p_race, p_path,
            -- No more than the game has (migration 025), as on the ranking: held, not refused.
            least(p_achievements, public.ranking_achievement_ceiling(p_realm, 6)),
            p_element, p_alignment, p_gender, p_status)
  on conflict (user_id) do update set
    title = excluded.title, realm = excluded.realm, stage = excluded.stage, race = excluded.race, path = excluded.path,
    achievements = excluded.achievements, element = excluded.element, alignment = excluded.alignment,
    gender = excluded.gender, status = excluded.status, updated_at = now();
end;
$$;

-- A friend's card (or your own). Nothing for anyone who is not your friend, and nothing if they
-- have not put a card up yet. Their name is the one friends already see (006).
create or replace function public.friend_profile(friend uuid)
returns table (name text, title text, realm smallint, stage smallint, race text, path text, achievements smallint,
               element text, alignment text, gender text, status smallint)
language sql
stable
security definer
set search_path = ''
as $$
  select c.name, p.title, p.realm, p.stage, p.race, p.path, p.achievements, p.element, p.alignment, p.gender, p.status
  from public.profiles p
  join public.friend_codes c on c.user_id = p.user_id
  where p.user_id = friend
    and auth.uid() is not null
    and (friend = auth.uid()
         or exists (select 1 from public.friends f where f.user_id = auth.uid() and f.friend_id = friend));
$$;

-- == Friendship ranks ===========================================================================

-- The rank two friends hold, 0 to 4 (Acquaintance, Companion on the Road, Trusted Friend, Sworn
-- Friend, Best Friend). Mirrored by BOND_RANKS in src/data/bonds.ts: change both together.
create or replace function public.bond_rank(days int, given int, received int)
returns smallint
language sql
immutable
set search_path = ''
as $$
  select (case
    when days >= 120 and least(given, received) >= 40 then 4
    when days >= 45 and least(given, received) >= 15 then 3
    when days >= 14 and least(given, received) >= 5 then 2
    when days >= 3 and least(given, received) >= 1 then 1
    else 0
  end)::smallint;
$$;

-- Your friends' ranks with you. A gift counts once the person it was sent to has opened it, so it
-- takes both of you, and the days cannot be hurried. Only your own friendships (auth.uid()).
create or replace function public.my_friend_bonds()
returns table (friend_id uuid, rank smallint, days int, gifts_given int, gifts_received int)
language sql
stable
security definer
set search_path = ''
as $$
  select t.friend_id, public.bond_rank(t.days, t.given, t.received), t.days, t.given, t.received
  from (
    select f.friend_id,
      greatest(0, floor(extract(epoch from now() - f.since) / 86400))::int as days,
      (select count(*) from public.gifts g where g.from_id = f.user_id and g.to_id = f.friend_id and g.claimed)::int as given,
      (select count(*) from public.gifts g where g.from_id = f.friend_id and g.to_id = f.user_id and g.claimed)::int as received
    from public.friends f
    where f.user_id = auth.uid()
  ) t;
$$;

-- Only signed-in players may call them. bond_rank is internal: the functions above run as their
-- owner and may call it.
revoke execute on function public.publish_profile(text, int, int, text, text, int, text, text, text, int),
  public.friend_profile(uuid), public.my_friend_bonds(), public.bond_rank(int, int, int) from public, anon, authenticated;
grant execute on function public.publish_profile(text, int, int, text, text, int, text, text, text, int),
  public.friend_profile(uuid), public.my_friend_bonds() to authenticated;

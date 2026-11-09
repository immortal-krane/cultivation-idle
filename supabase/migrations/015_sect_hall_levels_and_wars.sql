-- Ascendant Dao: sect halls, releases 2 and 3 (2026-11-09). Daily gifts, sect levels, a weekly sect
-- goal, and sect-against-sect wars.
--
-- Every number that matters is decided here, never by the game: how many gifts a day, what a strike
-- is worth, who fights whom. A war's points depend a little on realm and mostly on turning up, so a
-- small member's strike counts for nearly what the strongest's does.
--
-- A week runs Monday to Sunday, UTC. War entries are made for the week after, so the pairings are
-- settled before a week begins and cannot shift during it. Entries keep the sect's name and do not
-- depend on the sect still existing, so a sect disbanded mid-war does not reshuffle anyone else's.
--
-- Run after 013. Until it is run the game shows the halls as they were. Safe to run more than once.

alter table public.sect_halls add column if not exists xp bigint not null default 0;

alter table public.sect_hall_members add column if not exists week text not null default '';
alter table public.sect_hall_members add column if not exists week_gifts int not null default 0;
alter table public.sect_hall_members add column if not exists week_strikes int not null default 0;

-- Keyed by account and not by membership: leaving and rejoining does not refill the day's gifts.
create table if not exists public.sect_hall_ledger (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  gift_day        date,
  gifts_today     int  not null default 0,
  strike_day      date,
  goal_claimed    text not null default '',
  war_claimed     text not null default ''
);

create table if not exists public.sect_hall_weeks (
  hall_id    uuid not null,
  week       text not null,
  gifts      int  not null default 0,
  war_points int  not null default 0,
  goal_paid  boolean not null default false,
  primary key (hall_id, week)
);

create table if not exists public.sect_hall_wars (
  hall_id   uuid not null,
  week      text not null,
  hall_name text not null,
  xp_at     bigint not null default 0,
  settled   boolean not null default false,
  primary key (hall_id, week)
);
create index if not exists sect_hall_wars_week on public.sect_hall_wars (week, xp_at desc, hall_id);

alter table public.sect_hall_ledger enable row level security;
alter table public.sect_hall_weeks enable row level security;
alter table public.sect_hall_wars enable row level security;
revoke all on public.sect_hall_ledger, public.sect_hall_weeks, public.sect_hall_wars from anon, authenticated;

-- Numbers shared with the game (src/data/sectHalls.ts). Change both together.
create or replace function public.sect_gifts_a_day() returns int language sql immutable set search_path = '' as $$ select 3 $$;
create or replace function public.sect_gift_xp() returns int language sql immutable set search_path = '' as $$ select 5 $$;
create or replace function public.sect_goal_xp() returns int language sql immutable set search_path = '' as $$ select 100 $$;
create or replace function public.sect_war_xp() returns int language sql immutable set search_path = '' as $$ select 200 $$;

create or replace function public.sect_week_of(moment timestamptz)
returns text language sql immutable set search_path = '' as $$ select to_char(moment at time zone 'utc', 'IYYY-IW') $$;

-- Ten gifts for each member seen in the last fortnight, and never fewer than for three.
create or replace function public.sect_goal_target(hall uuid)
returns int language sql stable set search_path = '' as $$
  select 10 * greatest(3, (select count(*)::int from public.sect_hall_members m where m.hall_id = hall and m.updated_at > now() - interval '14 days'));
$$;

-- This sect's opponent in a week: the sects that entered, strongest first, paired off in order.
-- Null when it did not enter, or when the count was odd and it stands alone.
create or replace function public.sect_war_foe(hall uuid, for_week text)
returns uuid language sql stable set search_path = '' as $$
  with ranked as (
    select w.hall_id, row_number() over (order by w.xp_at desc, w.hall_id) as n
    from public.sect_hall_wars w where w.week = for_week
  ), mine as (select n from ranked where hall_id = hall)
  select r.hall_id from ranked r, mine
  where r.hall_id <> hall and (r.n + 1) / 2 = (mine.n + 1) / 2;
$$;

-- Bring a member's weekly counts into this week.
create or replace function public.sect_member_week(me uuid)
returns void language sql volatile set search_path = '' as $$
  update public.sect_hall_members set week = public.sect_week_of(now()), week_gifts = 0, week_strikes = 0
  where user_id = me and week <> public.sect_week_of(now());
$$;

-- A gift to your sect. The game takes the spirit stones only when this succeeds.
create or replace function public.give_to_sect_hall()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid;
  today date := (now() at time zone 'utc')::date;
  this_week text := public.sect_week_of(now());
  given int;
begin
  if me is null then raise exception 'not signed in'; end if;
  select hall_id into hall from public.sect_hall_members where user_id = me;
  if hall is null then raise exception 'not a member'; end if;
  insert into public.sect_hall_ledger (user_id) values (me) on conflict (user_id) do nothing;
  select case when gift_day = today then gifts_today else 0 end into given from public.sect_hall_ledger where user_id = me for update;
  if given >= public.sect_gifts_a_day() then raise exception 'no gifts left'; end if;
  update public.sect_hall_ledger set gift_day = today, gifts_today = given + 1 where user_id = me;
  perform public.sect_member_week(me);
  update public.sect_hall_members set week_gifts = week_gifts + 1 where user_id = me;
  update public.sect_halls set xp = xp + public.sect_gift_xp() where id = hall;
  insert into public.sect_hall_weeks as w (hall_id, week, gifts) values (hall, this_week, 1)
    on conflict (hall_id, week) do update set gifts = w.gifts + 1;
  return given + 1;
end;
$$;

-- Your share of the week's goal, once it is met: true the first time you claim it each week.
create or replace function public.claim_sect_goal()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid;
  this_week text := public.sect_week_of(now());
  row_week public.sect_hall_weeks%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select hall_id into hall from public.sect_hall_members where user_id = me;
  if hall is null then raise exception 'not a member'; end if;
  select * into row_week from public.sect_hall_weeks where hall_id = hall and week = this_week for update;
  if row_week.hall_id is null or row_week.gifts < public.sect_goal_target(hall) then raise exception 'goal not met'; end if;
  insert into public.sect_hall_ledger (user_id) values (me) on conflict (user_id) do nothing;
  if (select goal_claimed from public.sect_hall_ledger where user_id = me for update) = this_week then raise exception 'already claimed'; end if;
  update public.sect_hall_ledger set goal_claimed = this_week where user_id = me;
  if not row_week.goal_paid then
    update public.sect_hall_weeks set goal_paid = true where hall_id = hall and week = this_week;
    update public.sect_halls set xp = xp + public.sect_goal_xp() where id = hall;
  end if;
  return true;
end;
$$;

-- The founder enters the sect in next week's war.
create or replace function public.enter_sect_war()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  next_week text := public.sect_week_of(now() + interval '7 days');
  mine public.sect_halls%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into mine from public.sect_halls where id = me;
  if mine.id is null then raise exception 'not a founder'; end if;
  insert into public.sect_hall_wars (hall_id, week, hall_name, xp_at) values (me, next_week, mine.name, mine.xp)
    on conflict (hall_id, week) do nothing;
  return next_week;
end;
$$;

-- One strike a day for your sect in this week's war. Returns the points it was worth.
create or replace function public.strike_in_sect_war()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid;
  my_realm int;
  today date := (now() at time zone 'utc')::date;
  this_week text := public.sect_week_of(now());
  points int;
begin
  if me is null then raise exception 'not signed in'; end if;
  select hall_id, realm into hall, my_realm from public.sect_hall_members where user_id = me;
  if hall is null then raise exception 'not a member'; end if;
  if not exists (select 1 from public.sect_hall_wars where hall_id = hall and week = this_week) then raise exception 'no war this week'; end if;
  insert into public.sect_hall_ledger (user_id) values (me) on conflict (user_id) do nothing;
  if (select strike_day from public.sect_hall_ledger where user_id = me for update) is not distinct from today then raise exception 'already struck'; end if;
  update public.sect_hall_ledger set strike_day = today where user_id = me;
  points := 100 + floor(random() * 21)::int + least(my_realm, 40);
  perform public.sect_member_week(me);
  update public.sect_hall_members set week_strikes = week_strikes + 1 where user_id = me;
  insert into public.sect_hall_weeks as w (hall_id, week, war_points) values (hall, this_week, points)
    on conflict (hall_id, week) do update set war_points = w.war_points + points;
  return points;
end;
$$;

-- Your share of last week's war: 'won', 'draw', 'lost', or null when there is nothing to claim.
-- A sect with no opponent wins if anyone in it struck at all.
create or replace function public.claim_sect_war()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid;
  last_week text := public.sect_week_of(now() - interval '7 days');
  foe uuid;
  ours int;
  theirs int;
  outcome text;
begin
  if me is null then raise exception 'not signed in'; end if;
  select hall_id into hall from public.sect_hall_members where user_id = me;
  if hall is null then raise exception 'not a member'; end if;
  if not exists (select 1 from public.sect_hall_wars where hall_id = hall and week = last_week) then return null; end if;
  insert into public.sect_hall_ledger (user_id) values (me) on conflict (user_id) do nothing;
  if (select war_claimed from public.sect_hall_ledger where user_id = me for update) = last_week then return null; end if;
  foe := public.sect_war_foe(hall, last_week);
  ours := coalesce((select war_points from public.sect_hall_weeks where hall_id = hall and week = last_week), 0);
  theirs := coalesce((select war_points from public.sect_hall_weeks where hall_id = foe and week = last_week), 0);
  if ours = 0 and foe is null then return null; end if;
  outcome := case when ours > theirs then 'won' when ours = theirs then 'draw' else 'lost' end;
  update public.sect_hall_ledger set war_claimed = last_week where user_id = me;
  if outcome = 'won' and not (select settled from public.sect_hall_wars where hall_id = hall and week = last_week for update) then
    update public.sect_hall_wars set settled = true where hall_id = hall and week = last_week;
    update public.sect_halls set xp = xp + public.sect_war_xp() where id = hall;
  end if;
  return outcome;
end;
$$;

-- Everything the hall page shows beyond the roster: null when you are in no sect.
create or replace function public.sect_hall_standing()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid;
  this_week text := public.sect_week_of(now());
  next_week text := public.sect_week_of(now() + interval '7 days');
  last_week text := public.sect_week_of(now() - interval '7 days');
  today date := (now() at time zone 'utc')::date;
  foe uuid;
  ledger public.sect_hall_ledger%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select hall_id into hall from public.sect_hall_members where user_id = me;
  if hall is null then return null; end if;
  select * into ledger from public.sect_hall_ledger where user_id = me;
  foe := public.sect_war_foe(hall, this_week);
  return json_build_object(
    'xp', (select xp from public.sect_halls where id = hall),
    'gifts_today', case when ledger.gift_day = today then ledger.gifts_today else 0 end,
    'week_gifts', coalesce((select gifts from public.sect_hall_weeks where hall_id = hall and week = this_week), 0),
    'goal_target', public.sect_goal_target(hall),
    'goal_claimed', coalesce(ledger.goal_claimed = this_week, false),
    'in_war', exists (select 1 from public.sect_hall_wars where hall_id = hall and week = this_week),
    'entered_next', exists (select 1 from public.sect_hall_wars where hall_id = hall and week = next_week),
    'struck_today', coalesce(ledger.strike_day = today, false),
    'our_points', coalesce((select war_points from public.sect_hall_weeks where hall_id = hall and week = this_week), 0),
    'foe_name', (select hall_name from public.sect_hall_wars where hall_id = foe and week = this_week),
    'foe_points', coalesce((select war_points from public.sect_hall_weeks where hall_id = foe and week = this_week), 0),
    'war_to_claim', exists (select 1 from public.sect_hall_wars where hall_id = hall and week = last_week) and coalesce(ledger.war_claimed, '') <> last_week,
    'roster', (
      select coalesce(json_agg(json_build_object('id', m.user_id, 'gifts', case when m.week = this_week then m.week_gifts else 0 end, 'strikes', case when m.week = this_week then m.week_strikes else 0 end)), '[]'::json)
      from public.sect_hall_members m where m.hall_id = hall
    )
  );
end;
$$;

revoke all on function public.sect_gifts_a_day(), public.sect_gift_xp(), public.sect_goal_xp(), public.sect_war_xp(), public.sect_week_of(timestamptz),
  public.sect_goal_target(uuid), public.sect_war_foe(uuid, text), public.sect_member_week(uuid) from public, anon, authenticated;
revoke all on function public.give_to_sect_hall(), public.claim_sect_goal(), public.enter_sect_war(), public.strike_in_sect_war(), public.claim_sect_war(), public.sect_hall_standing() from public, anon;
grant execute on function public.give_to_sect_hall(), public.claim_sect_goal(), public.enter_sect_war(), public.strike_in_sect_war(), public.claim_sect_war(), public.sect_hall_standing() to authenticated;

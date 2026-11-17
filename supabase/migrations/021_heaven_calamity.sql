-- Ascendant Dao: Heaven's Calamity, a foe every signed-in player fights together (2026-11-16, stage 44
-- release 3).
--
-- One form a week (Monday to Sunday, UTC), in turn by the ISO week number. It has one vitality shared
-- by everyone: a pool of points. Each player strikes up to three times a day; the game fights the
-- strike against the form at the player's own realm and sends the share of that vitality it took, in
-- hundredths (2 for a geared cultivator of the realm), which counts at most 10. When the points dealt
-- reach the pool, it falls, and no more strikes are taken that week.
--
-- The pool follows the players: the first week asks 600. A week after one where it fell asks half as
-- much again; a week after one where it stood asks a tenth more than was dealt, and never under 300.
-- So it falls when people turn up for it, however many there are.
--
-- Every striker claims a share once the week is over or the Calamity has fallen, for two weeks, as a
-- receipt (019). Names on the list of strikers are cultivator names, and only for those on the Heavenly
-- Ranking; everyone else is "A cultivator".
--
-- The numbers here match src/data/heavenBoss.ts: change both together. Run after 019 and 020. Until it
-- is run the game shows the Calamity as not yet come. Safe to run more than once.

alter table public.reward_receipts drop constraint if exists reward_receipts_kind_check;
alter table public.reward_receipts add constraint reward_receipts_kind_check
  check (kind in ('gift', 'sect_goal', 'sect_war', 'expedition', 'sect_order', 'calamity'));
alter table public.reward_receipts add column if not exists points real check (points between 0 and 100000);
alter table public.reward_receipts add column if not exists form text;

create or replace function public.receipt_json(r public.reward_receipts)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('id', r.id, 'kind', r.kind, 'gift_kind', r.gift_kind, 'gift_line', r.gift_line,
    'from_name', r.from_name, 'outcome', r.outcome, 'week', r.week, 'place', r.place, 'hours', r.hours,
    'score', r.score, 'order_kind', r.order_kind, 'points', r.points, 'form', r.form, 'at', r.created_at);
$$;
revoke all on function public.receipt_json(public.reward_receipts) from public, anon, authenticated;

create table if not exists public.calamity_weeks (
  week        text        primary key,
  form        text        not null,
  pool        real        not null check (pool > 0),
  dealt       real        not null default 0,
  fallen_at   timestamptz
);

create table if not exists public.calamity_strikers (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  week        text        not null,
  name        text        not null default 'A cultivator' check (char_length(name) between 1 and 24 and name !~ '[[:cntrl:]]'),
  points      real        not null default 0,
  strikes     int         not null default 0,
  day         date        not null default (now() at time zone 'utc')::date,
  day_strikes int         not null default 0,
  claimed     boolean     not null default false,
  primary key (user_id, week)
);
create index if not exists calamity_strikers_week on public.calamity_strikers (week, points desc);

alter table public.calamity_weeks enable row level security;
alter table public.calamity_strikers enable row level security;

create or replace function public.calamity_strikes_a_day() returns int language sql immutable set search_path = '' as $$ select 3 $$;
create or replace function public.calamity_strike_max() returns real language sql immutable set search_path = '' as $$ select 10::real $$;
create or replace function public.calamity_form(for_week text)
returns text language sql immutable set search_path = '' as $$
  select (array['stormSerpent', 'jadeColossus', 'blackSunCrow', 'hungeringAbyss', 'thousandArms', 'sealedEmpress'])[(substr(for_week, 6)::int % 6) + 1]
$$;

-- This week's Calamity, made the first time anyone looks, with its pool from last week's.
create or replace function public.calamity_week()
returns public.calamity_weeks
language plpgsql
volatile
set search_path = ''
as $$
declare
  this_week text := public.sect_week_of(now());
  last public.calamity_weeks%rowtype;
  got public.calamity_weeks%rowtype;
begin
  select * into got from public.calamity_weeks where week = this_week;
  if got.week is not null then return got; end if;
  select * into last from public.calamity_weeks where week = public.sect_week_of(now() - interval '7 days');
  insert into public.calamity_weeks (week, form, pool) values (this_week, public.calamity_form(this_week),
    case
      when last.week is null then 600
      when last.fallen_at is not null then last.pool * 1.5
      else greatest(300, last.dealt * 1.1)
    end)
  on conflict (week) do nothing;
  select * into got from public.calamity_weeks where week = this_week;
  return got;
end;
$$;

-- Strike the Calamity. `strike_points` is what the game's fight took; `show_name` whether the
-- cultivator is on the Heavenly Ranking, and so named on the list. The week as the page shows it, back.
create or replace function public.strike_calamity(strike_points real, as_name text, show_name boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  wk public.calamity_weeks%rowtype;
  today date := (now() at time zone 'utc')::date;
  done_today int;
  counted real := greatest(0, least(public.calamity_strike_max(), coalesce(strike_points, 0)));
begin
  if me is null then raise exception 'not signed in'; end if;
  wk := public.calamity_week();
  select * into wk from public.calamity_weeks where week = wk.week for update;
  if wk.fallen_at is not null then raise exception 'already fallen'; end if;
  insert into public.calamity_strikers (user_id, week) values (me, wk.week) on conflict (user_id, week) do nothing;
  select case when day = today then day_strikes else 0 end into done_today from public.calamity_strikers where user_id = me and week = wk.week for update;
  if done_today >= public.calamity_strikes_a_day() then raise exception 'no strikes left'; end if;
  update public.calamity_strikers set
    day = today, day_strikes = done_today + 1, strikes = strikes + 1, points = points + counted,
    name = case when show_name then left(coalesce(nullif(trim(as_name), ''), 'A cultivator'), 24) else 'A cultivator' end
    where user_id = me and week = wk.week;
  update public.calamity_weeks set dealt = dealt + counted,
    fallen_at = case when dealt + counted >= pool then now() else null end
    where week = wk.week;
  return public.calamity_standing();
end;
$$;

-- The week as the page shows it: the form, its pool and what has been dealt, your part, the ten who
-- have dealt most, and whether you have a share to claim.
create or replace function public.calamity_standing()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  wk public.calamity_weeks%rowtype;
  mine public.calamity_strikers%rowtype;
  today date := (now() at time zone 'utc')::date;
begin
  if me is null then raise exception 'not signed in'; end if;
  wk := public.calamity_week();
  select * into mine from public.calamity_strikers where user_id = me and week = wk.week;
  return jsonb_build_object(
    'week', wk.week,
    'form', wk.form,
    'pool', wk.pool,
    'dealt', least(wk.dealt, wk.pool),
    'fallen_at', wk.fallen_at,
    'ends_at', (date_trunc('week', now() at time zone 'utc') at time zone 'utc') + interval '7 days',
    'strikers', (select count(*) from public.calamity_strikers where week = wk.week and strikes > 0),
    'my_points', coalesce(mine.points, 0),
    'my_strikes', coalesce(mine.strikes, 0),
    'today', case when mine.day = today then mine.day_strikes else 0 end,
    'top', (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'points', t.points, 'me', t.user_id = me) order by t.points desc), '[]'::jsonb)
            from (select * from public.calamity_strikers where week = wk.week and strikes > 0 order by points desc limit 10) t),
    'to_claim', exists (
      select 1 from public.calamity_strikers s join public.calamity_weeks w on w.week = s.week
      where s.user_id = me and not s.claimed and s.strikes > 0
        and (w.fallen_at is not null or w.week <> wk.week)
        and w.week in (wk.week, public.sect_week_of(now() - interval '7 days'), public.sect_week_of(now() - interval '14 days')))
  );
end;
$$;

-- Your share of the oldest week waiting (fallen, or over), as a receipt; null when none is.
create or replace function public.claim_calamity_share(for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  this_week text := public.sect_week_of(now());
  s public.calamity_strikers%rowtype;
  w public.calamity_weeks%rowtype;
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select x.* into s from public.calamity_strikers x join public.calamity_weeks y on y.week = x.week
    where x.user_id = me and not x.claimed and x.strikes > 0
      and (y.fallen_at is not null or y.week <> this_week)
      and y.week in (this_week, public.sect_week_of(now() - interval '7 days'), public.sect_week_of(now() - interval '14 days'))
    order by x.week limit 1 for update of x;
  if s.user_id is null then return null; end if;
  select * into w from public.calamity_weeks where week = s.week;
  update public.calamity_strikers set claimed = true where user_id = me and week = s.week;
  insert into public.reward_receipts (user_id, slot, kind, week, form, points, outcome)
    values (me, for_slot, 'calamity', s.week, w.form, s.points, case when w.fallen_at is not null then 'won' else 'lost' end)
    returning * into r;
  return public.receipt_json(r);
end;
$$;

-- The history (019) learns the Calamity's share.
create or replace function public.online_history()
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(newest.e order by newest.at desc), '[]'::jsonb)
  from (
    select jsonb_build_object('what', 'sent', 'gift_kind', g.kind, 'name', coalesce(c.name, 'A friend'),
        'opened', g.claimed, 'at', g.created_at) as e, g.created_at as at
      from public.gifts g left join public.friend_codes c on c.user_id = g.to_id
      where g.from_id = auth.uid() and g.created_at > now() - interval '90 days'
    union all
    select jsonb_build_object('what', r.kind, 'gift_kind', r.gift_kind, 'name', r.from_name, 'outcome', r.outcome,
        'week', r.week, 'place', r.place, 'score', r.score, 'order_kind', r.order_kind, 'points', r.points, 'form', r.form,
        'settled', r.settled_at is not null, 'at', r.created_at), r.created_at
      from public.reward_receipts r
      where r.user_id = auth.uid() and r.created_at > now() - interval '90 days'
    union all
    select jsonb_build_object('what', 'sect_gift', 'name', l.hall_name, 'at', l.given_at), l.given_at
      from public.sect_hall_gift_log l
      where l.user_id = auth.uid() and l.given_at > now() - interval '90 days'
    order by at desc
    limit 60
  ) newest;
$$;

revoke all on function public.calamity_strikes_a_day(), public.calamity_strike_max(), public.calamity_form(text), public.calamity_week()
  from public, anon, authenticated;
revoke all on function public.strike_calamity(real, text, boolean), public.calamity_standing(), public.claim_calamity_share(smallint),
  public.online_history() from public, anon;
grant execute on function public.strike_calamity(real, text, boolean), public.calamity_standing(), public.claim_calamity_share(smallint),
  public.online_history() to authenticated;

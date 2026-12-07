-- Ascendant Dao: Heaven's Calamity lasts the whole week, and is sized to everyone who fights it
-- (2026-12-06).
--
-- The Calamity fell so early in the week that most players never struck it (Inirlan, 2026-12-06: "so
-- much for the world bosses lasting long enough for everyone to get to hit it"). Two things were
-- wrong. A fallen Calamity refused every strike for the rest of the week, and its pool only grew by
-- half after a fall, however fast it had fallen: more players had come than a pool of 600 was made for.
--
-- 1. It stays until Monday whether or not its vitality is emptied. Emptying it marks the week won
--    (shares twice over and a Dao Fruit, as before), and everyone may go on striking for their own
--    points to the end of the week. A share is claimed once the week is over.
-- 2. The pool follows what the players can do in a whole week, not when they got there first. After a
--    week it fell, the next asks a quarter more than everything dealt in that week; after one it
--    stood, a tenth more than was dealt. So it falls only in a week the players do better than their
--    last, and never on the first day. A week that fell under the old rule stopped counting at the
--    fall, so what it could have taken is read from how early it fell (up to fourteen times over).
--
-- The numbers match src/data/heavenBoss.ts: change both together. Run after 039. Safe to run more
-- than once.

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
  last_start timestamptz := date_trunc('week', (now() - interval '7 days') at time zone 'utc') at time zone 'utc';
  could real;
begin
  select * into got from public.calamity_weeks where week = this_week;
  if got.week is not null then return got; end if;
  select * into last from public.calamity_weeks where week = public.sect_week_of(now() - interval '7 days');
  -- What last week's players could deal in a whole week.
  could := case
    when last.week is null then 0
    when last.fallen_at is not null and last.dealt <= last.pool * 1.02 then
      last.dealt * least(14, greatest(1, 604800 / greatest(3600, extract(epoch from (last.fallen_at - last_start)))))
    else last.dealt
  end;
  insert into public.calamity_weeks (week, form, pool) values (this_week, public.calamity_form(this_week),
    case
      when last.week is null then 600
      when last.fallen_at is not null then greatest(600, could * 1.25)
      else greatest(300, could * 1.1)
    end)
  on conflict (week) do nothing;
  select * into got from public.calamity_weeks where week = this_week;
  return got;
end;
$$;

-- Strike the Calamity: as 030 left it (the name is the caller's own cultivator on the ranking), but a
-- fallen Calamity is still struck, and what is dealt goes on being counted for next week's pool.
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
  taken boolean;
  counted real := greatest(0, least(public.calamity_strike_max(), coalesce(strike_points, 0)));
  shown text;
begin
  if me is null then raise exception 'not signed in'; end if;
  if show_name then
    select c.name into shown from public.cultivators c
      where c.user_id = me and not c.hidden and not exists (select 1 from public.ranking_blocked b where b.user_id = me)
      order by c.updated_at desc limit 1;
  end if;
  wk := public.calamity_week();
  select * into wk from public.calamity_weeks where week = wk.week for update;
  insert into public.calamity_strikers (user_id, week) values (me, wk.week) on conflict (user_id, week) do nothing;
  select case when day = today then day_strikes else 0 end, claimed into done_today, taken
    from public.calamity_strikers where user_id = me and week = wk.week for update;
  -- A share claimed under the old rule (the week it fell) is closed: more strikes would earn nothing.
  if taken then raise exception 'share claimed'; end if;
  if done_today >= public.calamity_strikes_a_day() then raise exception 'no strikes left'; end if;
  update public.calamity_strikers set
    day = today, day_strikes = done_today + 1, strikes = strikes + 1, points = points + counted,
    name = left(coalesce(nullif(trim(shown), ''), 'A cultivator'), 24)
    where user_id = me and week = wk.week;
  update public.calamity_weeks set dealt = dealt + counted,
    fallen_at = case when fallen_at is not null then fallen_at when dealt + counted >= pool then now() else null end
    where week = wk.week;
  return public.calamity_standing();
end;
$$;

-- The week as the page shows it. A share waits only from a week that is over.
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
    'my_claimed', coalesce(mine.claimed, false),
    'today', case when mine.day = today then mine.day_strikes else 0 end,
    'top', (select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'points', t.points, 'me', t.user_id = me) order by t.points desc), '[]'::jsonb)
            from (select * from public.calamity_strikers where week = wk.week and strikes > 0 order by points desc limit 10) t),
    'to_claim', exists (
      select 1 from public.calamity_strikers s
      where s.user_id = me and not s.claimed and s.strikes > 0
        and s.week in (public.sect_week_of(now() - interval '7 days'), public.sect_week_of(now() - interval '14 days')))
  );
end;
$$;

-- Your share of the oldest finished week waiting, as a receipt; null when none is.
create or replace function public.claim_calamity_share(for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  s public.calamity_strikers%rowtype;
  w public.calamity_weeks%rowtype;
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select x.* into s from public.calamity_strikers x
    where x.user_id = me and not x.claimed and x.strikes > 0
      and x.week in (public.sect_week_of(now() - interval '7 days'), public.sect_week_of(now() - interval '14 days'))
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

revoke all on function public.calamity_week() from public, anon, authenticated;
revoke all on function public.strike_calamity(real, text, boolean), public.calamity_standing(), public.claim_calamity_share(smallint) from public, anon;
grant execute on function public.strike_calamity(real, text, boolean), public.calamity_standing(), public.claim_calamity_share(smallint) to authenticated;

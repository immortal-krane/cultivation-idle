-- Ascendant Dao: three more fixes from the security audit of 2026-12-01.
--
-- 1. The Calamity's striker list showed whatever name a player's game sent, whenever the game said
--    "I am on the Heavenly Ranking". A blocked account is never told it is blocked, so its game kept
--    saying so, and its name stayed in front of every player; anyone could also send any name. Now the
--    server decides: a striker is named only while they have a cultivator showing on the ranking (not
--    hidden, so not blocked), and the name is that cultivator's, which the ranking's own checks keep.
-- 2. Anonymous play statistics: the one-row-a-day rule lived only in the game, so anyone with the
--    public key could add rows without end. Now at most 5,000 rows are kept a day (the busiest day so
--    far had 265); past that the rest of the day's rows are dropped quietly.
-- 3. Reminders went to any https address a player stored as their device. Now only the push services
--    browsers use are accepted (Google, Mozilla, Apple, Microsoft), and the sender skips anything else.
--
-- Run after 028. Safe to run more than once. Then redeploy send-reminders as well as supporter-webhook.

-- 1. Calamity names ----------------------------------------------------------------------------------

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
  shown text;
begin
  if me is null then raise exception 'not signed in'; end if;
  -- `as_name` is no longer trusted: the name is the caller's own cultivator on the ranking, if any.
  if show_name then
    select c.name into shown from public.cultivators c
      where c.user_id = me and not c.hidden and not exists (select 1 from public.ranking_blocked b where b.user_id = me)
      order by c.updated_at desc limit 1;
  end if;
  wk := public.calamity_week();
  select * into wk from public.calamity_weeks where week = wk.week for update;
  if wk.fallen_at is not null then raise exception 'already fallen'; end if;
  insert into public.calamity_strikers (user_id, week) values (me, wk.week) on conflict (user_id, week) do nothing;
  select case when day = today then day_strikes else 0 end into done_today from public.calamity_strikers where user_id = me and week = wk.week for update;
  if done_today >= public.calamity_strikes_a_day() then raise exception 'no strikes left'; end if;
  update public.calamity_strikers set
    day = today, day_strikes = done_today + 1, strikes = strikes + 1, points = points + counted,
    name = left(coalesce(nullif(trim(shown), ''), 'A cultivator'), 24)
    where user_id = me and week = wk.week;
  update public.calamity_weeks set dealt = dealt + counted,
    fallen_at = case when dealt + counted >= pool then now() else null end
    where week = wk.week;
  return public.calamity_standing();
end;
$$;

-- Names already on the list for a blocked or hidden account, or one off the ranking, go back to
-- 'A cultivator'.
update public.calamity_strikers s set name = 'A cultivator'
  where s.name <> 'A cultivator'
    and (exists (select 1 from public.ranking_blocked b where b.user_id = s.user_id)
      or not exists (select 1 from public.cultivators c where c.user_id = s.user_id and not c.hidden));

-- 2. Play statistics, at most 5,000 rows a day -------------------------------------------------------

create table if not exists public.play_stats_days (
  day date primary key,
  n   int  not null default 0
);
alter table public.play_stats_days enable row level security;
revoke all on public.play_stats_days from anon, authenticated;

create or replace function public.play_stats_cap()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  so_far int;
begin
  insert into public.play_stats_days as d (day, n) values (new.day, 1)
    on conflict (day) do update set n = d.n + 1
    returning d.n into so_far;
  if so_far > 5000 then return null; end if;
  return new;
end;
$$;
revoke all on function public.play_stats_cap() from public, anon, authenticated;

drop trigger if exists play_stats_cap on public.play_stats;
create trigger play_stats_cap before insert on public.play_stats
  for each row execute function public.play_stats_cap();

-- 3. Reminders only to real push services ------------------------------------------------------------

create or replace function public.push_endpoint_ok(endpoint text)
returns boolean language sql immutable set search_path = '' as $$
  select endpoint ~ '^https://(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
$$;
revoke all on function public.push_endpoint_ok(text) from public, anon, authenticated;

create or replace function public.save_push_subscription(sub_endpoint text, sub_p256dh text, sub_auth text, wanted text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if not public.push_endpoint_ok(sub_endpoint) then raise exception 'not a push service'; end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth, kinds)
    values (sub_endpoint, me, sub_p256dh, sub_auth,
      array(select k from unnest(wanted) k where k in ('queue', 'seclusion', 'breakthrough', 'opening', 'gift', 'expedition', 'sectWar')))
    on conflict (endpoint) do update set user_id = me, p256dh = excluded.p256dh, auth = excluded.auth, kinds = excluded.kinds;
  delete from public.push_subscriptions where user_id = me and endpoint in (
    select endpoint from public.push_subscriptions where user_id = me order by created_at desc offset 5);
end;
$$;
revoke all on function public.save_push_subscription(text, text, text, text[]) from public, anon;
grant execute on function public.save_push_subscription(text, text, text, text[]) to authenticated;

-- Any stored address that is not a push service is dropped (none were on 2026-12-01).
delete from public.push_subscriptions where not public.push_endpoint_ok(endpoint);

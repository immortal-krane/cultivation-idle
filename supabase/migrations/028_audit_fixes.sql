-- Ascendant Dao: five fixes from the security audit of 2026-12-01.
--
-- 1. Supporter Pack, one order per payment. Until now an account kept one order id, and every new
--    payment for it replaced the last. A second payment for the same account (anyone can pay for any
--    account by changing the Payment Link) followed by a refund of that second payment closed a pack
--    the account had paid for. And a refund that arrived before its purchase was recorded was lost,
--    so the purchase then opened the pack for good. Now every payment is its own row in
--    supporter_orders, a refund is kept even when its purchase has not arrived yet, and an account
--    has the pack while any of its payments is not refunded. supporters stays the table the game
--    reads (012, 014), kept in step by public.supporter_settle.
-- 2. Kills on a slot's first ranking row. 025 held kills to the time played, but on the first row of
--    a slot it skipped the check when `played` was left out, and that number then became the slot's
--    starting point. Now a row without `played` is held to 7,200 kills an hour on every row, first or
--    not, as 025 says.
-- 3. and 4. Claiming an order share or an expedition share twice at the same moment. Each claim read
--    "not yet claimed" without holding the row, so two claims sent together could both pass and the
--    save was paid twice. Now the row is held and the claim is refused if it is already taken.
--
-- Run this, THEN deploy the new supporter-webhook (supabase functions deploy supporter-webhook
-- --no-verify-jwt). The old webhook keeps working until then; the new one needs the functions below.
-- Run after 027. Safe to run more than once.

-- 1. Supporter Pack orders ---------------------------------------------------------------------------

create table if not exists public.supporter_orders (
  order_id   text        primary key check (char_length(order_id) between 1 and 100),
  -- Null for a refund whose purchase has not arrived yet.
  user_id    uuid        references auth.users (id) on delete cascade,
  refunded   boolean     not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists supporter_orders_user on public.supporter_orders (user_id);
alter table public.supporter_orders enable row level security;
revoke all on public.supporter_orders from anon, authenticated;

-- The orders the game already knows.
insert into public.supporter_orders (order_id, user_id, refunded, created_at)
  select order_id, user_id, refunded, purchased_at from public.supporters
  on conflict (order_id) do nothing;

-- Bring an account's supporters row in line with its orders: the pack is open while any order is
-- not refunded, and the row names the newest such order.
create or replace function public.supporter_settle(buyer uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  live text;
begin
  select order_id into live from public.supporter_orders
    where user_id = buyer and not refunded order by created_at desc, order_id desc limit 1;
  if live is not null then
    insert into public.supporters as s (user_id, order_id, refunded, updated_at)
      values (buyer, live, false, now())
      on conflict (user_id) do update set order_id = excluded.order_id, refunded = false, updated_at = now();
  else
    update public.supporters set refunded = true, updated_at = now() where user_id = buyer and not refunded;
  end if;
end;
$$;

-- A paid checkout. False when the account does not exist (nothing to record, and Stripe should not
-- keep retrying). A refund that came first is kept: the order stays refunded.
create or replace function public.record_supporter_purchase(buyer uuid, paid_order text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if buyer is null or paid_order is null or not exists (select 1 from auth.users where id = buyer) then
    return false;
  end if;
  insert into public.supporter_orders as o (order_id, user_id) values (paid_order, buyer)
    on conflict (order_id) do update set user_id = coalesce(o.user_id, excluded.user_id), updated_at = now();
  perform public.supporter_settle(buyer);
  return true;
end;
$$;

-- A full refund. Recorded even before its purchase arrives, so the purchase cannot open the pack later.
create or replace function public.record_supporter_refund(refunded_order text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  buyer uuid;
begin
  if refunded_order is null then return; end if;
  insert into public.supporter_orders as o (order_id, refunded) values (refunded_order, true)
    on conflict (order_id) do update set refunded = true, updated_at = now()
    returning o.user_id into buyer;
  if buyer is not null then perform public.supporter_settle(buyer); end if;
end;
$$;

revoke all on function public.supporter_settle(uuid) from public, anon, authenticated;
revoke all on function public.record_supporter_purchase(uuid, text) from public, anon, authenticated;
revoke all on function public.record_supporter_refund(text) from public, anon, authenticated;
grant execute on function public.record_supporter_purchase(uuid, text) to service_role;
grant execute on function public.record_supporter_refund(text) to service_role;

-- 2. Kills on the first row --------------------------------------------------------------------------
-- 025's ranking_speed_limit, with the kill check on a slot's first row also covering a row that leaves
-- out `played`, and a record from before 025 with no kills counting from none.

create or replace function public.ranking_speed_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.ranking_watch%rowtype;
  hours numeric;
  max_realm int;
  max_power numeric;
  max_wealth numeric;
  max_played numeric;
  max_kills numeric;
  caught text := null;
begin
  -- Achievements past what this life and realm can hold: not written at all.
  if new.achievements > public.ranking_achievement_ceiling(new.realm, new.lives) then
    insert into public.ranking_watch as rw (user_id, slot, realm, power, wealth, kills, played, strikes, last_strike, last_strike_at)
      values (new.user_id, new.slot, new.realm, new.power, new.wealth, new.kills, new.played, 1,
        'achievements ' || new.achievements || ' in life ' || new.lives, now())
      on conflict (user_id, slot) do update set strikes = rw.strikes + 1, last_strike = excluded.last_strike, last_strike_at = now();
    return null;
  end if;

  -- Seconds played: never more than the game has existed.
  if new.played is not null then
    max_played := extract(epoch from now() - timestamptz '2026-09-24 00:00:00+00');
    if new.played > max_played then
      new.played := floor(max_played);
      caught := 'time played';
    end if;
  end if;

  select * into w from public.ranking_watch where user_id = new.user_id and slot = new.slot for update;
  if w.user_id is null then
    -- The first row an account writes is taken as it comes (017), within the ceilings: two kills a
    -- second played, or 7,200 for a row that does not say how long it has played.
    max_kills := case when new.played is not null then 1000 + 2 * new.played else 7200 end;
    if new.kills > max_kills then
      new.kills := floor(max_kills);
      caught := coalesce(caught || ' and ', '') || 'kills';
    end if;
    insert into public.ranking_watch (user_id, slot, realm, power, wealth, kills, played, strikes, last_strike, last_strike_at)
      values (new.user_id, new.slot, new.realm, new.power, new.wealth, new.kills, new.played,
        case when caught is null then 0 else 1 end, caught, case when caught is null then null else now() end);
    return new;
  end if;

  hours := extract(epoch from now() - w.at)::numeric / 3600;
  max_realm := w.realm + (case when w.realm < 6 then 3 else 1 end) + floor(hours / 6)::int;
  if new.realm > max_realm then
    -- Not written at all: the row's saved build has to stay at the same realm as the row.
    update public.ranking_watch set strikes = strikes + 1, last_strike = 'realm ' || w.realm || ' to ' || new.realm, last_strike_at = now()
      where user_id = new.user_id and slot = new.slot;
    return null;
  end if;

  max_power := greatest(w.power, 1000) * 1000 * (1 + floor(hours));
  max_wealth := greatest(w.wealth, 1000000) * 1000 * (1 + floor(hours));
  if new.power > max_power then
    new.power := floor(max_power);
    caught := coalesce(caught || ' and ', '') || 'power';
  end if;
  if new.wealth > max_wealth then
    new.wealth := floor(max_wealth);
    caught := coalesce(caught || ' and ', '') || 'wealth';
  end if;

  -- Time played grows no faster than the clock, with a quarter and an hour to spare.
  if new.played is not null and w.played is not null then
    max_played := w.played + 1.25 * hours * 3600 + 3600;
    if new.played > max_played then
      new.played := floor(max_played);
      caught := coalesce(caught || ' and ', '') || 'time played';
    end if;
  end if;

  -- Kills: two a second played, or, from a game that does not say, 7,200 an hour since the window
  -- (counting from none when the record has no kills yet).
  if new.played is not null then
    max_kills := 1000 + 2 * new.played;
  else
    max_kills := coalesce(w.kills, 0) + 7200 * (1 + floor(hours));
  end if;
  if new.kills > max_kills then
    new.kills := floor(max_kills);
    caught := coalesce(caught || ' and ', '') || 'kills';
  end if;

  if caught is not null then
    update public.ranking_watch set strikes = strikes + 1, last_strike = caught, last_strike_at = now()
      where user_id = new.user_id and slot = new.slot;
  end if;

  if hours >= 1 then
    update public.ranking_watch set at = now(), realm = new.realm, power = new.power, wealth = new.wealth, kills = new.kills, played = new.played
      where user_id = new.user_id and slot = new.slot;
  else
    -- A record from before 025 learns its kills and time played on the first write.
    update public.ranking_watch set kills = coalesce(kills, new.kills), played = coalesce(played, new.played)
      where user_id = new.user_id and slot = new.slot;
  end if;
  return new;
end;
$$;
revoke all on function public.ranking_speed_limit() from public, anon, authenticated;

-- 3. The expedition share, once ----------------------------------------------------------------------
-- As 020, holding the party seat as well as the expedition, and refusing a seat already claimed.

create or replace function public.claim_expedition_share(for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  e public.sect_expeditions%rowtype;
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select x.* into e from public.sect_expeditions x join public.sect_expedition_party p on p.expedition_id = x.id
    where p.user_id = me and not p.claimed and x.returns_at <= now()
    order by x.id limit 1 for update of x, p;
  if e.id is null then return null; end if;
  update public.sect_expedition_party set claimed = true where expedition_id = e.id and user_id = me and not claimed;
  if not found then return null; end if;
  if not e.xp_paid then
    update public.sect_expeditions set xp_paid = true where id = e.id;
    update public.sect_halls set xp = xp + round(2 * e.hours * e.score) where id = e.hall_id;
  end if;
  insert into public.reward_receipts (user_id, slot, kind, place, hours, score)
    values (me, for_slot, 'expedition', e.place, e.hours, e.score) returning * into r;
  return public.receipt_json(r);
end;
$$;

-- 4. The order share, once ---------------------------------------------------------------------------
-- As 020, holding your hand-in row while it is claimed, and refusing a week already claimed.

create or replace function public.claim_sect_order_share(for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid := public.my_sect_hall_id();
  wk text;
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  if hall is null then raise exception 'not a member'; end if;
  select h.week into wk from public.sect_order_hands h join public.sect_hall_orders o on o.hall_id = h.hall_id and o.week = h.week
    where h.user_id = me and h.hall_id = hall and not h.claimed and h.pieces > 0
      and h.week in (public.sect_week_of(now()), public.sect_week_of(now() - interval '7 days'))
      and o.pieces >= public.sect_goal_target(hall)
    order by h.week limit 1
    for update of h;
  if wk is null then raise exception 'order not filled'; end if;
  update public.sect_order_hands set claimed = true where user_id = me and week = wk and not claimed;
  if not found then raise exception 'order not filled'; end if;
  update public.sect_hall_orders set paid = true where hall_id = hall and week = wk and not paid;
  if found then update public.sect_halls set xp = xp + public.sect_goal_xp() where id = hall; end if;
  insert into public.reward_receipts (user_id, slot, kind, week, order_kind) values (me, for_slot, 'sect_order', wk, public.sect_order_kind(wk))
    returning * into r;
  return public.receipt_json(r);
end;
$$;

revoke all on function public.claim_expedition_share(smallint), public.claim_sect_order_share(smallint) from public, anon;
grant execute on function public.claim_expedition_share(smallint), public.claim_sect_order_share(smallint) to authenticated;

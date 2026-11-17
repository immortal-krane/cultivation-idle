-- Ascendant Dao: sect expeditions and the weekly order (2026-11-16, stage 44 release 2).
--
-- Expeditions: any member starts one to one of three places (4, 8 or 16 hours) and takes one of five
-- places in the party: alchemist, formation master, scout and two fighters. Others take the rest. A
-- full party sets out by itself; one of two or more can set out when its members choose. How well it
-- does is the sum of each member's strength in their place (0 to 1, from their profession or combat
-- power at their realm, sent by the game) over five, so an empty place costs a fifth. Nobody needs to
-- be online together. When it returns each member claims a share, as a receipt (019).
--
-- The weekly order: each week the hall is asked for one kind of crafted piece (pills, talismans,
-- formation flags, dishes, or weapons and robes, in turn by the week). Members hand in up to ten pieces
-- a day; ten for every member seen in the last fortnight fills it, as the gift goal does. Everyone who
-- handed in at least one piece claims a share, as a receipt, that week or the next.
--
-- The numbers here match src/data/sectWork.ts: change both together. Run after 013, 015 and 019. Until
-- it is run the game does not show either. Safe to run more than once.

-- Receipts learn two new kinds, and what an expedition's share needs.
alter table public.reward_receipts drop constraint if exists reward_receipts_kind_check;
alter table public.reward_receipts add constraint reward_receipts_kind_check
  check (kind in ('gift', 'sect_goal', 'sect_war', 'expedition', 'sect_order'));
alter table public.reward_receipts add column if not exists place text check (place in ('ridges', 'battlefield', 'palace'));
alter table public.reward_receipts add column if not exists hours smallint check (hours between 1 and 24);
alter table public.reward_receipts add column if not exists score real check (score between 0 and 1);
alter table public.reward_receipts add column if not exists order_kind text check (order_kind in ('pill', 'talisman', 'formation', 'food', 'weapon'));

create or replace function public.receipt_json(r public.reward_receipts)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('id', r.id, 'kind', r.kind, 'gift_kind', r.gift_kind, 'gift_line', r.gift_line,
    'from_name', r.from_name, 'outcome', r.outcome, 'week', r.week, 'place', r.place, 'hours', r.hours,
    'score', r.score, 'order_kind', r.order_kind, 'at', r.created_at);
$$;
revoke all on function public.receipt_json(public.reward_receipts) from public, anon, authenticated;

create table if not exists public.sect_expeditions (
  id          bigint      generated always as identity primary key,
  hall_id     uuid        not null references public.sect_halls (id) on delete cascade,
  place       text        not null check (place in ('ridges', 'battlefield', 'palace')),
  hours       smallint    not null check (hours in (4, 8, 16)),
  created_at  timestamptz not null default now(),
  set_out_at  timestamptz,
  returns_at  timestamptz,
  score       real        check (score between 0 and 1),
  xp_paid     boolean     not null default false
);
create index if not exists sect_expeditions_hall on public.sect_expeditions (hall_id, id desc);

create table if not exists public.sect_expedition_party (
  expedition_id bigint      not null references public.sect_expeditions (id) on delete cascade,
  role          text        not null check (role in ('alchemist', 'formation', 'scout', 'fighter1', 'fighter2')),
  user_id       uuid        not null references auth.users (id) on delete cascade,
  member_name   text        not null check (char_length(member_name) between 1 and 24 and member_name !~ '[[:cntrl:]]'),
  strength      real        not null check (strength between 0 and 1),
  claimed       boolean     not null default false,
  primary key (expedition_id, role),
  unique (expedition_id, user_id)
);
create index if not exists sect_expedition_party_mine on public.sect_expedition_party (user_id) where not claimed;

create table if not exists public.sect_hall_orders (
  hall_id     uuid        not null references public.sect_halls (id) on delete cascade,
  week        text        not null,
  pieces      int         not null default 0,
  paid        boolean     not null default false,
  primary key (hall_id, week)
);

-- Keyed by account and week, not membership: leaving and rejoining does not refill the day.
create table if not exists public.sect_order_hands (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  week        text        not null,
  hall_id     uuid        not null,
  pieces      int         not null default 0,
  day         date        not null default (now() at time zone 'utc')::date,
  day_pieces  int         not null default 0,
  claimed     boolean     not null default false,
  primary key (user_id, week)
);

alter table public.sect_expeditions enable row level security;
alter table public.sect_expedition_party enable row level security;
alter table public.sect_hall_orders enable row level security;
alter table public.sect_order_hands enable row level security;

create or replace function public.sect_place_hours(place text)
returns smallint language sql immutable set search_path = '' as $$
  select case place when 'ridges' then 4 when 'battlefield' then 8 when 'palace' then 16 end::smallint
$$;
create or replace function public.sect_order_pieces_a_day() returns int language sql immutable set search_path = '' as $$ select 10 $$;
-- The week's order, in turn by the ISO week number ('IYYY-IW').
create or replace function public.sect_order_kind(for_week text)
returns text language sql immutable set search_path = '' as $$
  select (array['pill', 'talisman', 'formation', 'food', 'weapon'])[(substr(for_week, 6)::int % 5) + 1]
$$;

create or replace function public.my_sect_hall_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select hall_id from public.sect_hall_members where user_id = auth.uid()
$$;

-- The hall's expedition still gathering or out on the road, if any.
create or replace function public.sect_expedition_under_way(hall uuid)
returns bigint language sql stable set search_path = '' as $$
  select id from public.sect_expeditions
  where hall_id = hall and (returns_at is null or returns_at > now())
  order by id desc limit 1
$$;

create or replace function public.sect_expedition_set_out(exp bigint)
returns void language sql volatile set search_path = '' as $$
  update public.sect_expeditions e set
    set_out_at = now(),
    returns_at = now() + make_interval(hours => e.hours),
    score = least(1, (select coalesce(sum(p.strength), 0) from public.sect_expedition_party p where p.expedition_id = exp) / 5)
  where e.id = exp and e.set_out_at is null
$$;

-- Take a place in the gathering party (or, with `place`, start a party there and take it).
create or replace function public.join_sect_expedition(to_place text, party_role text, member_strength real, as_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid;
  exp bigint;
  out_at timestamptz;
begin
  if me is null then raise exception 'not signed in'; end if;
  hall := public.my_sect_hall_id();
  if hall is null then raise exception 'not a member'; end if;
  perform 1 from public.sect_halls where id = hall for update;
  exp := public.sect_expedition_under_way(hall);
  if to_place is not null then
    if exp is not null then raise exception 'expedition under way'; end if;
    if public.sect_place_hours(to_place) is null then raise exception 'no such place'; end if;
    insert into public.sect_expeditions (hall_id, place, hours) values (hall, to_place, public.sect_place_hours(to_place)) returning id into exp;
  else
    if exp is null then raise exception 'no expedition'; end if;
    select set_out_at into out_at from public.sect_expeditions where id = exp;
    if out_at is not null then raise exception 'already set out'; end if;
  end if;
  begin
    insert into public.sect_expedition_party (expedition_id, role, user_id, member_name, strength)
      values (exp, party_role, me, left(coalesce(nullif(trim(as_name), ''), 'A cultivator'), 24), greatest(0, least(1, member_strength)));
  exception when unique_violation then
    if exists (select 1 from public.sect_expedition_party where expedition_id = exp and user_id = me) then raise exception 'already in the party'; end if;
    raise exception 'place taken';
  end;
  if (select count(*) from public.sect_expedition_party where expedition_id = exp) >= 5 then
    perform public.sect_expedition_set_out(exp);
  end if;
end;
$$;

-- Give up your place before the party sets out. The last to leave ends the gathering.
create or replace function public.leave_sect_expedition()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid := public.my_sect_hall_id();
  exp bigint;
begin
  if me is null then raise exception 'not signed in'; end if;
  if hall is null then raise exception 'not a member'; end if;
  perform 1 from public.sect_halls where id = hall for update;
  select id into exp from public.sect_expeditions where id = public.sect_expedition_under_way(hall) and set_out_at is null;
  if exp is null then raise exception 'already set out'; end if;
  delete from public.sect_expedition_party where expedition_id = exp and user_id = me;
  if not exists (select 1 from public.sect_expedition_party where expedition_id = exp) then
    delete from public.sect_expeditions where id = exp;
  end if;
end;
$$;

-- Set out without a full party: any member of it, once it has two or more.
create or replace function public.set_out_sect_expedition()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid := public.my_sect_hall_id();
  exp bigint;
begin
  if me is null then raise exception 'not signed in'; end if;
  if hall is null then raise exception 'not a member'; end if;
  perform 1 from public.sect_halls where id = hall for update;
  select id into exp from public.sect_expeditions where id = public.sect_expedition_under_way(hall) and set_out_at is null;
  if exp is null then raise exception 'already set out'; end if;
  if not exists (select 1 from public.sect_expedition_party where expedition_id = exp and user_id = me) then raise exception 'not in the party'; end if;
  if (select count(*) from public.sect_expedition_party where expedition_id = exp) < 2 then raise exception 'party too small'; end if;
  perform public.sect_expedition_set_out(exp);
end;
$$;

-- Your share of the oldest returned expedition you went on, as a receipt; null when none is waiting.
-- The first member to claim also raises the hall: up to 2 experience an hour for a full, able party.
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
    order by x.id limit 1 for update of x;
  if e.id is null then return null; end if;
  update public.sect_expedition_party set claimed = true where expedition_id = e.id and user_id = me;
  if not e.xp_paid then
    update public.sect_expeditions set xp_paid = true where id = e.id;
    update public.sect_halls set xp = xp + round(2 * e.hours * e.score) where id = e.hall_id;
  end if;
  insert into public.reward_receipts (user_id, slot, kind, place, hours, score)
    values (me, for_slot, 'expedition', e.place, e.hours, e.score) returning * into r;
  return public.receipt_json(r);
end;
$$;

-- Hand in pieces for this week's order. The game takes them from storage only when this succeeds.
-- How many you have handed in today, back.
create or replace function public.hand_in_to_sect_order(wanted_kind text, count_in int)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid := public.my_sect_hall_id();
  this_week text := public.sect_week_of(now());
  today date := (now() at time zone 'utc')::date;
  done_today int;
begin
  if me is null then raise exception 'not signed in'; end if;
  if hall is null then raise exception 'not a member'; end if;
  if wanted_kind is distinct from public.sect_order_kind(this_week) then raise exception 'not this week''s order'; end if;
  if count_in is null or count_in < 1 then raise exception 'nothing to hand in'; end if;
  insert into public.sect_order_hands (user_id, week, hall_id) values (me, this_week, hall) on conflict (user_id, week) do nothing;
  select case when day = today then day_pieces else 0 end into done_today from public.sect_order_hands where user_id = me and week = this_week for update;
  if done_today + count_in > public.sect_order_pieces_a_day() then raise exception 'no pieces left today'; end if;
  update public.sect_order_hands set day = today, day_pieces = done_today + count_in, pieces = sect_order_hands.pieces + count_in, hall_id = hall
    where user_id = me and week = this_week;
  insert into public.sect_hall_orders as o (hall_id, week, pieces) values (hall, this_week, count_in)
    on conflict (hall_id, week) do update set pieces = o.pieces + excluded.pieces;
  return done_today + count_in;
end;
$$;

-- Your share of a filled order, this week's or last week's, as a receipt. The first to claim a week's
-- share raises the hall as the gift goal does.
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
    order by h.week limit 1;
  if wk is null then raise exception 'order not filled'; end if;
  update public.sect_order_hands set claimed = true where user_id = me and week = wk;
  update public.sect_hall_orders set paid = true where hall_id = hall and week = wk and not paid;
  if found then update public.sect_halls set xp = xp + public.sect_goal_xp() where id = hall; end if;
  insert into public.reward_receipts (user_id, slot, kind, week, order_kind) values (me, for_slot, 'sect_order', wk, public.sect_order_kind(wk))
    returning * into r;
  return public.receipt_json(r);
end;
$$;

-- The expedition and the order, as the hall page shows them: null when you are in no sect.
create or replace function public.sect_hall_work()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  hall uuid := public.my_sect_hall_id();
  this_week text := public.sect_week_of(now());
  last_week text := public.sect_week_of(now() - interval '7 days');
  today date := (now() at time zone 'utc')::date;
  exp bigint;
  hands public.sect_order_hands%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  if hall is null then return null; end if;
  exp := public.sect_expedition_under_way(hall);
  select * into hands from public.sect_order_hands where user_id = me and week = this_week;
  return jsonb_build_object(
    'expedition', (
      select jsonb_build_object('place', e.place, 'hours', e.hours, 'set_out_at', e.set_out_at, 'returns_at', e.returns_at, 'score', e.score,
        'party', (select coalesce(jsonb_agg(jsonb_build_object('role', p.role, 'name', p.member_name, 'strength', p.strength, 'me', p.user_id = me)), '[]'::jsonb)
                  from public.sect_expedition_party p where p.expedition_id = e.id))
      from public.sect_expeditions e where e.id = exp),
    'shares_waiting', (select count(*) from public.sect_expedition_party p join public.sect_expeditions x on x.id = p.expedition_id
                       where p.user_id = me and not p.claimed and x.returns_at <= now()),
    'order', jsonb_build_object(
      'kind', public.sect_order_kind(this_week),
      'target', public.sect_goal_target(hall),
      'pieces', coalesce((select pieces from public.sect_hall_orders where hall_id = hall and week = this_week), 0),
      'mine', coalesce(hands.pieces, 0),
      'today', case when hands.day = today then hands.day_pieces else 0 end,
      'to_claim', exists (
        select 1 from public.sect_order_hands h join public.sect_hall_orders o on o.hall_id = h.hall_id and o.week = h.week
        where h.user_id = me and h.hall_id = hall and not h.claimed and h.pieces > 0 and h.week in (this_week, last_week)
          and o.pieces >= public.sect_goal_target(hall))
    )
  );
end;
$$;

-- The history (019) learns the two new shares.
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
        'week', r.week, 'place', r.place, 'score', r.score, 'order_kind', r.order_kind,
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

revoke all on function public.sect_place_hours(text), public.sect_order_pieces_a_day(), public.sect_order_kind(text),
  public.my_sect_hall_id(), public.sect_expedition_under_way(uuid), public.sect_expedition_set_out(bigint) from public, anon, authenticated;
revoke all on function public.join_sect_expedition(text, text, real, text), public.leave_sect_expedition(), public.set_out_sect_expedition(),
  public.claim_expedition_share(smallint), public.hand_in_to_sect_order(text, int), public.claim_sect_order_share(smallint),
  public.sect_hall_work(), public.online_history() from public, anon;
grant execute on function public.join_sect_expedition(text, text, real, text), public.leave_sect_expedition(), public.set_out_sect_expedition(),
  public.claim_expedition_share(smallint), public.hand_in_to_sect_order(text, int), public.claim_sect_order_share(smallint),
  public.sect_hall_work(), public.online_history() to authenticated;

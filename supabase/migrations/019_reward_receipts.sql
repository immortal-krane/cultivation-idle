-- Ascendant Dao: rewards that can never go missing, and a history of what you gave and got (2026-11-16,
-- stage 44 release 1).
--
-- Until now a friend's gift, the sect's weekly goal and last week's sect war were marked claimed on the
-- server first and only then put into the save. Closing the tab, losing the connection or a save that
-- failed in between lost the reward for good, because the server would not give it twice.
--
-- Now each claim leaves a receipt. The game puts the reward into the save, writes the save, and only
-- then settles the receipt. A receipt that is never settled is handed back the next time that
-- cultivator opens the game, and the save remembers the receipts it has already paid, so a reward
-- arrives exactly once: never lost, never doubled. Receipts belong to one cultivator (the save slot that
-- claimed it), so another cultivator on the same account never collects it.
--
-- The old functions (open_gift, claim_sect_goal, claim_sect_war) stay, so a game still open from before
-- this update keeps working. Run after 006, 013 and 015. Until it is run the game claims the old way.
-- Safe to run more than once.

create table if not exists public.reward_receipts (
  id          bigint      generated always as identity primary key,
  user_id     uuid        not null references auth.users (id) on delete cascade,
  slot        smallint    not null default 0 check (slot between 0 and 9),
  kind        text        not null check (kind in ('gift', 'sect_goal', 'sect_war')),
  -- A gift: its kind, its letter line and who sent it. A war: how it ended. A goal or war: its week.
  gift_kind   text        check (gift_kind in ('envelope', 'pill', 'feast', 'feed', 'letter')),
  gift_line   smallint    check (gift_line between 0 and 31),
  from_name   text        check (char_length(from_name) <= 24),
  outcome     text        check (outcome in ('won', 'draw', 'lost')),
  week        text,
  created_at  timestamptz not null default now(),
  settled_at  timestamptz
);
create index if not exists reward_receipts_open on public.reward_receipts (user_id, slot) where settled_at is null;
create index if not exists reward_receipts_mine on public.reward_receipts (user_id, created_at desc);

-- The gifts given to your sect hall, for the history. Nothing reads it but online_history.
create table if not exists public.sect_hall_gift_log (
  id          bigint      generated always as identity primary key,
  user_id     uuid        not null references auth.users (id) on delete cascade,
  hall_name   text        not null,
  given_at    timestamptz not null default now()
);
create index if not exists sect_hall_gift_log_mine on public.sect_hall_gift_log (user_id, given_at desc);

-- No policies: only the functions below read or write them.
alter table public.reward_receipts enable row level security;
alter table public.sect_hall_gift_log enable row level security;

-- A receipt as the game reads it.
create or replace function public.receipt_json(r public.reward_receipts)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('id', r.id, 'kind', r.kind, 'gift_kind', r.gift_kind, 'gift_line', r.gift_line,
    'from_name', r.from_name, 'outcome', r.outcome, 'week', r.week, 'at', r.created_at);
$$;

-- Open a friend's gift for one cultivator: its receipt, or null if it was opened already.
create or replace function public.claim_gift(gift_id bigint, for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  g public.gifts%rowtype;
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  update public.gifts set claimed = true where id = gift_id and to_id = me and not claimed returning * into g;
  if g.id is null then return null; end if;
  insert into public.reward_receipts (user_id, slot, kind, gift_kind, gift_line, from_name)
    values (me, for_slot, 'gift', g.kind, g.line,
      coalesce((select left(c.name, 24) from public.friend_codes c where c.user_id = g.from_id), 'A friend'))
    returning * into r;
  return public.receipt_json(r);
end;
$$;

-- Your share of the week's sect goal, as a receipt. The goal's own rules are claim_sect_goal's (015).
create or replace function public.claim_sect_goal_share(for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  perform public.claim_sect_goal();
  insert into public.reward_receipts (user_id, slot, kind, week) values (me, for_slot, 'sect_goal', public.sect_week_of(now()))
    returning * into r;
  return public.receipt_json(r);
end;
$$;

-- Your share of last week's sect war, as a receipt; null when there was nothing to claim.
create or replace function public.claim_sect_war_share(for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  result text;
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  result := public.claim_sect_war();
  if result is null then return null; end if;
  insert into public.reward_receipts (user_id, slot, kind, outcome, week)
    values (me, for_slot, 'sect_war', result, public.sect_week_of(now() - interval '7 days'))
    returning * into r;
  return public.receipt_json(r);
end;
$$;

-- The receipts one cultivator has not settled yet, oldest first.
create or replace function public.open_receipts(for_slot smallint)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.receipt_json(r) order by r.id), '[]'::jsonb)
  from public.reward_receipts r
  where r.user_id = auth.uid() and r.slot = for_slot and r.settled_at is null;
$$;

-- The save has the rewards: settle their receipts. Old settled receipts are cleared after 90 days.
create or replace function public.settle_receipts(ids bigint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  update public.reward_receipts set settled_at = now() where user_id = me and id = any (ids[1:100]) and settled_at is null;
  delete from public.reward_receipts where user_id = me and settled_at < now() - interval '90 days';
  delete from public.sect_hall_gift_log where user_id = me and given_at < now() - interval '90 days';
end;
$$;

-- The give from 015, now also written to the history.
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
  insert into public.sect_hall_gift_log (user_id, hall_name) select me, h.name from public.sect_halls h where h.id = hall;
  return given + 1;
end;
$$;

-- What you gave, received and claimed in the last 90 days, newest first (60 at most): gifts sent to
-- friends and whether they were opened, rewards received with whether the save has them, and gifts to
-- your sect hall.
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
        'week', r.week, 'settled', r.settled_at is not null, 'at', r.created_at), r.created_at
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

revoke all on function public.receipt_json(public.reward_receipts) from public, anon, authenticated;
revoke all on function public.claim_gift(bigint, smallint), public.claim_sect_goal_share(smallint), public.claim_sect_war_share(smallint),
  public.open_receipts(smallint), public.settle_receipts(bigint[]), public.online_history() from public, anon;
grant execute on function public.claim_gift(bigint, smallint), public.claim_sect_goal_share(smallint), public.claim_sect_war_share(smallint),
  public.open_receipts(smallint), public.settle_receipts(bigint[]), public.online_history() to authenticated;

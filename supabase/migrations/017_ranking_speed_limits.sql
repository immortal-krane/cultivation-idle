-- Ascendant Dao: speed limits on the rankings, and a list of who looks wrong (2026-11-09).
--
-- The ceilings ask whether a number is too big for a realm. These ask whether it could have got there
-- since the last time the account wrote. They are generous on purpose, and a player is never told:
--
--   Realm     up to 3 a window below Void Refinement, 1 from there on, plus 1 for every
--             6 hours since the window began. A jump past that is not written at all, and the row
--             stays as it was until enough time has passed.
--   Power     up to 1,000 times, and again for each hour since the window began. Past it, held there.
--   Wealth    the same.
--
-- A window is at least an hour. The record is kept apart from the row, so leaving the ranking and
-- rejoining does not start a new one. The first row an account ever writes is taken as it comes: a
-- player bringing an old save onto an account is not a cheat. That row still shows on the list below.
--
-- Run after 016. Safe to run more than once.
--
-- To see who looks wrong, run this in the SQL editor, weekly or when Discord says something is off:
--
--   select * from public.suspicious_ranking();
--
-- It only suggests. A real player can land on it, so look before you block.

create table if not exists public.ranking_watch (
  user_id        uuid     not null references auth.users (id) on delete cascade,
  slot           smallint not null,
  at             timestamptz not null default now(),
  realm          smallint not null,
  power          numeric  not null,
  wealth         numeric  not null,
  strikes        int      not null default 0,
  last_strike    text,
  last_strike_at timestamptz,
  primary key (user_id, slot)
);
alter table public.ranking_watch enable row level security;
revoke all on public.ranking_watch from anon, authenticated;

insert into public.ranking_watch (user_id, slot, realm, power, wealth)
  select user_id, slot, realm, power, wealth from public.cultivators
  on conflict (user_id, slot) do nothing;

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
  caught text := null;
begin
  select * into w from public.ranking_watch where user_id = new.user_id and slot = new.slot for update;
  if w.user_id is null then
    insert into public.ranking_watch (user_id, slot, realm, power, wealth) values (new.user_id, new.slot, new.realm, new.power, new.wealth);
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
    caught := 'power';
  end if;
  if new.wealth > max_wealth then
    new.wealth := floor(max_wealth);
    caught := coalesce(caught || ' and ', '') || 'wealth';
  end if;
  if caught is not null then
    update public.ranking_watch set strikes = strikes + 1, last_strike = caught, last_strike_at = now()
      where user_id = new.user_id and slot = new.slot;
  end if;

  if hours >= 1 then
    update public.ranking_watch set at = now(), realm = new.realm, power = new.power, wealth = new.wealth
      where user_id = new.user_id and slot = new.slot;
  end if;
  return new;
end;
$$;
revoke all on function public.ranking_speed_limit() from public, anon, authenticated;

drop trigger if exists cultivators_speed_limit on public.cultivators;
create trigger cultivators_speed_limit before insert or update on public.cultivators
  for each row execute function public.ranking_speed_limit();

-- The ceiling for each realm, as in 011 and src/data/heavenlyRanking.ts (powerCeiling).
create or replace function public.ranking_power_ceiling(for_realm int)
returns numeric language sql immutable set search_path = '' as $$
  select (array[
    1.22e5, 3.46e5, 1.14e6, 3.87e6, 1.34e7, 4.47e7,
    3.10e8, 1.16e9, 4.35e9, 1.63e10, 6.09e10, 2.28e11,
    8.51e11, 3.18e12, 1.19e13, 4.46e13, 1.67e14, 6.25e14,
    2.34e15, 8.75e15, 3.27e16, 1.22e17, 4.58e17, 1.71e18,
    6.42e18, 2.40e19, 8.98e19, 3.36e20, 1.26e21, 4.71e21,
    1.76e22, 6.59e22, 2.46e23, 9.22e23, 3.45e24, 1.29e25,
    4.83e25, 1.81e26, 6.76e26, 2.53e27, 9.47e27, 3.54e28
  ]::numeric[])[for_realm + 1];
$$;
revoke all on function public.ranking_power_ceiling(int) from public, anon, authenticated;

-- Everyone on the board with something that looks wrong, the most reasons first. Only you can run this.
create or replace function public.suspicious_ranking()
returns table (name text, realm smallint, power text, wealth text, kills bigint, achievements smallint, lives int, account_age_days int, speed_strikes int, reasons text[], user_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select * from (
    select c.name, c.realm, c.power::text, c.wealth::text, c.kills, c.achievements, c.lives,
      floor(extract(epoch from now() - u.created_at) / 86400)::int,
      coalesce(w.strikes, 0),
      array_remove(array[
        case when c.power >= 0.98 * public.ranking_power_ceiling(c.realm) then 'power at the limit' end,
        case when c.wealth >= 0.9 * 200000000 * power(3.6::numeric, c.realm::numeric) then 'wealth at the limit' end,
        case when c.realm >= 6 and c.kills < 200 * c.realm then 'high realm, few kills' end,
        case when c.realm >= 6 and c.achievements < 20 then 'high realm, few achievements' end,
        case when c.realm >= 6 and now() - u.created_at < make_interval(days => c.realm) then 'high realm on a young account' end,
        case when coalesce(w.strikes, 0) > 0 then 'went over a speed limit: ' || w.last_strike end
      ], null) as reasons,
      c.user_id
    from public.cultivators c
    join auth.users u on u.id = c.user_id
    left join public.ranking_watch w on w.user_id = c.user_id and w.slot = c.slot
    where not c.hidden
  ) t
  where cardinality(t.reasons) > 0
  order by cardinality(t.reasons) desc, t.wealth::numeric desc;
$$;
revoke all on function public.suspicious_ranking() from public, anon, authenticated;

-- Ascendant Dao: fixes from the security audit of 2026-12-22.
--
-- 1. A standing is written only by its own account. The rules that say so (row level security) are
--    asked after a table's BEFORE triggers have run, and one of those triggers (028) takes the
--    account's other cultivator down with the owner's rights. So the account is now checked first.
-- 2. A standing refused for its achievements no longer sets the record its next one is measured by,
--    and a standing that stops saying how long it has played keeps the last time it gave.
-- 3. A blocked account's sect hall is hidden, as its other rows are (016), so nobody new joins it.
-- 4. Names everyone reads hold no unseen characters, none that turn the line round, and something to see.
-- 5. The season's server reads a character in one piece, and stores a piece of play only where the
--    last one ended (supabase/functions/ranked-ascent).
-- 6. Smaller: a save's name column is held to a name's length, and players' roles lose table rights
--    the game never uses.
--
-- Run after 049. The season's server of before this migration keeps working after it; the new one needs
-- it, so run this first and then deploy ranked-ascent. Safe to run more than once.

-- 1. Its own account ----------------------------------------------------------------------------------
-- Not security definer: current_user must be the asking role. Triggers run in the order of their
-- names, and this one's comes before every other on both tables.
create or replace function public.own_row_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') and new.user_id is distinct from auth.uid() then
    raise exception 'Not your own row.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists a_own_row on public.cultivators;
create trigger a_own_row before insert or update on public.cultivators
  for each row execute function public.own_row_only();
drop trigger if exists a_own_row on public.player_sects;
create trigger a_own_row before insert or update on public.player_sects
  for each row execute function public.own_row_only();

-- 2. The ranking's speed limit (029), as it stands live, with the two changes marked "050" --------------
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
    -- 050: the numbers of a refused standing are not where the next one starts from.
    insert into public.ranking_watch as rw (user_id, slot, realm, power, wealth, kills, played, strikes, last_strike, last_strike_at)
      values (new.user_id, new.slot, new.realm, 0, 0, 0, null, 1,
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

  -- 050: a record begun by a refused standing (nothing in it but the realm) measures nothing yet.
  if w.power > 0 or w.wealth > 0 then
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

  if hours >= 1 or (w.power = 0 and w.wealth = 0) then
    -- 050: left out once, the time played kept its limit only until the next row that gave it.
    update public.ranking_watch set at = now(), realm = new.realm, power = new.power, wealth = new.wealth, kills = new.kills, played = coalesce(new.played, played)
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

-- 3. Blocked accounts' sect halls (a hall's id is its founder's account) --------------------------------
create or replace function public.keep_blocked_hall_hidden()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.ranking_blocked b where b.user_id = new.id) then
    new.hidden := true;
  end if;
  return new;
end;
$$;
revoke all on function public.keep_blocked_hall_hidden() from public, anon, authenticated;
drop trigger if exists sect_halls_keep_blocked_hidden on public.sect_halls;
create trigger sect_halls_keep_blocked_hidden before insert or update on public.sect_halls
  for each row execute function public.keep_blocked_hall_hidden();
update public.sect_halls h set hidden = true
  where not h.hidden and exists (select 1 from public.ranking_blocked b where b.user_id = h.id);

-- 4. Names that can be read --------------------------------------------------------------------------
-- New and changed rows only ("not valid"): a name already standing is left as it is. The joiner
-- (200D) that holds an emoji together is allowed.
do $$
declare
  col record;
  rule text;
begin
  for col in
    select * from (values
      ('cultivators', 'name'), ('player_sects', 'name'), ('player_sects', 'founder'), ('sect_halls', 'name'),
      ('sect_halls', 'founder_name'), ('sect_hall_members', 'name'), ('ranked_ascent', 'name')
    ) as v(tbl, name)
  loop
    rule := col.tbl || '_' || col.name || '_shows';
    execute format('alter table public.%I drop constraint if exists %I', col.tbl, rule);
    execute format(
      'alter table public.%I add constraint %I check (%I !~ %L and %I ~ %L) not valid',
      col.tbl, rule, col.name, '[\u0001-\u001F\u007F-\u009F\u00AD\u200B\u200C\u200E\u200F\u2028-\u202E\u2060-\u206F\uFEFF]',
      col.name, '[^\s\u00A0\u115F\u1160\u2000-\u200A\u200D\u2800\u3000\u3164\uFFA0]');
  end loop;
end;
$$;

-- 5. The season's store ------------------------------------------------------------------------------
create or replace function public.ranked_load(p_user uuid, p_season text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('revision', c.revision, 'state', c.state, 'last_at', c.last_at, 'full', s.state)
  from public.ranked_characters c
  join public.ranked_secrets s on s.user_id = c.user_id and s.season = c.season
  where c.user_id = p_user and c.season = p_season;
$$;

-- A piece of a long stretch of play, under the same revision: taken only if it starts where the last ended.
create or replace function public.ranked_store_piece(
  p_user uuid, p_season text, p_base integer, p_from bigint, p_full text, p_player text, p_hash text, p_last_at bigint
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_last_at < p_from then return false; end if;
  update public.ranked_characters
    set state = p_player, state_hash = p_hash, last_at = p_last_at, updated_at = now()
    where user_id = p_user and season = p_season and revision = p_base and last_at = p_from;
  if not found then return false; end if;
  update public.ranked_secrets set state = p_full where user_id = p_user and season = p_season;
  return true;
end;
$$;

-- 036's, with the moment the play began checked too. The one without it stays for the server of before.
create or replace function public.ranked_accept(
  p_user uuid, p_season text, p_segment text, p_base integer, p_from bigint, p_full text, p_player text, p_hash text,
  p_last_at bigint, p_realm integer, p_stage integer, p_result jsonb
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  held bigint;
begin
  select last_at into held from public.ranked_characters
    where user_id = p_user and season = p_season and revision = p_base for update;
  if held is not null and (held <> p_from or p_last_at < held) then
    return jsonb_build_object('conflict', true);
  end if;
  return public.ranked_accept(p_user, p_season, p_segment, p_base, p_full, p_player, p_hash, p_last_at, p_realm, p_stage, p_result);
end;
$$;

revoke all on function public.ranked_load(uuid, text) from public, anon, authenticated;
revoke all on function public.ranked_store_piece(uuid, text, integer, bigint, text, text, text, bigint) from public, anon, authenticated;
revoke all on function public.ranked_accept(uuid, text, text, integer, bigint, text, text, text, bigint, integer, integer, jsonb) from public, anon, authenticated;
grant execute on function public.ranked_load(uuid, text) to service_role;
grant execute on function public.ranked_store_piece(uuid, text, integer, bigint, text, text, text, bigint) to service_role;
grant execute on function public.ranked_accept(uuid, text, text, integer, bigint, text, text, text, bigint, integer, integer, jsonb) to service_role;

-- Hashes made with the seed in them (the server no longer makes such ones).
update public.ranked_characters set state_hash = '' where state_hash <> '';

-- 6. Smaller -----------------------------------------------------------------------------------------
alter table public.saves drop constraint if exists saves_character_name_length;
alter table public.saves add constraint saves_character_name_length check (character_name is null or char_length(character_name) <= 64) not valid;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

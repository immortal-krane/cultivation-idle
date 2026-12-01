-- 028: one cultivator per account on the Heavenly Ranking and the sects' board.
--
-- An account may hold up to ten cultivators (saves.slot), and until now each could stand on the
-- ranking on its own, so one player could fill several places (a player's question, 2026-12-01).
-- From here an account stands once: putting a cultivator up takes the account's other one down,
-- from both boards. Nothing else changes: the other cultivator's save, its duels and its sect hall
-- are untouched, and it can be put back up (taking this one down) whenever its player likes.
--
-- The game (src/platform/heavenlyRanking.ts) only adds a cultivator when its player presses
-- "Show me on the Heavenly Ranking". Its regular refresh only updates a standing that is still
-- there, and a cultivator that finds itself taken down by another clears its own flag. So two
-- cultivators on one account never take turns pushing each other off.
--
-- Safe to run before or after the game update that comes with it, and more than once.

-- 1. Accounts with several cultivators up keep the strongest (highest power, then the newest).
delete from public.cultivators c
  using (
    select user_id, slot, row_number() over (partition by user_id order by power desc, updated_at desc, slot) as n
    from public.cultivators
  ) ranked
  where ranked.user_id = c.user_id and ranked.slot = c.slot and ranked.n > 1;

-- A sect stands on its board only while its founder stands on the ranking (010): the sects of the
-- cultivators taken down go too. An account with no cultivator up keeps its strongest sect row.
delete from public.player_sects p
  where exists (select 1 from public.cultivators c where c.user_id = p.user_id)
    and not exists (select 1 from public.cultivators c where c.user_id = p.user_id and c.slot = p.slot);
delete from public.player_sects p
  using (
    select user_id, slot, row_number() over (partition by user_id order by might desc, slot) as n
    from public.player_sects
  ) ranked
  where ranked.user_id = p.user_id and ranked.slot = p.slot and ranked.n > 1;

-- 2. Putting a cultivator up takes the account's other one off both boards first.
create or replace function public.one_standing_per_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.cultivators where user_id = new.user_id and slot <> new.slot;
  delete from public.player_sects where user_id = new.user_id and slot <> new.slot;
  return new;
end;
$$;
revoke all on function public.one_standing_per_account() from public, anon, authenticated;

drop trigger if exists cultivators_one_per_account on public.cultivators;
create trigger cultivators_one_per_account before insert on public.cultivators
  for each row execute function public.one_standing_per_account();

-- 3. A sect goes up only for the cultivator the account has on the ranking: an older page still open
-- for the cultivator that was taken down cannot put its sect back beside the other.
create or replace function public.refuse_sect_of_another_slot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.cultivators where user_id = new.user_id and slot <> new.slot) then
    raise exception 'Another cultivator on this account stands on the ranking.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.refuse_sect_of_another_slot() from public, anon, authenticated;

drop trigger if exists player_sects_one_per_account on public.player_sects;
create trigger player_sects_one_per_account before insert or update on public.player_sects
  for each row execute function public.refuse_sect_of_another_slot();

-- 4. The rule itself, whatever writes the rows.
create unique index if not exists cultivators_one_per_account on public.cultivators (user_id);
create unique index if not exists player_sects_one_per_account on public.player_sects (user_id);

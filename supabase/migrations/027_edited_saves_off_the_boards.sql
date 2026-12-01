-- 027: a cultivator whose save is marked as edited stands on no public board.
--
-- The game marks a save `edited` when its checksum does not match (src/engine/save.ts) and keeps the
-- mark through every later save, and the client already refuses to publish such a cultivator
-- (src/engine/systems/heavenlyRanking.ts, rankingIneligible). This is the same rule on the server,
-- for the cases the client cannot cover: an older page still cached in a tab, a withdrawal that
-- never reached the server, or a request sent by hand.
--
-- What it reads is the account's own cloud row (`saves.data->>'edited'`), which the player can
-- write. So this is the same first layer as the client's, not proof that a save is honest: it stops
-- an edited save that kept its mark, and nothing more. See docs/VERIFIED-RANKING-PLAN.md.
--
-- Scope: one account and one slot. Another cultivator on the same account is untouched, and nobody
-- is added to ranking_blocked (016): an edited save is not a ban.
--
-- Safe to run before or after the game update that comes with it, and more than once.

-- 1. A cloud save written with the mark takes that slot off both boards.
create or replace function public.withdraw_edited_standing()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.cultivators where user_id = new.user_id and slot = new.slot;
  delete from public.player_sects where user_id = new.user_id and slot = new.slot;
  return null;
end;
$$;
revoke all on function public.withdraw_edited_standing() from public, anon, authenticated;

drop trigger if exists saves_withdraw_edited on public.saves;
create trigger saves_withdraw_edited after insert or update on public.saves
  for each row when ((new.data ->> 'edited') = 'true')
  execute function public.withdraw_edited_standing();

-- 2. While that slot's cloud save carries the mark, it cannot be put back on either board.
create or replace function public.refuse_edited_standing()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.saves s
    where s.user_id = new.user_id and s.slot = new.slot and (s.data ->> 'edited') = 'true'
  ) then
    raise exception 'This save was marked as edited, so this cultivator is ineligible for public rankings.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.refuse_edited_standing() from public, anon, authenticated;

drop trigger if exists cultivators_refuse_edited on public.cultivators;
create trigger cultivators_refuse_edited before insert or update on public.cultivators
  for each row execute function public.refuse_edited_standing();

drop trigger if exists player_sects_refuse_edited on public.player_sects;
create trigger player_sects_refuse_edited before insert or update on public.player_sects
  for each row execute function public.refuse_edited_standing();

-- 3. Standings already up for a slot whose cloud save is marked come down now.
delete from public.cultivators c
  using public.saves s
  where s.user_id = c.user_id and s.slot = c.slot and (s.data ->> 'edited') = 'true';
delete from public.player_sects p
  using public.saves s
  where s.user_id = p.user_id and s.slot = p.slot and (s.data ->> 'edited') = 'true';

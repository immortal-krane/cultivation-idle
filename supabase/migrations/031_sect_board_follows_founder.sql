-- Ascendant Dao: a sect on the board stands on its founder's standing (2026-12-01, security audit).
--
-- Two gaps the audit found in the sects' board (010):
--   1. Might had no ceiling but 1e32, so a hand-written row could top every tier.
--   2. A sect stayed up after its founder's standing was taken down or hidden, and its founder and
--      realm were whatever the row said.
--
-- Now a sect row goes up or changes only beside a visible standing of the same account and slot on
-- the Heavenly Ranking (`cultivators`), and takes its founder's name and realm from that standing.
-- Its might is held to ten times the founder's power, plus a million for the first realms. The
-- founder's power already has its realm's ceiling (005, 009). On the live board (122 sects, 2026-12-01)
-- the most any sect held was 2.4 times its founder's power, so ten leaves room for a strong sect.
-- Taking a standing down takes its sect down; hiding it hides the sect.
--
-- Run after 030. Safe to run more than once.

create or replace function public.sect_follows_founder()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  standing record;
begin
  select c.name, c.realm, c.power, c.hidden into standing
    from public.cultivators c
    where c.user_id = new.user_id and c.slot = new.slot;
  if not found then
    raise exception 'A sect stands on the board only beside its founder on the Heavenly Ranking.'
      using errcode = 'P0001';
  end if;
  new.founder := left(standing.name, 24);
  new.realm := standing.realm;
  if standing.hidden then
    new.hidden := true;
  end if;
  if new.might > 10 * standing.power::numeric + 1000000 then
    raise exception 'This sect is stronger than its founder could lead.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.sect_follows_founder() from public, anon, authenticated;

drop trigger if exists player_sects_follow_founder on public.player_sects;
create trigger player_sects_follow_founder before insert or update on public.player_sects
  for each row execute function public.sect_follows_founder();

-- A standing taken down takes its sect with it; a standing hidden hides it.
create or replace function public.founder_takes_sect()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.player_sects where user_id = old.user_id and slot = old.slot;
    return old;
  end if;
  if new.hidden and not old.hidden then
    update public.player_sects set hidden = true where user_id = new.user_id and slot = new.slot;
  end if;
  return new;
end;
$$;
revoke all on function public.founder_takes_sect() from public, anon, authenticated;

drop trigger if exists cultivators_take_sect on public.cultivators;
create trigger cultivators_take_sect after delete or update of hidden on public.cultivators
  for each row execute function public.founder_takes_sect();

-- What is already up: sects with no standing beside them come down, hidden founders hide their sect.
delete from public.player_sects p
  where not exists (select 1 from public.cultivators c where c.user_id = p.user_id and c.slot = p.slot);
update public.player_sects p set hidden = true
  from public.cultivators c
  where c.user_id = p.user_id and c.slot = p.slot and c.hidden and not p.hidden;
-- And every founder's name and realm is the standing's (this runs the trigger above on each row).
update public.player_sects set updated_at = updated_at;

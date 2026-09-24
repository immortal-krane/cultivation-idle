-- Ascendant Dao — make `updated_at` the server's opinion, not the client's.
--
-- `updated_at` is what decides which copy of a character survives when a device and the cloud have
-- both moved on since they last agreed (see resolveSlot in src/platform/session.ts). It was being
-- sent up by the browser, which means it was really "whatever this machine thinks the time is".
-- A phone with a clock an hour slow loses every conflict it should win, and one an hour fast wins
-- every conflict it should lose — and the losing side is overwritten. Nobody would ever work out
-- why, because the clock looks right to the person holding it.
--
-- Postgres knows what time it is. After this, the column is set by the database on every write and
-- a value sent by a client is ignored rather than trusted.
--
-- Safe to run more than once, and safe to run while players are online: existing rows keep their
-- current timestamps.

create or replace function public.saves_set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists saves_set_updated_at on public.saves;

create trigger saves_set_updated_at
  before insert or update on public.saves
  for each row
  execute function public.saves_set_updated_at();

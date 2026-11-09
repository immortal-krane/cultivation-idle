-- Ascendant Dao: a ceiling on wealth, and a block list for the rankings (2026-11-09).
--
-- The ranking limited combat power, realm and achievements but not wealth, and a row reached the top
-- with a 1 and two hundred zeros. Each realm now has a ceiling, the same in src/data/heavenlyRanking.ts
-- (wealthCeiling), which is a hundred thousand times what that realm's stone wagers are built round:
-- the richest real cultivators on the board hold about thirty-five times.
--
-- `hidden` alone was not enough: a player may delete their own row, and a new row starts visible. An
-- account on the block list is hidden again every time it writes, on both boards, and it is not told.
--
-- To block someone:    insert into public.ranking_blocked (user_id, reason) values ('THE-ID', 'why');
-- To let them back:    delete from public.ranking_blocked where user_id = 'THE-ID';
--                      update public.cultivators set hidden = false where user_id = 'THE-ID';
--                      update public.player_sects set hidden = false where user_id = 'THE-ID';
--
-- Run this whenever you like. Safe to run more than once.

create table if not exists public.ranking_blocked (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  reason     text        not null default '',
  blocked_at timestamptz not null default now()
);
alter table public.ranking_blocked enable row level security;
revoke all on public.ranking_blocked from anon, authenticated;

-- Everyone already hidden by hand stays hidden.
insert into public.ranking_blocked (user_id, reason)
  select distinct user_id, 'hidden before the block list existed' from public.cultivators where hidden
  on conflict (user_id) do nothing;

create or replace function public.keep_blocked_hidden()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.ranking_blocked b where b.user_id = new.user_id) then
    new.hidden := true;
  end if;
  return new;
end;
$$;
revoke all on function public.keep_blocked_hidden() from public, anon, authenticated;

drop trigger if exists cultivators_keep_blocked_hidden on public.cultivators;
create trigger cultivators_keep_blocked_hidden before insert or update on public.cultivators
  for each row execute function public.keep_blocked_hidden();

drop trigger if exists player_sects_keep_blocked_hidden on public.player_sects;
create trigger player_sects_keep_blocked_hidden before insert or update on public.player_sects
  for each row execute function public.keep_blocked_hidden();

-- Bring anything over the ceiling down to it, so the check below can be added.
update public.cultivators
  set wealth = floor(200000000 * power(3.6::numeric, realm::numeric))
  where wealth > 200000000 * power(3.6::numeric, realm::numeric);

alter table public.cultivators drop constraint if exists cultivators_wealth_ceiling;
alter table public.cultivators add constraint cultivators_wealth_ceiling
  check (wealth <= 200000000 * power(3.6::numeric, realm::numeric));

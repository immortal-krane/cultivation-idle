-- 034: errands done in the Steam edition, paid through the receipts (019) exactly once.
--
-- Written with the Steam prototype (docs/STEAM-UNITY-PLAN.md). Live: found applied on 2026-12-07 (run by
-- hand, so it is not in the migration history); kind, column, index, receipt_json and claim_commission all match.
--
-- A commission (src/data/commissions.ts) is claimed by the Steam client when the player finishes it.
-- The claim is keyed by (account, cultivator slot, commission, sect week), so it can be sent again after
-- a dropped connection and always answers with the SAME receipt: the server never makes a second. The
-- reward itself is not decided here. The receipt names the commission, and the game's engine pays it
-- into the save (engine/systems/receipts.ts) on whichever edition opens the cultivator first; the save
-- remembers the receipts it has paid, so it is paid once. The receipt is settled only after the save
-- holding it is written.
--
-- What the server checks, and what it cannot: the errand must be one the game has (the list below,
-- kept equal to src/data/commissions.ts by src/crossplay/commissionsSql.test.ts), and the cultivator
-- must be one this account has a save for. It cannot tell that the errand was really walked: any
-- signed-in player could claim each errand once a week for each cultivator from a browser console. The
-- unique index caps that at one per cultivator, errand and week, so keep each errand's reward small
-- (a third of a sect hall's weekly share today). A bigger errand needs its own check first.
--
-- Run after 019 and 021, and in number order with any later migration that replaces receipt_json:
-- the version below lists every receipt field as of 033. Safe to run more than once.

alter table public.reward_receipts drop constraint if exists reward_receipts_kind_check;
alter table public.reward_receipts add constraint reward_receipts_kind_check
  check (kind in ('gift', 'sect_goal', 'sect_war', 'expedition', 'sect_order', 'calamity', 'commission'));
alter table public.reward_receipts add column if not exists commission text
  check (commission is null or commission ~ '^[a-zA-Z][a-zA-Z0-9]{0,39}$');

-- The rule itself: one receipt per cultivator, commission and week, whatever writes the rows.
create unique index if not exists reward_receipts_one_commission
  on public.reward_receipts (user_id, slot, commission, week) where kind = 'commission';

create or replace function public.receipt_json(r public.reward_receipts)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('id', r.id, 'kind', r.kind, 'gift_kind', r.gift_kind, 'gift_line', r.gift_line,
    'from_name', r.from_name, 'outcome', r.outcome, 'week', r.week, 'place', r.place, 'hours', r.hours,
    'score', r.score, 'order_kind', r.order_kind, 'points', r.points, 'form', r.form,
    'commission', r.commission, 'at', r.created_at, 'settled', r.settled_at is not null);
$$;
revoke all on function public.receipt_json(public.reward_receipts) from public, anon, authenticated;

-- Claim a commission for one cultivator this week. The same call again (a retry) returns the same
-- receipt; once it is settled, the week's commission is done and the answer says so ('settled': true).
create or replace function public.claim_commission(which text, for_slot smallint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  wk text := public.sect_week_of(now());
  r public.reward_receipts%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  if for_slot < 0 or for_slot > 9 then raise exception 'no such cultivator'; end if;
  -- The errands the game has (src/data/commissions.ts). A new errand adds its id here, in a new migration.
  if which is null or which not in ('waystationTea') then raise exception 'no such errand'; end if;
  if not exists (select 1 from public.saves where user_id = me and slot = for_slot) then
    raise exception 'no such cultivator';
  end if;
  insert into public.reward_receipts (user_id, slot, kind, commission, week)
    values (me, for_slot, 'commission', which, wk)
    on conflict (user_id, slot, commission, week) where kind = 'commission' do nothing
    returning * into r;
  if r.id is null then
    select * into r from public.reward_receipts
      where user_id = me and slot = for_slot and kind = 'commission' and commission = which and week = wk;
  end if;
  return public.receipt_json(r);
end;
$$;

revoke all on function public.claim_commission(text, smallint) from public, anon;
grant execute on function public.claim_commission(text, smallint) to authenticated;

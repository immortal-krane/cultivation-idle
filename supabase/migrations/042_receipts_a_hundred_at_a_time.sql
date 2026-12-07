-- Ascendant Dao: rewards the server keeps, a hundred at a time (fair-play audit F3, 2026-12-07,
-- docs/LOOPHOLE-AUDIT-2026-12-07.md).
--
-- open_receipts (019) handed back every unsettled receipt, settle_receipts settles the first 100 of
-- what it is sent, and a save remembers the last 200 receipts it paid. With more than 300 waiting, the
-- ones the save had forgotten were handed back unsettled and paid again. Now open_receipts hands back
-- the oldest 100, the batch one settle takes; the game asks for the next hundred once those are
-- settled (src/platform/receipts.ts, collectWaiting). The game already takes only the first hundred
-- of a longer answer, so it works the same with or without this, and this needs no new game.
--
-- Run after 041. Safe to run more than once.

create or replace function public.open_receipts(for_slot smallint)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.receipt_json(r) order by r.id), '[]'::jsonb)
  from public.reward_receipts r
  where r.id in (
    select o.id from public.reward_receipts o
    where o.user_id = auth.uid() and o.slot = for_slot and o.settled_at is null
    order by o.id
    limit 100
  );
$$;

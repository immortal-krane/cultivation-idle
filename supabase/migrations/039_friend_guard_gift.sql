-- Ascendant Dao: a watch at the door, a gift a friend online can send (roadmap stage 69, "Lives and
-- legacy"). The friend who opens it has +5% chance on their next breakthrough, as a companion's watch
-- gives (src/data/gifts.ts, FRIEND_GUARD_CHANCE). It is one of the day's gifts like any other: one a day
-- from each friend to each friend (006), its effect decided in the receiver's own game.
--
-- Only the kinds the gifts and the receipts accept change. The old checks (006, 019) were never named,
-- so they are found by what they say. Apply before the build with this gift goes live, or sending one
-- fails with "violates check constraint". Safe to run more than once.

do $$
declare
  c record;
begin
  for c in
    select con.conrelid::regclass as tbl, con.conname
    from pg_constraint con
    where con.contype = 'c'
      and con.conrelid in ('public.gifts'::regclass, 'public.reward_receipts'::regclass)
      and pg_get_constraintdef(con.oid) like '%envelope%'
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end;
$$;

alter table public.gifts add constraint gifts_kind_check
  check (kind in ('envelope', 'pill', 'feast', 'feed', 'letter', 'guard'));
alter table public.reward_receipts add constraint reward_receipts_gift_kind_check
  check (gift_kind in ('envelope', 'pill', 'feast', 'feed', 'letter', 'guard'));

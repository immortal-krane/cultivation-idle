-- Ascendant Dao: three more Heavenly Ranking boards (roadmap stage 52): Master Crafters, Most
-- Feared and Young Talents (src/data/heavenlyRanking.ts, BOARDS).
--
--   crafted  works made at every craft, across every life. Held like kills: no more than 2 for every
--            second played, plus 1,000 (025's wall; crafting is far slower than that).
--   feared   foes slain above your own realm, and terrors. Held to the same wall as crafted (not to kills,
--            which 025's trigger may lower after the row is checked).
--   age      this life's age in years. Young Talents is the realm board among those at 100 or under.
--
-- Until this is run the game publishes without these columns and the three boards stay empty
-- (src/platform/heavenlyRanking.ts), so it may run before or after the build goes live.
-- Run after 032. Safe to run more than once, and while players are online.

alter table public.cultivators add column if not exists crafted numeric not null default 0;
alter table public.cultivators add column if not exists feared numeric not null default 0;
alter table public.cultivators add column if not exists age integer not null default 0;

alter table public.cultivators drop constraint if exists cultivators_crafted_check;
alter table public.cultivators add constraint cultivators_crafted_check
  check (crafted between 0 and 1000000000 and crafted <= 1000 + 2 * coalesce(played, 0));

alter table public.cultivators drop constraint if exists cultivators_feared_check;
alter table public.cultivators add constraint cultivators_feared_check
  check (feared between 0 and 1000000000 and feared <= 1000 + 2 * coalesce(played, 0));

alter table public.cultivators drop constraint if exists cultivators_age_check;
alter table public.cultivators add constraint cultivators_age_check check (age between 0 and 1000000);

grant insert (crafted, feared, age) on public.cultivators to authenticated;
grant update (crafted, feared, age) on public.cultivators to authenticated;

create index if not exists cultivators_crafted_idx on public.cultivators (crafted desc, power desc) where not hidden;
create index if not exists cultivators_feared_idx on public.cultivators (feared desc, power desc) where not hidden;
create index if not exists cultivators_young_idx on public.cultivators (standing desc, power desc) where not hidden and age <= 100;

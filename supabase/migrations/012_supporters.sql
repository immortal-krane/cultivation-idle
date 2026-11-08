y-- Ascendant Dao: the Supporter Pack (2026-11-07).
--
-- One row per account that has bought it, through Stripe. Only the payment webhook (supabase/functions/supporter-webhook)
-- writes the purchase, with the service role key that lives on the server and never in the game. A
-- player can read their own row and change two things on it: whether the mark shows beside their name
-- on the Heavenly Ranking, and the name they want on the supporters list (none until they choose one).
-- A refund keeps the row and marks it refunded, which closes the pack again.
--
-- Two views let anyone see what supporters chose to show, and nothing else: which accounts carry the
-- mark, and the names on the list. No email, no order, no amount.
--
-- Run this whenever you like: until it is run the game's Supporter section says the pack is not open,
-- and everything else carries on. Safe to run more than once.

create table if not exists public.supporters (
  user_id      uuid        primary key references auth.users (id) on delete cascade,
  order_id     text        not null unique check (char_length(order_id) between 1 and 100),
  purchased_at timestamptz not null default now(),
  refunded     boolean     not null default false,
  show_mark    boolean     not null default true,
  list_name    text        check (list_name is null or (char_length(list_name) between 1 and 24 and list_name !~ '[[:cntrl:]]')),
  updated_at   timestamptz not null default now()
);

alter table public.supporters enable row level security;

revoke all on public.supporters from anon, authenticated;
grant select on public.supporters to authenticated;
grant update (show_mark, list_name) on public.supporters to authenticated;

drop policy if exists "supporters_read_own" on public.supporters;
drop policy if exists "supporters_update_own" on public.supporters;

create policy "supporters_read_own" on public.supporters
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "supporters_update_own" on public.supporters
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- What anyone may see. A view runs as its owner here, so it reads past the row security above, and
-- shows only these columns of the rows supporters chose to show.
create or replace view public.supporter_marks as
  select user_id from public.supporters where not refunded and show_mark;

create or replace view public.supporter_list as
  select list_name, purchased_at from public.supporters where not refunded and list_name is not null;

revoke all on public.supporter_marks, public.supporter_list from anon, authenticated;
grant select on public.supporter_marks, public.supporter_list to anon, authenticated;

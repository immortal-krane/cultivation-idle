-- Ascendant Dao — cloud saves.
-- One row per (account, slot). `slot` reserves room for multiple characters per account later.
-- Row Level Security guarantees a signed-in player can only ever touch their own rows.

create table if not exists public.saves (
  user_id        uuid        not null references auth.users (id) on delete cascade,
  slot           smallint    not null default 0 check (slot between 0 and 9),
  data           jsonb       not null,
  save_version   integer     not null,
  character_name text,
  realm          smallint    not null default 0,
  stage          smallint    not null default 0,
  play_sec       double precision not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  primary key (user_id, slot),
  constraint saves_data_size check (pg_column_size(data) < 2000000)
);

alter table public.saves enable row level security;

drop policy if exists "saves_select_own" on public.saves;
drop policy if exists "saves_insert_own" on public.saves;
drop policy if exists "saves_update_own" on public.saves;
drop policy if exists "saves_delete_own" on public.saves;

create policy "saves_select_own" on public.saves
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "saves_insert_own" on public.saves
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saves_update_own" on public.saves
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "saves_delete_own" on public.saves
  for delete to authenticated
  using ((select auth.uid()) = user_id);

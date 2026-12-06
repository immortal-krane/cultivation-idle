-- Ranked Ascent's challenges (players' asks, 2026-12-05): firsts and season deeds, shown beside a name.
--
-- A first is the first season cultivator to reach a realm (Foundation Establishment on) or to slay a
-- boss: one holder per key per season, kept by whoever the server stored first. A season deed is from a
-- short fixed list (src/engine/seasonMarks.ts) that anyone can earn. Both are written only by the
-- ranked-ascent function, from its own replay after an accepted segment, through ranked_marks() below.
-- Nobody else can write them. They are read by anyone, except a hidden (blocked) cultivator's, and a
-- blocked account never takes a first.

create table if not exists public.ranked_firsts (
  season  text        not null references public.ranked_seasons (id) on delete cascade,
  key     text        not null check (length(key) between 1 and 80),
  user_id uuid        not null references auth.users (id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (season, key)
);
create index if not exists ranked_firsts_user on public.ranked_firsts (season, user_id);

create table if not exists public.ranked_deeds (
  season  text        not null references public.ranked_seasons (id) on delete cascade,
  user_id uuid        not null references auth.users (id) on delete cascade,
  deed    text        not null check (length(deed) between 1 and 40),
  done_at timestamptz not null default now(),
  primary key (season, user_id, deed)
);

alter table public.ranked_firsts enable row level security;
alter table public.ranked_deeds  enable row level security;

revoke all on public.ranked_firsts, public.ranked_deeds from public, anon, authenticated;
grant select on public.ranked_firsts, public.ranked_deeds to anon, authenticated;

drop policy if exists "firsts of those shown on the board" on public.ranked_firsts;
create policy "firsts of those shown on the board" on public.ranked_firsts for select
  using (exists (select 1 from public.ranked_ascent a where a.user_id = ranked_firsts.user_id and a.season = ranked_firsts.season and not a.hidden));

drop policy if exists "deeds of those shown on the board" on public.ranked_deeds;
create policy "deeds of those shown on the board" on public.ranked_deeds for select
  using (exists (select 1 from public.ranked_ascent a where a.user_id = ranked_deeds.user_id and a.season = ranked_deeds.season and not a.hidden));

-- Stores what a replay showed: a first goes to this player only if nobody holds it yet; a deed is kept
-- once. Returns the firsts this call won, so the function can tell the player.
create or replace function public.ranked_marks(p_user uuid, p_season text, p_firsts text[], p_deeds text[])
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  won text[] := '{}';
  k text;
begin
  if exists (select 1 from public.ranking_blocked b where b.user_id = p_user) then
    return won;
  end if;
  foreach k in array coalesce(p_firsts, '{}') loop
    insert into public.ranked_firsts (season, key, user_id) values (p_season, k, p_user)
      on conflict (season, key) do nothing;
    if found then
      won := won || k;
    end if;
  end loop;
  insert into public.ranked_deeds (season, user_id, deed)
    select p_season, p_user, d from unnest(coalesce(p_deeds, '{}')) as d
    on conflict (season, user_id, deed) do nothing;
  return won;
end;
$$;

revoke all on function public.ranked_marks(uuid, text, text[], text[]) from public, anon, authenticated;
grant execute on function public.ranked_marks(uuid, text, text[], text[]) to service_role;

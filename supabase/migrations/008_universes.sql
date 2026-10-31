-- Ascendant Dao — your universe, for your friends (realms past Dao Ancestor, Boundless Transcendent).
--
-- A Boundless Transcendent can walk into a friend's universe once a day and bring back one of the
-- shapes it took (src/engine/systems/beyondOrigin.ts, borrowShape). For that, each player's
-- universes are shared here: only the ids of the shapes their epochs took, nine for the first
-- universe and six for the second, nothing else. The game ignores any id it does not know.
--
-- As with friends and gifts, nobody reads or writes the table directly: publishing your own and
-- reading a friend's are functions that check who is calling (auth.uid()), and a universe is only
-- ever shown to someone its owner is friends with.
--
-- Safe to run more than once.

create table if not exists public.universes (
  user_id     uuid        primary key references auth.users (id) on delete cascade,
  shapes      text[]      not null default '{}' check (cardinality(shapes) <= 9),
  shapes2     text[]      not null default '{}' check (cardinality(shapes2) <= 6),
  updated_at  timestamptz not null default now()
);

alter table public.universes enable row level security;
-- No policies, and no grants: only the functions below touch it.
revoke all on public.universes from anon, authenticated;

-- Share your own universes: the shapes chosen, in epoch order.
create or replace function public.publish_universe(first text[], second text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if cardinality(first) > 9 or cardinality(second) > 6 then raise exception 'too many epochs'; end if;
  if exists (select 1 from unnest(first || second) as x where x !~ '^[A-Za-z]{1,32}$') then raise exception 'not a shape'; end if;
  insert into public.universes (user_id, shapes, shapes2, updated_at)
  values (me, first, second, now())
  on conflict (user_id) do update set shapes = excluded.shapes, shapes2 = excluded.shapes2, updated_at = now();
end;
$$;

-- A friend's universes, as they last shared them: nothing at all unless you are friends.
create or replace function public.friend_universe(friend uuid)
returns table (shapes text[], shapes2 text[])
language sql
stable
security definer
set search_path = ''
as $$
  select u.shapes, u.shapes2
  from public.universes u
  where u.user_id = friend
    and exists (select 1 from public.friends f where f.user_id = auth.uid() and f.friend_id = friend);
$$;

-- Only signed-in players may call them.
revoke execute on function public.publish_universe(text[], text[]), public.friend_universe(uuid) from public, anon;
grant execute on function public.publish_universe(text[], text[]), public.friend_universe(uuid) to authenticated;

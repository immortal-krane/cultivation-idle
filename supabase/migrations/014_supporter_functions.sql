-- Ascendant Dao: the Supporter Pack's public parts as functions, not views (2026-11-07).
--
-- 012 showed which accounts carry the supporter mark, and the names on the supporters list, through two
-- views that read past row security. They showed only what supporters chose to show, but Supabase's
-- advisor rightly calls such views critical: one more column added to them later would be public too.
-- These two functions return exactly the same and nothing else, the way friends and gifts work (006).
--
-- Run after 012. Safe to run more than once.

drop view if exists public.supporter_marks;
drop view if exists public.supporter_list;

-- Which of these accounts carry the mark (at most 100 asked at once, as a ranking board shows).
create or replace function public.supporter_marks_among(ids uuid[])
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select s.user_id from public.supporters s
  where s.user_id = any (ids[1:100]) and not s.refunded and s.show_mark;
$$;

-- The names supporters chose to put on the list, newest first.
create or replace function public.supporter_names()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select s.list_name from public.supporters s
  where not s.refunded and s.list_name is not null
  order by s.purchased_at desc
  limit 200;
$$;

revoke all on function public.supporter_marks_among(uuid[]), public.supporter_names() from public;
grant execute on function public.supporter_marks_among(uuid[]), public.supporter_names() to anon, authenticated;

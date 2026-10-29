-- The saves' "last written" stamp (002_server_updated_at.sql), tightened for Supabase's Security
-- Advisor, which warned that anyone, signed in or not, could execute a SECURITY DEFINER function.
--
-- The function only sets NEW.updated_at on the row being written: it needs no rights beyond the
-- writer's own, so it runs as the caller (SECURITY INVOKER). And nobody needs to call it directly:
-- Postgres refuses to run a trigger function outside a trigger anyway, and does not check EXECUTE
-- when the trigger fires, so taking EXECUTE away from everyone leaves the trigger working.
--
-- Safe to run more than once, and while players are online.

alter function public.saves_set_updated_at() security invoker;

revoke execute on function public.saves_set_updated_at() from public;
revoke execute on function public.saves_set_updated_at() from anon;
revoke execute on function public.saves_set_updated_at() from authenticated;

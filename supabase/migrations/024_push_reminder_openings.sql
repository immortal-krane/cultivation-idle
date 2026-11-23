-- Reminders for an opening you asked about (roadmap stage 52, release 4): a secret realm opening, the
-- world boss coming back. The device foresees the time as it does the queue's and hands it over with
-- the kind 'opening'. Until this runs, the server keeps dropping that kind quietly (022 lists the kinds
-- it takes), so nothing breaks; once it runs, they are sent like the others.
--
-- Run once in the Supabase SQL editor. Safe to run again.

alter table public.push_schedule drop constraint if exists push_schedule_kind_check;
alter table public.push_schedule add constraint push_schedule_kind_check
  check (kind in ('queue', 'seclusion', 'breakthrough', 'opening'));

-- Switch reminders on for this device, or change its kinds. At most five devices to an account.
create or replace function public.save_push_subscription(sub_endpoint text, sub_p256dh text, sub_auth text, wanted text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth, kinds)
    values (sub_endpoint, me, sub_p256dh, sub_auth,
      array(select k from unnest(wanted) k where k in ('queue', 'seclusion', 'breakthrough', 'opening', 'gift', 'expedition', 'sectWar')))
    on conflict (endpoint) do update set user_id = me, p256dh = excluded.p256dh, auth = excluded.auth, kinds = excluded.kinds;
  delete from public.push_subscriptions where user_id = me and endpoint in (
    select endpoint from public.push_subscriptions where user_id = me order by created_at desc offset 5);
end;
$$;

-- The times this device foresees, replacing any it gave before; an empty list clears them.
create or replace function public.set_push_schedule(sub_endpoint text, items jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  sub public.push_subscriptions%rowtype;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into sub from public.push_subscriptions where endpoint = sub_endpoint and user_id = me;
  if sub.endpoint is null then return; end if;
  delete from public.push_schedule where endpoint = sub_endpoint;
  insert into public.push_schedule (endpoint, kind, due_at, title, body)
    select sub_endpoint, i->>'kind', to_timestamp((i->>'at')::double precision / 1000), left(i->>'title', 80), left(i->>'body', 200)
    from jsonb_array_elements(coalesce(items, '[]'::jsonb)) with ordinality as x(i, n)
    where n <= 10
      and i->>'kind' = any (sub.kinds) and i->>'kind' in ('queue', 'seclusion', 'breakthrough', 'opening')
      and to_timestamp((i->>'at')::double precision / 1000) between now() and now() + interval '25 hours';
end;
$$;

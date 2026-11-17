-- Ascendant Dao: reminders when the game is closed (2026-11-16, stage 44 release 4). Off unless a player
-- switches them on, one device at a time.
--
-- A device that switches them on leaves its browser push subscription here (endpoint and keys) with the
-- kinds it wants. As the game goes out of sight it hands over the times it can foresee (queue done,
-- seclusion over, base steady for a breakthrough); coming back clears them. The rest the server knows
-- for itself: a gift waiting, an expedition back, and a sect war with no strike made today by 18:00 UTC.
--
-- Every few minutes the Edge Function `send-reminders` (supabase/functions/send-reminders) calls
-- take_due_reminders(), which hands it what is due and marks it sent so nothing goes twice, and sends
-- each as a push. Subscriptions the push service says are gone are dropped (drop_push_endpoints).
-- Only the service role may call those two; nothing here is readable by players except their own
-- calls. A push carries a title and a line, never anything about the account.
--
-- Run after 019, 020 and 021. Setting up the keys and the schedule: docs/SPEC.md, "Stage 44, release 4".
-- Safe to run more than once.

create table if not exists public.push_subscriptions (
  endpoint    text        primary key check (char_length(endpoint) <= 1000 and endpoint like 'https://%'),
  user_id     uuid        not null references auth.users (id) on delete cascade,
  p256dh      text        not null check (char_length(p256dh) <= 200),
  auth        text        not null check (char_length(auth) <= 100),
  kinds       text[]      not null default '{}',
  created_at  timestamptz not null default now()
);
create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);

create table if not exists public.push_schedule (
  id          bigint      generated always as identity primary key,
  endpoint    text        not null references public.push_subscriptions (endpoint) on delete cascade,
  kind        text        not null check (kind in ('queue', 'seclusion', 'breakthrough')),
  due_at      timestamptz not null,
  title       text        not null check (char_length(title) <= 80),
  body        text        not null check (char_length(body) <= 200)
);
create index if not exists push_schedule_due on public.push_schedule (due_at);

-- What the server has already sent of the kinds it knows for itself, so each goes once.
create table if not exists public.push_sent (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  kind        text        not null,
  key         text        not null,
  sent_at     timestamptz not null default now(),
  primary key (user_id, kind, key)
);

alter table public.push_subscriptions enable row level security;
alter table public.push_schedule enable row level security;
alter table public.push_sent enable row level security;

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
      array(select k from unnest(wanted) k where k in ('queue', 'seclusion', 'breakthrough', 'gift', 'expedition', 'sectWar')))
    on conflict (endpoint) do update set user_id = me, p256dh = excluded.p256dh, auth = excluded.auth, kinds = excluded.kinds;
  delete from public.push_subscriptions where user_id = me and endpoint in (
    select endpoint from public.push_subscriptions where user_id = me order by created_at desc offset 5);
end;
$$;

-- Switch them off for this device.
create or replace function public.drop_push_subscription(sub_endpoint text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.push_subscriptions where endpoint = sub_endpoint and user_id = auth.uid();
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
      and i->>'kind' = any (sub.kinds) and i->>'kind' in ('queue', 'seclusion', 'breakthrough')
      and to_timestamp((i->>'at')::double precision / 1000) between now() and now() + interval '25 hours';
end;
$$;

-- Everything due now, marked sent: for the Edge Function only.
create or replace function public.take_due_reminders()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'utc')::date;
  this_week text := public.sect_week_of(now());
  msgs jsonb := '[]'::jsonb;
begin
  -- What the devices foresaw.
  with due as (
    delete from public.push_schedule where due_at <= now() returning endpoint, kind, title, body
  )
  select msgs || coalesce(jsonb_agg(jsonb_build_object('endpoint', d.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
      'title', d.title, 'body', d.body, 'tag', d.kind)), '[]'::jsonb)
    into msgs
    from due d join public.push_subscriptions s on s.endpoint = d.endpoint;

  -- A gift waiting, once each.
  with fresh as (
    insert into public.push_sent (user_id, kind, key)
      select distinct g.to_id, 'gift', g.id::text from public.gifts g
      where not g.claimed and g.created_at > now() - interval '1 day'
        and exists (select 1 from public.push_subscriptions s where s.user_id = g.to_id and 'gift' = any (s.kinds))
    on conflict do nothing
    returning user_id
  )
  select msgs || coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
      'title', 'A gift is waiting', 'body', 'A friend has sent you something. Open it on Fellow Daoists.', 'tag', 'gift')), '[]'::jsonb)
    into msgs
    from (select distinct user_id from fresh) f join public.push_subscriptions s on s.user_id = f.user_id and 'gift' = any (s.kinds);

  -- An expedition back, once each.
  with fresh as (
    insert into public.push_sent (user_id, kind, key)
      select p.user_id, 'expedition', e.id::text from public.sect_expeditions e join public.sect_expedition_party p on p.expedition_id = e.id
      where not p.claimed and e.returns_at <= now() and e.returns_at > now() - interval '1 day'
        and exists (select 1 from public.push_subscriptions s where s.user_id = p.user_id and 'expedition' = any (s.kinds))
    on conflict do nothing
    returning user_id
  )
  select msgs || coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
      'title', 'Your expedition is back', 'body', 'The party has come home. Claim your share in your sect hall.', 'tag', 'expedition')), '[]'::jsonb)
    into msgs
    from (select distinct user_id from fresh) f join public.push_subscriptions s on s.user_id = f.user_id and 'expedition' = any (s.kinds);

  -- A sect war with no strike made today, from 18:00 UTC, once a day.
  if extract(hour from now() at time zone 'utc') >= 18 then
    with fresh as (
      insert into public.push_sent (user_id, kind, key)
        select m.user_id, 'sectWar', today::text from public.sect_hall_members m
        join public.sect_hall_wars w on w.hall_id = m.hall_id and w.week = this_week
        left join public.sect_hall_ledger l on l.user_id = m.user_id
        where (l.strike_day is distinct from today)
          and exists (select 1 from public.push_subscriptions s where s.user_id = m.user_id and 'sectWar' = any (s.kinds))
      on conflict do nothing
      returning user_id
    )
    select msgs || coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
        'title', 'Your sect is at war', 'body', 'You have not struck today. One strike counts for more than your realm.', 'tag', 'sect-war')), '[]'::jsonb)
      into msgs
      from (select distinct user_id from fresh) f join public.push_subscriptions s on s.user_id = f.user_id and 'sectWar' = any (s.kinds);
  end if;

  delete from public.push_sent where sent_at < now() - interval '14 days';
  return msgs;
end;
$$;

-- Subscriptions the push service no longer knows: for the Edge Function only.
create or replace function public.drop_push_endpoints(gone text[])
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.push_subscriptions where endpoint = any (gone);
$$;

revoke all on function public.save_push_subscription(text, text, text, text[]), public.drop_push_subscription(text),
  public.set_push_schedule(text, jsonb), public.take_due_reminders(), public.drop_push_endpoints(text[]) from public, anon, authenticated;
grant execute on function public.save_push_subscription(text, text, text, text[]), public.drop_push_subscription(text),
  public.set_push_schedule(text, jsonb) to authenticated;
grant execute on function public.take_due_reminders(), public.drop_push_endpoints(text[]) to service_role;

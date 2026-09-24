# Setting up cloud accounts (Supabase)

Ascendant Dao uses [Supabase](https://supabase.com) for sign in / sign out and cloud saves. The free tier is plenty.
This takes about 10 minutes and only needs doing once.

## 1. Create the project

1. Sign up at <https://supabase.com> and click **New project**.
2. Pick a name (e.g. `ascendant-dao`), a strong database password (store it in your password manager), and the region
   closest to you.

## 2. Create the saves table

1. In the project, open **SQL Editor → New query**.
2. Paste the contents of [`supabase/migrations/001_saves.sql`](../supabase/migrations/001_saves.sql) and click **Run**.
3. Do the same with [`supabase/migrations/002_server_updated_at.sql`](../supabase/migrations/002_server_updated_at.sql).
   This makes the database, rather than the player's device, decide when a save was written — which
   is what settles a conflict between a phone and a desktop. A device with a wrong clock loses
   conflicts it should win without it.
4. Check **Table Editor**: a `saves` table exists and shows **RLS enabled**.

See [SECURITY.md](../SECURITY.md) for the dashboard settings that are worth turning on as well.

## 3. Configure sign-in

1. **Authentication → Sign In / Providers → Email**: make sure Email is enabled.
   - *Confirm email* on (recommended): new players must click a link before first sign-in.
2. **Authentication → URL Configuration**:
   - **Site URL**: where the game is hosted (`http://localhost:5173` while developing).
   - **Redirect URLs**: add `http://localhost:5173/**` and later your deployed URL, e.g. `https://your-domain/**`.

## 4. Connect the game

1. **Project Settings → API**. Copy the **Project URL** and the **anon / publishable** key.
2. In the `cultivation-idle` folder, copy `.env.example` to `.env.local` and paste the two values.
3. Restart the dev server (`npm run dev`).

> The anon key is designed to be public. Row Level Security ensures each player can only read and write their own
> saves. **Never** put the `service_role` key in the game or in `.env.local`.

## How saving works

- The game saves locally every 15 s and pushes to the cloud about once a minute when something changed, when you hide
  the tab, and before you sign out.
- On sign-in, the newer save is used automatically. If the device and cloud saves have both progressed, you choose which
  to keep.
- A cultivator created on this device before accounts existed can be claimed into your account on first sign-in.
- The game keeps running offline and syncs when the connection returns.
- `slot` in the table leaves room for multiple characters per account in a future update.

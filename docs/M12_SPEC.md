# M12 — Several cultivators on one account

Characters belong to the **email address**, not to the device.

## No database migration was needed

The `saves` table already had `slot` in its primary key alongside `user_id`, with
`character_name`, `realm`, `stage` and `play_sec` columns, and row-level security already keys on
`user_id`. Every slot was therefore already covered by the existing policy. Nothing in Supabase had
to change — the work was entirely client-side.

## How it fits together

- **`listCloudSaves()` is the authority on the roster.** Characters live in the cloud against the
  account; the device is a cache, not a source of truth.
- **`listLocalSlots()`** merges in whatever this device happens to hold, flagged `localOnly`, so a
  character is still playable when the cloud is unreachable.
- **`firstFreeSlot()`** picks the next empty one. `MAX_SLOTS` is 6.
- A new session status, **`roster`**, sits between signing in and playing.
- `playSlot` / `createCharacter` / `deleteCharacter` / `leaveCharacter` on the session.
- Storage keys are `ascendant-dao:<userId>:<slot>`.

## What existing players see

Nothing changes. An existing save is slot 0 and is left exactly where it is; the roster simply shows
one cultivator and five empty places. **Switch cultivator** lives on the Account & Saves page.

`src/platform/session.ts` · `src/engine/save.ts` · `src/ui/auth/CharacterSelect.tsx`

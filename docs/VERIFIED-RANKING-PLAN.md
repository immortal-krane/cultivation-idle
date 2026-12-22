# Verified rankings: a plan (not built)

**Status, checked 2026-12-22:** built as Ranked Ascent: the server replays every season. Season 1 runs 2026-12-12 to 2027-02-06.

Written 2026-11-30, after a player reported reaching the top of the Heavenly Ranking's reach by
editing a save (Imprint Tree full on a first life, quadrillions of stones, professions and
masteries maxed). The immediate patch is in the code; this is the proposal for what comes after.

## What the immediate patch does, and what it cannot do

**Done (client and migration 027):**
- One rule, `rankingIneligible(state)` in `src/engine/systems/heavenlyRanking.ts`: a save marked
  `edited` cannot join, refresh or duel on the Heavenly Ranking, and its sect stays off the sects'
  board. The page says so where the join button would be.
- Any load of a marked save clears its local `ranked` flag. After each cloud save, an edited
  cultivator is withdrawn from both boards (that account, that slot only), whether or not this
  device still thinks it is ranked. A failed withdrawal is tried again a minute later on the next
  successful cloud save, so it also completes after reconnecting.
- Detection is wider: an export string with its `sum` taken out is marked (every export since save
  version 21 has one), and cloud rows now carry `csum`, a checksum over key-sorted JSON, so a
  JSONB row edited through the API is marked on its next restore. An honest round trip through
  export, backup, the cloud's key reordering and older pages is not marked (tests in
  `src/platform/rankingEligibility.test.ts`).
- Migration 027 makes the server keep the same rule: a cloud save written with `edited: true`
  takes that slot's rows off both boards, and they cannot be put back while the mark stands.

**Still possible, and it will stay possible while progress is computed in the browser:**
- The checksum code ships in the game. Anyone who reads it can edit a save and compute a new sum,
  or delete `edited`/`csum` from a cloud row and the server cannot tell. A cloud row written by an
  older page has no `csum` and is not accused, so stripping it also passes.
- Publishing a made-up standing directly through the API, with plausible numbers. The existing
  database limits (016 wealth ceiling, 017 speed limits, 025 achievement and kill ceilings) cap how
  absurd it can be, and the block list (016) remains the owner's tool for proven cheats.
- Editing values in memory while the game runs (devtools), which no save check sees.

So the patch removes casual save editing from the boards. It does not prove anything was earned.

## The smallest board that could be genuinely verified

**Recommendation: a seasonal "Ranked Ascent" realm board.** A separate character, created on the
server for a season (for example eight weeks), scored by realm and stage reached, with ties broken
by the server time at which it was reached. Existing boards stay as they are, renamed "open boards"
on the page so nobody mistakes them for verified.

Why this board: realm is the one number every player understands, it is what the reporter's edit
was really about, and it depends only on the cultivation path. Power, wealth and kills depend on
almost every system in the game and would need the whole simulation to be trusted first.

### What the score depends on, and what the server must own

Realm and stage come from breakthroughs, which need qi (or the Body/Soul roads' equivalents) and a
breakthrough roll. The inputs, and who owns them in the verified mode:

| Input | Today | Verified mode |
| --- | --- | --- |
| Elapsed time (online and offline) | browser clock (`Date.now()`, 108 uses in `src/engine`) | server clock only; the client may never claim more time than the server saw pass |
| RNG for breakthroughs, drops, events | `state.rng`, seeded at creation | seed chosen by the server at creation, never sent until the season ends |
| Spiritual root, physique, luck | rolled in the browser | rolled by the server at creation |
| Manuals, techniques, pills, gear, abode | earned in the simulation | earned in the replayed simulation only; no import, no gifts between players, no trading |
| Legacy, Imprints, past lives | carried across lives | off: a seasonal character is a first life with no carried bonuses |
| Shared rewards (gifts, Calamity shares, sect goals and wars) | server receipts (019) | off for the season character, or granted only by server receipts |
| Supporter perks | `isSupporter()` | only cosmetic perks apply |

### Starting from a trusted state

The server creates the character: it calls the same `createInitialState(seed, now)` and
`createCharacter` with server-rolled fate, stores it as revision 0, and hands the client a copy. A
ranked season character cannot be imported, exported into another slot, or restored from a backup;
it can be played on any device because the server holds it.

### How progress is accepted: replay, not trust

The engine is pure TypeScript with no React (`src/engine/`), so the server can run the same code
(a Supabase Edge Function, or a small worker reading a queue). The client plays normally and sends
**segments**: the player's commands (what was clicked, in order, each with the game time it
happened at) since the last accepted revision, plus the hash of the state it ended with. The server:

1. Loads the last accepted revision.
2. Replays the commands with the server-owned seed, stepping time no further than the server clock
   moved since that revision (offline time comes from the server's two timestamps, capped by the
   game's own `MAX_OFFLINE_SEC`).
3. Compares its state hash with the client's. Equal: the segment is accepted, a new revision is
   stored and the board row is written by the server. Different: the segment is refused and the
   client is sent the server's state, which replaces its own.

Offline progress is therefore the server's calculation from its own timestamps, run when the player
returns and sends their next segment; the client shows its own estimate meanwhile, and the server's
answer replaces it.

**Prerequisite work in the engine:** every `Date.now()` and wall-clock read in `src/engine` must take
the time from the caller (many already take `now`), and the step function must be deterministic for
a given seed, command list and time. A test that replays a recorded session twice and compares
hashes is the gate.

### Retries and two open tabs

- Each segment carries the revision it was built on. The server accepts it only if that is still the
  latest revision (`update ... where revision = $base`), the same pattern the cloud save already
  uses with `updated_at`. A second tab's segment fails, and that tab reloads the server state.
- Each segment has a client-chosen id; a retried request with an id already accepted returns the
  stored result instead of applying it twice. Rewards that come from outside the simulation use the
  existing receipt table (019) with a unique key per reward, so claiming twice inserts nothing.

### Keeping clients out of the verified table

- New table `ranked_ascent` (user_id, season, realm, stage, reached_at, revision). Row level
  security on, `revoke all ... from anon, authenticated`, a `select` policy for reading only, and
  no insert/update/delete grant. Only the Edge Function, using the service role key on the server,
  writes to it. The key never reaches the game (the rule in `CLAUDE.md` stands).
- The season character's state table is the same: readable by its owner, written only by the
  function.

### Real players, old saves, existing standings

- Nothing about existing characters changes. Old saves, imports, backups and device switching keep
  working, and their standings stay on the open boards with today's limits and block list.
- Anyone can start a season character beside their main ones (it uses a slot, or a separate
  season slot); it starts fresh for everyone, so an old save neither helps nor hurts.
- At a season's end the board is frozen and archived; the character can be kept as an ordinary
  (open) save if the player wants it.

### Cost and risk

- Server CPU: replay cost is the game's own step cost. Long offline stretches are the expensive
  part; the replay can use the game's existing offline stepping (`OFFLINE_STEP_SEC`,
  `OFFLINE_CALM_STEP_SEC`). Edge Functions have a CPU limit per request, so segments must be short
  (sent every few minutes while playing) and offline replays may need a queue.
- Determinism bugs would refuse honest segments. Ship it as a beta season, with the server's state
  replacing the client's on a mismatch rather than accusing the player.
- Engine changes during a season change replay results, so a season pins the engine version it
  started with, or the server keeps old engine builds for replay.

## Order of work

1. Make the engine's time and randomness come only from the caller; add the replay-twice test.
2. Season character tables, the Edge Function (create, accept segment), and RLS as above.
3. Client: a "Ranked Ascent" slot that sends segments and accepts the server's state.
4. Page: the verified board shown first for that mode, the open boards labelled as open.

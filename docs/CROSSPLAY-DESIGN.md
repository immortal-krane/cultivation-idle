# One cultivator, two editions: the shared save and content

How a cultivator crosses between the website and a Steam edition built in Unity, without losing or
doubling anything. Written for the Unity prototype (`unity/`, `docs/STEAM-UNITY-PLAN.md`); the rules
are meant to hold for the full Steam release too. Everything new on the server side is a **proposal**
until the owner says yes: migration `034_commission_receipts.sql` is written and tested against a
pretend server, **not applied**.

## The rule in one line

**The save has one writer of progress: the TypeScript engine.** The Steam client may write only its
own small record (where the cultivator stands in the walk), and anything it earns goes through the
server as a receipt that the engine pays, once, on whichever edition opens the cultivator next.

This keeps the hard promises the website already makes (stamps, the edited check, receipts paid once,
saves from newer versions refused) without a second implementation of the game's numbers. When the
Steam client grows its own idle pages, it runs the same engine (embedded, see the plan), so the rule
does not change: one engine, two shells.

**Since 2026-12-15 it does** (`src/steam/engine.ts`, the plan's phase 2B): the Steam client opens a save with the
website's own engine, plays it, and writes the whole row the engine signs, over the stamp it read. The table below
still holds: the engine writes the progress, the client only `steam`. The place may carry `y`, `facing` and `hour`
(optional). Without the engine the client falls back to patching `steam` alone, and a row changed by hand keeps the
website's `edited` mark either way.

## Who owns what in a save

| Part of the save | Written by | Read by Steam for |
| --- | --- | --- |
| `player` (name, realm, stage, lives, loadout, appearance) | engine | the figure, the card |
| `beasts` (owned, companions) | engine | the companion that walks beside you |
| `action`, `idleActivity` | engine | "Now: ..." on the card |
| `map` (`regionId`, `travellingTo`) | engine | where the walk opens, sealed regions |
| `spiritStones`, `inventory`, everything else | engine | the card only |
| `online.receipts` (paid receipt ids) | engine | nothing |
| `steam.place` (region, spot, x, z, life, realm needed, when) | **Steam client only** | where to put the cultivator back |
| `steam.found` (fast-travel places found, sorted ids) | **Steam client only** | which places the map offers |
| `csum` (cloud checksum) | whoever writes, recomputed over the whole save | the edited check |
| keys a version does not know | nobody: kept as they are | nothing |

Unknown keys survive on both sides: the website's `mergeDefaults` keeps them (`{...saved}`), and the C#
side never rebuilds a save, it patches a deep copy (`SteamWrite.Patch`). A rebirth on the website drops
unknown top-level keys, which is why `steam.place` carries the life it was written in.

## Writes and the server stamp

The account server stamps every save (`updated_at`, set by a trigger in migration 002, to the
microsecond). Both editions write only over the stamp they read: `update ... where updated_at = <read>`.
If anyone wrote in between, nothing changes and the writer is told. The Steam client:

1. Reads the row and its stamp. If `saveVersion` is above what it knows, it is **read only**: "Update
   required" (case 4).
2. Patches `steam.place` (and `steam.found`) into a deep copy, removes `csum`, computes it again over the whole save
   (cyrb53 over JSON with sorted keys, the website's `cloudSum`), and writes over the stamp.
3. If the write is refused, it keeps nothing of its own over the newer save, says "Played elsewhere
   since: nothing overwritten", and reads again.

The checksum must come out the same in C# as in TypeScript, byte for byte, after the row went through
Postgres JSONB (which reorders keys). That is what the shared vectors check (below).

## Rewards from Steam: receipts

An errand done in the Steam edition (`src/data/commissions.ts`, the waystation keeper's tea is the
first) is claimed from the server, not added to the save:

- `claim_commission(which, for_slot)` makes one receipt per account, slot, errand and server week, and
  hands back the same receipt when asked again. A reply lost on the way back is safe: the retry gets
  the receipt that was already made (case 2).
- It refuses an errand the game does not have and a slot the account has no save for (case 2c). A
  refusal is not retried: the client drops it from the outbox and says so. It cannot prove the errand
  was walked, so errand rewards stay small (see the plan's owner decision 3).
- The client keeps claims it could not send in an outbox file and sends them again when it can.
- The engine pays open receipts when it next runs (`collectWaiting`, `payReceipt`), records the id in
  `online.receipts`, and only then settles it. `collect` settles only receipts the save has paid
  (changed in this work), so an errand this version does not know waits for a version that does
  (case 2b).

## The seven cases

Tested with `npm test -- src/crossplay/crossplay.test.ts` (11 cases, all passing) against
`src/crossplay/fakeServer.ts`, a pretend account server with the real one's rules: microsecond stamps,
conditional updates, JSONB key reordering, receipts, and a switch that loses the next reply. The
website side is the real code (`cloudSaves.ts`, `syncRules.ts`, `receipts.ts`, the engine).

| # | Case | Result |
| --- | --- | --- |
| 1 | Web to Steam: realm, arts, look, companion and activity agree | **Pass.** `handoffOf` reads the same from the website's state and from the row as the server returns it. |
| 1b | A Steam write keeps every value the website wrote and still reads as not edited | **Pass.** Every key except `csum` and `steam` is unchanged; an unknown future key survives; a change without a new checksum is caught as edited. |
| 2 | A Steam reward survives a dropped reply; the retry grants it once | **Pass.** One receipt; the engine pays it once; handing it back again pays nothing. |
| 2b | A receipt this version cannot pay is not settled | **Pass.** It stays open for a newer version. |
| 3 | A browser tab left open cannot write over newer progress | **Pass.** Its write over an old stamp changes nothing and it says so. |
| 4 | A newer website save is never written by an older Steam build | **Pass.** `steamPatch` refuses with `update-required`. |
| 5 | Two cultivators keep their own progress, place and rewards | **Pass.** Slot 0 and slot 1 do not touch. |
| 6 | Steam returns to the last valid place, or somewhere fitting after the web moved on | **Pass.** Kept; reborn; travelling; moved region; region now sealed: each goes to the right spot with its own line. |
| 6b | A rebirth on the website leaves no stale Steam place | **Pass.** |
| 7 | Both editions advanced offline: one write lands, the other is refused, kept and explained | **Pass.** |
| link | A PC-only cultivator and an account cultivator are both kept until the player chooses | **Pass.** Never merged, never overwritten. |

### From the real Unity build

The packaged Windows prototype played the whole route by itself (`-autotest -dropreply`) against a
test account folder that keeps the same rules (`FileAccount` in `Account.cs`). Then the website's code
opened what Unity wrote (`npm run crossplay`, `scripts/crossplay-check.test.ts`). Results are in
`docs/UNITY-PROTOTYPE-REPORT.md`, "The round trip".

### What is not verified

- **The real Supabase project.** Nothing was run against it. Migration 034 is not applied; the
  pretend server and the Unity account folder imitate its rules, they are not it.
- **Steam itself.** No Steamworks, no Steam Cloud, no Steam sign-in.
- **Two real devices at once.** Case 7 is simulated in one process.
- **The Unity client's own conditional write against a real network.** The folder account is local.

## The first account screen (Steam)

What a player sees the first time they open the Steam edition, in order:

1. **"Do you already play Ascendant Dao on the website?"** Two buttons: *Sign in to bring my
   cultivators* and *Start here on this PC*. Signing in uses the website's own account (e-mail and
   password, with the human check), through the system browser, never typed into the game window.
2. **Signed in:** a list of the account's cultivators (name, realm, last played, "on the website"),
   and any PC-only cultivator ("on this PC only"). Pick one to walk.
3. **Started on the PC, signs in later:** `linkStep` decides. The same cultivator (same identity,
   `createdAt`) is simply the same. A different one goes into the first free slot. If every slot is
   full, it stays on the PC, and the screen says so in one line: "Your account has no free slot. This
   cultivator stays on this PC until you free one."

### Two different characters

Never merged, never overwritten, never asked "which one wins". Two cultivators are two cultivators,
each in its own slot (`accountCards` shows both, newest first). Only the same identity is ever treated
as one, and then the stamp rules above decide what is newer.

## Offline and "last synced"

The Steam client works offline: the walk does not need the server. The card shows one of:

- "Saved to your account 14:32" (and "· 1 waiting to send" when the outbox has claims)
- "Saving…"
- "Offline: progress waits on this PC until you are back"
- "Update required: read only"
- "Played elsewhere since: nothing overwritten"

Idle progress is counted by the engine from the save's own clock (`lastUpdate`, capped at
`MAX_OFFLINE_SEC`, 24 hours), so a minimised or closed window never costs progress and never adds any.

## Steam Cloud

Not for account cultivators: the account server is the one copy, and two clouds would disagree. Steam
Cloud may hold PC-only cultivators (those never linked), as the Electron plan already proposed for its
own saves. Owner's decision.

## Shared content and tests

One source, read by both editions:

- **`shared/content/ids.json`**, written by `npm run shared` from the game's data: save version, the
  offline cap, realms, arts, beasts, items, regions (name, realm needed, days, neighbours), skill
  actions, settlements and errands. **IDs are stable**: a renamed thing keeps its id, a removed id is
  never reused.
- **`shared/vectors/`**: inputs and the answers the TypeScript gives, which the C# must give too:
  numbers (33 hard cases), the checksum, the hand-off, the Steam write, the return place, the opening
  decision, linking, and engine outcomes (a breakthrough at a bottleneck, three hours offline, a very
  large amount, a rebirth). `npm test -- src/crossplay/vectors.test.ts` and
  `dotnet run --project unity/Core.Tests -- shared` (102 checks, the Steam write now with found places) both pass, plus 26,000 random numbers
  each way.
- **`shared/fixtures/late-game-two-lives.json`**: a test cultivator in his second life, realm 9, with
  4.35 octillion spirit stones and a chaos qiongqi at his side. Made by the export, never a real save.
- **`shared/layout/cloudrest.json`**: Cloudrest as the web walk lays it out (pieces, doors, trees,
  ground heights), which the Unity scene is built from.

### Number and time rules

- **Numbers are JavaScript doubles.** C# reads them exactly (BigInteger, ties to even) and writes them
  the way JavaScript does (shortest round-trip, `1e+21` style past 1e21, `-0` written as `0`). The
  Unity client never does arithmetic on progression values; the engine does.
- **Object keys** keep JavaScript's order: integer-like keys first, ascending, then the rest as
  inserted. The checksum sorts keys anyway, so only display and diffs depend on this.
- **Times**: in the save, milliseconds since 1970 UTC (`lastUpdate`, `createdAt`). On the server,
  `timestamptz` to the microsecond, compared as text from the row, never parsed and reprinted.
  Server weeks are ISO weeks written `IYYY-IW` ("2026-49").

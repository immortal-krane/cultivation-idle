# Journey audit (Unity / Steam edition), 2026-12-18

Read-only audit of source at HEAD 850c1586 plus the working tree. Nothing was run: no Unity, no player build, no tests.
"Proven" below means an existing test or check that a past run recorded as passing; the run is named. Line numbers are
from the files as they stand today. (graphify is not installed on this machine and `graphify-out/` does not exist, so
the code was read directly.)

Evidence files cited:
- `unity/out/proofcheck/savecheck-proof.txt` and `unity/out/proof-journey-0820.txt` (18 Dec 08:23, `ProofTour -only journey`, 6 ok, plus the python lines)
- `unity/out/handover/HANDOVER.md:109` (17 Dec evening full proof run: "36 ok, 0 failed, including the map from a seat to Willowmere")
- `unity/out/mapcheck/savecheck-map.txt` (17 Dec 08:06, 13 of 13 PASS)
- `unity/out/b2/checks.txt:127-128` (17 Dec 13:55: "go back to cultivating: meditate", "no major breakthrough")
- `unity/out/handover/lanes/journey.md` (the journey lane's list of what only the player build can prove)

---

## Part 1: the ten journey points

Summary table, then detail.

| # | Point | Code today | Proven by | Status |
|---|---|---|---|---|
| 1 | Walking over a border keeps free exploration | Nothing blocks feet at a border; the engine refuses hunts/folk/terror in a land not "counted" | ProofTour `Border`/`Over` ("ok the border into willowmere is walked over and back", 18 Dec) | **Proven in game** |
| 2 | Map explains physical land vs cultivation land | Heading and card say "You walked here. Your cultivation still counts you in X" | ProofTour `Journey` ("ok standing at willowmere's town, its mark says so…", 18 Dec) | **Proven in game** |
| 3 | Save and reopen keeps the position in the new land | Save writes `counts`; reader keeps the spot while `counts` matches | `crossplay.test.ts` "case 6c" (engine/reader only) | **Unproven in game** (ProofTour says so itself) |
| 4 | Road/array travel charges exactly once | Engine charges in `teleportTo`/`travelTo`; client guards with `busy`/`Carried` | `travel.test.ts` "the array takes its price…" (one call); road cost in web `route.test.ts`/`m15.test.ts` | **Engine proven, in-game unproven** (map-check reads `stones` and never compares it) |
| 5 | Hunting and gathering after arriving | Hunts: proven. Gathering: same code path as home, untested after a journey | ProofTour `Journey` ("ok after the journey by the map, willowmere's ground wakes", 18 Dec) | **Hunting proven; gathering unproven** |
| 6 | Settings during a wind-up pauses and resumes | `Herd.held` freezes chase/wind/recover; wind-up restarts 0.4 s after | none | **Unproven** (source only) |
| 7 | Burst without qi consumes nothing, gives feedback | Engine refuses and charges nothing; client resets wait to 0.9 s and toasts the refusal | `hunts.test.ts` "a burst refused for want of qi takes no qi and starts no wait" | **Engine proven; in-game feedback unproven**, and one gap (below) |
| 8 | Travelling from a meditation seat | Seat is laid down when the rig takes hold; map carries them | ProofTour `Map` ("by the map from a seat to willowmere", in the 36-ok run, HANDOVER:109) | **Proven in game** (17 Dec run; the 18 Dec journey-only run did not repeat it) |
| 9 | Closing the game returns to cultivating | `actionWhenClosed` turns laid-down work into `meditate` | `roundtrip.test.ts` (3 cases); `b2/checks.txt:127` "ok … meditate" | **Proven**, but the latest run printed a false "failed" (check scope, below) |
| 10 | No major breakthrough while away | Website offline rules stop at the peak | `roundtrip.test.ts` "closed at the peak…never break through a major realm"; proof-check "ok no major breakthrough came by itself" (18 Dec) | **Proven** |

### 1. Walking across a border keeps free exploration

Proven from code:
- No border gate exists in movement or streaming. `TileStreamer` only switches `HereId` when the tile under the focus
  belongs to another land (`TileStreamer.cs:165-166`: `if (under != null && lands.Length > 0 && Here != lands[under.land]) { Here = lands[under.land]; HereId = Here.id; }`).
- What changes is what the engine allows: hunting `src/steam/hunts.ts:58` ("You have not made the journey to … Open the map and go there by road or by array, and you can hunt here."), folk `folk.ts:79`, terror lair `terror.ts:76`.
- Gathering is not refused in a walked-in land: the work runs but gives no find, silently. `places.ts:351` only calls `g.gatherSpot` when `currentRegionId(s) === region`; the test `places.test.ts:159` "a spot of another land gives the work and no find" asserts `steam.takeSaid()` is `''`, so **the player is told nothing about why nothing came**. This is a feedback gap, not a block.
- Realm locks are not enforced on foot either (owner's open choice, `lanes/journey.md` "Open owner choices": "Crossing on foot counts nothing and asks no realm; flight may cross").

Proven in game: ProofTour `Border` (`ProofTour.cs:74-106`) walks over and back; `Over` (`ProofTour.cs:116-125`) checks after each crossing that nothing holds them (`Held()`, `ProofTour.cs:128-136`). 18 Dec: "ok the border into willowmere is walked over and back, -56.0 E, -1008.0 N"; 17 Dec full run: crossings out of every craft, 0 failed.

Needs an in-game check: crossing while flying, crossing on a mount, crossing while a herd is chasing (the herd sleeps at 215 m, `Hunts.cs:22`).

### 2. The map explains physical land vs cultivation land

Proven from code:
- Heading: `MapScreen.cs:206` `else if (counts != here && c != null) say += "\n<size=20>You walked here. Your cultivation still counts you in " + c.name + ".</size>";`
- On the road: `MapScreen.cs:205` "On the road to X: N left".
- The land's card: `MapScreen.cs:397` "You walked here, and your cultivation still counts you in … Make the journey, and you can hunt and gather here."
- A found mark elsewhere in the walked-in land: `MapScreen.cs:388` "To make the journey here, choose <land> itself on the map, away from its marks."

Proven in game: 18 Dec ProofTour `Journey` (`ProofTour.cs:298-303`): "ok standing at willowmere's town, its mark says so and offers the journey: … You are here. / You walked here, and your cultivation still counts you in Azure Cloud Foothills…". The "found place elsewhere" line was not exercised: "note floodedPaddies has no mark of its own on the map".

Gap: nowhere outside the map is the difference explained. Walking into a land and trying to gather gives no word (point 1).

### 3. Save and reopen keeps the position in the new land

Proven from code:
- The save writes both lands: `SaveKeeper.cs:271-276` `var stands = firmIn ?? regionId; … RegionId = stands, Counts = string.IsNullOrEmpty(counts) || counts == stands ? null : counts`.
- The reader keeps it while the counting land is unchanged: `Crossplay.cs:219` `if (place.RegionId != h.RegionId && place.Counts != h.RegionId) return arrival("moved", …)`.
- On open, `SaveKeeper.cs:120-126` tries the exact spot (if sane and inside a built tile) and then the nearest named place, through `Rig.Return`.
- Underground saves are written at the mouth: `SaveKeeper.cs:200` `var under = Underground.Now; if (under != null) { firm = under.Mouth; … }`.

Proven by test: `src/crossplay/crossplay.test.ts:238` "case 6c: a save left over a border keeps its spot only while the cultivation still counts them where it did" (reader only, TypeScript side) and shared vectors `returnSpot.json` (`vectors.test.ts` "where the Steam client returns").

**Unproven in game.** ProofTour states it: `ProofTour.cs:310` `Note("note    not done here (by hand): a save and reopen in the walked-in land, settings during a windup, a burst with too little qi");`. The 18 Dec save (`proofcheck/acc-h_dsmgky/slot0.json`) shows `regionId: willowmere, spot: town:paddyford`, but that was after the array journey (no `counts`), and it was never reopened.

Needs an in-game check: walk Foothills to Willowmere, wait for an autosave, quit, reopen: stands where left, heading says "You walked here…". (`lanes/journey.md` "What only the player build can prove", step 3.) If the exact spot and the named place both fail, the player lands at the Foothills start (see Part 2).

### 4. Road or array travel charges exactly once

Proven from code:
- Engine: `travel.ts` `byArray` (`g.teleportTo(id)`) and `byRoad` (`g.travelTo(id)`); road supplies spent once in `src/engine/systems/map.ts:105` `spendStones(s, roadSupplies(days), 'Travel')`.
- Client: one request at a time. `MapScreen.cs:435` `busy = true; … e.Travel(region, road)`; key presses are ignored while busy (`MapScreen.cs:100` `if (busy || Carried) return;`) and buttons too (`MapScreen.cs:375` `if (!busy && !Carried) does();`).
- A timed-out request (`MapScreen.cs:436-437`, 10 s, "The way did not open") that the engine completes later is not lost: `Watch()` (`MapScreen.cs:473-482`) sees `map.here` change and carries them free ("Your road ends in …").
- If the array was paid but the body landing fails, `Carry` falls back to the session spawn (Part 2), the stones are spent and the engine counts them in the new land; the land's own card then offers "Go to <town>" free (`MapScreen.cs:389-392`, `l.id == counts`). No second charge, but the toast says "The way to X is blocked. You stand where you began." (`MapScreen.cs:468`), which reads like a failure the player paid for.

Proven by test: `travel.test.ts:66` "the array takes its price and sets them down at once" (`expect(state().spiritStones).toBe(1_000_000 - asked)`), `:77` (broke: unchanged), `:109` (nothing kept). Road: `travel.test.ts:87` checks the days but **not the stones**; the road price is covered by the website engine's `src/engine/route.test.ts` / `m15.test.ts`.

**In-game: unproven.** `map-check.py:13` stores `stones = d['spiritStones']` and never compares it after the run (only `regionId`, `found` and new keys, lines 20-23). MapTour PASSes "from azureFoothills to willowmere" without counting stones.

Cheap fix: two lines in `map-check.py` comparing `after['spiritStones']` with `stones - cost` (cost read from the card's text that MapTour already logs).

### 5. Hunting and gathering after arriving

Proven from code: after the journey the engine's `currentRegionId` is the new land, so `hunts.ts:58` no longer refuses and `places.ts:351` gathers. `MapScreen.Carry` saves 0.8 s after arrival (`MapScreen.cs:469`).

Proven in game (hunting): 18 Dec ProofTour `Journey` (`ProofTour.cs:306-309`): "ok after the journey by the map, willowmere's ground wakes for them: it does". The refusal before the journey is proven too: "ok walked into willowmere, its hunting ground names the map".

**Unproven: gathering after a journey** (no test arrives somewhere and gathers; `places.test.ts:134` gathers only in the home land). **Unproven: a road journey** that ends while walking (`Watch`, `MapScreen.cs:473-482`). Every in-game journey so far used the array.

### 6. Opening settings during an enemy wind-up pauses and resumes combat

Proven from code:
- Settings and map both push onto `Hud.open` (`Hud.cs:26` `MenuOpen { get { return open.Count > 0; } }`; settings `SaveKeeper.cs:187` → `Menus.SettingsMenu` → `hud.OpenMenu("Settings")`, `Menus.cs:47`).
- `Hunts.cs:69-70`: `bool there = Afoot && !keeper.Hud.MenuOpen && Refused.Length == 0; herd.held = keeper.Hud.MenuOpen && Afoot && Refused.Length == 0;`
- `Herd.cs:201-205`: while held, a chasing, winding or recovering beast stands; a wind-up is withdrawn and restarted: `if (q.mode == Quarry.Mode.Wind) { q.mode = Quarry.Mode.Chase; q.timer = 0.4f; q.beast.Still(); }`.
- The player's own swing is let go (`Hunts.cs:72` `else if (dodging >= 0f || swing != null) Loose();`).

Gaps from code:
- A blow already sent to the engine (`Engine.Struck`, `Hunts.cs:283`) still lands while the page is open.
- `held` needs `Afoot`; opening the map while airborne is not "held", the herd loses them (by design, `lanes/journey.md` fault 2).
- Settings are refused while `rig.Holding` (`SaveKeeper.cs:187`).

**Unproven: no test or tour does this** (`ProofTour.cs:310`). Needs the in-game step in `lanes/journey.md` (open settings while a wolf winds up, hold 3 s, close: it stands, winds up again, strikes once).

### 7. A burst without enough qi consumes nothing and gives feedback

Proven from code:
- Engine refusal with text: `hunts.ts:144` `return none(burst ? \`A burst needs ${amount(burstCost(g))} qi.\` : 'There is nothing there.');`
- Client: `Hunts.cs:256` on refusal `nextBurst = Mathf.Min(nextBurst, Time.time + 0.9f)`; the text is toasted by `Came` (`Hunts.cs:263`), which hides only "Not yet." and "There is nothing there.".

Proven by test: `hunts.test.ts:125` "a burst refused for want of qi takes no qi and starts no wait" (qi unchanged, wait 0, the next normal strike answers).

Gaps from code (need a fix, not only a check):
- The qi is asked only when the blade connects. The Heavy clip plays and the 0.9 s waits are set first (`Hunts.cs:191` `nextBurst = Time.time + 0.9f; nextCut = Time.time + 0.9f;`). The player swings, and only then learns they lacked the qi.
- **No target in reach means no feedback at all**: `Hunts.cs:254` `if (q == null) { … Play("slice", …); return; }` returns before asking the engine, so a qi-less burst into the air says nothing. Fix: before `Begin(…, true, -1)` (`Hunts.cs:170`) compare the HUD's qi with the burst cost the engine already sends in the hunt view, and show "A burst needs N qi" without playing the clip.

**In-game: unproven** (`ProofTour.cs:310`).

### 8. Travelling from a meditation seat

Proven from code:
- The map can open while seated (`MapScreen.cs:84` `Idle` does not exclude work). `Carry` (`MapScreen.cs:455-470`) freezes the walker and calls `rig.Return`, which sets `Holding`.
- Acts lets the seat go as soon as the rig takes hold: `Acts.cs:59` `bool Able { get { return … && !rig.Holding && … } }` and `Acts.cs:68` `if (!able) { if (at != null) Leave(); … }` → `Engine.Leave()` (lay down).

Proven in game: ProofTour `Map` (`ProofTour.cs:277-281`) settles at `seatKnoll`, opens the map, travels to the next land and runs `Held()`. Passed in the 17 Dec 36-ok run (`HANDOVER.md:109`). The 18 Dec run was `-only journey` and did not repeat it.

Needs a look: the toast order. The seat's own "is paused… If you close the game, you go back to cultivating" line (`places.ts:368`) and the arrival toast come together.

### 9. Closing the game returns to cultivating

Proven from code: `places.ts:375-377` `export function actionWhenClosed(g) { settle(g); return laidDown && !g.state.action ? { type: 'meditate' } : null; }` used by the save row (`engine.ts:122`). Unity writes on quit and on losing focus (`SaveKeeper.cs:314-322`, `Session.Flush()` waits up to 5 s).

Proven by test: `roundtrip.test.ts:134` "closed with a brew laid down: they go back to cultivating", `:166`, `:189` (both assert `row.action` is `meditate`). In game: `b2/checks.txt:127` "ok with the game closed they go back to cultivating: meditate" (17 Dec), and the 36-ok proof run.

**False alarm in the latest run:** `proof-journey-0820.txt` ends with "failed  with the game closed they go back to cultivating: None". The fixture starts with `action = None` (`acts/acts-check.py:11` `d['action'] = None`), and `-only journey` never settles at a seat, so nothing was laid down. `roundtrip.test.ts:156` ("nothing under way at all … still nothing after the trip") says `None` is right here. The check is wrong for that mode: `proof-check.py:22` should expect `meditate` only when a part that works at a place has run. **Not a game fault.**

### 10. No major breakthrough while away

Proven by test: `roundtrip.test.ts:166` "closed at the peak of a realm with work laid down: hours of cultivating away never break through a major realm" (6 h away; realm 1, stage 8 kept; breakthrough log unchanged) and `:189` (minor stages pass up to the peak, no further). In game: `proof-check.py:23` "ok no major breakthrough came by itself" (18 Dec and 17 Dec runs). Code: the catch-up is the website's own offline engine (`EngineHost`, `engine.test.ts:74` caps at a day).

---

## Part 2: `Rig.Return` and the fall back to the session's first spawn

### How it works (proven from code)

- `Rig.cs:47-57` `Return(List<Footing> to)`. The first call in a session stores the fallback:
  `Rig.cs:49` `if (!spawnKept) { spawnKept = true; spawn = walker.transform.position; spawnFacing = walker.transform.eulerAngles.y; }`.
  **The "spawn" is wherever the walker is at the first `Return` of the session**, not a fixed safe point. When the save is
  opened normally that is the scene start (Foothills arrival, `SaveKeeper.Open` runs in Awake). When `SaveKeeper` makes no
  `Return` call (below), it is wherever the player stands at the first map journey, driven-off or ferry.
- Each footing gets **one try, one frame**, once `streamer.ReadyRound(f.at, 120f)` (`Rig.cs:80`) is true. `Stand()` (`Rig.cs:66-73`)
  needs ground between 1.0 m above and 1.2 m below `at` (`Physics.Raycast(at + Vector3.up * 1f, Vector3.down, out hit, 2.2f, …)`),
  a slope under about 45° (`hit.normal.y < 0.7f` fails), and a clear capsule (`CheckCapsule … 0.28f`). Then 16 spots 1.2 m and 2.4 m
  around it, with line of sight (`Rig.cs:87-91`).
- All footings failed: `Rig.cs:102` `else Face(spawn, spawnFacing); // the plain landing below takes it from here`. Next frames,
  `Rig.cs:132-152`: once `streamer.Ready`, a ray from **y = 2000** straight down (`Rig.cs:142`) puts them on the topmost solid
  thing at the spawn's x,z, with no `Stand` check. `Landed = "at the start"`.
- `TileStreamer.Ready` is true when **no tile is under the focus** (`TileStreamer.cs:167,189` `Ready = under == null || …`), and
  `ReadyRound` is true when no tile is within the radius (`TileStreamer.cs:196-200`). Over open sea or off the map, both say
  "ready" at once. If the 2000 m ray then hits nothing, the walker is enabled in mid-air and falls without end (`Walker.cs:237`,
  no kill plane anywhere in Walker).
- No timeout: if a tile never finishes loading, `ReadyRound` never turns true and `Holding` stays on. `MapScreen.Carry`
  (`MapScreen.cs:464` `while (rig.Holding) yield return null;`) and `Ferry.Sail` (`Ferry.cs:64`) wait forever with the curtain down.
- A `Return` replaces any `Return` already under way (`Rig.cs:51` `returning.Clear()`).

### Every caller

Player-facing (4 files, 5 calls):

| Caller | What it passes | How the fallback is reached | What the player sees |
|---|---|---|---|
| `SaveKeeper.cs:126` (opening a kept save) | exact saved spot (if sane and inside a tile, `:123`), then the nearest named place (`:125`) | Both fail: the saved spot is now inside a prop or building (world re-dressed or rebuilt), or the ground moved more than about 1 m; **and** the named place's built `at` does not pass `Stand` | They wake at the **Foothills start**, even if the save was in another land. No toast says so (`Told` is the reader's "kept" text). The next save writes the Foothills position with `counts` = the old land, so the map tells them "You walked here. Your cultivation still counts you in <old land>". Recoverable with the free "Go to <town>" on that land's card |
| `SaveKeeper.cs:116` (save moved by the website) | that land's arrival only | The arrival fails `Stand` | Same as above |
| `MapScreen.cs:463` (`Carry`: free "Go there", array arrival, road end in `Watch`) | the chosen place, then its land's arrival (`:462`) | Both fail. Or, for a new cultivator (no `Return` at open), `spawn` was captured **at the departure point**, so the fallback is "back where you stood" and the 2000 m ray lands on the **roof, bridge deck or ground above** if they left from inside a building, a cave (`Underground` caverns lie straight below their mouth) or under a bridge | "The way to X is blocked. You stand where you began." For the array, stones are already spent (point 4) |
| `Hunts.cs:302` (`Off`, driven off at no vitality) | the current land's arrival only (`:301`) | The arrival fails `Stand`. Then: if spawn was kept at open, the Foothills start (from any land); **if not, spawn = where they fell**, so they come down **in the fight they just lost**, at 1 vitality, beside a herd that was only `Calm()`ed (`Hunts.cs:298`) | Possible chain of drive-offs. The curtain lifts after at most 20 s even while still held (`Hunts.cs:304`) |
| `Ferry.cs:63` (`Sail`) | the far landing, or `back` only if the far landing was never found (`:62-63`) | The landing exists but is not standable: `LandFerry.cs:20-21` sets its height from a ray with mask `~0` (everything, boats and posts included), so it may sit on a rail, crate or boat. **`spawn` for a new cultivator is captured after `Ferry.cs:54` teleported them to `over + 3 m`, mid-sea**: the plain landing then either drops them on the sea floor or, with no tile there (`Ready` true, ray misses), lets them fall forever | Stuck under water or falling. **Ferries have no tour or check at all** (no `Ferry.Board` in any `*Tour.cs`/`*Check*.cs`) |

Checks and tours (not player-facing, but they share the fallback and have hit it): `ActsTour.cs:40`, `CavernTour.cs:28`,
`FolkTour.cs:37`, `ProofTour.cs:58,98,256`, `RoomTour.cs:78,132`, `SaveCheck.cs:259`, `SiteTour.cs:30,68`, `ViewTour.cs:40`,
`WeatherTour.cs:69`; `ReturnNear` (`Rig.cs:37-41`, 15 heights in 1.8 m steps) in `HuntsTour.cs:45`, `RoadTour.cs:34,54`,
`SiteTour.cs:44`. Already happened once: the HuntsTour failure of 17 Dec (`lanes/journey.md` "Hunts check: the ground went quiet",
`HANDOVER.md:112`). One footing on a slope failed, the player was set at the Cloudrest gate 215 m off, and the ground slept.

### Why a named place can fail (proven from code; which ones do is an in-game question)

`FoothillsKeeper.cs:30-66` builds every named place's `at` from `Hat(x, z)`, the shaped ground height, at a computed point:
the arrival (`:40`, `spawn.y - 0.45f`), the inn and teahouse doors (`:47`, 3 m off the front), villages on the nearest road
point (`:49`), sect tiers and peaks on the nearest sect way (`:53-54`), caves and hermitages 2.5 m beyond the mouth (`:61-62`),
the mine 9 m in front (`:66`). Built geometry above the ground (paving, terraces, stairs, plazas, bridge decks) that stands
more than 1 m over `Hat` puts the ray's start inside it. A mesh collider is not hit from inside, so the place fails `Stand` unless
open ground is within 2.4 m. Props or market stalls placed later over the point fail the capsule test.

**No check stands at every named place.** SiteTour checks the kept *sites* (benches, seats, grounds), not `SaveKeeper.places`.
CavernTour calls `Return` at each underground place (`CavernTour.cs:28`) but then teleports straight to the mouth (`:33`) and never
checks `rig.Landed`. MapTour checks one place, Willowmere's arrival ("PASS stands 0.0 m from where one arrives").

### Proposed fixes, one per exposure

1. **The fallback itself (`Rig.cs:102, 132-152`).** Replace "session spawn + 2000 m ray" with a safe-point search:
   (a) the current land's arrival, (b) the last firm spot `SaveKeeper.Where` (`SaveKeeper.cs:249`), which is always a point
   the player actually stood on, (c) a `Stand`-checked spiral (5 m rings out to 40 m) round the first footing, (d) only then the
   scene start. Each candidate must pass `Stand`, not a bare top-down ray. Make `spawn` the scene start captured in `Rig.Start`,
   never "wherever the first `Return` found them". That one change removes the departure-roof, mid-sea and back-into-the-fight cases.
2. **One try per footing (`Rig.cs:76-104`).** Retry each footing for about 1 s (colliders of a tile and of `Doorway` rooms that
   arrive a frame later), and try `ReturnNear`'s vertical sweep (`Rig.cs:39`) for every footing, not only in the checks. Most "ground
   moved by a metre" failures go away.
3. **No timeout (`Rig.cs:80`, `MapScreen.cs:464`, `Ferry.cs:64`).** Give `SetDown` a deadline (for example 45 s) after which it moves
   to the next footing, and make the callers' waits bounded like `Hunts.cs:304`. Log the failing footing.
4. **Sea and off-map (`TileStreamer.cs:167,189,196`).** In the plain landing, treat `under == null` as "not ready" unless a ray
   actually hits ground. If nothing is hit, go to the next safe point instead of enabling the walker in the air. Add a fall
   guard in `Walker` (below the region's lowest coarse height minus 50 m → `Rig.Return` to the last firm spot).
5. **SaveKeeper open (`SaveKeeper.cs:116,126`).** Add the save's own land arrival as the last footing (`near` is the nearest place,
   not the arrival), and when `rig.Landed == "at the start"` toast honestly ("Where you left off could not be found; you are at
   <place>"). Do not write a save until the player has stood firm once after such a fallback (already true: `standing` waits for
   `isGrounded`), but keep the old `counts` so the map's free way back stays offered.
6. **MapScreen.Carry after paying (`MapScreen.cs:442-446,468`).** On "at the start" after an array journey, say "You paid and
   arrived, but the landing place was blocked; you can go to <town> from the map at no cost", and open the land's card. Better: try
   every found place of that land before falling back.
7. **Hunts.Off (`Hunts.cs:296-307`).** Footings: the land's arrival, then the nearest found named place of the land, then the last
   firm spot more than 60 m from the herd. Never the fight site. Also ignore `Engine.Struck` replies while `rig.Holding` or
   `MapScreen.Carried` (`Hunts.cs:285` checks only `driven`), so a late blow cannot start `Off` in the middle of a map carry.
8. **Ferry (`Ferry.cs:63`, `LandFerry.cs:20-21`).** Always pass `back` as the second footing. Build the landing height with the
   game's own `Ground` mask and a `Stand`-style capsule test at build time; report an unstandable landing like the "under water" one.
   Add a ferry leg to ProofTour or a small FerryTour (board, arrive within 3 m of the landing, sail back).
9. **A check that would have found all of this.** A `-savecheck places` tour: for every `SaveKeeper.places` entry, `Return` to
   it alone and record `rig.Landed` and the distance from `at`. FAIL on "at the start" or over 3 m. A build-time twin in
   `LandBuild` can run the same `Stand` logic against the tiles just built and list failures in `<land>-report.txt`.

### What needs an in-game check

- Which named places fail today (fix 9 answers it in one run).
- Whether the Foothills arrival's top-down ray lands under or on the city gate's arch. New cultivators land there through the
  same ray (`Rig.cs:142`), so it is presumably fine, but no check records it.
- Ferry landings in the Thousand Isles: never exercised.
- Whether freshly loaded tile colliders are queryable on the first frame `ReadyRound` turns true (it decides whether fix 2 matters).


---

## Part 3: the benchmark journey (priority 12), walked 2026-12-19 on the pack that matches `ba2f5071`

43 pictures by a views run (`out/handover/batch/views/journey.txt`), in `out/overhaul/j0/views/` (`sheetNN.jpg` are four to a sheet, in name order). Looked at by Claude, as stills: nothing was seen moving, heard or played. Faults in the order a player would notice them.

| Leg | Pictures | What is there | What falls short | State |
| --- | --- | --- | --- | --- |
| 5 Twin Falls | f1 to f5, n2 | Two streams with white water, a red bridge, blossom, the seat | **Neither is a waterfall.** Each is water sliding down a grass slope (east: 28 m over about 50 m; west: 13 m over 31 m). No lip, no drop, no pool, no rock, no spray seen. Banks are bare olive ground | **Worst fault of the journey. Not at standard** |
| 3 Riverside (Cloud Stream by the east wall) | r1 to r4, n7 | Stone bridge with lanterns, clear water, the wall | Nothing lives on the water: no boat, landing, steps, reeds or people; a pale bare cliff bank; r3 shows only wall. At night one lantern | Not at standard |
| 6 The concealed cave | h1 to h3 | The Hermit's Empty Cave: a boulder mouth by blossom, a table inside | It is in plain sight of the path; the brief's passage behind the spray does not exist | Exists; not concealed |
| 7 Greymane | d1 to d3 | Boulder den under a cliff, bones, two dead trees, its own path, the Cliff Stair beside it | Bare lawn round it: no tracks, no sign of missing travellers. The stone needle still stands by the path (d1, d2) | Reads as a den; thin |
| 4 Countryside | c1 to c5 | Dirt road, pines, a walled farm with a field, the sect bridge with a shrine and lanterns, peaks behind | Road is a plain strip; little small detail between farm and bridge. c5 is the best composed picture of the walk | Near standard |
| 2 City streets | s1, s5, (s2 to s4 bad views) | Avenue with people, banners, lamps; the north gate | Only two usable pictures: s2, s3, s4 were taken from inside a roof or wall (view points, not the world). Side streets not judged | Avenue at standard; rest not judged |
| 1 Market | m1 to m5, n6 | About 200 stalls, awnings, goods, people, the drum tower | A broad bare sand apron round the tower and between stall rows | At standard by day and by night |
| 8 Sword flight | x1, x2 | The sect's shelves, rivers, summit halls on crags, snow range | Nothing | At standard |
| 9 The sect | g1 to g3, n1 | Stair with stone lanterns, halls, pavilion, lit windows at night | Nothing seen | At standard |
| 10 Night | n1 to n7 | Sect and market lit; stars | Open country is unlit (n3 shows only trees); the north gate street ends at a blank hall wall (n4) | Sect and market at standard; road not |

Bad view points to move before the next run: s2 (120, 100), s3 (-140, -110), s4 (0, 150), c3 (450, 565), h1 (250, 730), h3 (275, 695), n3, n4.

### Twin Falls: cause, what was built, why it is not in the land yet
- Cause (read in `FoothillsGround.cs` `Water`): a river's level is blended along its course and each ground cell takes the blend between two samples 8 m apart, so a steep reach is always a ramp. The shader already whitens steep water and `Spray` already hangs mist at the foot of a step; they have never had a step to work on.
- Built, commit `fa3b3671` (not pushed, not used): a plan may name a fall, `"water": { "falls": [ { "river", "at": [E, N], "pool" } ] }`. The lip is at `at`; what is left of the steep reach below it comes down in one cell; the pool widens to `pool` half-width; the sides from the lip down are sheer rock (the gorge rule, lean 0.4) and count as a gorge for ways.
- Dry runs (`spans.py work azureFoothills --force`; reports kept as `out/overhaul/j0/dry-base.txt`, `dry-falls.txt`, `dry-falls2.txt`; the plan tried is `j0/foothills-falls.json`): with east at (720, 672) and west at (583, 704) the report says "8.6 m at once" and "5.6 m at once". The den stays. But three things move: the Mountain village lookout trail takes a new crossing at 579 E, 683 N (39%, limit 25%); the Cliff Stair path goes to 37% (was 28%); and **the seat by Twin Falls finds no way to itself**, which deals out every later kept place (herbs, ore, wood, fish, the cairn, plots) afresh across the land.
- So the plan entry was taken out again. With no fall named the dry run's report is the same as before, line for line.
- Next: (1) find why the seat finds no way (`FoothillsSites.cs:100`: it takes the largest of `fallsAt`; 58 places would do, 7 tried) and why the two ways choose the pool to cross (the pool's banks are 1 in 2.2 where the ramp was); likely fix: keep ways off a named fall's pool reach, and give the seat the named fall's foot. (2) Only then name the falls, rebuild, pack, look.

## Part 4: the three weak legs rebuilt (session 6, 2026-12-19; commits `e3b71565`, `65e6ca63`, pushed; pack built 03:38 from the same code)

Pictures in `unity/out/overhaul/j1/journey/`. "Seen by me" = the Fable session looked; "seen by Haiku" = only a Haiku sub agent looked.

### Twin Falls
- Cause: a named fall's sheer walls were marked as gorge, and the road router treats gorge as a free bridge, so the Mountain village lookout trail and the Cliff Stair path cut across the pool; the seat then failed because its nearest road moved onto a steep bank.
- Fix: a named fall's reach is its own mark (`fallAt`), closed to ways (cost x150), not bridged.
- Dry run (against `out/overhaul/j0/dry-base.txt`): falls 5.6 m (west, 582 E 707 N, pool 16 m) and 8.6 m (east, 720 E 672 N, pool 20 m). Lookout trail 236 m, steepest 25% (was 322 m, 25%), its bridge now 21 m long at 561 E 626 N, below the falls. Cliff Stair path 282 m, 28% (was 214 m, 28%): still over the 25% limit as before, steepness not made worse. Altar path 126 m (was 68). Seat by Twin Falls found at 687 E 603 N, sees 136 m. Six other kept places moved slightly. Sect dorms 23 (was 21). The plan is back on `foothills-falls.json`; the plan without falls is kept at `out/overhaul/j0/foothills-nofalls.json`.
- Seen by me: f1-west is a white vertical fall between two rock walls into a blue pool with lilies, a real fall at a distance. f6-below is a stone viewing bridge over the stream with a stepped fall behind it; the lower sheet reads as a flat white rectangle. f2-east and f5-east-near stand above the lip, so the drop shows only at the bottom of the frame; jagged torn spikes of ground stand at the east fall's wall beside the stream (defect).
- Seen by Haiku only: f3-seat has a pine in front of the seat, bench not visible.
- Verdict: much better than the slope of water before, NOT yet at standard.

### Riverside
- Azure's build does not read a `waterside` entry. Added `CityLanding()`: the lowest free bank of the Cloud Stream within 170 m of the avenue bridge, off yards, roads, buildings and bridges. Jetty, tied boat, net rack, fish rack, baskets, barrels, red lantern, 21 reeds, 4 people.
- Report: "the landing by the east gate: 241 E, -93 N, 93 m from the bridge, its bank 0.6 m over the water, a boat tied up beside it"; "4 people (fishers at the racks and on the planks, a porter, a washerwoman)".
- Seen by me (r3-landing, r4-landing-s): jetty on the water, boat beside it, one net rack, two baskets, reeds along the edge, sandy bank, a walker on the street behind. NOT seen by me: any of the four landing people, the fish rack, the barrels, the lantern. Haiku saw barrels in r4 and n7, and no people in r5 or n7.
- Seen by me: the house beside the landing stands on an exposed grey plinth hanging over the bank (defect).
- Likely cause of the missing people (NOT verified): the landing is inside the city box so no path was laid to it, and the homes pass takes out people "in corners nobody could have walked into" (24 taken out this build).
- Verdict: life in things, not yet in people; not at standard.

### Den
- Trodden ground opened before the mouth, three bone piles added. Seen by Haiku only (d1-front, d3-above): den mouth, bones before it, worn dirt; the stone needle stands beside the path, not on it. Not seen by me.
- The den check now passes in full (Greymane walks home: PASS; it failed in the run before).

### Views still bad (seen by Haiku only)
- s4-north camera sits on a green tiled roof (fail). c3-road is close against a village wall and roof (unsure). d2-stair does not show the den. The eight bad points were moved onto road points in `batch/views/journey.txt`; `journey-retake.txt` holds the 22 retaken views.

## Part 5: batch 1 results, run j2 (session 8, 2026-12-19; commit `a8474251`, pack built 07:13 from it)

Pictures: 22 views in `unity/out/overhaul/j2/journey`, six contact sheets (A to F) in `j2/sheets`. "Haiku" = a Haiku sub agent looked (all six sheets). "Me" = the lead session opened the sheet (A to E; not F).

| Leg | State | Seen by Haiku | Seen by me |
| --- | --- | --- | --- |
| Landing by Cloudrest's east gate | At standard by day: 4-5 people, boat, jetty, racks, baskets, barrels, nothing floating. Empty at night, by their hours | yes | yes (sheet A) |
| Twin Falls | Not at standard. Walls clean from below (f7, f8, f5). f2-east shows a large torn green spike of ground at the east fall's lip. Lower sheet of both falls still a flat white sheet with a chevron pattern | yes | yes (sheets B, C) |
| Seat by Twin Falls (f3-seat) | View still broken: camera inside a tree's leaves | yes | yes (sheet C) |
| Cliff Stair, den crag (d2-stair) | View now open: den crag, stair at the right edge | yes | yes (sheet C) |
| Greymane's den | Improved, close to standard: dead trees, bones at the mouth, worn path, tent, crates. Still a wide plain lawn round it | yes | yes (sheet D) |
| Hermit's cave | Hidden from afar (h1-far: bamboo and pines). Mouth not seen: h2-mouth blocked by a tree trunk. Dark smudge on the lawn below the cave in h1 and h3, cause unknown | yes | yes (sheet D) |
| Night | Bridge below Twin Falls lit and readable (n8-bridge); city street lit with people (n5). n3-road does not show the road: country road at night unjudged | yes | yes (sheet E) |
| s4-north | Fixed: open street with buildings and people | yes | no |
| c3-road | Fixed: open road with walls, fences, trees, fields | yes | no |
| House plinth, 241 E -93 N | Left as is by judgement: about 1 m stone footing on sand, acceptable in r3/r4 | n/a | yes |

Why the landing people were missing before: the homes pass never removed them (the report's taken-out list has none at the landing). The views tour jumped the hour and they were still walking in. Fixed by `Crowd.SettleAll()` in the tour. The report now says 5 people at the landing.

Other changes in this batch: plank fisher has a way home; build report lists "taken out:" people; red post lantern at each end of the 8 country road bridges; Greymane's den dressed (3 dead trees, tent, crates, more bones); 44 bamboo screen the Hermit's Empty Cave; Cliff Stair path 306 m, steepest 25% (was 28%); fall walls carved with a smooth face (`FoothillsGround.cs`); landing props tried at several places (net rack, fish rack, baskets, barrels, 21 reeds).

Not done: lower white sheet of both falls; the f2 spike; f3-seat and h2-mouth view points; n3-road view; countryside road detail; side streets; job 11. Nobody has heard the game or played it by hand; all looks are still pictures.

### Session 9 views (run s9, 2026-12-19; `journey-b2.txt` holds 5 views)
- f3-seat (seat by Twin Falls): open now, seat prompt shown, the fall is partly behind a pine, usable. Seen by me. The falls themselves are not at standard (spike, white sheet) and were not worked.
- Cave mouth: still unseen. h2-mouth sits inside pine leaves; the new h2b-mouth shows rock and slope with no mouth. Two tries failed; first print a map of the trees round 253 E 684 N. Seen by me.
- Night road: readable. n3b-road (night, bridge, road to a lit walled town) is judged readable. Seen by me. n3-road was not opened.
- Seen by Haiku: none.

## Part 6: the journey finished in Azure, runs k1 and k2 (session 10, 2026-12-19; commit `8b53aea8`)

Pictures: 21 views of k1 in `unity/out/overhaul/k1`, cave views of k2 in `k2`. Haiku saw k1 only (contact sheets). I (Claude Fable) saw all 21 of k1 and the 4 cave pictures of k2, as small contact sheets.

| Leg | Verdict | Seen by Haiku | Seen by me |
| --- | --- | --- | --- |
| Twin Falls | At standard. No spike at the east lip (f2, f5, f7); lower sheet is streaked threads (f7). West fall (f1) only seen small | PASS f5, f7; UNSURE f1, f2, f6 (fall too small) | yes |
| Hermit's cave | Passes after k2. h2-mouth: dark mouth, table and lantern between boulders (picture a little high). h4-path: footpath through a gap in the bamboo to a plum tree and stone table. h5-in still has a bamboo crown at the right edge. k1 failed (bamboo in the face) | k1: FAIL h2-mouth, h5-in; UNSURE h4-path. Not k2 | yes (k1 and k2) |
| Greymane's den | At standard. d1-front: mouth with dead trees, ferns, boulders. d4-approach: cover on the approach, mouth hidden behind a dead tree | PASS d1; UNSURE d4 | yes |
| Country roads | Partly at standard. c3, c4, c6, c8 read well. No wayside thing is clearly visible in any picture: the 84 are counted by the build report only, not seen. c7 is a bad view point (a house wall); c2 shows fields, not road | PASS c3, c4, c6, c8; UNSURE c2, c7 | yes |
| Side streets | Partly at standard. l3 (day) and l5 (night) show post lamps and lantern strings, lit, people walking. l2 and l4 cobbled with people, no lamp visible. l1 (198 E 10 N) beside a bare grass bank with nothing built: below standard, a planning gap | PASS l1 to l5 | yes |

Changes: bank cleaning at the named falls (`MendFall`), Veil shader for upright water, cave footpath and moved bamboo, 63 den pieces, 84 wayside things (Azure only), 36 post lanterns and 14 goods piles on side streets.

Checks (k1 = k2): folk 85/0; hunts 22/0/0; den 9/0/1 (same LOOK); caves 26/0; Azure stories 6 PASS. Builder k2: ROADS 4 cut short (was 2); the new two are the trail from Mountain village to its lookout, 0.7 m / 2.1 m short at kit bridge COL_30 (622 E 673 N), cause not found. Frame time: sect-gate 4.6 / 4.8 ms against 3.9 / 4.0 before (the east fall's shader is the likely cause, not proven).

Not done: lookout trail at COL_30; lane l1; a picture of a wayside thing; a better c7 view; a larger west-fall picture; sect-gate frame rise not traced; job 11. Nobody has heard or played it by hand.

Update, session 11 (`4788d05a`, runs m1 and m2, no land rebuilt): the lookout trail stop at COL_30 (-622.2, -673.5) is traced. The lookout lies on the sect's upper shelf and trails are routed before the grand stair is laid, so the trail crosses the stair sideways at its rail post (`sectStair_0`). Both route fixes dry-run reshuffled kept places, so both were reverted and the layout equals HEAD; the owner chooses. Lane l1 dressing, lamps on l2/l4, the wayside picture and the c7 view still need one Azure rebuild. Sect-gate frame: the fall shader now skips hidden streaks, but sect-gate stays 4.7 ms, so the fall water is not the cause; still untraced.


Update, session 12 (`f5e2c7ed`, runs n1 and n2): the stair now has a gap in its east rail (10.8 m, 2.6 m wide) and a side landing; ROADS 3 cut short (was 4). The lookout trail "there" still stops 1.1 m short at 621.3 E, 673.8 N on kit bridges COL_3 (back passes); likely the side landing's tread edge. All Cloudrest lanes have lamps (145 posts); l1 bare bank not dressed further. Wayside picture still not made (c7 moved into trees, c9 shows a field). Seen by me only; nobody has played or heard it.

## Part 7: the finished route looked at critically, 29 December 2026 (prep-6-8)

A second reader's look at stills, each opened at full size. Nobody walked the route in one piece for it: that is `road` with `prep/routes/routes.txt` on World-e3 (L3851), and the owner's own walk after it. A still says nothing of motion, sound or how a fight feels.
The pictures are from different packs, named with each stop. Those before World-e2 were taken before Azure was built again on 28 December.

| Stop | Picture | Good, keep it | Still weak |
| --- | --- | --- | --- |
| Market by day | `g2-play/cost/jars1-1/market-west.png`, `f3-play/cost/f-new3-1/market-stalls.png` | The gate tower draws the eye; many stalls and people at the tables. The best stop of the ten | The square is bare trodden earth between the stalls and the paving; the sign boards over the gate are empty; the far tables stand in even rows |
| City streets | `f2/lands-noon/azure-ground-noon-clear.png` | One looks through the gate down the whole street to the next tower | The same few house shapes; nobody walks in the arch at noon |
| Riverside | `World-e2: e2/play-azureFoothills-10/places-azureFoothills-townRiverside.png` | Lotus, boats, a bridge, a village on its bank | A straight edge in the grass where one ground meets the other, right of the mount; the bank opposite is an even lawn |
| Countryside | `f2/lands-noon/azure-fly-noon-clear.png` | Woods, river and far peaks from the sword | From the air every ward has the same roofs (L1491); no picture of the fields at eye height from e2 |
| Twin Falls | `World-e2: e2/last-fallspray/lastlands-fallspray-far.png` | Pool, two sheets of water, a pavilion above | The sheets are flat white and end in a straight line on the pool; moss is a soft blur beside sharp ink; two peaks of rock are plain triangles |
| Concealed cave | `World-e2: e2/under/under-springCave-mouth.png`, `-0-arrive.png`, `-3-pool.png`; the mouth beside the fall `e2/plan-front/foothills-front-2a-fallMouth-0.png` | The Spring Cave's mouth is dark and has a mat, an altar and a lamp; inside, stepping stones and lit flowers draw one on. The mouth beside the fall is seen only from close to the water | The Spring Cave lies open before a bridge with a lantern: nothing conceals it. The mouth by the fall is concealed, but its opening shows as a pale grey board. At the pool the player is nearly black |
| Greymane | `f1/den-pics/hunts-wall-terror_azureFoothills.png` | The beast itself; it stands well over its den | Its name stands twice, above and below (FRESH-EYES A5); a calm green meadow does not say that anybody was ever killed here |
| Sword flight | `f2/lands-noon/azure-fly-noon-clear.png` | The strongest sense of a great city | The light trail is a plain white band |
| Sect | `World-e2: e2/play-azureFoothills-10/places-azureFoothills-azureGate.png` | Pavilion, stair with lions, pines at the edge | One arrives beside a wall on a lawn, not before the stair; one person in sight |
| Return at night | `g1-play/cost/life3-1/market-night.png` | Warm stalls, lit windows, stars; clearly another place than by day | Lamp light makes the cones of some goods glow like lamps; few people are out |

**What the route asks before its improvements are carried to other lands**
1. The mouth beside the fall must be dark, not pale: in the spray it reads as a board. Take it again on e3 from the same spot; if it is the spray's mist and not the model, thin the mist there.
2. The foot of a fall: spray and broken water where the sheet meets the pool. `fallspray` is in e2 and is hardly to be seen in the far picture.
3. Roof colours by ward in Cloudrest (L1491), now possible with a land build on Wednesday.
4. Arrive before a place, not beside a wall: the sect's gate first.
5. Bare squares: litter, mats and wheel marks by the stalls.
Light, people in number, night and the great views are good enough to be carried on as they are.

**What each stop tells without a word** (L3866)

| Stop | It tells | Does it? |
| --- | --- | --- |
| Market | jars on a mat, a loaded cart, stools pushed back at night | yes |
| Streets | guards at the arch, smoke from a roof | a little |
| Riverside | boats tied up, a notice board, a small shrine on its rock | yes |
| Countryside | paddies apart from the wood | not seen at eye height |
| Twin Falls | a pavilion set where one hears the water | a little |
| Cave | stones laid for feet, lamps somebody lit, a shrine and lines to read | yes |
| Greymane | dead trees and bones at a den | yes, the ground round it nothing |
| Sect | swept stair, lamps, one disciple | a little |
| Night | lamps by the stalls that stay open | yes |

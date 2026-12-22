# Ascendant Dao on Steam, built in Unity: the plan

The website stays the game it is. A Steam edition, built in Unity (C#), plays the same cultivator in a
fuller 3D world: walk where the website shows a painting, and find places only Steam has. One account,
one cultivator, either edition. Written 2026-12-04 with the first playable route (`unity/`); revised
2026-12-10 after two reviews (cultivation first, current saves first, fairness by total rewards; each
save test in the phase that can run it, migration 034's real status, a web route for the weekly
errand, what each release lets a player do).

**The next milestone, in one sentence: a player can cultivate in Cloudrest, understand what their
choice accomplished, and continue the same life on the website.** It is reached in three steps, each
proving only what it can run:

- **Phase 2A, a local round trip with a current save** (before Unity embeds the engine): a save the
  website wrote today opens in the packaged Windows client, takes a Cloudrest discovery, and reopens on
  the website's own loader with the discovery and every earlier value intact.
- **Phase 2B, cultivation with the real engine:** the TypeScript engine inside Unity runs the first
  choice in Cloudrest, offline progress on reopening, and the website's own migrations for an older
  save.
- **Phase 3, the same life across devices:** signed in, on a test backend, with two real devices.

Companion documents: `docs/CROSSPLAY-DESIGN.md` (the shared save and content, with the tested cases),
`docs/UNITY-PROTOTYPE-REPORT.md` (assets, controls, measurements, screenshots), `unity/README.md`
(versions, building and launching).

**Owner's decisions are marked ⚑ while open.** On 2026-12-10 the owner adopted every recommendation in
this plan ("put anything you recommend into the plan"), so they are written below as the plan. What
stays open needs the owner's own facts or actions (a painting, account terms, the Steam app).

## Settled direction

Decided by the owner (most on 2026-12-10):

- Unity for the Steam client; the existing TypeScript engine for cultivation and progression,
  embedded in Unity, so web, Steam and the ranked server run one set of rules. Unity draws the world
  and the pages.
- Windows first.
- Free base game on Steam: the full idle game, walkable Azure Foothills and the cave abode. Paid DLCs
  add places and looks, never power.
- Published under the owner's own name.
- Signed-in cultivators use the account save on web and Steam. Steam Cloud holds only PC-only
  cultivators (never linked to an account).
- The cave abode is rebuilt in Unity; every Steam-only thing listed below, and the cosmetic DLCs.
- Adopted from Claude's recommendations (2026-12-10): current saves first (phase 2A), then one
  cultivation loop (2B); fairness by weekly totals with one shared errand allowance; the free Azure
  Foothills release first, labelled Early Access until 1.0; paid regions when each justifies its
  price, Red Dust then Blackwind; Electron parked; the waystation and tea errand built; both rankings'
  Steam rules; the Deck tested from 2B; a wishlist page before the Steam Playtest; the AI disclosure
  by how each asset was made.

## How this relates to the Electron plan

`docs/archive/STEAM-PLAN.md` planned Steam as the website in an Electron shell. Its release 1 is built and not
committed (worktree `practical-rosalind-7bd002`): saves in `%APPDATA%\Ascendant Dao\saves`, Steam saves
of their own at first, no Heavenly Ranking, Windows only. Releases 0, 2, 3 and 4 are not started.

This plan **replaces that direction** for the Steam edition, as the owner's brief asks. What carries
over:

- The owner's answers still stand unless changed: Windows first, the Heavenly Ranking left out of the
  first Steam release (see "Rankings" for what that means now saves are shared).
- Its store research (`docs/archive/STEAM-PLAN.md`, "What players say") applies to any Steam edition.
- **Decided: the Electron build stays parked** as a fallback. If Unity slips, it is a Steam release that
  already works.

What changes: the Electron plan shipped the website's own walk; this plan makes a new client whose
walk is fuller than the browser can carry, and whose saves are the account's, not separate.

## Two editions

| | Website | Steam (Unity) |
| --- | --- | --- |
| Idle game | full, the TypeScript engine | the same engine, embedded (phase 2B); Unity pages, one loop first, the rest in phase 5 |
| Walk | the browser walk, kept as it is | fuller: interiors, more settlements, longer roads |
| Places | every region and town | Azure Foothills free; more regions as DLCs; Steam-only places (the waystation first; each later one a PROPOSAL) |
| Account | yes | the same account (signing in through the system browser, phase 3) |
| Saves | the account server | the same rows; Steam writes only its own record and claims receipts |
| PC-only saves | none | on the PC, and in Steam Cloud (decided) |
| Itch | as today | none |
| Price | free | free base game, paid DLCs (decided 2026-12-10) |
| Publisher | | the owner, under their own name (decided 2026-12-10) |

## Where things stand (checked in the main checkout, 2026-12-10)

| Item | State |
| --- | --- |
| Web save version | `SAVE_VERSION = 167` (2026-12-15, `src/engine/state.ts`) |
| Shared export | Current at 167 since 2026-12-15; a stale one now fails a test and stops the Unity build. |
| What the Unity client reads | `Content.Load` reads `saveVersion` from `StreamingAssets/shared/content/ids.json`, written into every build by `unity/tools/sync-shared.mjs --fresh`. |
| What that means | Current web saves open and are written on Steam. One newer than the client opens read only, the file untouched. |
| Cave abode | On main (merged in `37fca04`): the Unity main hall (`unity/.../Game/Abode.cs`), drawn from `shared/layout/abode.json`, **read only**, kinds without a model shown as plain blocks; and `steam/abode/AbodeEdit.cs`, the C# port of the web's arranging rules (agreed with the web on 1,356 test vectors when written), **not yet referenced by the Unity project**. |
| Migration 034 (errand receipts) | Its header in `supabase/migrations/034_commission_receipts.sql` records that its objects were **found live on 2026-12-07**, applied by hand, so it is **not in the migration history**; that note says the kind, column, index, `receipt_json` and `claim_commission` all matched. This is the repository's note, not checked against the database for this plan. Its rule: one claim per cultivator, errand and week (a unique index on account, slot, commission, week). |
| Herb Gathering and Alchemy | `src/data/unlocks.ts`: Herb Gathering opens after three qi cycles (`stat('cycles', 3)`); Alchemy needs Herb Gathering and **Qi Refining Level 4** (`realmStage(1, 3)`). `src/data/skills.ts`: Spirit Grass (`gather_spirit_grass`, level 1, every 3 s) and the first pill, the Qi Gathering Pill (3 Spirit Grass; 25% faster cultivation for 5 minutes) |
| Cross-edition cases | 11 cases pass against the pretend server (`src/crossplay/crossplay.test.ts`); not run against Supabase or between two real devices (`docs/CROSSPLAY-DESIGN.md`, "What is not verified"). |
| Performance | See "Measurements" below. |

## Phases

The phase table, the release table and the owner-decision list below agree with each other; a change
to one changes the others.

| Phase | What | Done when | State |
| --- | --- | --- | --- |
| 0. Foundations | shared content export, test vectors in TS and C#, the cross-edition rules, the pretend server, migration 034 written | vectors pass both ways; the seven cases pass | **done** |
| 1. First route | Cloudrest with its restaurant and teahouse, the Red Dust road, the waystation and its errand, the gate; controls, menus, settings; packaged Windows build; frame times | a cultivator walks it and the website opens the result correctly | **done as a prototype** against a test account folder, on a save of the shared export's version |
| **2A. Current saves, local (first milestone)** | packaging regenerates the shared export from the web engine revision of that build and records its save version; a stale export fails the build | the current-save round trip and the read-only case in "Phase 2A" pass in the packaged Windows build, against a local test account folder | **done 2026-12-15** in the streamed Foothills (see the end of "Phase 2A") |
| **2B. Cultivate in Cloudrest** | embed the TypeScript engine (first spike: ClearScript V8; fallback Jint); the first choice in Unity UI, from the idle menu and in the town; offline progress on reopening; older saves through the real migrations; a physical Steam Deck test of the packaged Windows build | the shared engine vectors pass inside Unity, the older-save upgrade matches the website's, **and** the first-choice loop in "Phase 2B" works start to finish in the packaged build | **built 2026-12-15**; the Deck test and a first player are still open (see the end of "Phase 2B") |
| 3. Real accounts | sign in through the system browser (the website's own page, with the human check); the real `saves` rows; migration 034's history reconciled; the errand receipt end to end; the shared errand allowance | the handoff and errand cases in "Phase 3" pass on a test backend with two real devices | not started |
| 4. Steamworks | the Steam app and its branches ⚑, overlay, DLC ownership checks, achievements (mirrors of the website's), Steam Cloud for PC-only cultivators, rich presence, controller glyphs | a build on a private Steam branch; ownership checks gate entry only (see "DLC fairness") | not started |
| 5. The idle interface and the abode | every idle page the website has, in Unity UI, page by page; the abode's arranging (see "The cave abode in Unity") | each page passes its own checks; parity is reached only when the last page does; parity before Early Access (see "What a player can do in each release") | not started |
| 6. The look | ink outlines and toon light to match the web walk and the paintings; ground textures from the owner's art ⚑; sound | the owner says Cloudrest looks like Cloudrest | not started |
| 7. World expansion | more settlements, region by region (see "Expanding beyond the first route") | each region passes its own frame-time and round-trip checks | not started |

### Phase 2A: current saves, locally (the first milestone)

Unity does not run the engine yet, so 2A proves only what the client itself writes (its `steam`
record: place and found spots) and its refusal to write a save it does not know. It does not prove
migrations or offline progress; those need the engine (2B).

1. **Packaging regenerates the shared export from the web engine revision of that build.** The Unity
   build step checks out nothing of its own: it runs `npm run shared` in the repository at the
   revision being packaged, then `unity/tools/sync-shared.mjs`, then builds, and records that
   revision and the export's `saveVersion` inside the package (and in the build's log).
2. **Stale data is detected.** Packaging fails when the export's `saveVersion` is not the engine's
   `SAVE_VERSION` at that revision. A focused test in the normal suite checks
   `shared/content/ids.json` against `SAVE_VERSION`, so the website's own release catches a stale
   export too. Today: **web 167, shared export 167** (2026-12-15).
3. **Acceptance, in the packaged Windows build against a local test account folder:**
   - **A current web save round-trips.** Take a save the website wrote at the current version (the
     fixture is made from the web engine of the same revision). Open it in the packaged client,
     discover a Cloudrest location (a found spot), close. Reopen the result with the website's loader
     (`npm run crossplay`, the website's own load and checksum code): the discovery is there, and the
     cultivator's existing progress (realm, stage, skills, items, current activity, abode) is
     unchanged.
   - **An older client opens a newer save read-only.** A client packaged at save version N meets a
     save at N+1: it shows "Update required: read only", says how to update, and **writes nothing**
     (the file is byte-for-byte the same afterwards).

**Done, 2026-12-15** (in `unity/Builds/World`, the streamed Foothills):

- `BuildPlayer` runs `unity/tools/sync-shared.mjs --fresh`: it writes `shared/` again, refuses one whose
  save version is not the engine's, and puts the version and engine revision in the package
  (`StreamingAssets/shared/build.json`) and the log. `src/crossplay/vectors.test.ts` fails on a stale export.
- `SaveKeeper.cs` opens the save before the first frame and writes it on finding a place, each minute walked,
  on leaving the window and on quitting. The cultivator comes back to the same spot, height (caves, bridges,
  upper courts), facing and hour; if the world has changed there, to the nearest of 37 named places
  (`FoothillsKeeper.cs`: their ids are in saves and never change).
- The file (`Core/SaveFile.cs`) is swapped in one step and the one before it kept; a damaged save opens the
  one before and is put aside. A save changed by hand keeps the website's `edited` mark.
- Checks: `unity/Core.Tests` (the file, damage, two windows, a newer save), `unity/tools/save-check.py`
  (the packaged game), then `npm run crossplay` (the website opens it with every earlier value).

Still a test account folder on this PC, begun from a test cultivator: making a new one needs the engine (2B),
signing in is phase 3. Only the Foothills are built, so a cultivator whose map is elsewhere starts in Cloudrest.

### Phase 2B: cultivate in Cloudrest (the first playable milestone)

Replaces the old completion condition "the card ticks". The embedded-engine checks stay (the shared
vectors pass inside Unity), and two things must work in the **packaged Windows build**.

**1. Older saves through the real migrations.** Unity now runs the website's own `src/engine/save.ts`
migrations. One older fixture save (a supported version below the current one) is loaded by the
website and by the Steam client; the two resulting states are compared and must be equal, both
written at the current version.

**2. The first choice in Cloudrest** (checked against `src/data/unlocks.ts` and `src/data/skills.ts`):

1. A new cultivator starts in Cloudrest and cultivates: three qi cycles.
2. Herb Gathering opens. The player chooses: **keep cultivating, or gather Spirit Grass.** In the
   walked region the moment has a place (PROPOSAL, from the exploration atlas): the three cycles at the
   Twin Falls pool, and the choice asked there, with the terrace herb beds below it in view.
3. Each choice says what it advances before it is taken:
   - **Cultivating:** qi towards the next stage and its breakthrough.
   - **Gathering Spirit Grass:** Spirit Grass in the ring (now and then Spirit Rice) and Herb
     Gathering experience; Spirit Grass is what the first pill is made from once Alchemy opens at Qi
     Refining Level 4.
4. They see what changed (the number, the item, the level) and why it matters.
5. They close the game and reopen it later; the engine's offline rules decide what happened in
   between (the same activity continues, counted from the save's own clock, capped at 24 hours,
   `MAX_OFFLINE_SEC`).

**Both actions from the idle menu.** Cultivating and gathering are each reachable directly from
Unity's idle menu. Walking Cloudrest is how a player meets its people and places, never a trip across
town for a routine action.

**Herb, pill, use is for a returning cultivator,** not a new one: it needs Alchemy (Herb Gathering and
Qi Refining Level 4) and the recipe's herbs (the Qi Gathering Pill takes 3 Spirit Grass). It is the
returning-player test's loop in phase 3: gather, brew a Qi Gathering Pill, take it, see cultivation
quicken for five minutes.

**Not parity.** One working loop is not the idle game. The other pages are phase 5, listed page by
page, so one successful loop is never mistaken for the whole interface.

**Steam Deck, in this phase** (Deck is a target for the free release): run the packaged **Windows** build
on a physical Deck (through Proton) and check controller-only navigation, readable text, text entry
(the on-screen keyboard), suspend and resume (offline progress after a suspend). Account sign-in on the
Deck is tested once phase 3 has it. ClearScript's V8 is a Windows library inside the Windows build, so
the question is whether it runs under Proton, not on Linux.

**Built, 2026-12-15** (in `unity/Builds/World`; what is still open is at the end):

- **One engine.** `src/steam/engine.ts` is the client's way in: open a save, catch up, tick, the two actions,
  the words for the screen, the row to save. `scripts/build-steam-engine.mjs` packs it with the whole engine
  into one 4 MB script, made again for every Unity build (`unity/tools/sync-shared.mjs`). `EngineHost.cs` runs
  it in V8 on its own thread, so a night away never stops the picture.
- **The same answers.** `unity/tools/engine-check.mjs` (no page, no Unity) and `-enginecheck` (the packaged
  game) print the same lines: the shared vectors, and a hash of every value of a current save and of a
  version 158 one after the migrations and three hours away.
- **The loop.** With no save on the PC the game opens on creation (name, man or woman, the four races, the root
  with its three tests, manual, weapon), then three cycles while they walk, then the choice. Tab opens the same
  menu from anywhere. Away time is told on return. `Cultivation.cs` only lays out what the engine says.
- **Saving.** The whole save is written, by the engine, each minute and whenever the engine asks. If the engine
  stops, the save is opened again and only the place is written from then on.
- **ClearScript** 7.5.1.1 (V8 for .NET) is in `Assets/Plugins/ClearScript`, from nuget.org. It began at Microsoft
  and is now kept by ClearFoundry, whose signature the files carry.

**Still open in 2B:** the physical Steam Deck test (Proton, controller, typing a name with no keyboard, suspend);
a person playing it from the first screen; the laptop.

**Breakthroughs, 2026-12-15:** `src/steam/breakthrough.ts` says the website's own panel in text (chance, what it
asks, pills, grade, storm, what failing costs) and the client draws it: a button on the Cultivation menu at the peak, a
question first if anything is not ready, then what came of it. A new cultivator reaches Qi Refining in about a quarter
of an hour and Foundation in about seventy minutes (one simulated life that only cultivated). Storms are sat
through, not met by hand, and the breakthrough scene and deeds are the website's alone for now.

**Dao contemplation, 2026-12-15:** `src/steam/dao.ts` does the same for the website's Dao page: every Dao of a kind with
what it gives, one Dao's own page, contemplating it in place of cultivating, and its breakthrough. A breakthrough that
asks for a Dao leads there. Left to the website for now: the queue, breaking early levels by themselves, abilities, the
five ideas, the riddle, Dao Laws, your own Dao, mastery. **How far it goes** (three simulated lives of six days that only
cultivated, contemplated and broke through): two reached Core Formation, at 4.0 and 4.7 hours, and neither reached
Nascent Soul; the third, a Heavenly Root, never outlived Core Formation's storm (none of 400 simulations). What is
missing is what a storm is met with: healing, wards, a calmed heart, breakthrough pills. Alchemy is the next gap.

### Phase 3: real accounts, two journeys

Phase 2 shows the loop locally. Phase 3 shows the signed-in account handoff on a **test backend** (a
Supabase branch or test project whose schema matches the deployed one, including what migration 034
created) and **two real devices**. The two-device cases belong here and nowhere earlier.

**Migration 034, first task of the phase.** The repository's note (034's header) records that its
objects were found live on 2026-12-07 after it was run by hand outside the migration history. So the
task is not "apply 034": it is to **reconcile the recorded migration history with the deployed
schema** (compare what 034 creates with what the database has, and record 034 in the history if they
match) and only then decide whether any database change is needed. Any change goes through the
owner, in number order with the other unapplied migrations.

| Case | What the player sees | How they recover |
| --- | --- | --- |
| A returning web player signs in on Steam | their cultivator by name, realm and look, "Saved to your account" with a time | nothing to recover |
| They play in Cloudrest and go back to the website | the website opens with the expected inventory, activity and progress | nothing to recover |
| An offline PC cultivator links to an account | both cultivators shown side by side, neither merged or overwritten ("link" case) | they choose which to keep in which slot |
| Both devices advanced offline, then reconnect | one write lands; the other says "Played elsewhere since: nothing overwritten" and keeps its copy | load the account's copy, or keep the local one as a separate cultivator |
| The errand end to end: sign in, claim, the reply is lost, retry | the claim waits ("1 waiting to send"); the retry gets the **same** receipt; the reward arrives **once**, on whichever edition opens the cultivator first; the receipt shows settled after the save is written | nothing to do; the receipt settles itself |
| The tea delivery started on the web, finished on Steam (or the reverse) | the same delivery, the same allowance and the same reward on both | nothing to do |
| The same errand claimed twice in a week | the second claim answers "already delivered this week", pays nothing | wait for the next sect week |
| Two different errands in the same week (once a second paying errand exists) | the first pays from the allowance; the second pays only what is left of it, or a cosmetic keepsake | nothing to do |
| A returning web player whose cultivator is busy with an activity Steam cannot manage yet | see "What a player can do in each release" | |
| A player loses access to a DLC area (refund, family sharing ended) | they load into a safe free location (the nearest free settlement in Azure Foothills) with a line saying why | buy or restore the DLC; nothing they earned there is taken away |

### Private tests (two journeys)

| Test | When | Build | Journey and what to ask |
| --- | --- | --- | --- |
| First-time player | after phase 2B | **a standalone Windows build** (no Steam app needed), a PC-only cultivator | three qi cycles, then the choice: keep cultivating or gather Spirit Grass. Before they choose, ask what they expect to gain. They close and reopen the game; check the result against what they expected **and** against the engine's offline rules. Afterwards they can say what they chose to cultivate, what their action accomplished, and what they want to do next |
| Returning web player | after phase 3 | standalone Windows build against the test backend | they sign in, recognise their cultivator, play in Cloudrest (herb, pill, use if they meet Alchemy's requirements), and resume on the website with the expected inventory, activity and progress |
| Private Steam branch | after phase 4's app and branch setup | the Steam build | both journeys again, now through Steam |

## Free game and DLCs (decided 2026-12-10)

The Steam game is free. It contains the whole idle game (the shared engine), **one walkable region,
Azure Foothills** (Cloudrest, the Azure Cloud Sword Sect gate, the Lower Terraces, the farmhouses, the
Red Dust road and its waystation), and the cave abode in 3D. A free game that is only the website in a
window gives no reason to download it; the free region shows what Steam adds, and the DLCs sell the rest.

| DLC | Contains | When |
| --- | --- | --- |
| Mortal World | Red Dust Crossroads first, then Blackwind Marsh, then the rest of the larger Mortal World, region by region | after the free release, when its first region's places, interiors and activities justify its price on release day |
| The Upper World | the Upper World walk | after the Mortal World |
| The Below World | the Below World walk | after the Upper World |
| Cosmetic packs | robes and outfits, sword skins, a flying-sword ride, a spirit pet that follows you, abode furniture and decoration sets, festival looks for towns | any time; small and often |
| Soundtrack | the game's music | once there is music |

### DLC fairness: judged by what a player can earn in total

"The same rewards per hour" is not enough: a DLC errand that pays on top of ordinary cultivation is a
second payout, and that is a paid advantage. The rule is about totals:

- **Two otherwise identical cultivators, over the same week, can attain the same progression rewards,**
  one with every DLC and one with none. The DLC owner may experience a different place, story or
  appearance; neither gets more cultivation, stones, items or levels.
- **One shared weekly errand allowance per cultivator.** Every errand, free or paid, on
  Steam or the website, draws from the same allowance: once the week's errand rewards are taken, more
  errands pay nothing more in progression. A free equivalent always exists (today the free
  tea delivery, on the website or at the waystation in Azure Foothills), so the allowance can be
  filled without paying.
- **Beyond the allowance, a paid errand's own reward is cosmetic** (a keepsake, a look, a line in the
  Chronicle).
- **Web-only players can fill the allowance too.** The waystation is free on Steam, but a player who
  never installs Steam needs a route as well. Decided: **one tea delivery** (`waystationTea`), taken
  from the website's idle menu (send the tea down the Red Dust road) or walked on Steam (carry it
  there). Both routes use the same cultivator, the same errand identity, the same allowance and the
  same reward; whichever is done first that week is the week's delivery. A cultivator with no account
  (a web guest or a PC-only cultivator) keeps the week's delivery in its own save, once a week, at the
  same reward.
- **The allowance across errands, before a second paying errand.** Today's database rule allows one
  claim per cultivator, errand and week, so a second errand would double the week's errand reward.
  Before any second paying errand ships, phase 3 decides how the allowance spans errands and both
  editions. Decided: the allowance is counted per cultivator and sect week across all errands (on
  the server for account cultivators, in the save otherwise); an errand claimed after it is spent
  settles with its cosmetic keepsake only. Tests: a web-to-Steam handoff, a repeated claim, two
  different errands in one week (the cases in "Phase 3").
- **The week compared, three ways.** Three otherwise identical cultivators play the same week: **web
  only**, **free Steam**, and **Steam with every DLC**. The attainable progression rewards (realm,
  stages, skill levels, stones, items) must be equal; a check compares them (with the engine's
  simulation, as the pacing reports do) before each DLC ships. The paid cultivator may have seen other
  places, stories, scenery and cosmetics.
- **Ownership checks are separate from errand completion.** Owning a region grants entry, nothing
  else. Raising an errand's reward needs a balance reason and a completion check fit for it (today
  the server checks only that the errand exists, the cultivator is the account's, and once a week;
  it cannot check the errand was walked).
- **Cosmetic DLC follows the same rule.** Paid furniture, pets and flying-sword looks give no
  progression where a similar free item does: a paid bed has no bonus a free bed lacks, a paid pet
  does not fight, a paid sword ride travels no faster.
- What a DLC place gives shows on the website as ordinary progress: the save never holds anything the
  website cannot read.
- No power for money, ever (Steam reviews punish pay-to-win, and the website's rule is "slots, not
  power").

### What a player can do in each release

Decided 2026-12-10: **Early Access has the whole idle game playable in
Unity** (phase 5 parity), so a player who downloads it, including a PC-only cultivator with no
website to fall back on, can do everything the website does. The full idle game stays the free base
game's commitment. 1.0 then means finished, not more systems.

| Activity | Private test (after 2B, standalone build) | Early Access | 1.0 |
| --- | --- | --- | --- |
| Cultivation | meditate in Cloudrest from the idle menu or a meditation spot; complete qi cycles; see qi rise | everything the website has: cultivation, techniques, meridians and the rest | the same, polished for controller and Deck |
| Breakthroughs | stage breakthroughs as they come in the first hour; a realm breakthrough or tribulation is shown and left for the website | every breakthrough and tribulation | the same |
| Inventory | see the ring: what was gathered or found, and counts | use, sell, equip and sort everything | the same, plus controller-first layouts |
| Professions | Herb Gathering (Spirit Grass); returning players see their running profession continue | every profession, Alchemy included (herb, pill, use) | the same |
| Combat | the walk's fights on the Red Dust road as in the prototype; an idle hunt already running continues | hunting grounds, dungeons and bosses from the idle pages, plus fights in the walk | the same |
| Rebirth | not available; a cultivator ready for it is told to do it on the website | the full rebirth with its legacy choices | the same |
| Abode arranging | walk the main hall, read only | place, move and rotate, with the route check; round trip with the website | every furniture kind modelled |

**A returning player whose activity Steam cannot manage yet** (private tests and the Playtest, before
parity): they open Steam while their web cultivator is, say, running a dungeon or brewing. They see the
activity named on the cultivator card ("Brewing Qi Gathering Pills: continues; change it on the
website"), with what it has made since they last looked. The engine inside Unity keeps running it
exactly as the website would, and the Steam client changes nothing about it (it writes only its own
`steam` record until a page for that activity exists). When they return to the website, the activity
is still running with its progress counted, and they change it there.

### Releases

| Release | Who | Contains | Defined by |
| --- | --- | --- | --- |
| Private tests | the owner, then 3 to 5 trusted Discord players | see "Private tests" | the two journeys pass |
| Wishlist page | anyone | a "coming soon" store page | up as soon as there are five good Cloudrest screenshots, before the Steam Playtest |
| Steam Playtest | sign-ups | phases 2 to 4, Azure Foothills; the idle pages built so far, the rest shown and left to the website (the returning-player case above) | after the private Steam branch passes both journeys |
| **Free release (Early Access)** | anyone | the free game: the whole idle game in Unity (phase 5 parity first), Azure Foothills, the abode with arranging | **released before depending on revenue or content from Red Dust**; labelled Early Access until 1.0 |
| **1.0** | anyone | the free game, finished | every idle system working and polished for controller and Deck, reliable saves and offline progress, a finished free region and abode. Not "every region walkable" |
| Paid world expansion | buyers | Red Dust Crossroads first, then Blackwind Marsh | each offered when its locations, interiors and activities justify its price on release day |
| Long-term world roadmap | | every region the website has, walkable | no date |

Publishing, the store page, pricing, supporter benefits and the Steam app's ownership are the owner's.
Nothing here uploads anything.

## Steam-only things (decided 2026-12-10: all of them)

Free with the Steam game, each under the fairness rules above:

- **Rich presence**: friends see "Meditating in Cloudrest" or "Fighting on the Red Dust road".
- **Achievements**, mirrors of the website's.
- **Photo mode**: pause, free camera, the interface hidden.
- **Building interiors**: restaurant, teahouse, shops.
- **The cave abode rebuilt in Unity** (below).
- **Steam-only places**, first the waystation and tea garden on the Red Dust road (decided). Its weekly
  tea delivery is walked here, and can also be sent from the website's idle menu (decided), paying
  from the shared allowance either way.
- **Full controller support and Steam Deck** (a target for the free release; tested from phase 2B).

No Steam-only titles: every title in the game gives a bonus.

Cosmetic DLC (see the table above): robes and outfits, sword skins, a cosmetic flying-sword ride, a
spirit pet that follows you in the walk, abode furniture and decoration sets, town festival looks, the
soundtrack.

### Moved to Steam from the website's walk stage, now stage 67 (owner, 2026-12-11)

The website's walk keeps the mortal lands as they are, mended and made faster
(`docs/LANDS-AUDIT-PLAN.md`, `docs/PERFORMANCE-PLAN.md`). These were lines of that stage and are now Steam
only:

- **Inside the sect halls.** The six great sects' halls are entered only on Steam, and there will be
  many kinds of hall, not one: the owner wants "a bunch of different halls" (for example a scripture
  library, an alchemy hall, a sword pavilion, the elders' hall, a disciple dormitory, an ancestral
  shrine). Each hall has its people at their duties. Which halls each sect has is to be drawn up and
  approved per sect.
- **Beasts and pets that move like animals.** Four-legged beasts walk, trot and run on four moving legs;
  birds flap their wings, glide, take off and land; fish swim through the air with the body and tail
  waving as a real fish does; serpents and dragons wind; insects and moths flutter. Beyond moving: idle,
  look round, sit or lie down, sleep, eat, drink, groom, play, and follow you, with tamed pets reacting
  to you. Every beast kind gets the motions its kind needs, and the model list says which each has.
  The Croc King that swims and climbs onto the bank belongs here too.
- **Your cultivator and the life around you** (the whole part of that stage): your cultivator seated for the
  Body and Soul roads, breathing and changing visibly realm by realm; the saber, spear and staff carried
  and drawn like the sword; a sect that lives by the bell, a different mountain for each alignment and an
  instructor to practise with; furniture inside the buildings you enter; your children in the walk, at
  home and in the streets; and looks that are earned, never bought (points from boss portraits and first
  rare catches, spent on hair, robes or a title frame, changing no number).
- **The arena, as a paid DLC.** The floating arena reached from the walk, with one boss to fight again
  and again and one sword exchange polished from the boss's tell to both fighters' recovery, readable with
  effects turned down; then fights there to watch, and friendly duels against a saved copy of another
  player. Under the fairness rules above: the Gauntlet and the Ward stay free on every edition's Martial
  Stage with the same rewards, so the DLC sells the place and the fights, never more progression. Betting
  Spirit Stones and visiting a friend's Immortal Cave stay undecided.

## The cave abode in Unity (decided 2026-12-10)

The owner wants the cave abode rebuilt in Unity for Steam, walkable and decorated with the furniture the
cultivator owns. What is on main already (see "Where things stand"): the read-only main hall drawn from
`shared/layout/abode.json`, and `steam/abode/AbodeEdit.cs`, the C# arranging rules, outside the Unity
project.

Remaining integration work (phase 5, with the saves of phase 3):

- Bring `AbodeEdit.cs` into the Unity project and run its vectors there.
- A model for every furniture kind the save can hold (kinds without one stand as plain blocks today).
- Arranging controls in Unity: place, move and rotate, with the route check that keeps the door, the
  station and you reachable; mouse, controller and Deck.
- Writing the arrangement into the account save as the website writes it.
- **Done when furniture placed, moved or rotated on Steam reopens correctly on the website, and
  furniture arranged on the website reopens correctly on Steam.**

## Rankings

Two boards, recorded separately:

| Board | What it is | Steam, first release |
| --- | --- | --- |
| **Heavenly Ranking** | the standing board of account cultivators, read from the save rows, guarded by ceilings (achievements, kills, power) and the block list | no board inside the Steam client in the first release (the owner's earlier answer). A cultivator who also plays on Steam stays on the board through the website: the ceilings guard the same rows either way |
| **Ranked Ascent** | seasonal runs the server replays from their recorded commands with a pinned engine (`supabase/functions/ranked-ascent`) | not in the first Steam release: the replay needs the client's commands recorded exactly as the pinned engine expects, which the Steam client does not do yet. Season cultivators are played on the website |

## Measurements

Measured on the owner's machine (AMD Radeon 780M integrated, Direct3D 11, Ryzen 7 260, 144 Hz display),
in a **1600 by 900 window**, from the packaged build's own frame log (`docs/UNITY-PROTOTYPE-REPORT.md`):

| Scene | Drawing | Median frame | Worst | Frames over 50 ms |
| --- | --- | --- | --- | --- |
| Cloudrest / Azure Foothills, the whole route, 3 runs | fuller | 9.1 to 11.1 ms (about 90 to 110 a second) | 47.3 ms (a menu opening) | 0 |
| Cloudrest / Azure Foothills | lighter | 6.9 ms | 48.6 ms | 0 |
| Blackwind Marsh test area, 3 runs | fuller | 9.6 to 10.6 ms | 32.5 ms | 0 |
| Blackwind Marsh test area | lighter | 6.9 ms | 20.8 ms | 0 |

Cold start to first frame 3.1 to 3.6 s. **Unverified until measured:** the RX 9060 XT, the Steam Deck,
any other resolution, and any scene with the embedded engine running.

## Owner decisions

Decided (2026-12-10): free base game with paid DLCs; published under the owner's own name; Steam Cloud
only for PC-only cultivators; TypeScript engine inside Unity; the cave abode rebuilt in Unity; every
Steam-only thing and cosmetic DLC listed above. Then, adopting every recommendation in this plan:

- **The waystation and tea garden** on the Red Dust road (Azure Foothills sheet no. 11), its keeper and
  the weekly tea errand: built, as the first Steam-only place.
- **Migration `034_commission_receipts.sql`** (Steam errands as server receipts): per the repository's
  note in its header, found live on 2026-12-07 after a manual run, outside the migration history.
  Phase 3 reconciles the history with the deployed schema before deciding whether any database change
  is needed, and runs the errand end to end on the test backend (sign in, claim, lose the reply,
  retry, rewarded once, settled). The server checks only errands the game has (kept equal to
  `data/commissions.ts` by `src/crossplay/commissionsSql.test.ts`), for a cultivator the account has a
  save for, once per errand and week; it cannot check the errand was walked (see "DLC fairness").
- **Errand rewards:** one shared weekly allowance; paid errands' own rewards beyond it are cosmetic;
  rewards stay small until a completion check fit for a bigger one exists.
- **Releases:** the free Azure Foothills release first, labelled Early Access until 1.0; 1.0 by the
  idle systems, saves and the free region and abode; paid regions when each justifies its price.
- **Accepted 2026-12-10 from the second review:** Early Access has the whole idle game playable in
  Unity (phase 5 parity first); one tea delivery, sent from the website's idle menu or walked on
  Steam, with the same identity, allowance and reward; the weekly errand allowance counted per
  cultivator and sect week across all errands, settled before any second paying errand ships.
- **Save tests by phase:** 2A the local current-save round trip and the read-only case; 2B the
  older-save upgrade through the real migrations; 3 the signed-in two-device handoff.
- **The Electron release 1:** parked as a fallback.
- **Regions after Azure Foothills:** Red Dust Crossroads, then Blackwind Marsh, then map order.
- **Steam's content survey (AI disclosure):** disclosed by how each asset was made, from the "Assets"
  table below, kept current: 2D illustrations made by the owner with AI assistance (ChatGPT image
  generation from the prompts in `art/`), 3D characters and creatures generated with Meshy; buildings
  and props built in Blender by code are not AI-generated.
- **Rankings:** as in "Rankings".
- **Steam Deck:** a target for the free release; the packaged Windows build tested on a physical Deck
  in phase 2B, sign-in once phase 3 has it.
- **Testers and Playtest:** the owner, then 3 to 5 trusted Discord players; a wishlist page before the
  Steam Playtest; the Playtest after the private Steam branch passes both journeys.

Still open: only the owner can answer these.

1. Answered 2026-12-11: "the Cloudrest market image" is `art/towns/town.png`.
2. ⚑ The terms held at generation: the Meshy plan (paid: the user owns the output) and the image
   tool's account for the 2D illustrations, for the "Assets" table's ownership evidence.
3. ⚑ The Steam app: the owner creates it (Steam Direct) and its branches before phase 4. Waiting on
   Steam to approve the owner's account details (2026-12-11).
4. ⚑ Ground textures for phase 6, from the owner's art.

## Expanding beyond the first route: recommendation

**Finish Azure Foothills and the free release first, then go region by region along the roads
players already travel, one settlement at a time.**

1. **Finish Azure Foothills** (Cloudrest, the Azure Cloud Sword Sect gate, the Lower Terraces, the
   farmhouses, the waystation). It is the free region, the region every cultivator starts in, and the
   visual benchmark. **The tea road's target length** (PROPOSAL, from the exploration atlas): 360 to
   540 m from the teahouse past the farmhouse bend to the waystation, 60 to 90 seconds of walking at
   6 m/s; the teahouse and Twin Falls in view from the market, the waystation roof from the bend; the
   errand ends at the waystation and the Red Dust gate is an optional continuation. Time one direct
   walk and one walk with the conversations, recorded apart. Current saves (2A), cultivation (2B) and real accounts (3) come before any second
   region: without them the Steam edition is a walk, not the game.
2. **Then Red Dust Crossroads**, the first paid expansion, the city the prototype's road already ends
   at. A city is the hardest case for performance (people, stalls, interiors) and the most rewarding
   to walk.
3. **Then Blackwind Marsh**, already the performance benchmark: water and dense foliage.
4. **Then the rest in map order**, using the 38 region sheets (`docs/map-sheets/`, stage 62 worktree).

For each region: its layout comes from the shared export (as Cloudrest's did), its new places are
PROPOSALS first, it holds 60 frames a second in the fuller drawing on the owner's machine (AMD 780M,
1600 by 900) and 30 in the lighter, and the cross-edition check (`npm run crossplay`) passes with the
region's own errand before it ships.

### Exploration atlas: open questions

`docs/steam-worlds/exploration-atlas.html` (brought in 2026-12-11) plans a local route, landmarks and a
building sheet for all 38 regions. Its roads, widths and realms match the game. Before any of it is
built:

- **Scale of the building sheets: updated 2026-12-11.** Each sheet stays the town core at website scale
  (about 350 m), so its walks keep their length, and now shows that core inside the full Steam region
  (0.8 to 1.5 km) with every road out to the border and the new roads added. The Azure Foothills
  waystation moves about 370 m out on the Red Dust road to fit the tea road. Still the Unity blockout's,
  region by region: what fills the new ground around each core. Measure along the ground, slopes and
  turns included.
- ⚑ **Its characters and story** are new writing. Nothing from it enters the game until the owner has
  checked it against the story outline.
- **Its pictures** are copies inside the page; the game's art comes only from the masters in `art/`.
- **World Below widths** (PROPOSAL, added 2026-12-11): islands 900 to 1,200 m, the Blood Pool and the
  palaces largest, the Bridge of No Return a 920 m span (`docs/steam-worlds/README.md`).
- **Missing:** the Unspoken Name's first stop.

**Do not** build Steam-only regions before the shared ones are walkable: players on Steam will look
for the places they know from the website first.

## Assets: how each was made, and its rights

How an asset was made is tracked apart from its source, its licence and the evidence of ownership.

| Asset | How made | Source | Licence | Ownership evidence | Ships on Steam |
| --- | --- | --- | --- | --- | --- |
| Player, townsfolk, beasts, monsters, gear (`art/models`) | AI-generated 3D (Meshy), some rigged with Mixamo | the owner's Meshy account | Meshy's terms (paid plan: the user owns the output) | ⚑ the plan held at each generation | yes |
| Buildings, props, abode furniture | built in Blender by code (`art/blender`) | made for the game | the owner's | the build scripts in the repository | yes |
| 2D illustrations: portraits, monsters, story scenes, regions, headers, icons (`art/`) | AI-assisted 2D: made by the owner with ChatGPT image generation from the prompts in `art/` | the owner | the image tool's terms | ⚑ the account and terms at generation | yes, in the idle pages |
| Bushes, ferns, flowers, rocks and the trees its LICENSE.txt names (`art/models/nature`) | made by people | Quaternius, Stylized Nature MegaKit, downloaded 2026-10-24 with the owner's approval | CC0 | licence copied into `Assets/Models` | yes |
| Font | made by people | Unity's built-in LegacyRuntime | Unity's own | shipped with every Unity player | yes |
| Unity packages (URP, Input System, glTFast, uGUI) | made by people | Unity | Unity Companion Licence | Unity's licence | yes |
| ClearScript 7.5.1.1 with V8 (`Assets/Plugins/ClearScript`) | made by people | ClearFoundry (begun at Microsoft), nuget.org, downloaded 2026-12-15 with the owner's approval | MIT, and V8's BSD licence | licence beside it and in the build (`StreamingAssets/engine`) | yes |
| Shared data, layout, fixture | generated from the game's data | the game | the game's | the repository | yes |

Any asset added later gets a row here before it ships.

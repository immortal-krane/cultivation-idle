# Ascendant Dao on Steam, built in Unity: the plan

The website stays the game it is. A Steam edition, built in Unity (C#), plays the same cultivator in a
fuller 3D world: walk where the website shows a painting, and find places only Steam has. One account,
one cultivator, either edition. Written 2026-12-04 with the first playable route (`unity/`).

Companion documents: `docs/CROSSPLAY-DESIGN.md` (the shared save and content, with the tested cases),
`docs/UNITY-PROTOTYPE-REPORT.md` (assets, controls, measurements, screenshots), `unity/README.md`
(versions, building and launching).

**Owner's decisions are marked ⚑.** New places are marked **PROPOSAL** until the owner says yes.

## How this relates to the Electron plan

`docs/STEAM-PLAN.md` planned Steam as the website in an Electron shell. Its release 1 is built and not
committed (worktree `practical-rosalind-7bd002`): saves in `%APPDATA%\Ascendant Dao\saves`, free,
Steam saves of their own at first, no Heavenly Ranking, Windows only. Releases 0, 2, 3 and 4 are not
started.

This plan **replaces that direction** for the Steam edition, as the owner's brief asks. What carries
over:

- The owner's answers still stand unless changed: Windows first, the Heavenly Ranking left out of the
  first Steam release, free or paid still ⚑.
- Its store research (`docs/STEAM-PLAN.md`, "What players say") applies to any Steam edition.
- The Electron build stays useful as a fallback: if Unity slips, it is a Steam release that already
  works. ⚑ Keep it parked, or drop it.

What changes: the Electron plan shipped the website's own walk; this plan makes a new client whose
walk is fuller than the browser can carry, and whose saves are the account's, not separate.

## Two editions

| | Website | Steam (Unity) |
| --- | --- | --- |
| Idle game | full, the TypeScript engine | the same engine, embedded (phase 2) |
| Walk | the browser walk, kept as it is | fuller: interiors, more settlements, longer roads |
| Places | every region and town | the same, plus Steam-only places (PROPOSAL each) |
| Account | yes | the same account (signing in through the system browser) |
| Saves | the account server | the same rows; Steam writes only its own record and claims receipts |
| Itch | as today | none |
| Price | free | ⚑ |
| Steam app ownership and publisher | | ⚑ |

Rule for Steam-only places: **they add, they never take.** A website-only player is never behind on
cultivation; Steam places pay through the same receipts and in the same coin as website play, at the
same rate per hour. ⚑ Whether Steam places may hold anything unique (a look, a title), as the brief's
"meaningful" allows.

## Phases

| Phase | What | Done when | State |
| --- | --- | --- | --- |
| 0. Foundations | shared content export, test vectors in TS and C#, the cross-edition rules, the pretend server, migration 034 written | vectors pass both ways; the seven cases pass | **done** (this work) |
| 1. First route | Cloudrest with its restaurant and teahouse, the Red Dust road, the waystation and its errand, the gate; controls, menus, settings; packaged Windows build; frame times | a cultivator walks it and the website opens the result correctly | **done as a prototype** against a test account folder (see "What is not verified") |
| 2. The engine inside | embed the TypeScript engine in Unity (first spike: ClearScript V8; fallback Jint) so the Steam edition runs the idle game itself; the idle pages in Unity UI | the shared engine vectors pass inside Unity; the card ticks | not started |
| 3. Real accounts | sign in through the system browser (the website's own page, with the human check); the real `saves` rows; apply migration 034 ⚑ | the seven cases pass against a Supabase branch, then live with test accounts | not started |
| 4. Steamworks | app id ⚑, Steam overlay, achievements (mirrors of the website's), Steam Cloud for PC-only cultivators ⚑, controller glyphs | a build on a private Steam branch | not started |
| 5. The look | ink outlines and toon light to match the web walk and the paintings; ground textures from the owner's art ⚑; sound | the owner says Cloudrest looks like Cloudrest | not started |
| 6. Expansion | more settlements, region by region (below) | each region passes its own frame-time and round-trip checks | not started |

## Steam release stages

| Stage | Who | Contains | Owner decides |
| --- | --- | --- | --- |
| Private test | the owner, then a few trusted players | phases 1 to 3 on a private Steam branch | ⚑ who |
| Playtest (Steam Playtest) | sign-ups | phases 1 to 4, one region | ⚑ when; ⚑ wishlist page first |
| Early Access | anyone | phases 1 to 5, Azure Foothills and one more region | ⚑ price; ⚑ supporter benefits (if any, as on the website: slots, not power) |
| 1.0 | anyone | every region the website has, walkable | ⚑ |

Publishing, the store page, pricing, supporter benefits and the Steam app's ownership are the owner's.
Nothing here uploads anything.

## Owner decisions, in one list

1. ⚑ Is "the Cloudrest market image" `art/towns/town.png`? The prototype was compared with it and with
   the web walk; confirm or point to the right painting.
2. ⚑ The waystation and tea garden on the Red Dust road (Azure Foothills sheet no. 11 says "New: a
   waystation and a tea garden on the slope"), its keeper and the weekly tea errand: yes, change, or no.
3. ⚑ Apply migration `034_commission_receipts.sql` (Steam errands as server receipts). **Not before
   phase 3** (the Steam build signs in to the real account): until then nothing calls it, and it changes
   nothing for players. When the time comes:
   - Run it on a Supabase test project or branch first, with a test Steam build pointed at it: one
     errand claim, a retry after a dropped reply (same receipt), the website paying it once.
   - Apply it in number order with the other unapplied migrations (main has `035_more_races.sql`). If a
     later migration replaces `receipt_json`, check 034's copy of it still lists every field.
   - Then apply it live in the same release that ships the Steam sign-in.
   - What the server checks: only errands the game has (a list kept equal to `data/commissions.ts` by
     `src/crossplay/commissionsSql.test.ts`), only for a cultivator the account has a save for, once a
     week each. What it cannot check: that the errand was really walked. Any signed-in player could
     claim each errand weekly from a browser console, so keep errand rewards small (today a third of a
     sect hall's weekly share), and give a bigger errand its own check first (recommendation: a
     server-side record of the visit, or Steam's own ownership ticket once Steamworks is in).
4. ⚑ Price, supporter benefits, Steam app ownership.
5. ⚑ Steam Cloud only for PC-only cultivators (recommended), or not at all.
6. ⚑ The Electron release 1: park it as a fallback, or drop it.
7. ⚑ The order of regions after Azure Foothills (recommendation below).

## Expanding beyond the first route: recommendation

**Stay in Azure Foothills until phase 3 is done, then go region by region along the roads players
already travel, one settlement at a time.**

1. **Finish Azure Foothills first** (Cloudrest, the Azure Cloud Sword Sect gate, the Lower Terraces,
   the farmhouses, the waystation). It is the region every cultivator starts in, it is already the
   visual benchmark, and its pieces are almost all modelled. Embedding the engine (phase 2) and real
   accounts (phase 3) matter more than a second region: without them the Steam edition is a walk, not
   the game.
2. **Then Red Dust Crossroads**, the city the prototype's road already ends at. A city is the hardest
   case for performance (people, stalls, interiors) and the most rewarding to walk; doing it second
   finds the limits early.
3. **Then Blackwind Marsh**, already the performance benchmark: water and dense foliage. Its numbers
   in the prototype (`docs/UNITY-PROTOTYPE-REPORT.md`) say how much room there is.
4. **Then the rest in map order**, using the 38 region sheets (`docs/map-sheets/`, stage 62 worktree).

For each region: its layout comes from the shared export (as Cloudrest's did), its new places are
PROPOSALS first, it must hold 60 frames a second in the fuller drawing on the owner's machine (AMD 780M)
and 30 in the lighter, and the cross-edition check (`npm run crossplay`) must pass with the region's
own errand before it ships.

**Do not** build Steam-only regions before the shared ones are walkable: players on Steam will look
for the places they know from the website first.

## Rights of what the prototype uses

| Asset | Source | Licence | In the web build already |
| --- | --- | --- | --- |
| Player, townsfolk, beasts, monsters, buildings, furniture, gear (`art/models`) | made for the game (Meshy generations and Blender builds by the owner's sessions) | owner's; Meshy's terms for generated models (paid plan: the user owns the output) ⚑ confirm the plan held at generation | yes |
| Bushes, ferns, flowers, rocks (`art/models/nature`) and the trees its LICENSE.txt names (greenPine, greenPineTall, bareTree and others) | Quaternius, Stylized Nature MegaKit, downloaded 2026-10-24 with the owner's approval | CC0 (licence copied into `Assets/Models`) | yes |
| Font | Unity's built-in LegacyRuntime | Unity's own, shipped with every Unity player | no |
| Unity packages (URP, Input System, glTFast, uGUI) | Unity | Unity Companion Licence | no |
| Shared data, layout, fixture | made here from the game's data | the game's | n/a |
| 2D art | none generated; ground and walls are plain colours | | |

Any third-party asset added later gets a row here before it ships.

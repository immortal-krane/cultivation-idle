# The Steam game's systems, on paper

Written by a helper of prep-6-8. The first two points below were read again at the source by prep-6-8. Rebirth on Steam was planned for Early Access (docs/STEAM-UNITY-PLAN.md, line 343); until then the game was to send the player to the website for it. No script does so today.

Read on 29 December 2026. Nothing was run. No game, build or test.
Paths are from TREE (the `world-save` tree, branch `steam-lore`, tip 89b6012d) unless they say MAIN (this checkout) or F:.
`graphify` is not on the path, so this comes from reading and searching.

## Read this first

1. **A life can end in Steam and nothing starts the next one.** Old age ends a life at 1.1 times the lifespan (src/engine/systems/legacy.ts:158, src/data/legacy.ts:24). The engine then stops the cultivator (src/engine/game.ts:636-641). The engine tells the client `ended` (src/steam/engine.ts:354). No game script reads that field: the only `"ended"` read is a place's own (unity/AscendantDaoSteam/Assets/Scripts/Game/Acts.cs:309). No steam file calls `reincarnate` (src/engine/game.ts:3363). Not seen in a run.
2. **Named roots can be found but never woken in Steam.** The only button is on the website (src/ui/pages/CharacterPage.tsx:388). No steam file calls `awakenNamedRoot` (src/engine/game.ts:4817).
3. The music slider is gone and replaced. The founder's trial now has pages. Both are mended in source.
4. World-e2's `build.json` says `ee8d74ca90`, but its `engine.js` was swapped about an hour after packing.

## 1. Quests and ways of growing

Fields are in `GameState` (src/engine/state.ts:3096). "Ver." is the save version that brought the field, only where src/engine/save.ts says so. "-" means save.ts does not say.
"Own page" means Tab, "What is yours" (unity/AscendantDaoSteam/Assets/Scripts/Game/Cultivation.cs:145,151; list at src/steam/doors.ts:191-213).

| System | Lives in (src/) | Save field (state.ts line) | Ver. | Met in Steam at |
| --- | --- | --- | --- | --- |
| Cultivation realm | engine/systems/cultivation.ts | player.realm, stage, cultivation (3586-3588) | - (ladder 21, save.ts:1358) | Tab card: Cultivate, Break through (Cultivation.cs:134-135) |
| Roots, named roots | engine/systems/namedRoots.ts | player.root (3582), rootLife (3340) | 163-164 cutover (save.ts:1531-1533) | Birth screen (steam/engine.ts:632). Named roots: nowhere to wake them |
| Body, bloodline | engine/systems/bodyRoad.ts, physique.ts | physique (3163), bodyRoad (3429) | bodyRoad 124 (save.ts:656) | Own page "Your body" (doors.ts:195) |
| Soul | engine/systems/soul.ts | soul (3412) | 51 (save.ts:1109) | Own page "Your soul" (doors.ts:196) |
| Daos | engine/systems/dao.ts | daos (3112), daoQueue (3115) | 40 (save.ts:1200), queue 62 (save.ts:1024) | Tab card: Contemplate a Dao (Cultivation.cs:137) |
| Manuals, arts, paths | engine/systems/artForms.ts | player.learnedTechniques (3604), techniqueMastery (3307), paths | - | Own page "Your manual and your arts" (doors.ts:194) |
| Inheritance arts | engine/systems/supreme.ts | supreme (3327) | 49 (save.ts:1120) | Arts page, sect elder, own sect (steam/doorArts.ts:388, doorSect.ts:58, doorOwnSect.ts:935) |
| Meridians, seclusion | engine/systems/gates.ts, seclusion.ts | gates, seclusion (3335) | refining 43 (save.ts:1169) | Own page "Seclusion and meridians" (doors.ts:197) |
| Crafts and gathering | engine/systems/crafting.ts | skills (3461), crafting (3164), known.steps for Steam crafts (3350) | known 171 (save.ts:121-123) | Benches in the world (steam/places.ts:427), Own page "What your hands know" (doors.ts:200), teachers at places |
| Farming, fishing | engine/systems/farming.ts, fishing.ts | farming (3311), fishing (3296) | fishing 148 (save.ts:283-285) | Places and benches (steam/placeFarm.ts, places.ts) |
| Place tasks ("asks" at the new places) | steam/tasks | known.steps, known.chose, known.doing (3350) | 171 | Whoever offers it, at a place (steam/folk.ts:284, doorSpot.ts) |
| Side stories | unity/.../Game/Stories.cs | **none**: not saved, not paid (Stories.cs:7) | - | On the ground in each land |
| Website main story | engine/systems/storyPlay.ts | story (3459) | 27 (save.ts:1308) | **Not met.** No steam call of `chooseStory`, `playScene`, `chooseOrigin` (game.ts:5313, 2389, 4832) |
| Companions and their asks | engine/systems/companions.ts, companionAsks.ts | companions (3324), ask and outing in it | asks 59 (save.ts:1048) | Own page "Those who walk with you" (doors.ts:202), the person (folk.ts:305) |
| Friends at places | engine/systems/world/bond.ts | known.people (3350), kept.world.bonds (engine/systems/world/state.ts:29) | 171, 172 | The person at the place |
| Masters and disciples | engine/systems/lineage.ts | lineage (3354) | master tasks 60 (save.ts:1035) | Own page (doors.ts:203) |
| Orders, books, boards, contests, loans, plots, grounds | engine/systems/world/* | kept.world (state.ts 3352; world/state.ts:27-53) | 172 (save.ts:124-126) | At the places |
| Things left to ripen, house, boat | engine/systems/kept.ts, leftThere.ts | kept (3352) | 172 | At the places |
| Town request board, rumours | engine/systems/wilds.ts | wilds (3443) | 145 (save.ts:464-466) | A guard (board) and a tea master (doors.ts:62-64; doorTown.ts:58,65) |
| Land terrors | engine/systems/wilds.ts | wilds.terrors (state.ts:1715) | 145 | Lair in the world (folk.ts:304, steam/terror.ts) |
| Hunting | engine/systems/hunt.ts | stats, bank | - | Hunting grounds (steam/hunts.ts) |
| Finds, landmarks, secrets | engine/systems/finds.ts | finds (3445), walk (3348) | finds 146 (save.ts:457-459) | Walking up to them (folk.ts:274, 298-300) |
| Kept things from tasks, shelf | steam/tasks/keeps.ts | known | 171 | "What you have begun" (doorDeeds.ts:92), home (doorHome.ts:108) |
| Deeds (achievements), titles | engine/systems/achievements.ts | legacy.achievements (3318), player.title | titles 36 (save.ts:1230) | "What you have begun" (doorDeeds.ts:91). Titles cannot be chosen (no `setTitle`) |
| Goals, queue, opportunities, daily tasks | engine/systems/goals.ts, opportunities.ts | goals (3147), activityQueue (3125), opportunities (3157), daily (3397) | goals 64 (save.ts:1011), opportunities 48 (save.ts:1125) | "What you have begun" (doorDeeds.ts:82-90). The daily fortune draw has no button |
| Sect, ranks, pavilion, missions | engine/systems/sect.ts, sectHall.ts | sect (3158) | - | Sect elders (doors.ts:74-77), doorSect.ts, doorHall.ts |
| Own sect | engine/systems/ownSect.ts | ownSect (3333) | banquet 58 (save.ts:1058) | Own page (doors.ts:207) |
| Clan | engine/systems/clan.ts | clan (3195) | 72 (save.ts:165-166) | Own page "Your clan" (doors.ts:206) |
| Home | engine/systems/abode.ts | abode (3312) | raids 42 (save.ts:1176), furniture 65 (save.ts:1001) | Own page "Your home" (doors.ts:201), "Go home" (Folk.cs:493,500) |
| Beasts, Gu | engine/systems/beasts.ts, gu.ts | beasts (3313), gu (3353) | - | Own pages (doors.ts:204-205) |
| Karma | engine/systems/karma.ts | player.karma (3591), karmaLog, legacy.karmaRings | - | Shown on sect pages (doorSect.ts:129) |
| Renown, nemesis, towns, invasions | engine/systems/renown.ts, invasion.ts | renown (3451), invasion (3431) | renown 152 (save.ts:323-325), invasion 53 (save.ts:1096) | Guards (doorWatch.ts:114,125,142) |
| Martial stage, stele, rivals | engine/systems/openTournament.ts, stele.ts | rivals (3159), stele (3342), upperSlab (3343) | upper slab 57 (save.ts:1066) | Own page "The martial stage" (doors.ts:210) |
| Dungeons, secret realms, realm trials | engine/systems/combat.ts, secretRealm.ts, trials.ts | secretRealms (3160), dungeonRecords (3308), trials (3175) | - | Own page (doors.ts:209; doorDelve.ts:121) |
| World boss | engine/systems/worldBoss.ts | worldBoss (3161) | - | Own page (doors.ts:211) |
| Festivals | engine/systems/festivals.ts | festivals (3286) | 71 (save.ts:160-161) | A monk (doors.ts:68; doorFeast.ts:83,91) |
| Rebirth, imprints, perks | engine/systems/legacy.ts | legacy (3318) | imprint timing 26 (save.ts:1315) | **Not met.** No `reincarnate`, `buyPerk`, `endLife` call |

Website systems with no steam call at all (searched by the method name in src/steam, tests left out). The line is in src/engine/game.ts.
- Rebirth and epochs: `reincarnate` 3363, `buyPerk` 3042, `beginEpoch` 4987.
- Named root extras: `chooseStar` 4827.
- Dao extras: `startDaoTrial` 1829, `takeUniqueDao` 1374, `setDaoAbility` 2195, `guessDaoRiddle` 2313, `chooseSupremeDao` 4800.
- Other: `setSecondPath` 3753, `faceTribulation` 1886 (the storm still resolves itself, src/steam/breakthrough.ts:112-117), `sendExpedition` 1441, `installWorker` 4651 (puppets), `plantArray` 1913, `inscribe` 2718, `stepIntoRift` 4926 (immortal), `shapeOwnRealm` 4852.
This list is a sample. 286 of 626 method names used by the website's pages do not appear as a call in src/steam. Many are reached another way, so that number is not a count of gaps.

## 2. Spiritual roots

### On the ground (seen or felt while playing in the world)

- **Sword light colour.** The trail takes the colour of the purest element (unity/AscendantDaoSteam/Assets/Scripts/Game/SwordFlight.cs:37-49). It is the only game script found that reads the root. A check exists (LastLandsTour.TrailTint.cs:1-31). I read no result of it.
- **Hand blows on beasts.** Elements in your root are "mastered": more damage with that element, less taken from it (src/engine/systems/combat.ts:284-288, 346-347). Arts struck by hand use the same roll (combat.ts:460-466). The engine's fights use it too.
- **A line at birth.** The wanderer's words depend on the root (src/steam/engine.ts:630).

### No place, gate or spoken line found

- No root condition in the places' data types (src/steam/spots/types.ts, living, rooms, works, tasks, schools, lore: searched for "root" and "element").
- Townsfolk and elder lines are picked by look, land, title and day, not by root (src/steam/folk.ts:183-200).
- The map words and side stories showed no root use (searched).

### On pages only, or as a number

| What | Where |
| --- | --- |
| Grade and purity at birth, and the tests again | steam/engine.ts:618-640; Cultivation.cs:564-567 |
| Cultivation speed (qi a cycle) | engine/systems/cultivation.ts:232 |
| Manual fit | steam/doorArts.ts:146-150 |
| Element bodies you can forge, and their strength | engine/systems/physique.ts:77-99; steam/doorBody.ts:512,539,606 |
| Heaven waking a body in a tribulation | steam/doorBody.ts:399-408 |
| Body rank needs a root | engine/systems/ascent.ts:110-117 |
| Sect entry rank | engine/systems/sect.ts:100; steam/doorSect.ts:121 |
| Meridian gates (talent) | engine/systems/gates.ts:83 |
| Tribulation strength, and heaven's resentment | engine/systems/tribulation.ts:307; disfavour.ts:46 |
| Treasures that suit you | engine/systems/treasures.ts:117-120 |
| Which beasts can be bound | engine/systems/beasts.ts:141 |
| Children's roots | engine/systems/clan.ts:134-169 |
| Disciples' minimum root (theirs, not yours) | steam/doorOwnSect.ts:513-516,718 |

"Affinity" in doorPeople.ts and doorFight.ts is friendship, not roots (doorPeople.ts:221).

## 3. Pages and buttons

### Count

- 21 own pages (src/steam/doors.ts:191-213) and the town and sect doors: teahouse, restaurant, market, auction, board, union, merchant, feast, sect (doors.ts:60-77).
- About 40 `door*.ts` files. A script of mine counted 1,104 places where a button is written with a literal id. For each file it asked whether the same file names that verb. The misses I looked at fall through to "home" or are handled. **This is a static check, not a press.** It does not prove each branch.
- The game calls 48 engine functions by name. All are exported by src/steam/engine.ts.
- A test presses every button of every place (src/steam/checks/wording.test.ts:97-128). I did not run it. It covers places, not the own pages.

### Doubtful ones

| Thing | Verdict | Evidence |
| --- | --- | --- |
| Music volume slider | **Mended** (removed: there is no music). Now "Volume of everything" and "Wind, water and birds" | Settings.cs:23; Menus.cs:55-56 |
| Founder's trial | **Mended in source.** Pages and a trial button exist. The sect elder's first button shows only at the art's realm or if owned | steam/doorFounder.ts:165-174; doorSect.ts:58, 236; doorOwnSect.ts:935; engine/game.ts:4218. Not played |
| End of life | **Does nothing.** No page, no next life | see "Read this first", 1 |
| Waking a named root | **Not there.** No button, and nothing says so | see "Read this first", 2 |
| Main story, origin, second path, titles, rename, daily fortune | **Not there**, silently | game.ts calls listed in part 1; `setTitle` 2901, `renameCharacter` 3068, `drawFortune` 1022 |
| Map: a land not built | **Says so**: "Not in this version yet" | MapScreen.cs:535, 649 |
| "Arranging is done on the website for now" | Old words. Only the first-route scene shows them | Abode.cs:176; Route.cs:232. Arranging itself exists (AbodeHome.cs:196-221) |
| "on the website today, in the Steam client later"; "PROPOSAL: the waystation..." | Old menus. Only `Route` and `Bench` open them. The world build uses the Foothills scenes and KitStreet | Menus.cs:25,114; Route.cs:170-172; Editor/BuildPlayer.cs:66; Editor/SceneBuilder.cs:654 |

Everything else found has a handler: the Tab card (Cultivation.cs:134-146), breakthrough and Dao pages (253-376; steam/engine.ts:287-291), recipe pages (393-452), birth (551-609), a person's or place's page (Folk.cs:485, 496-520; steam/folk.ts:318-335), home arranging (AbodeHome.cs:196-221), map (MapScreen.cs:531-575, MapScreen.Places.cs:89-112), settings and keys (Menus.cs:40-100).

## 4. World-e2 against source and drafts

### The pack

- Folder: `F:/AscendantDao-expansion/Builds/World-e2`. Packed 29 December 04:28 to 05:14 from ee8d74ca (docs/world-plan/finish/SECOND-PLAY.md:3).
- Engine revision: `ee8d74ca90`, `saveVersion` 172 (its `StreamingAssets/shared/build.json`).
- `SAVE_VERSION` at ee8d74ca is 172 (src/engine/state.ts:33). The tip is also 172.
- **The loose `engine.js` is not the one packed.** It was swapped at about 06:20 for one with the buttons mend, f897f419 (SECOND-PLAY.md:21). Its time is 06:16 and it holds `src/steam/doorLines.ts`. The original is `Builds/World-e2-engine-as-packed.js`, which does not. So `build.json` understates what is inside. The first runs used the old engine.
- Shared data: the pack's `content`, `fixtures` and `layout` files match ee8d74ca's (compared by git hash, line ends ignored; no difference printed). `shared/world` is not copied into the pack as files.
- For comparison, `F:/AscendantDao-packs/World-f2` is save version 170, revision `9c44b8486d with uncommitted changes` (its build.json). MAIN's CURRENT-STATE.md (27 December) predates World-e2 and the G packs.
- World-e3 was "being built" at 07:30 (MAIN/unity/out/handover/world-overhaul/THURSDAY.md). No World-e3 folder was in `F:/AscendantDao-expansion/Builds` when I looked.

### How the tip differs from ee8d74ca (27 commits)

- Engine pack: src/steam/doorLines.ts (new), doors.ts, doorRoom.ts, doorSpot.ts. No change in src/engine or src/data (`git diff --stat`).
- shared: world/house-kinds.json, world/spots/emberWastes.json, soulValley.json.
- Game and builder scripts: the e3 patches below (commit 8a729390).
- Land plans: foothills.json, fallenBattlefield.json, soulValley.json (f897f419, 58b72605, 2aeaacb4).

### Patches not in World-e2

How known: NOT-IN-YET.md says prep-code compared every patch in `finish/patches/` and MAIN's `prep/` with ee8d74ca line by line, and whatever it does not name is in (NOT-IN-YET.md:3). I did not repeat that comparison. For the later patches: they were added after ee8d74ca (`git diff --name-status`). For "in the tip" I ran `git apply -R --check`, which changes nothing.

`batch-applied.txt` turned out to be a list of ledger rows with next steps, not a list of patches. I drew no patch status from it.

**Written later, or forgotten. All designed and in a patch. None packed. None checked by a run.**

| Patch | In tip source | Compiled |
| --- | --- | --- |
| people-7-strangers, people-8-jungle-voices | yes | yes |
| way-home-far-out (needs a land build) | yes | yes |
| house-pages, mine-yard-stones, set-down-near-side, clever-beast-sees-over-stones, tour-goes-round, mine-board, bout-farther | yes | yes |
| watchers-bow, frost-on-panes, sun-bleached-timber, two-mine-lamps, hermit-floor (also need models made and taken in) | yes | yes for the code, says the commit. Models: unsure |
| tour-on-a-festival (a test tool) | **no** (applies forward only) | unsure |

"Compiled" rests on commit 8a729390's own words: "Compiled; the lands are being built, nothing seen in the game yet."
SECOND-PLAY.md and SET-3.md still say "not compiled" for some. They are older than that commit.

**Held or kept out. From NOT-IN-YET.md. Not in World-e2.**

| Patch | State |
| --- | --- |
| ward-roofs (MAIN prep/kit-d2/roofs) | designed; no longer applies; needs a land build |
| false-map, watchers-book, sect-last-day (MAIN prep/faults) | designed; held for the owner's yes on words or lore |
| rival-with-your-own-look | game side designed; engine side not written; held for the owner |
| land-venomJungle-pools-HELD | designed; held for the owner; needs a land build |
| low-mist, camera-high, camera-turn, blade-line, exact-paths, poor-windows, stories-queue, 9-goldsteps-boat | left out on purpose (worse, or replaced) |
| founder-trial (its one line), doors-mend-B, doors-mend-D | left out on purpose: the expansion has its own pages for the same faults |

For the held and left-out ones I did not check compile state.

**In World-e2 but not shown:** `look-in-jaw-and-wreck`'s six lines appear only with `-waitingwords` until the owner reads them (NOT-IN-YET.md).

## What I could not settle

- Whether the end of a life is reached in ordinary play time. The code path is there; I ran nothing.
- Whether a packed world build has any other way to a next life outside the scripts and steam files searched.
- Whether the World-e3 kit models were imported.
- The 1,104-button check is by text, not by pressing.

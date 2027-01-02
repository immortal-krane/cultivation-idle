# SET 10: what World-e10 would hold

## World-e10 is packed, 2 January 2027, 03:34

All 88 patches, the four Blender recipes and the 95 pieces are in (d303947be, 4c2ea009b), and the big test's near-name patch (2451cd4f0). None was taken off. Built from 20:28 to 03:34 with a break from 20:58 to 22:38.

- **Lands:** 16 built, 0 failed, 0 errors. Borders: 386 edges, the worst 1.0 cm.
- **Today's houses:** none gone and none of another kind, in any land.
- **Pack:** 6.0 GB, 0 errors, `F:/AscendantDao-expansion/Builds/World-e10`.
- **Smoke check (minutes only):** it starts; one view in each land; a test save of version 172 and an old one of 166 open from copies, the old one is saved as 172. No exception, no shader error. Frame time standing still: median 2.3 to 3.9 ms, 99% under 5.0, the worst single frame 14.3.
- **Not checked:** everything else. No quest, door, fight or new place was tried, and nothing was measured while moving.

**What the big test must look at first**
1. Red Dust, 2494/-1183: the merchants' guild hall found no room; its scales, banner and crates stand there without it.
2. Cloudpiercer, 10647/2995: no side of the sea-fort stair's end is level with the ground, 1.4 m at the best. Can one walk on and off it? `play-places.json` still has the old door (10652.7/3017.5); the new one should be at 10668.75/2994.9.
3. The village in the rock in the Thousand Isles: the way in, the six people, the trade.
4. The Blood Moon great hall's door: shut to outsiders, and whoever is inside can always leave.
5. Yard gates: they shut, and they open by themselves.
6. Kunlun, 5817/1285, where the view of the sheep pen was aimed: it is inside a house now. Is the pen still to be seen?
7. What found no room, by name: `e10-no-room.txt`. Most in the Ember Wastes, Frostpeak, Cloudpiercer, the Valley and the Battlefield.
8. Frame time in the capitals and with the generals' ranks.

## The trial on the Azure Foothills, 1 January, 18:34 to 19:10: the list is closed at 81

All eighty patches, the two late ones and the 95 pieces went into Unity; the Azure Foothills alone were built, and the world joined. Nothing was packed, and afterwards the checkout, the kit and the built land were put back as they were. Without the hanging words the 81 were tried once more on a copy (19:12): all go on, 654 of 654 tests, player and editor compile. Nine views in World-e9 before, the same nine in the editor after, and a gate and some pebbles from close by (`unity/out/trial10`).

| Patch | Verdict | What was seen |
|---|---|---|
| `after-e9-even-shores` | good | the saw teeth at Jade Mirror Lake are gone, near and from a height; reeds and lotus stand right. 15.5 km of edge evened |
| `after-e9-low-plants` | good | 491 low plants at the borders go by the neighbour's ways (this land has no such rule of its own). No hard edge, but the two views hardly differ from before. One bush before a landmark: not to be seen in this land |
| `after-e9-pebbles` | good | 342 patches, 111 of them coarse; three looked at, all lie on the slope |
| `after-e9-hung-words` | **off the list** | it hung no plank at all: 0 of 730 boards. "Herbs" (twice) and "Tailor" are cut off as before. At those shops a roof over the counter hangs where the plank would go, and then the patch leaves the word where it is |
| `after-e9-yard-gates` | on the list | two gates seen open, from the street and one from the yard: the leaves hang right. Shutting, and opening by itself, is for the big test |
| `after-e9-cavern-way-height` | on the list | compiled in Unity, not looked at |

- **Shaders:** Steam, Water, PoolMirror, Figure and SwordTrail compile in Unity without an error. Water has one warning, in a part that is as old as before. Their looks are for the big test.
- **Time:** the land 17 min 37 s, joining the world 11 min 41 s; least free memory 5.1 GB. No exception in the build or the views.
- **Kit:** `check_kit.mjs` of `last-pieces-late` says 5 wrong of 1,968, all five in the kit before these 95: `hollowTreeCrown` 38 faces wound the wrong way, `stumpOld` 8, `bridge_frostpeak_river2` 2, `pillarBaseGiant` 2, `cavern_mirageSands` 1. They are in World-e9 as well and hold nothing up.
- `FoothillsRoofs.cs` and `LastLandsTour.Everything.cs` come without their `.meta`: Unity makes them, and they are to be committed with the patches.

## The whole list, 1 January, 15:33: eighty patches

All of `set-10.txt` tried together on a copy, outside Unity: every patch goes on in the order of the file, Core, Game and the editor's code compile (player and editor), `ship-map.mjs` and `ship-spots.mjs` run, and `src/steam/checks`, `mapMarks.test.ts` and `engine.test.ts` pass, 654 of 654 in 36 files, with the 84 new pieces in the copy's `kit.json`. Shaders are not compiled. Nothing is built, packed or seen.

- **Pieces:** every new piece a patch names is in `kit-for-e10` and BUILT. `cavern_tombOfTheTollSaint` too, made again from the recipe in `e10-saints-that-move`: take the kit in the same step as that patch.
- **Ward roofs** is `after-e9-ward-roofs.patch`, a copy of `prep/faults/ward-roofs.patch` of main.
- **On every land, tried on the Azure Foothills (see the top):** `-even-shores`, `-low-plants`, `-hung-words`, and `-pebbles` (switch `-nopebbles`), which BUILD-LEFT.md also wants proven on one land first.
- **Shaders to look at in the log:** Steam (`-fall-cloud`), Water (`-sea-ends-softly`), SwordTrail (`-small-sights`), PoolMirror (`-black-pool`), Figure (`-robe-trails`).
- **Recipes of main:** `horn-post-beast-hoop.patch` and `last-pieces.patch` each go on after all eighty, then `last-pieces-main-kit.patch` and `last-pieces-late.patch`.

**The last pack (coordinator, 1 January, 03:30): all 16 lands built once, in one night, from the same code.** World-e8 and World-e9 stay as the way back. Begun on 1 January with the kit pieces; the expansion orders the rest.

## Before any land is built

| What | For | How |
|---|---|---|
| `horn-post-beast-hoop` (structures): `hornPost`, `beastHoop`, two new small models | Hornfold in Kunlun (E309.play), the Beast Track in the Venom Jungle (E223.1a); the patches that name them are ex-lands-2's | apply `prep/faults/horn-post-beast-hoop.patch` (main, da10f9bd8), run `take.mjs` of the folder `kit-for-e10` (coordinator's side-session notes) on `art/models/steam/kit`, import the two. Built and looked at in Blender, not in the game |
| `last-pieces` (structures): the other kit pieces, all BUILT (95 with `hornPost` and `beastHoop`; two new sheets). Late on 1 January also the cabins, room 3 of `resCommonI`, the Toll Saint's tomb, the way to the bed in the Cool Cellar, and yard gates with loose leaves (`last-pieces-late.md`, main: these need code, without it nothing changes) | every land that waits for a piece, `cavernSmugglers` and `cavernHerbGarden` too | the same `take.mjs` brings them all at once; recipes `prep/faults/last-pieces.patch`, told in `last-pieces.md` (main). Camp tents: their cloth comes in another order, so a land with them has to be built anew |

## The lands of ex-lands-2, after the pieces

| Patch | Land | Waits for | What is built anew |
|---|---|---|---|
| `e10-kunlun-hornfold` | Kunlun | `hornPost`, `lowWallDry` | the land, plans, engine |
| `e10-jungle-halls-and-hoops` | Venom Jungle | `beastHoop`, six `court...` pieces | the land, plans, engine |
| `e10-jungle-fernwater-jetty` | Venom Jungle | nothing | plans, engine |
| `e10-coast-pond-and-pier` | Leviathan Coast | nothing | the land (Dewfield's pond), plans, engine |
| `e10-isles-goldsteps-pier` | Thousand Isles | nothing | plans, engine |
| `e10-sands-buried-quarter` | Mirage Sands | `buriedRoofA`, `buriedRoofB`, `buriedTower` | C# of the editor, the land, plans |
| `e10-jungle-temple-court` | Venom Jungle | five `vine...` pieces | C# of the editor, the land |
| `e10-ember-glass-crust` | Ember Wastes | `glassCrustA`, `glassCrustB` | the land |
| `e10-coast-tower-fires` | Leviathan Coast | nothing | the land |
| `e10-isles-fort-and-temple` | Thousand Isles | nothing | the land, plans, engine |
| `e10-frostpeak-bell-rests-warm-room` | Frostpeak | nothing | the land |
| `e10-jungle-camp-steps` | Venom Jungle | nothing | the land |
| `e10-ember-two-quarters` | Ember Wastes | nothing | the land |
| `e10-isles-pirates-rock` | Thousand Isles | `pirateRock` mended | the land, plans |
| `e10-stages-three-lands` | Venom Jungle, Leviathan Coast, Thousand Isles | nothing | the lands, plans, engine |
| `e10-frostpeak-last-step-clear` | Frostpeak | nothing | the land, plans, engine |
| `e10-ember-night-doors` | Ember Wastes | `after-e9-night-gates` and its leaves | the land |
| `e10-bath-basin` | all (C#) | nothing; `bathBasin` in the kit to be seen | HouseKinds.cs, not compiled |
| `e10-kunlun-pale-steps` | Kunlun | the three pale pieces in the kit, and prep-code's showing of them | the land |
| `e10-smugglers-and-herb-cave` | Leviathan Coast, Venom Jungle (C#) | `after-e9-second-mouth`, before it; the two caverns in the kit | the lands; LandBackways.cs, not compiled |
| `e10-ember-soot` | Ember Wastes (C#) | `sootWallA`, `B`, `C` in the kit | the land; LandSoot.cs, not compiled |

In this order; all fourteen go on one after another, after those of `set-10.txt` (tried 1 January on `10b1d1a07`). The third, fourth and fifth share a test and go on together. The five after them are told in `e10-five-lands-second-set.md`, and two of those bring C# that is not compiled. The next four: `e10-frostpeak-and-three-more.md`. The last three, written later and tried after all of these: `e10-stages-stairs-doors.md`. The four of the new pieces (bath, pale steps, two caves, soot) came after that and are told in `e10-five-new-places.md`; they were tried last of all.

## Patches on the list (03:31)

The order is `set-10.txt`. All twelve go on one after the other without a clash on `43364614c`, and Core, Game and the editor's code compile outside Unity with no error. The shaders were not compiled, nothing is built or played. With the two of ex-lands-1 as well (03:37), all fourteen: no clash, 590 plan tests in 30 files pass. With the six for the five lands (03:42), all twenty: no clash, the same 590 tests pass, the code and the editor compile. With the four more of prep-code (03:45), all twenty-four: no clash, 590 tests, everything compiles. With the landing stages, all twenty-five: no clash, 590 tests (no new C#). With the Red Dust and the nine of living-world (03:53), all thirty-five: no clash, 606 tests in 31 files, everything compiles. With eleven of ex-lands-2 (03:57), all forty-six: no clash, 613 tests in 33 files, everything compiles, their two C# files as well. With `e10-isles-fort-and-temple`, `-isles-pirates-rock`, `-stages-three-lands` and `-frostpeak-last-step-clear` (04:03), all fifty: no clash, everything compiles, 622 of 623 tests; the one that failed (`engine.test.ts`, "Dao: chosen, contemplated") has dice in it, passed in the run before with the same code and six times alone. With the sailing junks, fifty-one: no clash, all tests pass, the editor compiles too. With the Soul Valley mended and the larger Willowmere patch, fifty-two (04:10): no clash, all tests pass, everything compiles. After the patches: `ship-map.mjs`, `ship-spots.mjs`, the engine anew.

| Patch | Needs | From |
|---|---|---|
| `after-e9-cloudpiercer-once-more` | land | ex-lands-3. Plain `git apply` only. **For me after the build:** the stair's door in `play-places.json` goes from 10652.7/3017.5 to 10668.75/2994.9, with the walk down |
| `after-e9-straw-army` | land (Battlefield) | ex-lands-3 |
| `after-e9-drum-cult-punt` | land (Fens) | ex-lands-3 |
| `after-e9-even-shores` | **every land** | to be proven on one land first, or it stays out |
| `after-e9-low-plants` | **every land** | to be proven on one land first, or it stays out |
| `after-e9-hung-words` | **every land** | to be proven on one land first, or it stays out |
| `after-e9-fall-cloud` | pack; a shader | look at its errors first |
| `after-e9-sea-ends-softly` | pack; a shader | look at its errors first |
| `after-e9-crater-vents`, `-crocodiles-lie`, `-kilns-go-out` | pack | each has a switch |
| `after-e9-first-lands-stories` | pack, and the room step once | so that `litterLeaves` is among the pieces |
| `after-e9-willow-named-things` | land (Willowmere) | ex-lands-1. Names pieces that structures is still to make (`villageTemple`, `drainMouth`, `settlingBasins`, `featherWhite`, `sackPosts`, `stallBooks` with the next one); without them they are left out and reported |
| `after-e9-azure-terrace` | land (Azure Foothills) | ex-lands-1. Five houses of the Seclusion Terrace get their room and a level floor; AZ6 to AZ8. The second file (2460e6113): the first wrote into `azureFoothills.json`, which the builder does not read for this land (`foothills.json`) |
| `e10-reed-beds`, then `e10-fens`, `e10-battlefield`, `e10-cloudpiercer`, `e10-marsh`, `e10-wilds` | land, each its own | ex-lands-3, note: `e10-five-lands.md`. **Not before PIECES.md says BUILT** for `whiteShrine`, `shieldWall`, `pebblesC`, `stiltTree`, `rootMatA`, `rootMatB`. **Before the Wilds: a layout without a build** (the new headland at 10655/-5155 may move the coast by 20 m). The Marsh was measured on its new tiles afterwards and holds |
| `e10-stages-above-water` | land (Marsh, Fens, Battlefield, Cloudpiercer), after `e10-wilds` | ex-lands-3. The boards of six landing stages come 0.4 m out of the water. The same stage in the Red Dust, the Venom Jungle, the Coast and the Isles is with ex-lands-1 and -2 |
| `after-e9-small-sights`, `-small-ways`, `-try-recipes` | see their notes | prep-code |
| `after-e9-diving` | pack | prep-code. Does nothing until a place's plan says "swim" and "dive" |
| `after-e9-dust-guild-and-board` | land (Red Dust) | ex-lands-1. Waits for two pieces: `guildHallRed`, `dustRings` |
| `after-e9-soul-road-and-gates` | land (Soul Valley) | ex-lands-1. **Not before `slabPool` is in the kit**, or the Pool Without a Reflection is missing; also names `larderMouth` |
| `after-e9-people-with-arms`, then `-letter-cart-goes`; `-dings-bell`, `-moths-shine`, `-fen-light-leads`, `-great-leopard` | pack | living-world, each with its note |
| `after-e9-generals-ranks` | pack | living-world. **Its frame time is to be measured** |
| `after-e9-wolves-in-den` | pack | living-world. **Touches the hunt: comes off if its checks are red** |
| `after-e9-no-flakes-indoors` | pack | living-world. Switch `-flakesindoors`; after: `-only roomflakes -shots` |
| `after-e9-junks-sail` | land (Thousand Isles) and the room step | living-world. Three junks sail. Switch `-nojunks`; after: `-only junks -shots` |

**Off the list:** `after-e9-hung-words` (see the trial at the top). Left out on purpose: every `after-yes-...` patch and the tide-lock tomb (IS9).

**The two map names are approved (owner, 1 January 2027, "Use both names"):** "the stair to the sea fort" and "the stair to the hanging temple", in `e10-isles-fort-and-temple`. Both stay as the patch has them.

**Once all patches are on, run `node scripts/ship-map.mjs`** and commit `src/steam/mapShipped.ts` with them: 17 places in Willowmere, the Azure Foothills, the Red Dust and Cloudpiercer moved a thing by a few metres, and until then `mapMarks.test.ts` fails at "what ships is what shared/world says". Tried 1 January on a copy with the 46 of `set-10.txt` and six of ex-lands-2 (the three above, `e10-stages-three-lands`, `e10-frostpeak-last-step-clear`, `e10-ember-night-doors`), the two new kit pieces in `kit.json` and the map written anew: `src/steam/checks`, `mapMarks.test.ts` and `engine.test.ts`, 619 of 619.

**Still to come before the last pack:** see the top of this page.

**The trial of the three for every land** is the Azure Foothills alone, after World-e9's smoke check: nine views, `views-all-lands-azure.txt`, in World-e9 before and in the trial after. prep-code judges. Switches for the builder: `-oldshores`, `-oldlow`, `-wallwords`.

**While Unity builds, nobody puts C# into this checkout's Assets, and nothing is merged into it that brings any:** the pack would compile anew in the middle and the queue would be lost.

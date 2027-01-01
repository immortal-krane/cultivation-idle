# SET 9: what World-e9 holds, and in which order it is made

Written on 1 January, 01:40, by the expansion, on `9d3f8683e`. **Nothing of it is built or played. Unity starts only on the coordinator's word.** The list is `set-9.txt`, in the order in which the patches go on.

## First, without Unity

1. The night's script of World-e8 to its end, then the houses' buttons clicked (`World-e8-check`, by itself).
2. The aimed views of prep-6-8 and the short runs of ex-lands-2, in World-e8.
3. **The code of this list in a copy of World-e8**, as with `World-e8-check`: the code is compiled outside Unity and laid into the copy. So `room-lines`, `turn-in-time`, `life-ends` and the story patch are played before any land is built, and what fails comes off the list. The copy is made: `World-e8-code` (its Core, Game and engine.js differ from World-e8's, and nothing else; in the engine only the five lines of `life-ends`). **Not started yet:** `e8-tail.sh` plays it after the houses.

## The patches

| Patch | Land | What a player would notice | Before it goes in, and after |
|---|---|---|---|
| `after-e8-quarter-rail` | **Marsh** | one can step on to the boardwalk of the Outer Quarter from the road | after: walk `moonPiles` |
| `after-e8-sage-in-his-tree` | **Wilds** | one can walk to the Root Sage, and he sits inside his tree | after the patch `node scripts/ship-map.mjs` (the mark moves), then the engine anew; after: `--only rootSagesTree` |
| (in the plan since a8e6a40ef) | **Frostpeak** | the bathing apes are seen in their pool | after: the views `apes-*` |
| `after-e6-ember-on-the-wall` | **Ember** | the small scorpions of Emberhook sit on the walls | one line of code belongs to it; after: Emberhook by night |
| `after-e8-room-lines` | code | every thing in an inn, teahouse, refectory, armoury, talisman hall and star hall can be used. **Cooking at an inn is one press more** | the seven houses with `-savecheck rooms -pages`, then `-savecheck acts` |
| `after-e8-story-steps` | code | five steps of small stories that fell silent go on; the key does what the screen says | the three runs of its note, and once with `-oldtales` |
| `after-e7-life-ends` | code, engine | a life that ends of old age is told, and the buttons stop | `-only lifeend` with the old-age save, then `nextlife`. The engine anew |
| `after-e7-turn-in-time` | code | perhaps: the view is no longer in one's hair in tight doors | **only if** the cross tower and the divers' house show fewer seconds than with `-lateturn`; measure with `-lookcost` |
| `after-e8-two-walks` | check | nothing | only when the Marsh **and** the Wilds are both built |
| `after-e8-pythons-aside` | **Marsh** | the pythons in the tomb of the Ninth Serpent lie to the side, and nobody walks through one | `ship-spots.mjs`, no land for it alone; after: the tomb with `under`, two pictures of one python. Four may reach up to a third of a metre into the wall |
| `after-e8-basking-lane` | **Marsh** | the lane to the Basking Banks stays out of the water | `ship-spots.mjs`; after: walk `baskingBanks` once **without** its way in `play-places-hand.json` |
| `after-e8-eel-traps` | **Marsh** | eel traps by the water at Eelgrass | after: not under NO ROOM in the land's report; one picture from the bank |
| `after-e8-tents-clearings` | **Wilds** | the Tents of the Long Grass stand in clearings | after: the camp by day at each of its four places |
| `after-e8-ember-ground` | **Ember** | the Ashen Wanderers' camp is out of Cooling Ford's vegetable beds (4851/142), and steps lead up at the Warm Snow Hermitage and the Twin Basin Baths | last of all; after: walk `warmSnowHermitage` and `twinBasinBaths` with no snag, then `views-e9-ember.txt`. The upper steps at the Baths have 3 cm on each side |
| `after-e9-small-things-together` | **Ember** (and Kunlun later) | the glass stands on all the beds of the Pill Terraces | two lines of the editor; after: the beds, each with its panes |
| `after-e9-sled-deer` | **Frostpeak** | two deer stand before the Sled of the Little Bells, and no tree stands in it | after: the sled at each of its four stops by day |

**The story patch** is `after-e8-story-steps`, in living-world's version of 01:36 (0126a38a2). It takes the place of `after-e7-silent-tales`: never both. `-oldtales` gives today's game. After: the three runs in its note.

## What was tried (1 January, 01:35 to 01:40)

- All eight patches, `after-e8-story-steps` among them, go on one after the other without a clash.
- Compiled against World-e8's own libraries, outside Unity, all eight together (01:40, with the mended story patch): Core and Game, 0 errors. The editor's code was not compiled; no patch changes it.
- `ship-map.mjs` on the patched plans: 393 places, and only the line of the Root Sage's Tree is another (9520/-4624 becomes 9586/-4643).
- After it, with all eight patches on: `src/steam/checks`, `engine.test.ts` and `mapMarks.test.ts`, 556 tests in 24 files, all passed. The files of `src/steam` outside these were not run. That was with the first version of the story patch; the second changes C# only.
- With the four of ex-lands-3 as well (01:50), all twelve: they go on in this order, `ship-map.mjs` changes the same one line, and the same 556 tests pass. `ship-spots.mjs` was not run.
- With Ember's as well (02:07), all thirteen: no clash, the same one line of the map, 559 tests in 25 files pass.
- With the two named `after-e9` as well (03:21), all fifteen: Core, Game and the editor's code compile, 561 tests in 26 files pass.

**All fifteen are on in the checkout since 03:22, and the coordinator has given the word for Unity.** Every land is built once; the play after it is a short smoke check, and the rest belongs to the one big test (owner, 1 January).

## Order of the build

1. Look whether Unity may run (the word, no game of the owner's, 11 GB free on C:, 15 GB of memory).
2. Put on the patches, `ship-map.mjs`, `ship-spots.mjs`, the engine; then the tests of the plans.
3. Build Marsh, Wilds, Frostpeak, Ember, each once. Count people, houses and rows against today's after each. Frostpeak took about 17 minutes last time.
4. Join and borders (about 14 minutes), pack (about 39), into a folder of its own. Save version stays 172.
5. Play the rows above, then walk the four lands' ways again, since their ground is new.

## Found for these four lands, and not written yet (the Marsh, the Wilds and Ember are: above)

If each is to be built once, these must be written before step 2. Without a patch they stay out.

| Land | What | Row | Whose |
|---|---|---|---|
| Frostpeak | nothing to build: the Kite Jump and the foot of the Thunder Monastery can be walked as they stand, only the check's two routes were wrong (ex-lands-2, reckoned over the built land, not walked) | FAULTS.md | the big test |

Ember's moat needs nothing: the build of 29 December took the plants off the lava. Only its picture is missing (`moatEast`, `moatWest`), and World-e8 can show it: at the end of the night's queue.

Code, in no land: the town in the water off the Other Lampwick is six dark boards (E255.1); the water of the Dry Aqueduct is a stiff pale pole (E064.1); the door of `cabinC` is not found by the check (its name only).

Not for this build, for they lie in other lands: Dewfield's sluice, Goldsteps' pier, the Seclusion Terrace, Hornfold, the Strangler Court, Array Works, Plumbank. Left as they are: the Pill Terraces.

# The layouts: where everything of the new places stands

`scripts/spots-layout.py` lays out every place on paper: `shared/world/places.json`, the sects' districts (`sect-districts.json`) and the
settlements that stand already (`town-spots.json`). Words come from `src/steam/spots/lands` and `src/steam/tasks/lands`.

    python scripts/spots-layout.py                                        all 16 lands, about 6 minutes
    python scripts/spots-layout.py redDust kunlun                         only these
    python scripts/spots-layout.py redDust --only twinRopes --draw x.svg  a try: writes nothing but x.svg

**Run it again** when words, tasks, places, the kit or a land's ground change. It takes the newest dry run of the ground from
`unity/out/handover/batch`. The same input always gives the same layout. A line that starts with `WRONG` is something it could not do.

## What it writes

- `docs/world-plan/build/<land>.svg`: one sheet a land, to look at
- `shared/world/spots/<land>.json`, under `places.<key>`: `status` (`clean`, `flagged`, `impossible`), `flags`, `unity` (what only Unity can
  settle), `wrong`, `needsReach`, `wayIn`, `near`, and
  - `entries`: for the land's plan (`places`, `posts`, `afloat`, `walks`, `sites`, `mounds`, `roads`, `landings`, `waiting`)
  - `run`: read while playing (`rooms`, `people`, `crowd`, `things`, `marks`, `rides`, `out`, `changed`, `events`, `down`). The words are in `UNITY.md`

All `at` are metres east and north of Cloudrest's plaza; `facing` is a compass bearing.

## Changing a place

Never edit the output. Write `scripts/spots-layout/<land>.json` (blackwindMarsh, thousandIsles and willowmere have one), by the place's key, metres from its `at`:
`shape` (yard, court, street, bent, quay, ring, row, raft, camp, market, ruin, lone), `turn`, `seed`, `at`, `level`,
`items: { "bloodHall#1": [x, y, facing] }`, `add` / `drop: { model: n }`, `marks`, `people`, `things`, `ride`, `names`.
Which models a place gets beyond `places.json`, and rules such as "these five in one line", are in `scripts/spots_pieces.py`.

`scripts/spots-layout/reach-was.json` holds the old `reach` of 97 places. The tool lays out by the old number, or every place would spread
wider each time its reach is raised. Keep the file.

## Into a land's plan

Put the key in the plan's `"spots": ["heronwatch"]`; `Editor/LandSpots.cs` joins `entries` and leaves out what is `impossible`.
It joins `landings` and `waiting` too.

## What it makes sure of

The first two were checked again from the written files by a second script that does none of the placing; the rest is the tool's own check:

- no two things overlap, houses are 1.6 m apart, and nothing stands on a house of the land or on another new place
- no person, thing or mark is in water, on a road or inside a building. In towns and in the Azure Cloud Sect the streets are allowed.
  Exceptions: racing marks on the lake at ninePaddleLanding, a boat on open water (lateBoat), and marks one wades to at shrineOfTheWhisker
  and shrineOfTheJoiningWaters
- every door, person and mark can be walked to from the way in, except pirateHulk at brokenOathCove (by boat)
- every `inside` spot has a spot of that name in its cavern, except the seven `changed` below
- wrong marks lie clear of right ones; what is timed can be run in time; a lookout never sees every mark at once

It works on a grid of a metre with sizes from the kit. It does not know trees, eaves or how a place looks. Nothing has been seen in Unity.

## The count, 24 December, final run

392 places: **308 clean, 84 flagged, 0 impossible**. 854 people with names, 947 without, 880 things, 3,156 marks, 10 rides, 20 landings,
47 event days, 11 ways `down`. Nothing is left in `waiting`: every model is built.

About 64 of the clean ones were flagged only because their `reach` was too small. Raising the number made them clean; nothing in them moved.

**The 84 flagged** (a place can have two)
- 54 stand on steep ground and are cut into the hill
- 18 have an islet heaped up under them
- 15 have a way in cut off by a slope or water, and want steps or another side: azureSeclusion, manOnTheLastStep, throat, nineHundredthStep,
  blueThroat, rocsSill, doorOfTheFrozenSky, thunderRods, townNinewells, needleLadder, listenerOnTheNorthLip, starMaster, greenEar,
  verdigrisCut, beastCamp
- 3 want water that is not there: oysterRacks (4 m off), tenThousandWings (8 m off), greenEye (none within 400 m, see below)
- eldersLarder, shedSkins: nobody lives there, so being seen can never happen
- diggersCamp: its ride wants a pit. lateBoat: a boat on open water, meant so

## Places that moved

Old and new, metres. No line in the spots or tasks was found that gives a direction to one of them.

| Place | From | To | Metres |
| --- | --- | --- | --- |
| highLoosetop | 3856, -6256 | 3871, -6241 | 21 |
| upperleaf | 8560, -5296 | 8512, -5363 | 82 |
| barrowThatFloats | -3440, -6064 | -3440, -6104 | 40 |
| eelLanternMarket | -1840, -4100 | -1840, -4088 | 12 |
| lowcloudLanding | 10990, 2700 | 11083, 2675 | 96 |
| quarrelsEndFord | 4048, -2512 | 3712, -2455 | 341 |
| manWhoOwesABoat | 10272, 1760 | 10315, 1598 | 168 |
| twinRopes | 3680, 330 | 3592, 340 | 89 |
| fordkeepersRest | 3930, -2280 | 3811, -2267 | 120 |
| brokenOathCove | 8560, -6900 | 8391, -6738 | 234 |
| oysterRacks | 8464, -3376 | 8540, -3422 | 89 |
| unlitSteps | 8192, -784 | 8268, -947 | 180 |
| houseOfTheQuietOar | 8310, -1550 | 8238, -1550 | 72 |
| ropewater | 2900, -5030 | 3100, -5035 | 200 |
| templeOfTheKindSerpent | 2420, -6450 | 2406, -6605 | 156 |
| shrineOfTheJoiningWaters | -272, -1168 | -407, -1090 | 156 |
| heronwatch | -3400, 60 | -3474, -143 | 216 |
| womanWhoFishesWithoutALine | 10900, 1650 | 10701, 1516 | 240 |
| streetBehindTheGate | 11100, 350 | 10726, 612 | 457 |
| pearlStair | 10060, -2790 | 9705, -2853 | 361 |
| thunderGarden (sect) | 4180, 2680 | 4180, 2778 | 98 |
| thunderIron (sect) | 4060, 2560 | 4012, 2547 | 50 |
| lampNeedles (sect) | -3325, 2825 | -3193, 2813 | 133 |

lampNeedles is now on flat ground at the foot of the same cliff, and every needle house can be reached.
`docs/world-plan/places-to-build.md` prints these spots and is now out of date (see the end).

## Reaches

97 places were wider than their `reach`, so the needed number is written into `places.json` and `sect-districts.json`. The old ones were
guesses from before there was a layout. The largest rises: haft 90 to 200, lampOuter 110 to 198, bloodPool 20 to 104, beastTrees 60 to 141,
marketOfTheSnuffedLamp 12 to 76, thunderAbbot 35 to 96. If one of these feels too wide in the game, tighten its layout, not the number.

redSnow `jar` has 340 seconds instead of 110: 1,217 m at a brisk run.

## The shapes it writes

- `down: { at, facing }`: the way to an inside under water or ground, on dry land; `facing` is the way one comes out. Left out where a cave,
  tunnel or tomb mouth, or yongsha's opened stump, is the way in
- `downBest: { at, facing, up }`: roofsBelow only, the lamp roof out on the lake. `down` there is on the shore, about 550 m from it
- `inside: "<place>"` on a person's day, a thing or a mark: it stands in the cavern, at the cavern's spot of that name
- `events: { "<event id>": { people, things, marks } }`: only there on its day
- `changed`: `{ id, model, at, facing, up?, of? }`, or a `kind` in place of `model`: `smoke`, `smokeOff`, `light`, `door`, `gone`, `people`,
  `water`, `ground`, `moved`, `roof`, `small`. Under ground: `{ id, model or kind, inside, by? }`. A boat that shifts: `{ id, moves, at, facing, on: "water" }`
- in the trees (highLoosetop, upperleaf): `y` is the floor's height over the sea, `trunks` where a trunk goes under a deck

## For Unity

- `changed` models are found only when the kit says `kit: "prop"`. Any piece should do
- `changed` kinds shown now: `smoke`, `light`, `door`. Not yet: the others above, 16 things in all
- seven `changed` have no spot of their name in their cavern: firstLamps, secondLamps (yongsha), tablesNearer (coolCellar), handOnWall,
  grassOnWall (galleryOfHands), innerDoorOpen (barrowOfTheWoodsBride), jarTaken (greenEar, put it at `jarShelf`). handOnWall is a picture
- `y` and `trunks` on places are not read, so the two tree villages would stand on the ground
- kit points of the later sets are `at: [x, y, z]` (and `stand`), not x, y, z
- `downBest` needs its `up`
- the later sets are not in `kit.json` until the next set build. Build it first
- greenEye wants a basin about 90 m wide with water in it; diggersCamp a pit
- sandReadersTower: `star1` and `star2` stand beside `deck` on the ground, `wall1` and `wall2` at the outside of the tower. They belong up
  on the deck and inside, but the kit gives neither a deck height nor a room for it
- 31 places have props as posts over water or as their chief thing, which no plan does yet
- 131 have no way on foot from a road within 460 m: by boat, by flight, or with a new path
- each place's `unity` list has the rest, also what is to be shown on a standing piece ("to be shown by Unity on what stands there")

## For the writers and the main session

- roofsBelow: the task `roofs` ends at `window`, which is also the first mark of the inside task `rhythm`. It is kept outside. Give one of
  them another name
- hallOfLevelWater has no inside and stands over the marsh, reached by boat
- `node scripts/check-world.mjs` has one fault, not from the layout: `School.cs` uses willowStaffHall. Until it is settled, `--write` does not
  write `places-to-build.md`, and `scripts/check-world.test.ts` fails on that list alone. Then run `node scripts/check-world.mjs --write`

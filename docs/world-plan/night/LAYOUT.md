# The layouts: where everything of the new places stands

`scripts/spots-layout.py` lays out every place on paper: `shared/world/places.json`, the sects' districts (`sect-districts.json`) and the
settlements that stand already (`town-spots.json`). Words come from `src/steam/spots/lands` and `src/steam/tasks/lands`.

    python scripts/spots-layout.py                                        all 16 lands, about 4 minutes
    python scripts/spots-layout.py redDust kunlun                         only these
    python scripts/spots-layout.py redDust --only twinRopes --draw x.svg  a try: writes nothing but x.svg

**Run it again** when words, tasks, places, the kit or a land's ground change. It takes the newest dry run of the ground from
`unity/out/handover/batch`. The same input always gives the same layout. A line that starts with `WRONG` is something it could not do.

## What it writes

- `docs/world-plan/build/<land>.svg`: one sheet a land, to look at
- `shared/world/spots/<land>.json`, under `places.<key>`: `status` (`clean`, `flagged`, `impossible`), `flags`, `unity` (what only Unity can
  settle), `wrong`, `needsReach`, `wayIn`, `near`, and
  - `entries`: for the land's plan (`places`, `posts`, `afloat`, `walks`, `sites`, `mounds`, `roads`, `landings`, `waiting`)
  - `run`: read while playing (`rooms`, `people`, `crowd`, `things`, `marks`, `rides`, `out`, `changed`). The words are in `UNITY.md`

All `at` are metres east and north of Cloudrest's plaza; `facing` is a compass bearing.

## Changing a place

Never edit the output. Write `scripts/spots-layout/<land>.json` (blackwindMarsh has one), by the place's key, metres from its `at`:
`shape` (yard, court, street, bent, quay, ring, row, raft, camp, market, ruin, lone), `turn`, `seed`, `at`, `level`,
`items: { "bloodHall#1": [x, y, facing] }`, `add` / `drop: { model: n }`, `marks`, `people`, `things`, `ride`, `names`.

## Into a land's plan

Put the key in the plan's `"spots": ["heronwatch"]`; `Editor/LandSpots.cs` joins `entries` and leaves out what is `impossible`.
**`landings` are not joined**: copy them from `entries` into the plan's own `landings`.

## What it makes sure of

The first two were checked again from the written files by a second script that does none of the placing; the rest is the tool's own check:

- no two things overlap, houses are 1.6 m apart, and nothing stands on a house of the land or on another new place
- no person, thing or mark is in water, on a road or inside a building. In towns and in the Azure Cloud Sect the streets are allowed.
  Exceptions: racing marks on the lake at ninePaddleLanding, a boat on open water (lateBoat), and places on the sea bed (below)
- every door, person and mark can be walked to from the way in, except the four doors of lampNeedles
- wrong marks lie clear of right ones; what is timed can be run in time, except redSnow; a lookout never sees every mark at once

It works on a grid of a metre with sizes from the kit. It does not know trees, eaves or how a place looks. Nothing has been seen in Unity.

## The count, 24 December

392 places: 239 clean, 149 flagged, 4 impossible. 854 people with names, 939 without, 880 things, 3,052 marks (32 rings, 36 wrong ones),
22 who keep watch, 8 rides, 7 landings.

**Impossible (4)**
- leviathanCoast: womanWhoFishesWithoutALine, streetBehindTheGate; thousandIsles: pearlStair. The land has no ground there: move them
- soulValley: lampNeedles. The ground rises 121 m across it, and four of ten needle houses cannot be reached. It wants bridges or a new spot

**Wants water that is not there, so it lies ashore (21)**, with the distance in its flags
- blackwindMarsh eelLanternMarket; cloudpiercer lowcloudLanding; fallenBattlefield quarrelsEndFord; frostpeak doorOfTheFrozenSky
- ghostlightFens hallOfLevelWater; leviathanCoast shipOnTheHill, manWhoOwesABoat, womanWhoFishesWithoutALine
- redDust hollowReedCamp, twinRopes, fordkeepersRest; southernWilds brokenOathCove, oysterRacks; thousandIsles unlitSteps,
  houseOfTheQuietOar, tenThousandWings; venomJungle ropewater, greenEye, templeOfTheKindSerpent; willowmere shrineOfTheJoiningWaters, heronwatch

**Not placed**
- 69 of 130 `changed`: smoke, light, a door, a beast. No prop of the kit is that (listed in `unity`)
- rides: highLoosetop and upperleaf want a deck in the trees, diggersCamp a pit
- redSnow `jar`: 1,217 m in 110 seconds, because Pinewatch is that far. It needs more time or a mount
- eldersLarder and shedSkins: being seen can never happen, nobody lives there

## For Unity and the writers to settle

- 83 places are wider than their `reach`: `needsReach` has the number
- 49 stand on steep ground and are cut into the hill; 19 have a way in that is cut off by a slope or water and wants steps
- 130 have no way on foot from a road within 460 m
- 20 have an islet heaped up under them. On the sea bed: hallOfLevelWater, roofsBelow and the three without ground
- 50 use a model that nobody has built, with a guessed size (`waiting`); 46 use one whose size is known but which the kit does not list yet
- 27 have a prop as their chief thing, which no plan does yet
- highLoosetop, upperleaf: the `leaf...` models in `places.json` are doors in the kit, not houses
- in 371 places some things have nothing to be seen at their spot, only the spot (`unity` names them)
- thunderGarden and thunderIron were in a lake and are laid out beside it; `sect-districts.json` still has the old spots
- a sect hall that stands already is not laid out twice. In Azure Cloud only what is new is laid out

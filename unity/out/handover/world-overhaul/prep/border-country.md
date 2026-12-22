# Border country: the rule, how to apply it, and values for lands 1 to 5

Written 2026-12-21 by the clean-up prep session. Paper work only: **the code has not been compiled, built or seen.**
`git apply --check` accepts the patch, and it applied cleanly together with `shared-homes.patch`'s check in a throwaway copy.

## What the player gets
Between the arches of two lands the road now runs over plain lawn. With the rule on:
- groups of trees, scrub and boulders stand beside the roads that cross a border, thickest at the line, thinning inwards;
- the ground's colour turns into the neighbour's over a wider band, so green does not stop short at red.

## The patch
`border-country.patch`, 155 lines added, none changed:
| File | What |
| --- | --- |
| `Assets/Editor/LandBorder.cs` | new, the whole rule |
| `Assets/Editor/FoothillsWilds.cs` | 1 line, after `Views(road, water, built);` at the end of `PlanWilds()` |
| `Assets/Editor/LandTint.cs` | 1 line, in `PaintTints()` just before the `Soften` line |

`shared-homes.patch` touches neither of those two files, so the order does not matter. If anyone else edits the end of `PlanWilds()`
or the `Soften` line of `PaintTints()`, those are the two places that could clash.

Apply, from the repo root, with no Unity import running:
```
git apply --check unity/out/handover/world-overhaul/prep/border-country.patch
git apply unity/out/handover/world-overhaul/prep/border-country.patch
```
Let Unity compile, read the console for errors, and stage the new `LandBorder.cs.meta` with it.

## The plan key
Top level of a land's plan (beside `woods`). No key, nothing happens. **Azure's built plan is `foothills.json`, not `azureFoothills.json`.**

| Key | Default | Means |
| --- | --- | --- |
| `thick` | 1 | how many groups; 1 is about one to 550 m2 at the line itself, 0 is none |
| `reach` | 150 | metres in from the border |
| `along` | 60 | no further than this from a road (110 at most) |
| `trees`, `stones` | 0.45, 0.25 | shares of the groups; the rest is scrub |
| `mix` | the land's own | trees, written as in `woods` (kind, share, height). Without it: the land's woods, with some of the neighbour's near the line |
| `floor` | bushWild, bushGreen, fern, plant | small kinds only: also flowers, flowersTall, reedClump, rock1, rock2 |
| `boulder` | rock3 | or mossyBoulder |
| `seed` | 0 | another number deals the groups afresh |
| `with` | - | `{ "redDust": { ... } }`: any of the above for that neighbour alone |
| `fade` | 0 (as now) | metres in from the border over which the ground takes the neighbour's colour: half at the line |

An unknown kind stops the build with "no wild kind", on purpose.

## What needs what
- Groups: the land has to be **rebuilt**.
- `fade`, and any ground colour in `look` or `look.patches`: only a **join and a pack**. The far ground seen from another land is also painted at the join.
- `blades` (how much grass stands) and a patch's `mix`: a rebuild.

## Why nothing placed moves (read from code)
- It runs after the last thing `PlanWilds()` places, with dice of its own for each 13 m square. No earlier dice are thrown differently.
- It adds to the wild land's list only. No yard plant, prop, bench or kept place is made or moved.
- It keeps off: roads (trees 4.6 m, boulders 4.2 m, small things 1.8 m from the edge), **every walked way including the ones to places and shelters**
  (the 2026-12-20 rock-on-a-path mistake), buildings and fields (5 m), water, bridges (5 m), gates (9 m), kept places (9 m or their own room + 3 m),
  props, steep ground, and ground that is already wood.
- People's ways are found after it, round its trunks. So a person near a border road may stand or walk a little differently, and those dealt after
  them may too. No save holds that. The village and way checks cover it.

## Values to start with
Starting points chosen from the plans and the pictures, not tried.

`foothills.json` (Azure)
```json
"border": { "thick": 1, "reach": 150, "fade": 120, "boulder": "mossyBoulder",
  "with": { "redDust": { "thick": 1.3, "trees": 0.4, "stones": 0.35, "boulder": "rock3", "floor": ["bushWild", "rock1", "rock2", "fern"] } } }
```
`willowmere.json`
```json
"border": { "thick": 0.8, "reach": 140, "fade": 100, "stones": 0.12, "boulder": "mossyBoulder", "floor": ["bushGreen", "fern", "plant", "flowers", "flowersTall"],
  "with": { "blackwindMarsh": { "floor": ["reedClump", "fern", "plant"] } } }
```
`blackwindMarsh.json`
```json
"border": { "thick": 1.1, "reach": 150, "fade": 140, "trees": 0.4, "stones": 0.2, "boulder": "mossyBoulder", "floor": ["reedClump", "bushWild", "fern", "plant"],
  "with": { "redDust": { "stones": 0.4, "boulder": "rock3", "floor": ["bushWild", "rock1", "rock2"] },
            "fallenBattlefield": { "stones": 0.35, "boulder": "rock3", "floor": ["bushWild", "rock1", "rock2"] } } }
```
`redDust.json`
```json
"border": { "thick": 1.3, "reach": 170, "fade": 160, "trees": 0.4, "stones": 0.4, "floor": ["bushWild", "rock1", "rock2"] }
```
`emberWastes.json`
```json
"border": { "thick": 1.2, "reach": 160, "fade": 140, "trees": 0.3, "stones": 0.5, "floor": ["rock1", "rock2", "bushWild"] }
```

### The green itself is also in the plans
The rule alone will not dry Red Dust's and Ember's green roads: those lands' own patches paint them green. Change with it:
| Plan, patch `at` | Now | Try |
| --- | --- | --- |
| redDust [1330,-480] "the Foothills' green running out" | grass 66904a, blades 0.85 | grass 85884c, blades 0.6 |
| redDust [2950,420] "the low green country to the north" | grass 5f8f3f, blades 0.9 | grass 7c8848, blades 0.65 |
| emberWastes [4400,60] "the river country under Kunlun" | grass 6f8449, blades 0.7 | grass 6b6a4a, blades 0.4 |
| emberWastes [4690,110] Cooling Ford | grass 76784c, blades 0.45 | grass 66614a, blades 0.35 |
| emberWastes [7450,-500] under the Kunlun cliffs | grass 7c8a52, blades 0.65 | grass 6f6d50, blades 0.4 |

The first two patches and all three of Ember's also grow round-leaved green trees (`roundLeaf`, share 2.5 to 3). Bring that share to 1.
That changes which trees grow in the wild woods there (dice), not any kept place.

## How much it adds
Tried on paper with the real tiles and roads, at `thick` 1 and before anything is refused for woods, water or slope: about 150 groups in Azure,
190 in Willowmere, 260 in Blackwind, 160 in Red Dust, 290 in Ember. At a few trees a group that is under 1% of the 60,000 to 130,000 trees a land holds.

## Unproven
- That it compiles. The names were read in the source; nothing was run.
- How it looks, whether `thick` is enough, and frame time.
- That no person's way is worse. Read the way, village, road and place checks for STUCK lines before the pack starts.
- The build report prints "The border country: ..." with one group's place for each neighbour: use those for the picture points.
- Only the asking land's side is dressed. A border looks finished once both lands have the key.

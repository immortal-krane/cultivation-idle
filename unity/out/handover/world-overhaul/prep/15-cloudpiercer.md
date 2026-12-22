# 15 Cloudpiercer Peaks: prepared on paper, 2026-12-21

Plan to use: `prep/plans/cloudpiercer.json`. Views: `prep/views/cloudpiercer.txt`, 38.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch` and `border-country.patch`, then make and install `homesCloud` in full. The plan names that set; without it the build stops.

## Faults
Pictures: `unity/out/batch-azureFoothills-frostpeak-cloudpiercer-…-blackwindMarsh-views-cloudpiercer/`, 2026-12-17 13:33. The land was rebuilt later (report 12-18 21:45), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| seaward | black stepped blocks fill the whole background | **not cured**: far tree cards. Look at `seaward-air` first; if they are still there it is a shader job |
| cloudSea, longStair, wide | dark red smears float over the fields | **not cured**: same cause suspected, not proven |
| arrive, town, saddlefields | acid-yellow grass with a hard straight edge | a duller straw colour, trodden ground in the town |
| starsilver, town, wide | one flat bright lawn across the saddle | thin mountain grass, short grass on the ledges, spoil in the village |
| pinegate, seaward | log cabins like Frostpeak's | `homesCloud` |
| starsilver, saddlefields | brown and black Azure houses, bamboo, round green trees | the same set; pines instead |
| arrive, street, town | Cloudsaddle's roofs are black, brown and bottle green | slate-blue tiles (`colours`), white and cedar cottages among them |
| to-leviathanCoast, saddlefields, cloudPavilionA, wide | pink blossom among the pines | no blossom |
| to-frostpeak | green lawn meets snow in a straight line | grey-green ground toward it, `border` entry with rock and dark fir |
| the three border views | nothing marks a border | arches and halts |
| upstruckStone, hermitage | alone on lawn | lanterns, a bench, rocks; wood and water at the hut |
| cloudSeaPine, skyHall | from beside, the summits look like thin floating plates | **not cured**: these eyes hung in the air off the edge. The new views stand on the bridges |

Good, leave alone: the needles, the Long Stair with its gates, the chain bridges, the gold-roofed halls and pagodas, the street at dusk.

## What the plan changes
- **Ground:** duller base, nine new patches (saddle, ledges, three borders, four villages).
- **Trees:** `blossom` 0, no bamboo, a swap list to mountain pine and fir. `wayside: "green"`.
- **Houses:** `homesCloud` in all five towns and on the farms. Cloudsaddle has `keep: "market"`: 84 houses from 11 models would repeat, so its town houses and shops stay with blue-grey roofs. Delete that key to make it all white and cedar.
- **Arches:** `cloudGate` at the three borders: Frostpeak (5937, 2758), Kunlun (8202, 1584), the coast (9753, 1587). The five gates further in stay.
- **Halts:** `haltFrost`, `haltKunlun`, `haltSea`, added last in `places`.
- **The pavilion over the east cloud** stands at 49 m, below the top of the cloud (92 m), at the end of 742 m of 28% path that runs into its own back wall. It moves up to near (9005, 2625) by the road, facing it. **Unproven:** that the cloud is in view from there.
- **Dressed:** Upstruck Stone, the hermit's hut, both cloud pavilions.

## House set draft
Read `art/blender/homes-cloudpiercer/land.py` and its quick picture. White plaster, cedar, pale granite, sky-blue tile, gilt balls. It fits. Two things to change:
- **The roofs are too bright and all one blue.** `tile` `#6f8fb0` comes out baby blue in the quick picture. Take it down to about `#5b7590`, for the houses and for the shed.
- On the two square roofs (`DeepHouse`, `TallHouse`) the two gilt balls stand side by side on one point. Give those two `roofx=()`.
- Leave every `porch` as it is.

## Other recorded faults
- **Paths:** 130 place ways, 2 cut short, both the pavilion above. Roads: 78, 0.
- **One person shut in** at Pinegate, (6614, 2637). The new houses change that yard; check the `homes:` line.
- **Four people's walks brush goods barrels** in Cloudsaddle. Builder rule, not in the plan.
- **The gate for the Foot of the Long Stair** was asked for at (8482, 3000) and stands at (8488, 2929), in the middle of the town, because the builder walks a gate back from houses. Look at it after the build.
- One rain shelter found no room. Noted only.
- The Cloud-Sea Pine sits on the Foothills' stone kerb. A needle of its own is kit work.

## Side stories
| Story | State |
| --- | --- |
| The Climber Without the Stair | **Not ready as written.** It says the ledge is "on the cliffs west of the stair". The bones really lie at (8926, 1598), 8 m up: 1.4 km south of the stair and south-west of the seat (9393, 2018). See question 1. |
| The Stair-Breaker's Foot | **Ready to type.** The lair is a real site at (8461, 3197), and the stair passes 30 m from it, so 35 m fires on the way up. `after` needs a won fight. **Unproven:** that anybody stands at the foot of the stair to be laughing. |

Owner question:
1. Change the climber's lines, or move the bones to the cliff? **My recommendation: change the lines.** Told: "The stair's for the patient, he said, and went to find his own way up. We never saw him come down." Seat: "South-west, under the cliffs, something glints on a ledge."

## Check after the dry run
- Three arches on their roads, each with its halt.
- The east pavilion stands above 92 m and its way is not cut short.
- 0 people with no way home.
- `seaward-air`, `cloudSea`, `longStair`, `wide`: are the black blocks and red smears still there? If yes, stop and give it to the shader work before judging colours.

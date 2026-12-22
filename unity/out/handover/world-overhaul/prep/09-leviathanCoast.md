# 9 Leviathan Coast: prepared on paper, 2026-12-21

Plan to use: `prep/plans/leviathanCoast.json` (starts from today's plan; every other line is unchanged). Views: `prep/views/leviathanCoast.txt`, 41.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch` and `border-country.patch`, then `python art/blender/landhomes/install.py leviathanCoast` (the set `homesCoast` is whole, 41 models). The plan names that set, so without it the build stops with a message. To build sooner, take out `"style": "homesCoast"`, `"things"`, `"trees"` and `"farmsteads"`.

## Faults
Pictures: `batch-azureFoothills-…-southernWilds-views-leviathanCoast/`, 2026-12-18 02:12. The land was rebuilt later (report 12-18 19:56), so look again before calling any of these open.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| ribstead, dewfield, saltgrass, gullwatch, stoneshelf, tidewatchPier | bright green lawn in every village | five village ground patches and a duller sea green for the land |
| wide, bones, dewfield, saltgrass, greatJaw, both border views | pink blossom everywhere, even on the black sand | no blossom; pines, twisted trees, a few dead ones |
| ribstead, dewfield, saltgrass | Azure's white farmhouses | `homesCoast` |
| gullwatch, stoneshelf | log cabins and tall firs; miners' houses | `homesCoast`; planted firs become bent pines |
| saltgrass, dewfield | bamboo clumps | planted bamboo off |
| to-cloudpiercer, to-kunlun, to-kunlun-southRoad | bare lawn and one rain shelter; nothing says a border | a rib gate and a sailors' halt at each |
| shipSlip, northTower, seaGate, ridgePagoda | each stands on empty ground | things round 11 lone places |
| greatJaw, tailBones, bones | flowers and ferns growing on black sand | **not cured**: code, see below |
| town, street | like houses in rows, grass streets | dust 0.3 and quay things; the round lagoon stays |
| drownedGate, seaGate, wide | thick hard foam lines | **not cured**: water shader, all lands |

Good, leave alone: arrival, pier, waterfall, sea stacks, the bones.

## What the plan changes
- **Ground:** grass `6f9547` to `72835a`, blades 0.85 to 0.7. Patches: Tidewatch, Ribstead (black shingle), Saltgrass (salt meadow, some reed), Stoneshelf, Gullwatch. The farm patch is duller and loses its blossom.
- **Trees:** `woods.blossom` 0 and a swap list. `wayside: "dry"`: benches, rocks, waystones by the roads, no flowers.
- **Houses:** `homesCoast` in all six towns and the farms. Tidewatch has `keep: "market"`, so its town houses, shops and red harbour roofs stay.
- **Arches:** new at the Cloudpiercer and south road borders. The Kunlun one moves out from 9360,528 to the border at 9270,557.
- **Border country:** a `border` entry (pines, stones, scrub; ground fades over 120 m). It works only once `border-country.patch` is applied; without it the entry is ignored.
- **Halts:** `haltCloud`, `haltKunlun`, `haltSouth`, `haltFerry`, added last in `places` so earlier places keep their dice. Only props that bring no person.
- **Paths:** beach tower (35%), Sea Gate pavilion (35%) and ridge pagoda (34%) get `grade` 0.24. A gentler path is longer, and may find no way: read the report.
- **Saltgrass lookout trail**, cut short at 10581 E, 1663 N: a small mound raises its footing there. Unproven; if it still stops, the trail needs a code change.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-leviathanCoast/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** Tarred boards, sea-grey stone, slate weighted with stones, floats. Roof edges are now tarred timber (they came out orange), and the roof stones show. No `colours` were added: the set carries the look.

## Other recorded faults
- One Ribstead person walks into `resRichCOpen` (10552 E, 1162 N). The new houses change this street, so check again.
- Six lifters brush goods barrels. Session 15's wider lifter gap should cure it; not proven here.
- Three Morning Dew Lotus spots found no shallows. Left alone.

## Shared code, small, not in the plan
1. No flowers or ferns where a patch's blades are near 0 (`FoothillsWilds.cs` about 197-219). Cures the flowers on black sand here and helps the dry lands.
2. A land without blossom gets **willow** groves (`FoothillsWilds.cs:180`). Willows do not fit this coast. Add a plan key such as `woods.grove`. Wild banyan on the next line is fixed the same way.

## Side stories (`QUEST-DRAFTS.md`)
- Ready: `beforeStorm`, `hunterBack`, `lowestTide`. The bell sight in `lowestTide` is optional.
- Owner's yes needed: chains C2 and C3. **My recommendation: yes**, after the single stories are in.

## Check after the dry run
Compare with a dry run of today's plan: kept places, shelters and meetings may move a little near the new gates and halts. Then look at `b-*`, `rib-st*`, `salt-trail`, `jaw`.

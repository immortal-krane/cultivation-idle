# 7 Kunlun: prepared on paper, 2026-12-21

Plan: `plans/kunlun.json` (today's plan, edited; roads, sites, mounds, hunts, seats, plots and the order of the places are unchanged). Views: `views/kunlun.txt`, 40.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

**Do first:** apply `shared-homes.patch`, then `python art/blender/landhomes/install.py kunlun`. The set is whole (41 models). Without both, the build stops with a message.

## Faults
Pictures: `batch-mirageSands-…-kunlun-views-kunlun/kunlun--sheet0..4.jpg`, 2026-12-17 19:01. Older than the other two lands', and the land may have been built since. Take the `before` set first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| town, arrive | Ramstone: some 60 grey houses of two or three kinds, evenly set, on bright yellow grass | `homesKunlun`, dust 0.62, its own trodden ground, ore and carts between houses |
| hornfold | Azure's thatched village on green lawn; bamboo, blossom | `homesKunlun`, grazed ground, hay and troughs |
| underfall | log cabins on green lawn | `homesKunlun`, wet earth, pines |
| seafoot | white plaster and a green-roofed inn on yellow grass | `homesKunlun`, a carters' yard |
| nearly every picture | pink blossom, thickest on the plateau | no blossom; bent pines, twisted and dead trees |
| archNorth, brokenHall, fallenGate, craneFloor, wide | mustard yellow grass everywhere | paler and greyer grass, `a79f68`, a little shorter |
| craneFloor, quarry | grass and trees on a working quarry's floor and benches | stone dust, no grass, far fewer trees |
| firstStep | two slabs and two posts on bare grass | bench, waystone, two lanterns, pine, dead tree, stones |
| fallenGate, brokenHall, swordCourt, archNorth | ruins on plain lawn | fallen stones, dead trees, lanterns; poorer ground for the whole sect |
| swordCliff, westwindBell | a pine stands in front | cleared 14 m round |
| westwindBell | the bell is partly behind that pine: something hangs in the arch | the old "no bell" fault looks **wrong**; confirm with view `bell` |
| all border views | no arch or halt; to-frostpeak, to-cloudpiercer and to-ember are bright lawn | horn gates and halts, below |
| `overhaul/w1/before/w-border-kunlun-air.png` (21 Dec 18:26, from the Ember side) | grey ash runs up to a farm and blossom trees | an ashy patch on this side |
| swordCourt | a wall in the lens | camera only: new view point |

Good, leave alone: the great stair, both falls, the quarry's shape, the far spires.

## What the plan changes
- **Towns:** `homesKunlun` in all four and on the farms. Ramstone has 74 houses from 11 models. The set's own colours vary, but **repetition there is the main risk**. If it shows, add `"keep": "market"`.
- **Ground:** duller grass for the land, and nine new patches: Ramstone, the quarry, the sect, Hornfold, Underfall, Seafoot, and the Red Dust, Ember and south-cliff borders.
- **Gates:** horn gates at every border: Red Dust, Ember (moved out from 6620, 570), Frostpeak, Cloudpiercer, the sea road, and both ends of the road under the cliffs. The other inner gates stay.
- **Halts:** `haltDust`, `haltEmber`, `haltFrost`, `haltCloud`, `haltSea`: cut stone waiting for a cart, tent, hitching rail, waystone, bench, water. The cliff road is only 342 m long, so its pavilion becomes the one halt for both ends.
- **Wayside:** `"dry"`: no flowers, no fern.
- **Dressing:** 20 of the 22 lone places. The two piles of cut stone in the quarry are left as they are.

## Paths and people
- Gentler `grade`, 0.22, for the Westwind Bell (496 m at 28%), the Sword-Planted Cliff (370 m at 29%) and the hall of the first vows (306 m at 28%). Longer, or no way at all: read the report. If one fails, put it back.
- Person 162 walks home into a cabin wall at 5629 E, 1734 N in Underfall. All its houses change, so this one goes; look for new ones.
- Step 0.07 m too high at 7825 E, 1110 N, on the bell's path: its path changes, look again.

## Not in the plan
- **The First Step is not a footprint.** Its lore, and the story `wentRound`, say a footprint facing up. The model has two round worn hollows (`first_step` in `art/blender/steamkit/highland.py`, the `lathe` line). **Redrawn 2026-12-21:** one footprint, heel and sole, toes toward the drop. Same name. It reaches the game with `build.py -- --set highland` (about 10 seconds) and an import.
- The secrets are the shared props; the swords do not hum; the bell does not ring. All need code or models.

## Border country (paste in after `border-country.patch` is applied; not in the plan, because today's builder does not read it)
```json
"border": {"thick": 0.9, "reach": 150, "fade": 90, "floor": ["bushWild", "rock1", "rock2"], "stones": 0.4,
  "with": {"emberWastes": {"stones": 0.5, "floor": ["rock1", "rock2"]}, "frostpeak": {"trees": 0.6, "floor": ["bushWild", "fern", "rock1"]}, "cloudpiercer": {"trees": 0.6, "floor": ["bushWild", "fern", "rock1"]}}}
```

## Side stories
- **Ready:** `swordsHum`, `bellPutDown` (both read well without their sounds). **Ready, better after the footprint:** `wentRound`.
- **Owner's yes needed:** C1 (one line at the Sword Cliff), and the bells chain C2, which starts from this land's bell. My recommendation: yes to both, after the single stories.
- **Not yet:** C4 (the same cup) needs a cup prop at the First Step. My recommendation: leave it out for now.

## Check after the dry run
Dry run today's plan and this one, then compare kept places, seats, hunts and path lengths. The seats by the bell and over the quarry matter most: two stories use them. Look first at `town-air`, `camp-st1`, `quarry-air`, `gate`, `step`, `bell`, the `b-` views.

## Unproven
Everything in Unity. Most of all: 74 houses not reading as copies, the grass colour, whether wood and ore spots near the quarry still find room, and gates set 57 to 66 m from the border on the Frostpeak and sea roads, where the ground's colours are already mixing.

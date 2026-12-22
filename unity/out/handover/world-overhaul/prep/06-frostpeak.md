# 6 Frostpeak: prepared on paper, 2026-12-21

Plan: `plans/frostpeak.json` (today's plan, edited; roads, sites, mounds, hunts, seats, plots and the order of the places are unchanged). Views: `views/frostpeak.txt`, 38.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

**Do first:** apply `shared-homes.patch`, then `python art/blender/landhomes/install.py frostpeak`. The set is whole (41 models). Without both, the build stops with a message.

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-frostpeak/frostpeak--sheet0..3.jpg`, 2026-12-18 08:12. The report they go with is 06:02 the same day. They may be older than the current build: take the `before` set first and strike out what is gone.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| town, bellHall, street | roofs mottled white and rust brown, like stains | roof tiles turned from brown to slate, so snow lies on grey. **Unproven** |
| town, street | white plaster houses, though the land's own note asks for warm timber; wide blank snow, no yards | cottages from `homesFrost`, plaster turned to warm clay, dust 0.4, wood and jars between the houses |
| pinewatch, coldforge, warmwater | one or two house kinds, evenly set, nothing between | `homesFrost`, each with its own things |
| snowmelt | green village of ochre thatch; nothing says Frostpeak | `homesFrost`, cold thin turf, pines |
| coldforge, bellHall, snowmelt | bamboo in the snow | planted bamboo off |
| arrive, frozenSage, longestBridge, all border views | pink blossom in and beside the snow | no blossom; pines and dead trees |
| street, arrive | a green banyan and broad-leaf trees in snow | swapped for pines |
| to-azure, -soul, -redDust, -kunlun, -cloudpiercer | nothing marks a border | a red snow gate and a shrine halt on all five roads |
| `overhaul/v1/land2/b-frost.png` (21 Dec 08:48, from Red Dust's side) | green lawn and a brown road, no hint of the mountain | the halves on this side get their own ground; see "Border country" |
| to-cloudpiercer | the snow stops in a straight hard edge | **not cured**: the two lands' snow heights meet there. `fade` does not move snow |
| iceDen | a small heap of boulders on open snow | bigger rocks, pines and dead trees round it; still a small model |
| thunderPine, frozenSage | bare ground round both | stones, bench, waystone, lantern, dead trees |
| icePagoda, westTerrace, cliffPavilionWest | a pine right in front, or only pines | cleared 7 to 9 m round. **Unproven**: trees further off can still block |
| westTerrace | jammed against a cliff | **not cured**: the terrace's mound would have to move |
| longestBridge, bellTemple | pine tops; a cliff | stale view points; replaced |

Good, leave alone: the lake and its pavilion, the icefall, the distance, the Blank Stele.

## What the plan changes
- **Towns:** `homesFrost` in all five and on the farms. Frostmarch has `keep: "market"`, so its town houses and shops stay, recoloured: 110 houses from 11 models alone would repeat. To make it all timber, delete that one key.
- **Dust:** 0.4 at Frostmarch, Pinewatch and Warmwater, 0.55 at Coldforge, 0.6 at Snowmelt. From 0.6 fields turn to millet or fallow. The three snow towns keep their ploughed fields; raise them to 0.6 if those still look wrong.
- **Ground patches, four, all below the snow:** the foot of the Red Dust climb, the Kunlun side, the Foothills side, Snowmelt.
- **Gates:** five at the borders, 85 to 130 m in. The Cloudpiercer one moved out from 5480, 2768. The inner gates stay.
- **Halts:** `haltAzure`, `haltSoul`, `haltDust`, `haltKunlun`, `haltCloud`: a wayside shrine, tent, hitching rail, waystone, bench, water. Last in the list. No prop that brings a person.
- **Wayside:** `"dry"`: stones, dead trees, benches, waystones, no flowers. Its red maple becomes a pine through the swap list.
- **Dressing:** 12 lone places, the three springs included. The plum by the Frozen Sage is now a dead tree. If the owner wants one winter plum there, take `plumBlossom` out of the swap list; other planted plums come back too.

## Paths and people
- Nine places have a gentler `grade`: 0.22 for the bell and the terraces, 0.24 for the others. The bell path was 122 m at 45% (read). A gentler path is longer and may find no way. **If the report says no path or a longer one that wanders, put that place's grade back.**
- Lake walk (37%, 38 m) is not a planned path; the plan cannot change it.
- Ten people brush goods barrels in Frostmarch (152 at 4070 E, 2857 N; 157 at 4096 E, 2813 N). Session 15's wider gap may have cured it. Check one of them in the editor before blaming a rule.
- Step 0.05 m too high at 3987 E, 3023 N: small; look again after the new grade.
- Monks stand 27 m from the bell; the bell keepers' hall cannot be entered. **Not in the plan**: both are code.

## Border country (paste in after `border-country.patch` is applied; not in the plan, because today's builder does not read it)
```json
"border": {"thick": 1, "reach": 150, "fade": 90, "floor": ["bushWild", "fern", "rock1", "rock2"], "stones": 0.35,
  "with": {"cloudpiercer": {"floor": ["rock1", "rock2"], "stones": 0.5}, "redDust": {"trees": 0.55}}}
```

## Side stories
- **Ready:** `sagesBreath`. **Ready but check first:** `bellRingsOnce`. SECRETS.md says the Bell Under the Ice is come to from 64 m off but found within 13 m. If it cannot be found, its last two beats never show.
- **Owner's yes needed:** the bells chain (C2). My recommendation: yes, after the single stories.
- **Owner's open question 4:** may the player strike the Bell of Frostpeak? My recommendation: yes, with no reward.

## Check after the dry run
Dry run today's plan and this one, then compare kept places, seats, hunts and path lengths. Look first at `town-air`, `town-st1`, `melt-st1`, the ten `b-` views, `bell`, `iceCave`.

## Unproven
Everything in Unity. Most of all: slate roofs curing the stains, snow on the new houses' roofs, whether snowy roofs look wrong over Snowmelt's green (it lies at 48 m, snow at 72), and whether dust shows through the snow.

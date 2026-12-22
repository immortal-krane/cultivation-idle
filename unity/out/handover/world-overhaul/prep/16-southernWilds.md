# 16 The Southern Wilds: prepared on paper, 2026-12-21

Plan to use: `prep/plans/southernWilds.json`. Views: `prep/views/southernWilds.txt`, 35.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch` and `border-country.patch`, then `python art/blender/landhomes/install.py southernWilds` (the set `homesWilds` is whole, 41 models). The plan names that set; without it the build stops.

## Faults
Pictures: `unity/out/batch-azureFoothills-emberWastes-…-venomJungle-southernWilds-views-southernWilds/`, 2026-12-18 02:12. The land was rebuilt later (report 12-18 22:24), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| elderOfTrees, eldestStump, beastIdol, watchersTree, lastRedCord | trees stand between the walker and the very thing | a clearing before each, on the side the path comes from |
| arrive, street, town | Redcord Watch is one log cabin 44 times, with fir trees | `homesWilds`, hide racks, weapon racks, broad-leaf trees and palms |
| cordhaven | Azure's white houses under black tile, bamboo, by a palm beach | the same set, nets and fish racks |
| reedmere, fen | bare lawn, plain thatched houses, bamboo | the same set, duller ground |
| elderOfTrees | acid-yellow grass under the gold trees | a duller leaf-litter gold |
| nearly all, worst in cordhaven, fen, reedmere | pink blossom through a jungle | no blossom |
| to-mirageSands | dense jungle right up to the sand; nothing marks the border | dry grass and palms for 250 m, arch, halt, `border` entry |
| bayPavilion | alone on lawn | lantern, hide rack, fan palm; all five pavilions get a little |

`stockade`, `elderFalls` and `cape` show only leaves because the eye hung inside treetops. That is the view list's fault, and they are left out of the new one.
Good, leave alone: the canopy, the falls, the stone ring, the timber bridge, the reed water, the stockade.

## What the plan changes
- **Ground:** duller base; nine new patches: the desert road, three towns, five clearings (`thin` 0.35 to 0.4).
- **Trees:** `blossom` 0, a swap list (firs to broad leaf, bamboo to fan palm). `wayside: "green"`.
- **Houses:** `homesWilds` in all three towns and on the farms, `mud` 0.25 to 0.4. The five stilt houses on the reed water stay.
- **Arch:** this land has **one** road out. A `stockadeGate` stands on it at (7722, -3965). The three gates of Redcord Watch stay.
- **Halt:** `haltMirage`, added last in `places`.
- **Paths:** `grade` 0.24 for the Last Red Cord (was 33%), the idol (28%), and the north, gorge and cape pavilions (24 to 29%). **Unproven:** the builder may find no gentler way.
- **The seat before the Elder** stands at (9597, -5033), across the road, in a wood, and sees 41 m. The Elder is 200 m away. It now looks for open ground by (9580, -5150). **Unproven:** which way it will face.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-southernWilds/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** The thatch is the weathered `#a98f52`.

## Other recorded faults
- Paths: 136 place ways and 112 roads, 0 cut short. **Clean; keep it so.**
- **One porter has no way home**, (8796, -4055), on the desert road: no door within 480 m. The plan does not cure it; if the new farms do not, it is the people rule in the builder.
- One camera spot touches a cabin at (9065, -4911). The new houses change it.
- Stand-offs: the Elder 22.5 m, the hoard 20.5 m, Antler-Crown 18.5 m, the Watcher's Platform 14.5 m. The hoard needs its place in the roots set in code (`FoothillsSites.Secrets`).
- The seat under the beach palms sees only 30 m. The name asks for palms, not a view, so left alone.
- Rain cover is thin, a roof every 100 m on average. One halt does not change that.
- "The old amber pits" are a name with no mine. Already settled as no underground content (`CAVES-AUDIT.md`).

## Side stories
Typed in `stories-13-16.patch` (2026-12-21, compiles, not played): `watchersBook`, `tamerSouth`, `faceOnIdol`, `elderGiven`. What each one waits on is in `stories-13-16.md`.

| Story | State |
| --- | --- |
| The Watcher's Book | **Not ready as written.** Two faults. `read` asks 6 m from the middle of the tree, but one stands 14.5 m out: use `within = 17f`. And the tree (8230, -4650) is **west** of Redcord Watch, not "east of here". Look for the book on the deck too. |
| The Tamer Who Came South | **Ready to type.** The box is at (8378, -6787) by the water, the seat in the reeds at (7943, -6433). |
| The Face on the Idol | **Ready with one word changed.** The stag-bear idol has antlers; no meat is modelled. The plan puts baskets and jars at its feet, so say "Fresh meat in the baskets at its feet." Its distances work: 6 m against 12, and 18.5 m against a beat measured from where one stands. |
| What the Elder Is Given | **Ready with this plan**, once the seat is seen to face the Elder. Not ready on today's land. |

Owner questions: none that block this land. The game's own hint for the platform says "East, the oldest tree the hunters will not cut". **My recommendation: change only the story line to "west of here" now, and the hint with it if the owner agrees,** since the hint is shared with the web game.

## Check after the dry run
- The arch and halt on the desert road; the way in is clear of trees.
- From the harbour road at (9600, -5080) the Elder is seen, trunk and all.
- The stockade still closes, and its three gates open on their roads.
- Gathering spots number the same; the clearings may have moved one or two.

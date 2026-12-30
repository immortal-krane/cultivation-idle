# 8 Mirage Sands: ready to build, 2026-12-21

> **BUILT 2026-12-22, session 22.** What it is now: `../regions/08-mirageSands.md`, top. The rest of this sheet is the plan as it was before the build; do not follow it again.

Plan: `plans/mirageSands.json` (today's plan, edited). Views: `views/mirageSands.txt`, 45.
**Not built or seen in the game. The dry run was done, with today's code and this plan**, in a private copy. Marks: **seen** = in a picture, **read** = from a report or code, **dry run** = the builder's own layout without Unity, **unproven** = needs the build.
**Checked in the dry run:** whole outlines of all 422 buildings and structures against each other, the roads and the water: 0 overlaps, 0 on a road, only the ferry pier, which belongs there, in water. Everything set round a place finds room. Every model is in the kit or the house set.
`shared-homes`, `border-country`, `small-fixes` and `stories` are **already in the project** (uncommitted until Ember is done). Do not apply them again. The plan now has its `border` entry and its grove trees.

## Run it, in this order
Lands 6, 7 and 8 are one group with one join and one pack: see `SCHEDULE.md`. The commands below are for this land's share.
**First of all**, once for all lands: the two-line fix to `batch/harness/ready.py` in `SCHEDULE.md`. Without it steps 3 and 4 stop with "not whole in the kit".

From the repo root (Git Bash):
```bash
python art/blender/landhomes/install.py mirageSands
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --factory-startup --python C:/Users/keife/Project/cultivation-idle/art/blender/steamkit/build.py -- --set dunes
cp unity/out/handover/world-overhaul/prep/views/mirageSands.txt unity/out/handover/batch/views/mirageSands.txt
```
1. **House set.** Copies 41 models and `steamKit_homesMirage.png` into `art/models/steam/kit/`, `homesMirage.json` into its `sets/`, and joins `kit.json`. Must print `joined steamKit_homesMirage 41 models`. A set that is not whole is refused and nothing is copied.
2. **Kit export.** **By hand, the Blender line above**, about 10 seconds. Mirage has no bridge or stair, so `chain.py before` never rebuilds its set ("dunes no long pieces: nothing to build"), and the redrawn red rocks would stay out without a word. It writes the `dunes` set's `.glb` files, `steamKit_dunes` and their rows in `kit.json`. Check that `redCragA.glb` in `art/models/steam/kit/` has today's date.

From `unity/out/handover`:
```bash
python batch/spans.py work mirageSands --force
mkdir -p ../overhaul/x-mirageSands && cp batch/run-now/unity/out/mirageSands.json ../overhaul/x-mirageSands/dry0.json
cp world-overhaul/prep/plans/mirageSands.json ../../AscendantDaoSteam/Assets/World/Regions/mirageSands.json
python batch/spans.py work mirageSands --force
```
3. **Two dry runs**, today's plan and the new one, about 1 GB each. The second must say:
   - `a gate over` once, as today: the borders here have columns, not arches. 95 fenced yards, 69 fields, 13 farmsteads.
   - `the fourth well: 6631 E, -3731 N` instead of `no room for the fourth well`, and `nineWell: 9`.
   - Five lines `the columns where the road leaves for ...`, and `sandColumns: 9`.
   - `hmMirageBarn: 18`, `hmMirageShed: 15`, `thatched, log and stone houses: 116`. Shop fronts: Ninewells 4, Palm Gate, Glasswind and Green Edge 1 each.
   - Paths: Half-Buried Gate 324 m at 22% (was 27%), Saltferry yard 23% (was 29%), coast pagoda 110 m at 24% (was 29%), carriers' shade 50 m at 3%.
   - Kept places: 2 fish, 10 herb, 1 hidden, 2 hunt, 1 king, 1 lair, 3 land, 3 landmark, 8 meeting, 11 ore, 6 seat, 3 secret, 12 shelter, 3 wood: the same counts.
   - 17 of the 66 move: 10 shelters, two ore spots, the bank under the palms (210 m), two plots for sale (239 and 534 m), two seats by 5 and 11 m. The plan holds those seats with `within: 12`; without it the man who followed the second oasis moved 1.9 km.
4. **Before, build, after**, for the group:
```bash
python batch/chain.py before frostpeak,kunlun,mirageSands
```
Then the text of `batch/chain/unity-frostpeak-kunlun-mirageSands.cs` as ONE `execute_code` call (codedom, safety_checks false), and straight after, in the background:
```bash
python batch/chain.py after frostpeak,kunlun,mirageSands
```
5. **Folk, hunts, den, caves**, with Unity idle: `bash unity/out/overhaul/base8/run.sh <run name>` from the repo root. Then the stories: `python stories/story-check.py <run name> mirageSands` from `unity/out/handover`.

## Checks
| Check | Last build | Must hold now |
| --- | --- | --- |
| village | 174 people at Ninewells, 1 walks into something, 0 off the ground | no more than that |
| way | 3 people touch a thing | fewer |
| place | 140 ways, 1 cut short: the lake walk, 2.7 m short at 6516 E, -3511 N | the lake walk may still fail: known; nothing new |
| road | 112 ways, 2 cut short: both ways of the Glasswind back street, at a prop, 6027 E, -2278 N | 0; the houses there all change. If it still fails, find the prop |
| camera | 0.0% blocked | under 0.5% |
| border | 386 edges, 0 over 2 cm | the same |
| kept places in the game | 0 wrong of 66 | 0 wrong of 66 |
| walks | - | clear both ways |

## Pictures and what each must show
Look at these before any others. Compare with the old sets named under Faults.

| Views | Must show |
| --- | --- |
| `town-air`, `arrive`, `bazaar-…`, `lamp-…` | mud-brick cottages among the old shops, swept sand between them. Do the tiled town houses beside them look wrong? |
| `palm-…`, `pot-…`, `glass-…`, `salt-…`, `green-…` and their air views | mud-brick in every village, each with its own ground; no thatch, bamboo, green pines or lawn |
| `window`, `dunes` | **red rock in uneven leaning beds, no bricks, no slit of sky**; no flowers or ferns on sand |
| `buriedCourt` | its cliff changed with the red rocks: same look, no hole |
| `b-ember`, `-coast`, `-field`, `-wilds`, `-jungle` and their `-back` | old columns beside the road, **not on it** (20 m long); a halt; scrub toward the southern lands |
| `dial`, `tomb`, `halfGate`, `watcher`, `caravan` | stones, jars and dead trees round each. The Watcher still lies on her back: known |
| `well1`, `shade`, `yard`, `columns` | jars and benches on the ground, none on a road |
| `pagoda`, `ridgePagoda`, `wide` | no pink, palms instead of banyans |

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-mirageSands/mirageSands--sheet0..4.jpg`, 2026-12-18 08:04. They may be older than the current build: take the `before` set first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| crag1, crag2, windowRock | red rocks are round brick towers in stripes; crag2 shows a gap of sky through the middle | **redrawn in Blender 2026-12-21**, see below; they come with `--set dunes` |
| town, arrive, palmgate, saltferry | white plaster and dark tile houses in rows on bright lawn | mud-brick cottages, swept sand between houses |
| pottersShade, greenEdge | Azure farm villages: thatch, bamboo, lawn | `homesMirage`, red clay ground at Potters' Shade, dry worked earth at Green Edge |
| glasswind | stone houses, green pines and bamboo on sand; bright green fields | `homesMirage`, no pines or bamboo, millet or fallow fields |
| nearly every picture | pink blossom in the desert | no blossom; date palms |
| dunes, redRocks | scrub sprinkled evenly over every dune | far fewer trees on the dunes, mostly dead ones and palms |
| crag1, windowRock, halfBuriedGate, queensWatcher | flowers and ferns growing on sand | `woods.bare` 0.1: nothing soft grows where the ground is that bare |
| courtFace, kingsDial, windowRock | lone green banyans on sand | planted ones become palms, and so do wild ones on low open ground (`woods.lone`, `woods.grove`) |
| to-emberWastes, -coast, -venomJungle, -jungle, -southernWilds | nothing marks a border; the three southern ones are lawn | old columns and a halt on each |
| `overhaul/w1/before/w-border-mirage-air.png` (21 Dec 18:27, from the Ember side) | plain sand, one maple, yellow flowers | the Ember side now has its own arch; this side gets columns 109 m from the line |
| kingsDial, tombMouth, halfBuriedGate, windowRock | each stands alone on bare sand | stones, dead trees, jars, benches, waystones |
| queensWatcher | she lies on her back | **not cured**: a new model, the owner's call |

Good, leave alone: the lake, the island pagoda, the shape of the dunes, the Buried Court, the dial and the gate themselves.

## What the plan changes
- **Towns:** `homesMirage` in all six and on the farms. Ninewells has `keep: "market"`: its shops and town houses stay, its cottages change. 140 houses from 11 models alone would be a new grid of copies. **The grid of streets itself does not change.**
- **Ground:** six town patches of sand and clay, a duller oasis and southern strip, and thinner dunes.
- **Trees:** `woods.blossom` 0, bamboo off, and pines, banyans and maples that were planted become date palms.
- **Borders:** five halts at old columns (`haltEmber`, `haltCoast`, `haltField`, `haltWilds`, `haltJungle`). The kit has **no arch in this land's own stone**. I used its columns rather than Red Dust's red arch, so the two lands do not look alike. A sand-coloured arch would be a small Blender job later.
- **Wayside:** `"dry"`: water jars, benches, stones, carts, no flowers.
- **Dressing:** 25 lone places: the great ruins, both caravan yards, both shades, the pagoda and the wells.
- **The fourth well** had no room within 44 m (read). It now looks 90 m round, and finds one in the dry run.

## The red rocks: redrawn, 2026-12-21
Done in `art/blender/steamkit/dunes.py` and looked at in Blender (`structures/changed.jpg`), not in Unity. Names, sizes and walls are as they were. The Buried Court's cliff changed with them. What was asked:
In `art/blender/steamkit/dunes.py`, `_beds()` paints two of the three beds with `P.stone(...)`, which draws blocks and joints: that is the brick. Each bed is also a straight-sided ring, which makes the drum.
- Paint them with `P.flat(..., depth=0.3)` like the top bed.
- In `_crag()`, let the edge differ from bed to bed, lean the beds a little, let each one overlap the next by 0.3 m (closes the gap in crag2), and break the flat top.
- Keep the names `redCragA`, `redCragB`, `redCragC`, `rockWindow` and their sizes, so the plan and the walls stay right.
- The Buried Court's cliff uses the same code and changes too. Look at it as well.

## Paths and people
- Gentler `grade`, 0.22, for the Half-Buried Gate, the Saltferry yard and the coast pagoda. All find their way in the dry run.
- The carriers' shade is held near its old spot: a new house pushed it 29 m, with its path through that house.
- **Not in the plan, needs measuring in the editor:** the lake walk stops 2.7 m short at 6516 E, -3511 N. The Glasswind back street is blocked at its first step by a prop at 6027 E, -2278 N. Its houses and yard things all change, so the prop may go by itself. Look in the way check first.
- The merchant at 6615 E, -3835 N and the porter at 6166 E, -2762 N (no door within 480 m): people are dealt out afresh. Check the report for new ones.

## Side stories
- **Ready:** `sameWell`. `noonTomb`: the lair has the id `terror_mirageSands`, as the story asks (dry run).
- `facesOasis`: ready. Its `lintel` beat already asks within 13 m (read).
- **Owner's question:** should the Queen's Watcher stand, as her lore says? My recommendation: later, as already answered in decision 17. No story here needs it.

## Hidden finds of its own: made, 2026-12-22
`sandBones`, `sandChest`, `sandUrn` each have their own model, whole and searched. Put in once for all lands before this one is built, as `finds.md` says; without it the old five pieces stay and nothing breaks.

## Unproven
Everything in Unity. Most of all: mud-brick beside the tiled town houses at Ninewells, whether the thinner dunes look empty, and the border planting (the dry run has no plants).

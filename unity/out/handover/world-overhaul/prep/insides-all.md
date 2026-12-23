# An inside for every building

**The owner, 2026-12-22, evening:** "ive opened blender. use blender to create the insides", then "also i want to create the insides for every building, no matter the size also the larger ones can have hallways and anything else."

`insides.md` counted houses, shops and inns, where 4,382 of 4,523 are open already. The landmarks were never in that count. This is the list of them, taken from the kit's own file and the land plans, not yet from walking each one. A building may be struck off when its drawing shows it is open already.

## Who, state and verdict

Kept by `cleanup-1-4`, who reviews and draws none of them. State: not started, drawn, built in a copy, in the kit. Verdict: `cleared` or `not cleared`, with the reasons in `REVIEW-FINAL-ROUND.md`.

| Building | Who | State | Verdict |
| --- | --- | --- | --- |
| `countryStore` (granary) | structures | built in a copy (`art/blender/out/_insides/out`) | **cleared** |
| `restaurant` | structures | built in the same copy, mends 14 and 15 in (`6ab24e13`) | **cleared** |
| shared hallway, stair and floor parts | structures | drawn (`insides/insides.py`, "The shared parts" below) | |
| `furnacePalace` (the pattern for the rest) | structures | built in a copy, pictures in `structures/furnacePalace-inside.jpg` (2026-12-22, 21:59, with the review's mends and the new ceilings) | **cleared for the kit** (`REVIEW-INSIDES.md`, 14), once the door code is in and tried **Its new stair seen: still cleared** (`REVIEW-INSIDES.md`, 17) **Stair opening made longer: still cleared** (`REVIEW-INSIDES.md`, 19) |
| `crossTower` | structures | built in a copy, pictures in `structures/crossTower-inside.jpg` (2026-12-22, 21:59, with the review's mends and the new ceilings) | **cleared for the kit** (`REVIEW-INSIDES.md`, 14), once the door code is in and tried **Pictured again: still cleared** (`REVIEW-INSIDES.md`, 17) |
| table of kept places and story spots inside each building (`insides-what-stands-there.md`) | prep-code | done | |
| door code for great buildings (`faults/insides-great.patch`) | prep-code | drafted | **cleared on paper** (`cde4540a`; `REVIEW-INSIDES.md`, 5); not compiled |
| `sunPagoda`, `buriedCourt` | lands-6-8 | drafted (`0f55991e`, `30e886a5`; the review's mends `8b4846ea`), pictures with stand-ins only | draft **cleared to build in Blender** (`REVIEW-INSIDES.md`, 7) after small mends **`buriedCourt`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 16) **`sunPagoda`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 17) **Stair opening made longer (`sunPagoda`): still cleared** (`REVIEW-INSIDES.md`, 20) |
| `caravanserai` | lands-6-8 | drafted (`0f55991e`, `30e886a5`; the review's mends `8b4846ea`), pictures with stand-ins only | draft **cleared to build in Blender** (`REVIEW-INSIDES.md`, 7) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| `bellTemple` | lands-6-8 | drafted (`0f55991e`, `30e886a5`), pictures with stand-ins only | draft **cleared to build in Blender** (`REVIEW-INSIDES.md`, 7) **Built in a copy, pictures seen: cleared for the kit, with B2 and not before** (`REVIEW-INSIDES.md`, 16) |
| `peakPagoda` | lands-6-8 | drafted (`0f55991e`, `30e886a5`; the review's mends `8b4846ea`), pictures with stand-ins only | draft **cleared to build in Blender** (`REVIEW-INSIDES.md`, 7) after small mends **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 17) |
| `pearlPalace`, `diversHouse`, `motherTree`, `perchA`, `perchB` | lands-9-12 | drafted, tried on paper | **may be built in Blender in a copy** after two small mends (`REVIEW-INSIDES.md`, 9); the trees need `tree-rails.patch` **`diversHouse`, `motherTree`, `perchA`, `perchB`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 16) **`pearlPalace`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 17) **Stair opening made longer (`pearlPalace`): still cleared** (`REVIEW-INSIDES.md`, 19) |
| `pirateHulk`, `tideTower`, `seawardGate`, `stiltHouseA`, `stiltHouseB`, `reedHut`, `junk`, `junkRed`, `junkReefed` | lands-9-12 | drafted, tried on paper (`insides/plans-9-12.md`, last part) | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 10); the hulk too: its hall now fits inside the ship **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| `saltTower`, `brideShrine` | lands-9-12 | **left open, nobody draws them**: one walks into both already, and a terror is fought on their middle. Anything more in there would be in the way | |
| `reedmoorPavilion` | prep-code | drafted, tried on paper, nobody shut out. A stair in the closed middle up to a moot room, a second one to a lamp room | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 12). The mends of both readers are in and walked again on paper: the boards are shortened over the stair, the lamp room has no beams, jars fill the low corner, the long flight has more height at its foot **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 17) **Stair opening made longer: still cleared** (`REVIEW-INSIDES.md`, 20) |
| `customsHouse` | prep-code | drafted, tried on paper, nobody shut out. The counting room was open already; the roofed corner is boarded off as the clerk's office | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 12) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| `campPavilion`, `campTentRed`, `campTentPlain` | prep-code | drafted, tried on paper, nobody shut out. The flap over the tents' door is lifted in the open model only | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 12); the tents' lamps are hung higher **`campTentRed`, `campTentPlain`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 16) **`campPavilion`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 17) |
| `cityWallTower`, `cityCornerTower`, `redCornerTower` | prep-code | drafted, tried on paper, nobody shut out. A watch house on the deck. Only a flier gets there, as today | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 12); their lamp is moved **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| `waterMill`, `canalMill` | prep-code | drafted, tried on paper, nobody shut out. The gears by the wheel, a stair, the stones and the miller's bed above. One inside for both; `canalMill` needs `mill-in-canal.patch` first, so Willowmere is rebuilt once | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 12); their lamps are moved **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) **Stair opening runs to the front wall: still cleared** (`REVIEW-INSIDES.md`, 22) |
| **Struck off:** `silentMill` | | `canalMill` takes its place in Willowmere | |
| **Struck off:** `tollFort`'s towers, `stockadeTower`, `watchTower` | | open lookouts without walls: there is no inside to shut | |
| **Struck off:** `campTentA`, `campTentB` | | 2.0 m high at the ridge: too low to stand in | |
| **Struck off:** `redWallTower` | | stands nowhere | |
| **Struck off:** the upper floor of the two corner towers | | 2.4 m high before it has a ceiling, and no room for a stair | |
| the five houses of Cloudrest | prep-code | worked out on paper (`insides-cloudrest-five.md`): all five can be opened. For the land's next rebuild, not this round | the note is sound (`REVIEW-INSIDES.md`, 12). **Drafted (`faults/cloudrest-five.patch`) and cleared for B2** (`REVIEW-INSIDES.md`, 18) |
| `lampHall` | lands-6-8 | drafted (`8b4846ea`), tried on paper, nobody shut out. Workshop, counter, store and kitchen below; the drying loft and three beds above. It stands in water, so `try.sh` says LOOK | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 13); mends in (`c386de91`) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| `lakePagoda` | lands-6-8 | drafted (`8b4846ea`), tried on paper, nobody shut out. The hall stays open; a stair in its back corner goes up to one room over the water, open to the top storey. No third floor: 3.4 m wide, and its stair would fill the room below. `try.sh` says a floor lies across a stair: that is the ceiling of the light well | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 13) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 17) **Stair turns lower down: still cleared; the way into the room is narrow, walk it in the pack** (`REVIEW-INSIDES.md`, 23) |
| `drumTower` | lands-6-8 | drafted (`8b4846ea`), tried on paper, nobody shut out. The hall stays open; a stair round the great drum up to the room of the watch | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 13) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 17) **Stair opening made longer: still cleared** (`REVIEW-INSIDES.md`, 20) |
| `wardBellTower` | lands-6-8 | drafted (`8b4846ea`), tried on paper, nobody shut out. The ward's office, and over it the ringer's room with the rope; one looks up at the bell. The belfry itself stays out of reach | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 13) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 17) |
| `cityGateGrand`, `redGate` | lands-6-8 | drafted (`8b4846ea`), tried on paper, nobody shut out. One inside for both, in grey stone and in brick. Door on the city's side of the right bastion; guardroom, barracks, arsenal, the hall over the arch, and a door out on the top of the wall. **New for the game: one can stand on a gate without flying.** Boxes 1.6 m high at the parapets stop one there | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 13); mends in (`c386de91`) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| `cinderGate` | lands-6-8 | drafted (`8b4846ea`), tried on paper, nobody shut out. A winding stair in the LEFT tower (a town house stands in a right one) and the gallery over the road. Door at the back | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 13); mends in (`c386de91`) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 17) |
| `cliffHermitage` | lands-6-8 | drafted (`8b4846ea`), tried on paper, nobody shut out. One room | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 13) **Built in a copy, pictures seen: cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| The caverns of Kunlun, the Battlefield and the Soul Valley (`caverns-kit.patch`) | structures | built in a copy, pictures seen | **cleared for the kit** (`REVIEW-INSIDES.md`, 16) |
| **Struck off:** `wardShrine` | | an open pavilion: one walks in between its posts already, up to the altar | |
| **Struck off:** `resRichB`, `resPoorD` | | they stand nowhere: `FoothillsKits.cs` leaves out any house without an open twin. Giving them one would put them in the draw and move every city's houses at its next build | |
| `bloodHall`, `bloodTower` | structures | drawn on paper; the owner said yes on 2026-12-22 ("Yes, them too"). They go into the kit with `reedmoorPavilion` and Blackwind's granaries, so that the marsh is built once | **may be built in Blender in a copy** (`REVIEW-INSIDES.md`, 11); the pavilion's lamp is moved, its low corner filled **`bloodHall`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 16) **`bloodTower`: built in a copy, pictures seen, cleared for the kit** (`REVIEW-INSIDES.md`, 17) **Stair opening made longer: still cleared** (`REVIEW-INSIDES.md`, 19) **`bloodTower`: its first corner lower (`8e0f50ac`), cleared; walk to the horn by hand in the pack** (`REVIEW-INSIDES.md`, 21) |

## The shared parts
**All 40 insides, the three caverns and the buried court are built in a copy (2026-12-23).** One sheet of pictures each in `structures/insides/`; what the review says is in the table above. Two changes to the shared part since: a stair that starts on a landing has a sloped underside (give `landing` first, then the flight), and no stump of beam under 0.5 m stays beside an opening. A colour that is not on the shared sheet lays the whole sheet out afresh, so `try.sh` must say `none` for every room.

Written by `structures`. The code is `insides/insides.py`; the pattern to copy is `insides/in_furnacePalace.py`. Built in Blender in a copy with the Furnace Palace and the Cross Tower: the closed models and the colour sheets come out the same, byte for byte, as without it. Not tried in Unity.

**One building, one new file:** `prep/insides/in_<name>.py`, with `HOUSE = House(...)`. It is found by its name, so nobody edits another file. The closed building is drawn by its own recipe and your rooms are **cut out of it**, so the outside, the footprint and the far shape cannot change. `insides-parts.patch` (after `insides-kit` and `restaurant-kit`) is the only change to the shared kit code. What comes out is what `insides-great.patch` reads.

**Try it without Blender,** so nobody waits for a turn: `sh unity/out/handover/world-overhaul/prep/insides/try.sh <name>` in Git Bash. It counts triangles, people and lamps, finds colours that are not on the sheet and old floors left lying across a stair, and walks from the ground outside through the door to every place and corner, up and down the stairs. A corner nobody can get to is reported with its position. Add `look` for plain pictures from the views in `<name>.views.json`.

| Part | What it does |
| --- | --- |
| `wing(use, entry, hours)` | Begins a wing, a room model of its own. Two to four in a palace. Only one with a door outside has no `entry` |
| `way_in(x, y, z, w, h, face, step, leaf)` | A door outside, on any side. Call it before the `space` it opens into |
| `space(x0, x1, y0, y1, z0, z1, ...)` | A hollow with its walls, floor and ceiling. `wells`: openings in its floor. `shafts`: in its ceiling |
| `shaft(...)` | A stair's way through a floor or the loft between two storeys, boarded on its sides |
| `slab(..., holes)` | A floor to stand on, wherever the closed building is empty below |
| `stairs(axis, lane, start, end, z0, z1, rails)`, `landing`, `rail`, `rails_round` | Straight flights along x or y; two and a landing make a turn. Rails stop you |
| `wall_x`, `wall_y`, `leaf` | Inner walls with doorways, and a door standing open against a wall |
| `hallway(x0, x1, y0, y1, z0, z1)` | Runner, beams and lamps down a passage. Its walls are yours |
| `roof_end`, `storey_windows` | A storey's height and windows from the recipe's own numbers |
| `HOUSE.mend` | Puts right what is wrong on the closed model's way in, in the open one only. See `meet` in the palace |
| `HOUSE.apart` | For `try.sh` only: why nobody can walk to it from the ground. The game does not read it; there it is `cutOff` with `cutOffReach` in the land's plan (`insides-great-kit.md`) |
| An inn | `kind` is not in the shared house yet: copy the small `Inn` class from `in_caravanserai.py` |
| `shaft_round([(x0, x1, y0, y1), ...], z0, z1)` | A stairwell that turns: openings that touch, cut and boarded round the outside of them all |

Then `furnish`, one function a wing, puts in what `furniture.py` and `sectpieces.py` have.

**Limits**

| | |
| --- | --- |
| Stairs | 38 degrees at most (the walker's limit is 40): 1.28 m along for each metre up. 1.1 m wide or more, 1.5 is better. Steeper is refused |
| Headroom | 2.1 m everywhere one walks, under stairs and beams too. Above a flight, the opening begins 2.7 m before the top end, and 1.3 m more for each metre the floor or loft is thick. A low hut's outside door may be 1.95 |
| Open door leaves | They stand inward, each half as wide as the door (a `single` one the whole width). A `way` turns only 0.4 m past their tips; `try.sh` says WRONG where it does not |
| People's ways | 0.39 m clear of pillars and walls; `try.sh` says WRONG where one passes nearer |
| Under a stair | Solid until 2.1 m, and boarded in just as far: put nothing there |
| A lamp's height | Its light hangs `0.35 * drop + 0.45` under the `top` you give: keep it 2.1 m over the floor where one walks, or hang it over a table |
| Ceiling over a stair | Where its opening is bigger than the well in the floor above, draw that floor's underside yourself: `boards(r, rect, z, holes, beams=False)` |
| Doorways and hallways | Doorway 1.2 m wide, 2.2 m high. Hallway 2 m between its walls. Round furniture 0.9 m |
| Wall | Rooms begin 0.2 to 0.26 m inside the outer face, `House(wall=...)`. A thicker wall at one door: `way_in(wall=...)` |
| Ceiling | 0.4 m under the top of the storey's wall, or it lies in one plane with the roof's own timbers and flickers |
| Triangles | 35,000 a wing, 60,000 a building. The palace is 45,700 in three wings, the Cross Tower 53,000 |
| Lamps and people | 16 lamps and 12 people with a `look` in a wing. At least one place a wing with a `way` from its door or entry |
| Colours | Rooms wear the shared sheet only. **Never run the closed building's recipe or its colours from a room**: they are on its land's own sheet |

**It does not do** round or sloping walls (line them yourself, or draw a square room in a round tower), nor cut a recipe's own slopes out of what stops you: keep rooms clear of the building's outside stairs.

**Putting a cleared building in the kit** (not for the last round)
1. Apply `insides-kit`, `restaurant-kit`, `insides-parts`. Copy `insides/insides.py` and the cleared `insides/in_*.py` into `art/blender/steamkit/`. Leave out the files that are not cleared: every one that lies there is built.
2. Build the shared kit, then the set of each building (`--set ember`, `--set redland`). The log must say `SHEET kept as it was`. The open building is a guest on its set's sheet: it moves no colour.
   `motherTree`, `perchA` and `perchB` also need `faults/tree-rails.patch` (`try.sh` puts it in by itself).
   The buried court is a cavern in a set of its own: `SETS['court'] = ()` in `build.py`, then `--set court`; on paper `insides/try_court.sh`.
3. `insides-great.patch` goes in Unity before its models do: today's game picks up any `<name>Open` it finds, and one without the doors it expects stops the build. Then the kit is packed, the land rebuilt, and "Check the insides" run.

**Seen from inside in Blender:** `insides/inside_look.py`, with the same views as `try.sh ... look`.

## Order

Sizes are the whole model's outside in metres, with steps and terraces. The walls stand further in.

**1. Being built now:** the raised granary (135 of them) and Ember's restaurant.

**2. Great buildings: hallways, several rooms, upper floors**

| Building | Land | Size | What it could hold (to be drawn) |
| --- | --- | --- | --- |
| `furnacePalace` | Ember | 46 x 44, 28 high | entrance hall, corridors round it, a furnace room, throne room above |
| `pearlPalace` | Thousand Isles | 44 x 34 | audience hall, side corridors, pearl vault, private rooms |
| `crossTower` | Red Dust | 32 x 32, 29 high | round hall, a stair up, map room of the six roads |
| `bellTemple` | Frostpeak | 34 x 46 | prayer hall, bell keepers' cells. The bell's terrace stays as it is |
| `buriedCourt` | Mirage | 68 x 50 | a passage into the rock behind the temple's face, with chambers |
| `lampHall` | Ghostlight | 22 x 16, two floors | workshop below, drying loft and store above |
| `reedmoorPavilion` | Blackwind | 26 x 24 | the closed floor over the open hall |
| `customsHouse` | Red Dust | 19 x 13 | counting room, cells, store: partly fallen in |
| `sunPagoda` | Mirage | 18 x 20, 20 high | shrine and a stair up |
| `caravanserai` | Mirage, Red Dust | 30 x 26 | guest rooms along the yard |

**3. Middle-sized:** `diversHouse`, `artifactForge`, `peakPagoda` (four lands), `lakePagoda`, `saltTower`, `tideTower`, `seawardGate`, `brideShrine`, `emptyArmoury`, `ruinedYamen`, `campPavilion`, `pirateHulk`, the halls in the trees (`motherTree`, `perchA`, `perchB`), `cityGateGrand` and `redGate` (the room over the gate), `cinderGate`, `drumTower`, `wardBellTower`.

What stands where a wall, door or floor would come: `insides-what-stands-there.md`. `artifactForge`, `emptyArmoury` and `ruinedYamen` are walked into already (an open shed, and two ruins open to the sky), so nobody draws them unless the owner wants more in them. `saltTower` and `brideShrine` hold a terror on the middle: no solid ceiling or upper floor there.

**4. Small:** `resRichB` and `resPoorD` (houses with no open twin), `reedHut`, `stiltHouseA`, `stiltHouseB`, the two mills, `cliffHermitage`, `wardShrine`, the camp tents, wall and corner towers, `tollFort`'s towers, `stockadeTower`, `watchTower`, a junk's cabin.

**5. The five shut houses of Cloudrest:** their rooms exist. A neighbour or a cliff is against the door, so the plan has to move, not the model.

**No inside to make:** bridges, stairs, walls, arches, wells, stones, trees. Open sheds, barns and pavilions are walked into already. Ruins with no roof stay open to the sky.

## Places nobody can walk away from
Marked `cutOff` in the land's plan (`insides-great-kit.md`). Each is finished only when somebody has looked at it.

| Place | Land | Why | `cutOffReach` | Looked at |
| --- | --- | --- | --- | --- |
| `diversHouse2`, the drying house | Thousand Isles | No walk to it: its deck stands alone in the water, and one flies there | 7.5 m, the front edge of its deck | no |
| `farPagoda0`, `farPagoda2`, `farPagoda4` | Cloudpiercer | No bridge to it; one flies there | still to be measured | no |

## Answered by the owner
- The Blood Moon halls (`bloodHall`, `bloodTower`). On 2026-12-19 the owner left them without rooms on purpose. Asked again on 2026-12-22, they said "Yes, them too".

## How each is made
1. The room goes in the kit as `<name>Open` and `<name>Room0`, as the teahouse, granary and restaurant do. The closed model must come out unchanged.
2. Built in a private copy (`art/blender/out/_insides`), looked at, then reviewed by a session that did not draw it.
3. The city, gate and landmark builders place some of these without `OpenBuilding`. Each needs its door hooked up in Unity, and a check that a kept place, a story spot or a person does not stand where a wall or door now is.
4. The real kit is built and the lands rebuilt only when the owner is done playing.

These do not hold up the final round. They follow it, or join it one by one if they are cleared before the kit is built.

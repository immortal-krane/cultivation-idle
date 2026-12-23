# Great insides: what the kit must give, and what the code then does

Goes with `faults/insides-great.patch` (`faults/faults.md`, section 45) and `insides-what-stands-there.md`. **A draft: not compiled, not run.** Never for the last round.

## The switch
A building is a great one only if its open model's sockets have **`insides`**. Without that, everything goes through the old code, unchanged.

```python
('land', 'pearlPalaceOpen', w, d, floors, 2, {...})      # sockets:
{'insides': [
   {'room': 0, 'use': 'hall', 'from': 6, 'until': 21,
    'doors': [{'x': 0, 'y': -7.1, 'z': 1.8, 'w': 2.8, 'h': 3.2, 'face': 0, 'step': 2.0}],
    'within': [{'x0': -5, 'y0': -7, 'z0': 1.8, 'x1': 5, 'y1': 7, 'z1': 6.8},      # the hall
               {'x0': -9, 'y0': 4.5, 'z0': 1.8, 'x1': -4.8, 'y1': 7, 'z1': 5.0}]}, # the hallway off it
   {'room': 1, 'use': 'quarters', 'joined': True,
    'entry': {'x': -9, 'y': 5.7, 'z': 1.8},
    'within': [{...}]}],
 'cols': [...], 'roofTop': ...}
```
The numbers are only an example. Each inside is a room model `<name>Room<n>`, of kind `room`, as today.

## Each part
| Field | What it is |
| --- | --- |
| `room` | The number of its room model |
| `within` | Boxes from wall to wall, floor to ceiling. **Let two boxes overlap by about 0.3 m where one walks from one to the next.** Upper floors: one tall box, or a box each |
| `doors` | Ways in from **outside**. `x, y, z`: the middle of the sill, on the outer face of the wall. `w`, `h`: the opening |
| `face` | Which way the door opens out: 0 front (minus y), 90 the +x side, 180 the back, 270 the -x side |
| `step` | How far out one can stand before it. On a terrace: before the terrace ends. 1.8 if left out |
| `leaf` | Nothing: a pair of hall doors. `single`: one leaf. `none`: an opening nothing shuts (a tent, a cave). **A `single` leaf hangs on the left, seen from outside, and opens inward.** In the drawing its hinge is at the -x end of a door with `face` 0, the -y end at 90, the +x end at 180, the +y end at 270. Open, it stands 84 degrees in: it reaches the door's width plus 0.1 m into the room and leans a tenth of that width into the opening. The right side is free |
| `from`, `until` | Its hours. Left out: always open |
| `joined`, `entry` | A wing with no door outside, and where the hallway comes into it |
| `use` | As for the sect's halls: `hall`, `office`, `quarters`, `guard`, `study`... `kind: 'inn'` for guest rooms |

**Where nobody can walk away from a door,** that is said of the one place, not of the model: `"cutOff": "no bridge to it", "cutOffReach": 7.5` in its entry in the land's plan (`places` or `posts`). `cutOffReach` is how far from its middle, in metres, one must still get: the edge of its deck or rock. Less than that, or no `cutOffReach`, is WRONG. The inside check counts these in its first line, names each and takes its picture. List each in `insides-all.md` with its reason; it is finished only when somebody has looked at it. Known so far: `farPagoda0`, `farPagoda2`, `farPagoda4` (Cloudpiercer), `diversHouse2` (Isles). Every place inside must still be walked to.

## Rules for the drawing
1. **The open model** holds the outer walls and everything one stands on: floors, slopes and stair rails in its `cols`. **The room models** hold the inner faces, inner walls, furniture, lamps and people's places; inner walls and furniture stop you through the room's `boxes`. `insides.py` ("The shared parts" in `insides-all.md`) does all this for you.
2. The middle model (LOD1) must be hollow inside too: the camera keeps off its walls.
3. A hallway at least 2 m wide between solid boxes, a doorway 1.2 m or more wide and 2.2 m high. **Low doors may be 1.95 m,** measured clear from the floor to the solid lintel, with no sill: the body needs 1.84. A ceiling of 2.2 m can be walked under, but the camera then sits only about 1.5 m behind the head; 2.4 m is better. Stairs as `_RAMP` boxes, as the teahouse's.
4. **One room model per wing.** Its lamps light and its people stir only when you are within 14 m of it, so split a palace into two to four wings, not one big room. **Wings joined by hallways come in, show and go together,** and the front door opens only when all of them are in: their inner walls are in the room models (`insides.py`), and one sees from wing to wing. Huts or rooms with doors of their own stand alone.
5. At most 12 people with a `look` in one wing. Only those on the door's floor walk in and out. People upstairs or in a `joined` wing are put in their places while you are not looking.
6. Every room model needs at least one place (`spots`) with a `way` from its door or entry: the check walks to every place, there and back.
7. Huts on one deck (`diversHouse`) are simply three insides, each with its own door.

## Special ones
- **`buriedCourt`:** no open model. A cavern model named **`cavernCourt`**, made as the mines' (`caverns.py`), is hooked up by itself behind the arched way: one goes in at y 11 and comes out at y 8. The solid rock begins at y 11.1. It needs the spots `arrive` and `leave`, as the mines have. Its people are the places with a `look`: `guard` for the guardian, `clerk` for the copyist (a scholar). They are there from about 6 to 8 in the morning until 18 to 21. The way's end should look dark.
- **`caravanserai`:** `kind: 'inn'`, as one inside or as three wings (left, back, right), each its own room model. A wing may have as many doors as it needs. **Each room has its own door on the gallery** (`leaf: 'single'`; `face` 90 for the left range, 0 for the back, 270 for the right; `step` 0.8, for the gallery is 1.3 m deep and a body is 0.35 to each side) and its own box in `within`. The yard, the arch and the gallery stay outside: no door there, and beasts go in and out as today. Each person's `way` starts at the door of their own room. Few lamps: one open door shows the furniture of its whole wing, and all its lamps when you are within 14 m.
- **Gates over the roads (`cinderGate`):** hooked up, same `insides`.
- **City gates, towers, perches, the hulk:** same `insides`. They needed no code of their own.
- **Boats** are set down as scenery by other code and **do not open yet.** Camp tents, the camp pavilion, the mills and the towers of the city walls do go through the door code. The three wall towers need no `cutOff` in a plan: the code knows that nobody climbs to them.

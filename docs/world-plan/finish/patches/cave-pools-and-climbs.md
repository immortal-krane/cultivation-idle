# Pools in caverns, moving water, climbing marks

`cave-pools-and-climbs.patch`: `School.Waters.cs`, `CaveWater.cs`, `Resources/CaveWater.shader`. No other patch here touches these.
`git apply --check` passes. **Not compiled, not seen.**

## What it does
- A cavern `waters` row may say `"floor": true`: the pool is laid from the height of the lowest floor within 6 m of its spot that no
  wall stands before (down to 1.6 m under it). `low` and `up` then count from that floor.
- A row whose `spot` the cavern lacks may say `"by": "<a spot it has>"`; it is laid on the lowest floor round that one.
- The three rows of today (sluiceUnderTheDyke, thirdTideCave, tideLockTomb) name spots that exist and say no `floor`: unchanged.
- The water surface in caverns drifts along at about 0.12 m/s, still with the calm camera. It drifts along each sheet's own +Z, not a
  channel drawn for it, and the ripple is faint: it may hardly show except by a lamp.

**Off:** `-highpools` (pools at their spot's height), `-deadwater` (no drift).

## Rows
| Row | State |
| --- | --- |
| E007.2a roofsBelow | No code was missing. Still wants a `waters` row (`shared/world/spots`). |
| E186.1 sunkenStream | Code for the missing spot `water` is there; still wants the row, with `swim` and `by`. The track faults of E186.1a are not touched. |
| E400.1 streetBehindTheGate | Still wants the row, e.g. spot `gate` (the cavern has it), `swim`. |
| E444.1 lung | Code is there; still wants the row, with `"floor": true`, and the tide set against `lung.in`. Which spot reaches the hollow must be tried. |
| E423.r1 | Drift is in. The longBoat's spot is not. |
| E060.r1, E098.1, E098.r1 | **Not solved, no code written.** |

Rows go in `scripts/spots-layout/<land>.json`, then lay out and `ship-spots.mjs`.

## Why the climbing marks are not solved
A mark's `up` makes the game look for a level surface at that height over the ground (else the nearest within 5 m, else the ground:
`School.About`), and one has arrived only with the feet within 1.7 m of it (`Errand.AtHeight`). The walker climbs 40 degrees at most
outdoors and has no climbing movement. The ice wall's ramp is about 60 degrees, the needle rungs are one upright box, and `iceFall` is
not placed at Winter Furs at all. So `up` on these marks would leave them out of reach, or drop them to the foot. Wanted: a climbing
movement (holds or ladders), or walkable stairs and shelves built into the pieces.

## Look at in the game
Once rows exist: does the water lie in the hollows and not over the way or through a wall (the lung, the sunken stream); is one carried
where `swim` says; the three old pools as before; the water by a lamp moves, and stands with the calm camera.

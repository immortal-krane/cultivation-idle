# stories-models.patch and model-seats.patch

Written 2026-12-21, after the owner said "Build all three". They go with three models rebuilt in Blender that day: the Fallen God's hollow
skull, the drowned town in the Pool of Lights, and the figurehead on the wreck. Pictures: `structures/models-12-13-14.jpg`.

**Order: after `stories-13-16.patch`: first `stories-models`, then `model-seats`.** One after another, not in one `--check` line (they touch the same
file as the patch before). `model-seats` also applies by itself.

**Checked:** all seven patches go on one after another and compile with Unity's own compiler, 0 errors, no new warnings, both on the code
before any patch and on the code as it stood at 22:50 on 2026-12-21 (the first four already in). **Not checked:** nothing was opened in Unity or played.

## stories-models: two side stories (63 entries before, 65 after)

| Land | Story | Changed from `QUEST-DRAFTS.md` | Look at in play |
| --- | --- | --- | --- |
| 12 | `touchNose` | reach of `night` 6 to 14 m: it is measured from the wreck's middle, and the divers' stage is 12 m from it. The shore is 21 m off, too far to answer | how one gets to the stage: see below |
| 13 | `faceLooksUp` | reach of `look` 5 to 13 m: one stands on the kerb, 11 m from the middle | that the town shows through the water at night |

## model-seats: what the models need from the builder

1. **A seat that is part of a model** (`FoothillsSites.cs`, `SeatsInPlaces`). A plan's place may say
   `"seat": {"id", "name", "at": [right, back], "up"}` in the model's own metres. The skull's line is already in `plans/fallenBattlefield.json`.
   Seats are added last and use no dice, so nothing else moves. The two beats of `seatInSkull` that never could play use it by name.
2. **Clearer water where a plan asks** (`LandBuild.cs`): `"water": {"clear": 5}`, already in `plans/ghostlightFens.json`. Without it the game's
   water hides nearly everything more than a metre down (2.5 is today's number).
3. The story tour no longer skips the seat in the skull (`StoryTour.cs`).

## How to check after a build

- **Skull:** walk in by hand under the ear, up the stair, sit; then rain. The report should list `seat: the seat in the skull (seatSkull)`. Look at how
  the camera behaves inside: the hollow is about 13 m wide, the room over the shelf 2.3 to 4.7 m high. The seat must stand on the shelf by the mat, not
  mirrored to the other side.
- **Pool:** stand on the kerb at 21:00. The windows, the lamps and the one looking up should show. Raise `clear` if not. Look at the rest of the fen's
  water too, for the number holds for the whole land.
- **Wreck:** nobody can wade there (5 m deep). The stage is reached by flying, or by a boardwalk: its middle is at about (9521, -3011), its deck 0.5 m over
  the water. If a boardwalk is wanted, lay it in `walks` from the nearest shore the report names. **The story tour cannot cross water**: put the player
  on the stage by hand to see `night`.

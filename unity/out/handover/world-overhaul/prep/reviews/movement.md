# Second reading of the new movement code

2026-12-24, lands-9-12. Commits read: 62c5d4bc, 8f8a77b0, 79a648ad, cff68223, 96a309eb, c1c99df0, and the files round them as they
stand on main (Walker, FollowCamera, SwordFlight, Mount, BeastMotion, Rig, SaveKeeper, MineOre, Underground, BladeLook; and Hunts, Herd,
Waters, TileStreamer, Ferry, Doorway, Controls, MapScreen, Outskirts where these call them).

**By reading only.** Nothing was run, built or seen in the game. "Sure" below means the code can do nothing else, not that it was seen.

**In short: seven small faults, none that should hold the six commits back.** Two are new with them (6 and 7), five are older and were
met on the way. No way was found to fall through the ground, to write a bad save, or to call the mount or take off in a fight.
The one most worth mending is 1, for anybody with a controller.

## Faults

### 1. A controller turns the view faster the faster the PC is (older; sure)
`FollowCamera.cs:106-108`, `Controls.cs:32`. The stick's reading is added to the angle once a picture, with no time in it. That is right
for a mouse, which reports how far it moved, and wrong for a stick, which reports how far it is held.
- Steps: hold the right stick full over. At 20 pictures a second the view turns 44 degrees a second, at 60 it is 132, at 200 it is 440.
  A slow moment in a town also slows the turn.
- Mend, which changes nothing at 60: after line 106 reads `hand`, and before `look` is made from it:
  `var by = controls.Look.activeControl; if (by != null && by.device is Gamepad) hand *= 60f * Mathf.Min(Time.unscaledDeltaTime, 0.05f);`
  (`using UnityEngine.InputSystem;`). `look` and `hold.Moves` must both take the mended `hand`.

### 2. The mount can stay invisible after one gets off (older; the code is sure, how often is not known)
`FollowCamera.cs:254-260`. When the camera is nearly touching them, everything under the cultivator is hidden, the ridden mount too. When
it backs away, only what is under them *then* is shown again. A mount that was left in between is no longer under them.
- Steps: ride, back up against a wall until rider and beast vanish, press E, walk away. The beast stays unseen, though it can be
  called and ridden, until the view closes in on the rider and opens again.
- Mend: show again the same list that was hidden.
  `if (on) target.GetComponentsInChildren(true, skins); foreach (var r in skins) if (r != null) r.forceRenderingOff = on;`

### 3. Driven off while riding, the mount stays where the fight was (older; sure)
`Mount.cs:347-360` against `Rig.cs:68` and `Rig.cs:174`. For 0.46 s after `Leave` the mount's `LateUpdate` writes its place each picture, on the
way to where it was going to stand. `Rig.Return` gets them off and may set them down in the next picture, if the ground there is in
already. `Beside` puts the mount by them, and `LateUpdate` puts it back.
- Steps: be driven off while riding, with the land's arrival place near enough to be loaded (the streamer keeps 770 m). They wake with no mount.
  The map's own journeys fade for 0.5 s first and just miss it; the ferry takes longer.
- It costs little now, as a call brings it. Mend: in `Beside`, once a place is found, `posing = null; amount = 0f;` (as `ReturnTo` does).

### 4. Getting off in water deeper than the chest, they may not be able to walk out (older; the sums are sure)
`Waters.cs:50`, `Walker.cs:398-404`. One rides in to 1.5 m and wades to 1.15 m. Getting off between the two, a step is allowed only if it is
2 mm shallower than where they are. But "where they are" is the capsule, some 4 cm over the bed (its skin), and the step is measured at the bed.
So the bed must rise about 4 cm in the 45 cm looked ahead: over 9 in 100. On a flatter shore no step goes anywhere, not even back.
- Steps: ride into a flat lake or a gentle beach until the mount stops, press E, try to walk ashore. E again (the mount is beside them) or F
  gets them out, so it is not for ever, but nothing says so.
- Mend: in `Dry`, `from.y += GroundOffset;` after `from` has been used for `to`, so that both are measured at the bed; and in the last line of
  `TooDeep`, `+ 0.002f` for `- 0.002f`, as the molten line above it has. Level and rising steps then go, deeper ones do not.
  Besides `Dry` only the check calls `TooDeep` (`MoveTour.cs:225`), to find a bank: see that it still finds one.

### 5. E still works while the picture is dark (older; sure, and small)
`Rig.cs:254` asks whether the World keys are on, not whether the cultivator is held (`walker.frozen`). In the 0.35 s fade into a cave, with
the mount within 4 m, E mounts it and they arrive in the cavern riding: mouths have no "no riding" zone of their own in `FoothillsPlaces.cs`. In the dark
after a defeat it mounts or calls, and in a map journey it mounts, which leads to 3.
- Mend: in `ToggleMount`, `if (mount == null || walker.Flying || walker.frozen) return false;`. A blow holds them too, so E in the middle of one's own swing
  would then do nothing; if that is not wanted, ask `Curtain` instead.

### 6. F pressed twice in shallow water leaves them standing on the sword on the bed (new in 8f8a77b0; sure, and small)
`Walker.cs:247-252` and `282`. The second F, within the 0.32 s the sword takes to come, turns the start into a landing before they have
risen. A landing over water is refused (`NoFooting`), and what is refused is only the landing: they are still flying, at the bed, up to the chest in water.
- Steps: wade in, press F twice quickly. F does nothing more. Space lifts them, or they fly ashore.
- Mend: a second F while the sword is still coming calls the flight off, as they have not left the ground. At the top of `Fly()`:
  `if (Flying && gather > 0f && body.isGrounded) { Flying = Landing = false; gather = 0f; return true; }`.
  **Look first at `MoveTour.cs`**: its landing check calls `Fly()` twice at 9 m up. Off the ground nothing changes, but `isGrounded` is only as
  fresh as the last `Move`, so there it may still say yes after a `Teleport`. A short ray down is safer.

### 7. Without its shared files, the game trips over telling them about the mount (new in 79a648ad; sure, only in a broken install)
`SaveKeeper.cs:66`. `rig.tell` is set before `Open()`. If the shared content is missing, `Open` turns the keeper off, `Start` never runs and `Hud` stays
null. That is a way of playing the file means to allow ("playing without a save"). Then E far from the mount throws, and so does the end of a call.
The call itself is made first, so what is lost is the rest of that picture's `Rig.Update`, and an error in the log.
- Mend: `rig.tell = words => { if (Hud != null) Hud.Toast(words, 3f); };`

## Looked for, and not found

- **Out of a fight.** F, a call and a cave all ask `Hunts.Pinned`; a call under way ends when a beast attacks (`Mount.cs:250`). A stunned beast still counts
  (`Recover`). One can still ride off on a mount that stands within 4 m, as before these commits. That is a choice for the owner, not a fault.
- **A call that never ends.** Every branch ends: arrived, a fight, 2.5 s under a roof, or 25 s. Under a roof that comes and goes (a market street) the 25 s still
  run on every picture without one. Flying, a journey and a disabled walker end it silently.
- **Mounting through a house wall.** Within 4 m there is no look for a wall, but the no-riding zones cover the insides of houses, shops and great halls.
- **Falling through.** While the ground is not in, sinking stops below 30 m. A landing goes at 40 m a second at most and is a swept move.
  A dive's speed never passes the fastest flight, so the tiles keep up.
- **Left behind on death, a journey, a land's end.** `Teleport` ends the flight, the fall and the run; `Fly()` starts the dive's speed, the town's hush and the sword's wait afresh.
  The sword goes back to the hip, and the trail stops.
- **No frame time.** Every division by it is guarded (`SwordFlight:71`, `Mount:248`, `BeastMotion:171`).
- **20 and 200 pictures a second**, but for 1: the eased values are all by time. The rise at take-off comes to 1.8 m and 2.0 m. The mount's step is held to 0.05 s, so below
  20 it only walks slower.
- **Saves.** Nothing is written in flight, the sword's wait included, nor while they are held for the ground. In a cave the mouth is written. A call is not saved.
- **Pushing straight at the water** does not slide them along the shore for ever: by the angles it ends after about a metre.
- **Each picture's work.** A mount with no way on asks some 40 small questions of the physics a picture until it is set down or gives up. `SwordFlight.cs:146` makes
  two tiny arrays a picture in flight (older); they could be kept. The mine's 45 ms is one picture on nearing the mouth, as its commit says.

## Not settled by reading

- `Mount.cs:91-92`: room for 24 things touched and 8 met. In a very crowded market the ninth thing is not seen, and the beast could step into it. Count them there once.
- `MineOre.cs:91`: a cavern's parts are remembered by name. Two parts of one name, the first without ore, would be mixed up on a second visit. Names not checked.

## The mends, as drafts (24 December, 23:05)

Each is `prep/faults/<name>.patch`, cut on main at 59750095, and needs a pack but nothing built. **None was tried in the game.** Their checks are one more
draft, `movement-checks` (a new file, `MoveTour.Mends.cs`, run by `-savecheck moves`): its lines marked `(mend)` must say FAIL without them.

| Fault | Draft | What proves it |
| --- | --- | --- |
| 1 | `stick-by-time` | the stick held over at 30, 60 and 120 pictures a second: 118 to 146 degrees a second at each |
| 2 | `mount-seen-again` | getting off with a wall at their back: the mount is seen again |
| 4 | `out-of-the-water` | a pool 1.35 m deep laid over level ground: they can walk in it |
| 5 | `use-key-in-the-dark` | E while the curtain closes does nothing, and mounts once it is light |
| 6 | `sword-called-off` | F twice in 0.9 m of water: they stand |
| 7 | `mount-tells-nobody` | by reading only |

Changed from the sketches above: 5 asks the curtain and not `frozen`, so E in the middle of a blow is as before, and it now stops every use of the key in the
dark but the ferry's; 6 asks a short ray for the ground; 4 lets one go level only down to 0.4 m deeper than allowed, or a bed sinking by a hair would lead them down.
Fault 3 has no draft yet: it was not asked for.

**Run, outside Unity.** `together.cjs` with prep-code's six code drafts and these seven: ALL PASS (0 errors all together and with each taken out alone). Then
`faults/movement/sums.sh` on the compiled game: the stick gives 132 degrees a second at 20 to 200 pictures (before, 44 to 440); 1.35 m deep, a level bed
and gentle rises can be walked; wading out still ends at 1.15 m, and at 1.55 m at the very most where a bed sinks by only 2 mm a metre.
Cleared by reading by cleanup-1-4. What `movement-checks` says in the game is still to come.

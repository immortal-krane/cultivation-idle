# Small faults: mends on paper (24 December 2026)

Eight drafts, cut on main after C1, the doors and C2. Nothing here has been seen in the game. Each goes on alone; the six
code drafts also go on together and compile outside Unity (see the end). None changes the save.

| Draft | Needs | What proves it |
| --- | --- | --- |
| `faults/door-at-night` | pack | `rooms`: the new line "nobody slips in behind its people" at 23:00 |
| `faults/low-doors` | pack | `rooms`: fails now if one is not drawn for over 0.15 s on the way in; pictures at a tent, a store, a tall house |
| `faults/sword-key-in-flinch` | pack | `hunts`: "(new) ... pressed in a flinch draws the sword when it is over" |
| `faults/mount-in-a-lane` | pack | `rooms`: "riding at hmWildsCottage"; `move` must still refuse beside a ball of 1 m |
| `faults/round-the-mount` | pack | `life`: "(new) ... walked past the waiting mount, 0 through it" |
| `faults/ice-and-lava-lines` | pack | pictures: an ice fall in Frostpeak, and Ember's `needles5` |
| `faults/room-for-you` | pack | `rooms`: "(new) ... at 20:00: the nearest came x m", in the first 12 rooms, or in all with pictures |
| `land-mends/9-goldsteps-boat` | Thousand Isles rebuilt | sail to Goldsteps and back; a picture at 9710 E, 2152 S with the boat in it |

No draft needs Blender.

## The causes
1. **Cottages open at 23:00.** Your guess was right. `Doorway.cs:192` holds the door open for anybody on the way home within
   1.5 m, and line 204 lets the player through whenever the leaf stands open. At that hour and from outside nothing else can
   open it. The check jumps the clock from 10 to 23, so everybody comes home just then; in ordinary play it is rare. The leaf
   still opens for them, but the way stays shut for a stranger. Whoever is inside, or stepped out less than 1.5 s ago, passes.
   Great buildings have the same fault and the same mend.
2. **One's own figure vanishes in doors.** `FollowCamera.cs` stops drawing the figure when the view is nearer than 0.9 m. It
   looks down from behind, these doors are only about 2 m high, and the lintel or tent roof pushes it up close. Mend: by a door
   and indoors the view comes down until it can look in through the opening, then goes back. Worked out on the kit models at
   three speeds and tilts (`faults/small-faults/walkin.cjs`): of 73 kinds run (of 202, then stopped) 42 hide the figure
   today; with the mend two are left, the inn (0.13 s) and the country store (0.10 s). Not known: how it feels, and its cost per frame.
3. **The use key in a flinch.** `Hunts.cs` counts the press as used, but `Walker.ToggleSword` (`Walker.cs:131`) drops it while
   any move plays. The wish is now kept until the flinch is over. The sword's own key has the same fault and the same mend.
4. **Mounting at the Wilds cottage.** The no-riding places of two houses facing each other lie 6.2 m apart, and `Rig.cs:305`
   wants 1.5 m clear all round. The check stands 1.1 m from the OTHER house. Now 0.9 m; the beast's body needs 0.7. The look
   ahead is as before.
5. **Piers of the Coast and the Isles: cured, no draft.** All 12 landings are in the built tiles. Measured: each begins at the
   ground (the desert boat's on Pearlhaven's quay) and ends level with the planks. No check walks all 12 on foot.
6. **Hanging lanterns: nothing left that does without Blender.** Those in `faults/lamps-hang.md` are part of kit models. The
   ones that needed no Blender are in the code already.
7. **People walk through the waiting mount** ("guards walk through the player's tiger"). `Crowd.Walk` steps aside for the
   player only. Now for the mount too, on the side where there is room.
8. **Fine lines in ice falls and lava** (`Ice.shader:58`, `Lava.shader:66`). The pattern is slid along by the way the wall
   faces, times the distance from the world's middle: a hair's turn moves it by metres. Same cause as `cave-lines`, which is in.
   It very likely is `needles5`' zigzags too, but that is read, not seen.
9. **Goldsteps' boat in a field.** The landing is written at 9690 E, 2140 S: ground 6 m high, 25 m from the shore. A boat is
   looked for up to 9 m off, so none is ever found. Moved to the shore at 9710.4 E, 2151.8 S, about half a metre above the sea,
   with 24 m of open water in front. Measured on run b3a's ground. Not checked: a tree or stone standing just there. The draft
   changes both the plan in `Assets/World/Regions` and its copy in `prep/plans`. There is still no pier.
10. **People of a house inside the player or each other** (`SECOND-LOOK-B3-C1.md`, 1 and 2). `Household.cs`: nobody looks where
   the player is, and all who come home at one hour start on the same spot of the sill, one frame apart, at one pace: so they
   walk in inside each other. Now they come in one behind the other, 0.7 m apart, and get up to
   go one at a time (up to 12 in a great hall, so that can take some minutes); nobody sets out for a place within 1 m of
   the player or one that is taken; on the way they stop 0.9 m from the player and wait. Nobody vanishes or appears in
   view: one called out half way turns round and walks out. They wait, they do not look for another seat. Whoever sat there
   before the player came near stays. Story people are not touched. Left: somebody on foot can still brush a person who
   already stands beside the way, and a player who stands in the doorway keeps the rest of the house waiting.

## Old entries in KNOWN-ISSUES.md that look cured
- In the code, still to be seen in a pack: far water and the open sea at dusk; Azure's rice, the blood tower's gap,
  Tidewatch's steps and Cloudrest's east gate (land mends 1 to 8); the winged tiger's tail; the thin sword's dashes
  (`blade-bare`); two stories speaking at once (`Stories.cs`: each line now waits its turn).
- In the code: the Isles' lost diver on a hill, Saltferry's street, Soul's armoury wall, Venom's giant roots, Ninewells'
  lantern string, the caravan's mounds, Mirage's yard and ferns, the pier lanterns, the clipped plum blossom.
- "On foot nobody can get onto any of the 12 piers": out of date since the pack of 23 December.

## Left out
- The found place's title across the player's head: the words are at a fixed height and move down under a long tale, but which
  of the two was seen is not written down. One picture would settle it.
- `resCommonG`'s bed, the arches' pale stones and blank boards, brick edges at dusk, the haze: cause not known, or Blender.
- An art's key pressed in a flinch is lost as well. Not mended: a late blow may be worse than none.
- `faults/exact-paths` is the one older draft not in the code. It moves paths in four lands, so it is not a small fault.

## What was run
`git apply --check` on all eight, each alone. `together.cjs` on the six code drafts and the shaders: ALL PASS (all together, and each taken out
alone). The two shaders: their forward parts compile; the script cannot find the depth parts of `Lava.shader`, which have other names
and were not touched. No Unity, no game, no picture.

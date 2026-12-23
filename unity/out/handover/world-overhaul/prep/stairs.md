# Stairs that need mending

The owner, 2026-12-23: "there are some buildings that the stairs needs fixing". Which ones was not said yet. This is what measuring found, by `structures`.

- **How:** all 1,069 sets of models in the kit were read: 5,444 flights of steps, drawn and solid. Each longer flight was walked on paper by a body of the player's size (1.8 m high, 0.35 m round, 0.3 m a step up). The front door of every open house was walked to as well.
- **Not done:** nothing was looked at in the game, and nothing built in Blender or Unity.
- **The patch:** `stairs.patch`. Same names, doors and outlines. `stairs/mended.png` shows four of the mends, drawn with stand-ins.

## The table, worst first

| | Model | What is wrong | Where | Sure? | The mend | Needs |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `compoundGate`, `compoundGateRich`: the gates of courtyard homes | The raised floor (0.45 m, the rich one 0.70 m) and its steps are only drawn. One wades through them up to the shin or knee. At the back there are no steps at all | **85**: Azure 26 + 5, Red Dust 31 + 10, Ember 10 + 3 | Sure, by the code (`build.py` gives a gate only its walls) | In the patch: floor and steps hold one up, and steps to the yard are let into the back of the floor, on no more ground. `stairs-gates.patch` (Unity) lays more steps down to a street that lies lower: `cleanup-1-4` found 21 gates that would have been shut without them | shared kit, three lands. **Both patches or neither** |
| 2 | `furnacePalace` | The upper stair starts 1 m further out than its terrace, over the top of the lower stair. One is stopped at 3.4 m: **nobody can climb to the palace** | Ember 1 | Sure, by numbers and in the kit's picture | Already in its cleared inside (`meet` in `in_furnacePalace.py`), not in this patch | comes with that inside |
| 3 | `caravanserai` | The stair to the gallery is only drawn: one walks through it, and the gallery cannot be reached | **9**: Red Dust 6, Ember 1, Mirage 2 | Sure | Already in its cleared inside, not in this patch | comes with that inside |
| 4 | `saltTower` | A hole 1.5 m deep between the head of the steps and the floor inside. One falls into the foot of the tower | Red Dust 1 | Sure, by numbers and in the kit's picture | In the patch: a sill | set `redland`, Red Dust |
| 5 | `bellTemple` | An incense burner stands in the middle of the upper stair (one can squeeze past). The lower terrace, with its rails, cannot be walked to at all | Frostpeak 1 | Sure; `cleanup-1-4` found both too | In the patch: two burners, either side of the stair; the four lowest steps have no side walls, so one can turn off them | Frostpeak's models, Frostpeak |
| 6 | `silentMill`, `waterMill` | The three steps to the door are only drawn | Willowmere 1 + 2 | Sure | In the patch. The water mill's inside brings its own as well; both together walk | Willowmere's models, Willowmere |
| 7 | `bloodHall` | Steps of exactly 0.30 m, the very most the player can step up. It works on paper; in the game it may catch | Blackwind 1 | Likely | In the patch: twelve steps of 0.20 m in place of eight, the same length | set `mire`, Blackwind |
| 8 | `firstFurnace` | A gap of 0.3 m in the solid floor at the head of each stair. One does not fall, but may dip or catch | Ember 1 | Likely | In the patch: two boxes, nothing drawn changes | set `ember`, Ember |

**Left alone on purpose**
- `shopRichA`, `shopRichB` (Azure 23, Red Dust 19, Ember 9, Willowmere 2): the top step is 0.25 m, the others 0.17. One walks it without a hitch, and the change would touch every rich shop.
- Ladders one cannot climb: `reedHut` (its inside brings a way up), `shipSlip`, `quarryCrane`.

**Measured and right:** the stairs inside all two-storey houses, inns, the teahouse, pagodas and scripture towers; the drum tower; the great halls; the trees' stairs; the stilt houses' ramps; the Fallen God's stair. **Right by reading only:** the long hillside stairs, whose solid steps Unity lays itself (`StairBeams`).

**Not covered:** rails were judged only where they close a stair. Stairs that work but look wrong were looked for only in the pictures of the models above. If the owner means another building, it goes to the top of this list.

## Tried without Blender

`sh stairs/try_stairs.sh` builds the eight models as they are and as mended, and walks them. Before: 10 of 15 ways were shut. After: all 15 are open, and every model has the same outline as before.

- The cleared insides of `bellTemple`, `bloodHall` and `waterMill` were built again on the mended models: every place in them is still reached.
- The patch fits on HEAD, and before or after `insides-parts`, `mill-in-canal`, `pier-lantern` and `caverns-kit`.

## Putting it in

1. `git apply` `stairs.patch` with the other kit patches at the start of B1, before Blender runs.
2. Build the shared kit and the sets named in the table, in the same run as the insides. Only the models in the patch may differ from the copy made before. `bellTemple` goes in the kit with B2, or the old burner's solid box stands unseen on Frostpeak's stair until that land is built.
   `stairs-gates.patch` goes in with the Unity patches, before Red Dust is built. It fits before or after `insides-great`. The land's report then says how many gates were given steps: 8 in Azure, 11 in Red Dust, 5 in Ember (`gates.cjs`: with both patches no gate has a step over 0.18 m). `cleanup-1-4` cleared both patches by reading.
3. **No land is built only for this.** Red Dust is B1; Azure, Willowmere, Blackwind and Frostpeak are B2; Ember is B3.
4. If Ember's or Red Dust's insides are put off, rows 2 and 3 stay broken: say so to the owner, for the palace is the worst single stair in the game.

**Look at in the game:** walk through one plain and one rich gate both ways, on level ground and on a slope; the 24 gates over a lower street, above all Azure's at 171 east, -100 north (1.28 m; its 8 steps come 2.4 m out into the lane); villagers who pass a plain gate (they walk at the floor's height, and now go down its back steps); a save made while standing in a gate; the salt tower's door and its terror; the bell's lower terrace.

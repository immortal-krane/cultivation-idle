# Handover: new character and creature models

Read first, in this order: `Reference/Mistakes.md`, `CLAUDE.md`, `ModelReferences/Claude.md`, this file. Then `production.csv` beside it (one row a model; a file existing is never "done").

## Rules from the owner (2026-12-22)
- Whole roster in 14 phases (the order is the `phase` column). Now: phase 1, the two Mortal players. **Show the owner the renders beside the references before any other model is made.**
- No Meshy credits or paid services. No game asset replaced before the owner approves. Never overwrite originals. No commit unless asked. Never run the disciple sword build on the players. Never alter a keyframe.
- Every player hairstyle: at least 3,000 rooted strands counted on the evaluated groom.

## Where it stands (2026-12-23)
**Both Mortal looks were accepted by the owner on 2026-12-23** (not put in the game). **Both Early looks were accepted the same day.** The owner then asked for the Mid looks: "Start Mid looks / Accept these two; I build both Mid looks and show them before High", so High and Immortal are not started. The owner saw the Mid first draft and asked: "Sharpen Mid first / Fuller gauze, more sleeve thread, lighter silk, denser back hair; no new looks yet". That round was done on 2026-12-23. **Both Mid looks were accepted by the owner on 2026-12-24** with "Start High looks / Accept these two; I build both High looks and show them before Immortal", so both High looks were built (first draft 2026-12-24, **waiting for the owner's review**) and Immortal is not started. High: outline 88.6% (male) and 87.0% (female), 77,166 and 95,888 strands rooted on the scalp. Outline 90.2% (male) and 90.5% (female), worst the rear three-quarter at 85.7% (him) and the front three-quarter at 88.1% (her); about 1.1 and 0.6 points of the gain come only from moving the front three-quarter camera sideways to where the sheet puts the figure. 77,138 and 81,778 strands on the scalp; web files 5.03 and 5.39 MB; 42 clips unchanged. Nothing in the game was replaced, nothing is committed. Numbers and faults: `INSPECTION.md` in `art/blender/out/likeness/players/<male or female>/<mortal or early>/`. After the yes: Mid, then High, then Immortal, both players at each stage, on the same two bodies.

## Start here (2026-12-25, 06:05): both High looks accepted by the owner
Second round done, as the owner asked ("Softer feathers and gauze, fading hems, richer gold and dragons; no Immortal yet"). Masters, game versions, twelve poses, eight expressions, web files and reports are all from the same build. The owner answered "Accept, then stop": **Immortal is for later, do not start it without their word.** Read `Reference/Mistakes.md` first.
- Outline: him 88.7% mean (worst rear three-quarter 84.9), her 86.6% (81.7). Aim of 98% not reached. Strands rooted on the scalp 77,166 and 95,888.
- Web files 5.45 MB (170,681 triangles) and 5.61 MB (184,133). 42 clips, 0 degrees difference at every key. Accepted looks: 125 files compared, 0 different. `art/models/` untouched.
- Committed on 2026-12-25 with the owner's yes, not pushed: the likeness scripts, this Tracker folder, and the two High web files with their reports. Not in git: the .blend masters (too big for GitHub), the pictures, the reference drawings, and the web files of the earlier looks.
- Known faults: `INSPECTION.md` in `art/blender/out/likeness/players/<male or female>/high/`.
- `high.py` is put together from the text parts in `art/blender/likeness/high_parts/` (`build.sh`); change a part, not `high.py`. `room.sh` makes every Blender run wait for 12 GB of free memory, and for a file named HOLD beside it to be gone.
- Learned: `inside()` keeps an underskirt inside the skirt; the game version's gauze petals are cut evenly from the master's rows (`petals_` in `game.py`), thinning tore them; `neck()` and `scales()` in `gamerig.py` mend his collar and scales; a light piece may only be shifted after the bake (`lift`).

## Tools (owner approved these downloads 2026-12-22), in `Project/art-tools/human-base`
- `blender-meshes` (Blender Studio base meshes, CC0), `mpfb-src` (MPFB 2.0.18; the code is GPL, a tool only, never shipped), `mh-assets` (MakeHuman skins, eyes, teeth, CC0).
- `profile` is a private Blender profile, so the owner's Blender is untouched. Run scripts only through `art/blender/likeness/run.sh`.
- Character Creator 5 is a closed 30-day trial: not used.

## Scripts, `art/blender/likeness/`
- To make everything again: `bash round.sh six,sil,near,head 1024 48` (masters and pictures; `KEEP=1` only renders), then `SEX=male bash game.sh` and `SEX=female bash game.sh` one after the other (light models, 6 to 9 minutes each; `RIG=1` skips the slow bake), `bash poses.sh 480 32`, `bash finish.sh looks`, `bash finish.sh checks`, `bash finish.sh copy` (fresh pictures into `compare/` and the reports).
- `drape.py` simulates the cloth once and keeps the result in `Project/art-tools/human-base/drape-cache`; `calib.py` nudges the skin colour towards the close-ups; `cloth.py` darkens creases and lightens ridges from the real shape.
- `long_folds()` in `mortal.py` lays the few long folds of the chest and sleeves; `flat()` in `drape.py` tries three ways of pressing a piece flat and prints the stretch: above 0.2 means a torn mesh, so count its edges and holes. `look_hair.py` shows her crown with each hair layer in its own colour; `feetgrid.mjs` lays a ruler over the shoes.
- A tube or closed ring of cloth needs its pattern to close the right way (`period`, or the third number from `tube()`), or the bake paints every spot twice.
- **The look is picked by `STAGE`** (`mortal` when nothing is set, `early`, `mid` or `high`): put `STAGE=early` in front of every script. Early's own files: `cut_early.py` (patterns, arm pose and camera angles read off the sheet), `early.py` (clothes), `early_hair.py` (hair), `emb.mjs` (cuts the outline of the ivory clouds out of the owner's drawing; `early.py` builds them as raised cloth), `plies.py female` (the cords of her plaits for the light model, run after any change to her hair), `report_early.py`, `col.mjs`.
- The Early sheet holds its arms at another angle. Clothes are fitted on the body in that pose, then carried back to the shared resting pose; the master is saved at rest.
- Light model of Early: clouds, piping, seams and stitches are baked onto the cloth (`RIDE` in `game.py`), covered cloth is left out (`unseen`), and all garments are baked as one object, which cut the bake from 7 minutes to under 2. Both players can then be baked at once.
- **Mid's own files:** `cut_mid.py`, `mid.py` (clothes; `DRAGON` and `CRANE` are traced by eye, `veil()` makes the gauze, `LEAF` its edges), `mid_hair.py`, `lm.sh`/`look_mid.sh` (clothes only, about a minute), `bright.mjs` (thread and cloth colours against the sheet), `report_mid.py`, `track_mid.py` (fills the tracker from the logs). Run order: `export STAGE=mid`, `round.sh`, `game.sh`, `poses.sh`, `finish.sh looks`, `checks`, `copy`, `track_mid.py`.
- `buried.py <sex>` counts long-hair points under the clothes in six clips; run it before showing any game version (`cover()` in `gamerig.py` makes hidden shoulder cloth move with the cape and hair; it runs for Mid only, so Early and Mortal are as accepted).
- Learned on Mid's light model: raised embroidery over 6 mm is lost by the bake (`ride` presses it down); weld a dome before thinning it; long hair cards must be wound to face out or they turn black; tell the trouser legs from long skirt panels by the knee (`pieces` in `gamerig.py`); her ivory collar end is trimmed there too (`tails`).
- A new look: write its clothes like `mortal.py` (patterns cut in `cut.py`, cloth in `cloth.py`), its hair in `groom.py`, and add it as a new collection in `make.py`. Body, face (`body.py`, `face.py`, `skin.py`) and skeleton (`rig.py`) stay as they are. `game.py` bakes, `gamerig.py` puts it on the game's skeleton, `export.py` and `pack.mjs` write the web file.
- Pictures and logs go to the scratchpad path at the top of each script: change that path in a new session (`grep -l scratchpad *`).
- `lib.py` scene, light, cameras; `refs.py` landmarks measured by eye off the detail sheets, and the mesh points they belong to; `person.py` body and head fit; `eyes.py` eye shader; `heads.sh` renders both heads beside the references (about a minute); `wire.mjs` numbered wireframe; `crop.mjs`, `join.mjs` pictures; `tracker.py` the tracker.

- **High's own files:** `cut_high.py`, `high.py` (clothes), `high_emb.py` (dragons, crane, clouds and boot scrolls, traced by eye), `high_hair.py` (hair and ornaments), `look_high.sh` and `look_hair_high.sh` (clothes or head only, one to three minutes), `look_gold.py`, `report_high.py`, `track_high.py`. Put `STAGE=high` before **every** command, or the script quietly works on Mortal. Run `STAGE=high bash run.sh plies.py female` after any change to her bun, then `game.sh`.
- Learned on High: crossed collars need `tuck_()` (hidden cloth left out, the rest pressed under the layer above) or ivory pokes through the lapels; `both=0` in `strokes()` mirrors, it does not switch off; a cloth edge of length zero blows up the simulation; a partial look with the skirt also needs `trousers`; fit the three-quarter camera angles (`shots.py <sex> yaw`) before tracing against them; metal at full strength only mirrors the dark studio, .72 reads as gold.

## Existing player rig (measured)
67 joints named like Mixamo without the prefix (Hips, LeftUpLeg, LeftArm ... SwordHand, SwordHip), 42 clips, body centred on the origin (feet at z -0.94, crown about 0.90). MPFB's `mixamo` rig has the same names with `mixamorig:` in front, so weights carry over by name.

## Watch out
- The fit reporting 0.00 mm only means the solver reached its own points. Judge likeness from the pictures.
- Other sessions share this checkout, Unity and the graphics card. Stop only programs you started.

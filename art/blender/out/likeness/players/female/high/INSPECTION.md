# High female player: inspection report (2026-12-25, second round: feathers, gauze, hems, gold and dragons)

Built on the accepted Mortal body, head and skeleton. **Accepted by the owner on 2026-12-25.** Nothing in the game was replaced.

## Files here
- `female-high.blend`: the detailed master, each garment a separate object in named collections.
- `female-high-game.blend`, `female-high.glb`: the light figure on the game's own skeleton, and the same packed for the web. `female-baked.blend`, `female-raw.glb` are steps in between.
- `compare/`: comparisons with the sheet, close-ups, expressions, poses, light figure.

The sheet's arms hang at another angle than the Mortal sheet's. The saved file keeps the shared resting pose; for the pictures the skeleton is turned to the sheet's pose.

## Outline overlap with the sheet (floor shadow left out)
- front: 87.3%
- front34: 87.8%
- right: 88.0%
- back: 88.1%
- rear34: 81.7%
- left: 86.4%
- mean: 86.6%

Aim: 98%, **not reached**. Worst view: rear34 (81.7%). The three-quarter camera angles (38 and -146 degrees) and their sideways places were fitted by trying several, so those two scores flatter the model a little.

## Face
Same head as Mortal. FIT female: 175 marks, mean 0.21 mm, worst 1.89 mm = 1.5% of face width (my own marks, read by eye, uncertain by about 0.7 mm; aim under 1%).

## Hair
STRANDS female rooted on the scalp 95888 all {'hair_long': 73332, 'hair_main': 16722, 'hair_bun': 51000, 'hair_loose': 5834, 'brows': 840, 'lashes': 830, 'hair_plaits': 39000}
Counted on the evaluated curves of the build. "Rooted on the scalp" is main, long and loose; the bun, the swept locks, brows and lashes are not in it.

## Colour, linear light (red green blue)
- shoulder gold (thread, lightest tenth): drawing 0.87 0.728 0.507 | model 0.688 0.602 0.481 | drawing is 1.21 times as light
- feathers (thread, lightest tenth): drawing 0.869 0.786 0.674 | model 0.787 0.711 0.579 | drawing is 1.11 times as light
- crane (thread, lightest tenth): drawing 0.735 0.626 0.481 | model 0.82 0.726 0.587 | drawing is 0.86 times as light
- gauze edge (thread, lightest tenth): drawing 0.633 0.589 0.509 | model 0.565 0.562 0.467 | drawing is 1.05 times as light
- boots (thread, lightest tenth): drawing 0.479 0.416 0.344 | model 0.631 0.562 0.471 | drawing is 0.74 times as light
- lotus belt (thread, lightest tenth): drawing 0.713 0.727 0.581 | model 0.727 0.836 0.701 | drawing is 0.87 times as light
- bodice (plain, middle value): drawing 0.177 0.138 0.075 | model 0.155 0.145 0.094 | drawing is 0.95 times as light
- overskirt (plain, middle value): drawing 0.044 0.072 0.057 | model 0.035 0.064 0.053 | drawing is 1.13 times as light
- lower skirt (plain, middle value): drawing 0.458 0.433 0.354 | model 0.196 0.27 0.224 | drawing is 1.60 times as light
- ivory skirt (plain, middle value): drawing 0.429 0.373 0.284 | model 0.708 0.605 0.481 | drawing is 0.62 times as light
- gauze middle (plain, middle value): drawing 0.371 0.382 0.317 | model 0.357 0.372 0.306 | drawing is 1.03 times as light
- jade (plain, middle value): drawing 0.407 0.501 0.356 | model 0.41 0.465 0.343 | drawing is 1.08 times as light

## Checks on the saved files
- master female pictures not packed [] linked files []
- collections [('Belt, buckle and pendants', 9), ('Body', 1), ('Boots', 9), ('Bracers', 6), ('Brows and lashes', 2), ('Clothing (High)', 0), ('Eyes', 2), ('Feathers', 4), ('Gauze', 6), ('Hair (High)', 9), ('Inner shirt', 3), ('Mouth', 3), ('Robe', 7), ('Shoulder pieces', 12), ('Skeleton', 1), ('Skirt panels', 13), ('Studio', 5), ('Trousers', 2)]
- bones 65
- strands female hair_main 16722 points each 34 shared roots 0 length mm min/median/max [12.6, 113.3, 308.9] zero length 0
- strands female hair_loose 5834 points each 40 shared roots 6 length mm min/median/max [12.3, 84.3, 194.5] zero length 0
- strands female hair_long 73332 points each 56 shared roots 3 length mm min/median/max [396.7, 668.7, 817.7] zero length 0
- strands female hair_bun 51000 points each 40 shared roots 0 length mm min/median/max [0.0, 70.9, 152.6] zero length 7
- strands female hair_plaits 39000 points each 40 shared roots 0 length mm min/median/max [109.9, 137.8, 169.9] zero length 0
- expressions ['Blink_L', 'Blink_R', 'Jaw_Open', 'Smile', 'Frown', 'Mouth_O', 'Mouth_E', 'Brow_Up', 'Brow_Down', 'Brow_Sad']
- master triangles before smoothing 2718007
- game skeleton 67 same names and parents True
- rest turns, largest difference 1e-05
- joints moved to fit the new body, mm [('LeftThumb1', 205), ('Spine2', 204), ('RightThumb1', 204), ('LeftThumb2', 196), ('LeftThumb4', 195), ('RightThumb4', 195)]
- female tracks 8442 against 8442 missing 0 | turns: largest difference at any original key 0 degrees | keys the same count true | slides differing in shape 0
- READBACK female-high.glb 5.61 MB 184133 tris joints [ 67, 67, 67, 67, 67, 67 ] clips 42 pictures [

## Choices I had to make
- The stage sheet decides shape and hardware; the costume close-ups only helped with seams and stitching.
- The crane, the clouds and the boot scrolls are traced by eye from the sheet enlarged many times, then built as padded shapes and sewn cords. Detail finer than the sheet’s own pixels is my reading.
- Sheet conflict: the gauze sleeves hang at another place in the rear three-quarter view than in the back and profile views. They are built to the front, back and profile views.
- Each gauze sleeve is fourteen separate petals with their own edges and veins, hung round a slim inner tube.
- What the sheet never shows (under the skirt, inside the collar, the soles) is my reading.

## Known differences and faults
- The outline aim of 98% is not reached.
- Cloth folds are real geometry but do not fall fold for fold where the sheet draws them; the drawn cloth is softer and has stronger light and dark.
- The feathers are slimmer, paler and layered, but each still reads as a separate feather where the drawn ones melt into the gauze.
- The skirts fade to pale, slightly see-through hems; the drawn hems curl over more and the overskirt fades further.
- The openwork gold on her shoulders is a pierced flower now, in a simpler pattern than drawn.
- The lotus on the belt is flatter than drawn, and the ornament under it simpler.
- The scrolls on the front of the skirt are rounder and heavier than drawn.
- The bodice is smoother and shows less of the woven pattern than drawn.
- The crane on her head is smoother than drawn, and its wing stands a little further out.
- Light model: the see-through hems are solid pale cloth there.
- Her face is a little longer and more mature than the painted one, as in the accepted looks.
- The skirt and the gauze follow the limbs by weights, not by simulation: in wide stances and with raised arms they stretch.
- Light model: embroidery, piping, seams and stitches are painted on (colour and relief), so they are flat from the edge.
- Not tested: Unity import, the web game itself, a sword in the hand, sitting cross-legged, LODs.
- Light model: 0.3 to 2.6% of the long hair’s points lie under cloth in the standing, walking, casting and attack clips measured, 4.6% when running and about 10% in the sword guard, where the raised arm brings the gauze over it.
- Light model: in the sword and running clips the gauze sleeves spread into broad sheets.
- Light model: the front ribbon under the jade drop kinks and is partly hidden in wide sword stances and when kneeling.

## Make it again
In `art/blender/likeness/`, each with `STAGE=high` in front: `bash round.sh six,sil,near,head 1024 40`, `SEX=female bash game.sh`, `bash poses.sh 420 20`, `bash finish.sh looks`, `bash finish.sh checks`, `bash finish.sh copy`.

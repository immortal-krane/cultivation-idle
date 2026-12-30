# High male player: inspection report (2026-12-25, second round: feathers, gauze, hems, gold and dragons)

Built on the accepted Mortal body, head and skeleton. **Accepted by the owner on 2026-12-25.** Nothing in the game was replaced.

## Files here
- `male-high.blend`: the detailed master, each garment a separate object in named collections.
- `male-high-game.blend`, `male-high.glb`: the light figure on the game's own skeleton, and the same packed for the web. `male-baked.blend`, `male-raw.glb` are steps in between.
- `compare/`: comparisons with the sheet, close-ups, expressions, poses, light figure.

The sheet's arms hang at another angle than the Mortal sheet's. The saved file keeps the shared resting pose; for the pictures the skeleton is turned to the sheet's pose.

## Outline overlap with the sheet (floor shadow left out)
- front: 88.6%
- front34: 86.1%
- right: 92.9%
- back: 90.3%
- rear34: 84.9%
- left: 89.5%
- mean: 88.7%

Aim: 98%, **not reached**. Worst view: rear34 (84.9%). The three-quarter camera angles (41 and -139 degrees) and their sideways places were fitted by trying several, so those two scores flatter the model a little.

## Face
Same head as Mortal. FIT male: 173 marks, mean 0.21 mm, worst 2.23 mm = 1.7% of face width (my own marks, read by eye, uncertain by about 0.7 mm; aim under 1%).

## Hair
STRANDS male rooted on the scalp 77166 all {'hair_long': 60009, 'hair_main': 15023, 'hair_bun': 15000, 'hair_loose': 2134, 'brows': 940, 'lashes': 610}
Counted on the evaluated curves of the build. "Rooted on the scalp" is main, long and loose; the bun, brows and lashes are not in it.

## Colour, linear light (red green blue)
- shoulder gold (thread, lightest tenth): drawing 0.759 0.643 0.468 | model 0.711 0.599 0.397 | drawing is 1.07 times as light
- front dragon (thread, lightest tenth): drawing 0.597 0.47 0.317 | model 0.656 0.527 0.348 | drawing is 0.89 times as light
- bracer (thread, lightest tenth): drawing 0.704 0.666 0.518 | model 0.593 0.528 0.425 | drawing is 1.26 times as light
- cloud (thread, lightest tenth): drawing 0.643 0.563 0.433 | model 0.803 0.703 0.544 | drawing is 0.80 times as light
- boots (thread, lightest tenth): drawing 0.459 0.403 0.366 | model 0.382 0.319 0.28 | drawing is 1.26 times as light
- back dragon (thread, lightest tenth): drawing 0.744 0.618 0.457 | model 0.549 0.467 0.318 | drawing is 1.32 times as light
- coat chest (plain, middle value): drawing 0.041 0.05 0.035 | model 0.033 0.048 0.041 | drawing is 1.04 times as light
- sleeve (plain, middle value): drawing 0.048 0.052 0.032 | model 0.022 0.033 0.028 | drawing is 1.58 times as light
- ivory panel (plain, middle value): drawing 0.665 0.547 0.431 | model 0.825 0.686 0.555 | drawing is 0.80 times as light
- front skirt (plain, middle value): drawing 0.026 0.039 0.03 | model 0.021 0.031 0.028 | drawing is 1.26 times as light
- back skirt (plain, middle value): drawing 0.031 0.047 0.04 | model 0.02 0.025 0.02 | drawing is 1.88 times as light
- jade (plain, middle value): drawing 0.352 0.523 0.379 | model 0.296 0.524 0.399 | drawing is 1.00 times as light

## Checks on the saved files
- master male pictures not packed [] linked files []
- collections [('Belt, buckle and pendants', 12), ('Body', 1), ('Boots', 10), ('Bracers', 10), ('Brows and lashes', 2), ('Clothing (High)', 0), ('Eyes', 2), ('Feathers', 0), ('Gauze', 6), ('Hair (High)', 7), ('Inner shirt', 3), ('Mouth', 3), ('Robe', 9), ('Shoulder pieces', 24), ('Skeleton', 1), ('Skirt panels', 15), ('Studio', 5), ('Trousers', 2)]
- bones 65
- strands male hair_main 15023 points each 34 shared roots 0 length mm min/median/max [32.8, 125.5, 236.4] zero length 0
- strands male hair_loose 2134 points each 40 shared roots 0 length mm min/median/max [18.3, 49.9, 86.5] zero length 0
- strands male hair_long 60009 points each 56 shared roots 2 length mm min/median/max [433.9, 719.6, 878.9] zero length 0
- strands male hair_bun 15000 points each 40 shared roots 0 length mm min/median/max [72.0, 93.6, 125.0] zero length 0
- expressions ['Blink_L', 'Blink_R', 'Jaw_Open', 'Smile', 'Frown', 'Mouth_O', 'Mouth_E', 'Brow_Up', 'Brow_Down', 'Brow_Sad']
- master triangles before smoothing 3221376
- game skeleton 67 same names and parents True
- rest turns, largest difference 1e-05
- joints moved to fit the new body, mm [('Spine2', 176), ('RightUpLeg', 170), ('LeftUpLeg', 167), ('Spine1', 163), ('Spine', 154), ('Hips', 153)]
- male tracks 8442 against 8442 missing 0 | turns: largest difference at any original key 0 degrees | keys the same count true | slides differing in shape 0
- READBACK male-high.glb 5.45 MB 170681 tris joints [ 67, 67, 67, 67, 67, 67 ] clips 42 pictures [

## Choices I had to make
- The stage sheet decides shape and hardware; the costume close-ups only helped with seams and stitching.
- The two dragon panels, the dragon on the back, the clouds and the scrolls on the boots are traced by eye from the sheet enlarged many times, then built as padded shapes and sewn cords. Detail finer than the sheet’s own pixels is my reading.
- Sheet conflict: the jade strand from his crown hangs at his right side in the front views and down the middle in the back view. It is built once, down the middle of the back.
- Sheet conflict: the bracer jades face forward in the front view, outward in the profile and backward in the back view. They sit on the outer front of the arm, so they show in front and profile and only at the edge from behind.
- What the sheet never shows (under the skirt, inside the collar, the soles) is my reading.

## Known differences and faults
- The outline aim of 98% is not reached.
- Cloth folds are real geometry but do not fall fold for fold where the sheet draws them; the drawn cloth is softer and has stronger light and dark.
- The crown now has scale lips, fins, a mane and pierced scrolls, but still without the smallest engraved detail of the drawing.
- The embroidered dragons have horns, crest, eye and open jaw, but their heads are still flatter and plainer than drawn, and the spines along the body are more even.
- The gold on the ivory panel is followed off the sheet by a script (trace_ink.py); it comes out in shorter, more broken strokes than the drawn curls.
- The buckle is thicker than before but still a little more open than the drawn cast plate.
- The hip gauze has shining threads now; its tips are straighter than the drawn curling ones.
- The clouds lack the fine inner lines of the drawing.
- The openwork on the wrist guards is simpler than drawn.
- His face is a little heavier and older than the painted one, as in the accepted looks.
- The skirt and the gauze follow the limbs by weights, not by simulation: in wide stances and with raised arms they stretch.
- Light model: embroidery, piping, seams and stitches are painted on (colour and relief), so they are flat from the edge.
- Not tested: Unity import, the web game itself, a sword in the hand, sitting cross-legged, LODs.
- Light model: 0.2 to 2.4% of the long hair’s points lie under cloth in the standing, walking and fighting clips measured, 5.0% when running.

## Make it again
In `art/blender/likeness/`, each with `STAGE=high` in front: `bash round.sh six,sil,near,head 1024 40`, `SEX=male bash game.sh`, `bash poses.sh 420 20`, `bash finish.sh looks`, `bash finish.sh checks`, `bash finish.sh copy`.

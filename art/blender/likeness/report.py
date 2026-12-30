"""python report.py : writes INSPECTION.md for both Mortal players from the logs of the last round"""
import re, os
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/'; R = 'C:/Users/keife/Project/cultivation-idle/art/blender/out/likeness/players/'
rd = lambda p: open(S + p, encoding='utf8', errors='replace').read() if os.path.exists(S + p) else ''
FIT = dict(male=('0.21', '2.23', '1.7'), female=('0.21', '1.89', '1.5'))
HIGH = dict(male='Light model at rest (size.mjs): soles at -0.967, top of the bun at 0.909, 1.876 in game units; arms hang 52 degrees below level (A-pose).', female='Light model at rest (size.mjs): soles at -0.945, top of the bun at 0.913, 1.858 in game units; arms hang 50 degrees below level (A-pose).')
for s in ('male', 'female'):
    iou = re.findall(r'^(front34|front|right|back|rear34|left|mean)\s+([\d.]+)%', rd(f'iou_{s}.txt'), re.M); chk = [l[6:] for l in rd(f'ck_{s}.log').splitlines() if l.startswith('CHECK') and not l.startswith(('CHECK clips', 'CHECK size'))] + [l for l in rd('clips.txt').splitlines() if l.startswith(s + ' ')]; pk = [l.replace(' pictures [', '') for l in rd(f'pk_{s}.log').splitlines() if l.startswith('READBACK')]; col = [l for l in rd('colours.txt').splitlines() if l.startswith(s + ' ') and ' bg ' not in l]
    v = {a: float(b) for a, b in iou}; w = min((x for x in v if x != 'mean'), key=v.get); P = 'He' if s == 'male' else 'She'
    t = f'''# Mortal {s} player: inspection report (2026-12-23)

Not approved yet. Nothing in the game was replaced.

## Files here
- `{s}-mortal.blend`: the detailed master (body, eyes, mouth, brows, hair and each garment are separate objects in named collections; skeleton and ten expressions included).
- `{s}-mortal-game.blend`: the light figure on the game's own skeleton. `{s}-mortal.glb`: the same, packed for the web. `{s}-baked.blend` and `{s}-raw.glb` are steps in between and can be made again.
- `compare/`: six angles beside the sheet, overlay, outline overlap, clothing close-ups, head, expressions, poses, light figure.

## Outline overlap with the sheet (floor shadow left out)
{chr(10).join(f"- {a}: {b}%" for a, b in iou)}

The aim is 98%. It is **not reached**. Worst view: {w} ({v[w]}%). Part of the gap is mine (shoulder and sleeve fullness, hands, hair outline); part cannot be closed, because the sheet's own panels disagree (arm width front against back, leg position in the left against the right profile). The six drawings are not one solid figure. The three-quarter camera angles are estimates, read by trying many.

## Face
Fit to my own marks read by eye off the close-up drawing: mean {FIT[s][0]} mm, worst {FIT[s][1]} mm ({FIT[s][2]}% of face width; the aim is under 1%). The marks themselves are uncertain by about 1 px (0.7 mm). A small error here does not prove a likeness: judge the pictures.

## Colour, linear light, sheet against render (1.00 is equal)
{chr(10).join('- ' + re.sub(r'ref .* x ', '', l[len(s) + 1:]) for l in col)}

## Checks on the saved files
{chr(10).join('- ' + c for c in chk)}
{chr(10).join('- ' + c for c in pk)}

{HIGH[s]}

Strands: counted on the evaluated curves after opening the saved master; brows and lashes are not included.

## Choices I had to make
- The close-up drawings have larger heads than the six-angle sheet. The sheet decides; the head is scaled to it.
- Skin colour is projected from the close-up drawings, evened out, and extended by hand-set tones where no drawing shows the skin. It is then corrected against the same close-ups (`calib.py`: a soft map of how far my render was off, at most a small step on the profile). So a colour match on the face partly comes from the drawing itself and proves nothing about its shape.
- The body starts from a CC0 sculpt (Blender Studio), reshaped to the sheet. The teeth and tongue are CC0 (MakeHuman).
- What the sheets never show (under the skirt, inside the collar, the soles) is my reading.
- Game skeleton: same bones, same order, same resting turns, the game's 42 clips copied key for key into the web file (Blender's own export had thinned them, up to 23 degrees off in fast moves, so it is not used for clips). Joint **positions** follow the new body, so they differ from the old player (listed above).
{"- The rope's knot sits on the wearer's right, as in the front view." if s == 'male' else "- The rope's knot sits on the wearer's right, as in the front view. The frog fastenings appear only in Construction/female-layers.png, not on the stage sheet, so they are not modelled."}

## Known differences and faults
- Cloth folds now come from a cloth simulation, with its slow sag taken out so the drawn outline is kept. They are real geometry, but they do not fall fold for fold where the sheet draws them, and the drawn ones still have crisper light edges. To make them read at full length, the cloth colour is darkened deep in a fold and lightened on its ridge, worked out from the real shape (not painted by hand).\n- The weave shows a faint grid of wavy lines at some picture sizes.
- The shoes were modelled again (welted sole with a heel, toe cap, heel piece, stitching, opening). The toe has since been lowered and narrowed on a ruler laid over both pictures. The strap still reads a little darker than on the sheet, and the shoe opening shows more of the bindings than drawn.\n- The chest was calmed: most of the simulated crumpling is taken out there and a few long folds (placed by hand from the sheet, real shape, a few millimetres deep) run down into the belt. They are softer than the drawn ones, and the cloth is a little smoother and more mottled than the sheet's. The shoulder outline is within about 2 px of the drawing, but reads rounder. The rope is darker and greyer than drawn, with a finer twist, and the skirt has more upright pleats than the sheet. {'' if s == 'male' else 'Her chest cloth is still lighter than drawn from the front and darker from the back: one cloth colour cannot match both, the sheet is lit differently on the two sides.'}
- {'His face is a little heavier and older than the painted one; the ears stand out less; his hair is smoother and less curly than drawn; the lip corners are a little smudged.' if s == 'male' else 'Her face is a little more mature and longer than the painted one; her front hair is smoother and has fewer separate locks than drawn, and the pale parting line is shorter than on the close-up; the bun sits a little lower than on the sheet; the lashes sit about 1 mm off the lid when the eyes close, and a gap of about 1 mm shows at the outer corner in mid blink.'}
- The cloth does not move by simulation: the folds are fixed and the skirt follows the legs by weights. In wide stances and when kneeling its back panel stretches between the legs, and one rope end swings out past his hip in the idle and guard poses.
- Light model: the hair cards look coarser and shinier than the strands of the master; a little scalp shows at the parting; {'the pale shirt edge stops short of the belt;' if s == 'male' else 'a small smudge sits at the lower end of her collar band;'} the weave on the shoulders shows faint wavy lines.
- Not tested: Unity import, the web game itself, a sword in the hand, sitting cross-legged (the players have no such clip; Kneel stands in for it), LODs.

## Make it again
In `art/blender/likeness/`: `bash round.sh six,sil,near,head 1024 48` (masters and pictures), then `SEX=male bash game.sh` and `SEX=female bash game.sh` one after the other (light models), `bash poses.sh 480 32`, `bash finish.sh looks`, `bash finish.sh checks`, `bash finish.sh copy` (fresh pictures and this report).
'''
    open(f'{R}{s}/mortal/INSPECTION.md', 'w', encoding='utf8', newline='\n').write(t); print(s, len(t), 'checks', len(chk), 'views', len(iou))

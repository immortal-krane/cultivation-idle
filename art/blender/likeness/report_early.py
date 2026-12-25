"""python report_early.py : writes INSPECTION.md for both Early players from the logs of the last round"""
import re, os
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/early/'; R = 'C:/Users/keife/Project/cultivation-idle/art/blender/out/likeness/players/'
rd = lambda p: open(S + p, encoding='utf8', errors='replace').read() if os.path.exists(S + p) else ''
for s in ('male', 'female'):
    m = s == 'male'; iou = re.findall(r'^(front34|front|right|back|rear34|left|mean)\s+([\d.]+)%', rd(f'iou_{s}.txt'), re.M); v = {a: float(b) for a, b in iou}; w = min((x for x in v if x != 'mean'), key=v.get)
    chk = [l[6:] for l in rd(f'ck_{s}.log').splitlines() if l.startswith('CHECK') and not l.startswith(('CHECK clips', 'CHECK size'))] + [l for l in rd('clips.txt').splitlines() if l.startswith(s + ' ')]; pk = [l for l in rd(f'pk_{s}.log').splitlines() if l.startswith('READBACK')]; col = [l[len(s) + 1:] for l in rd('colours.txt').splitlines() if l.startswith(s + ' ') and not (l.startswith('female hair'))]; st = re.findall(r'STRANDS.*', rd(f'mk_{s}.log')); fit = re.findall(r'FIT.*?face width', rd(f'mk_{s}.log'))
    faults = ['The outline aim of 98% is not reached.', 'Cloth folds are real geometry but do not fall fold for fold where the sheet draws them; the drawn cloth has about twice the light and dark contrast.', 'The woven pattern on the silk is my own curls in the spirit of the drawn one, not a copy of it, and it reads fainter.', 'The back of the robe is a little darker than drawn, the front a little lighter, mostly from the studio light.', 'The skirt follows the legs by weights, not by simulation: in wide stances its panels stretch.', 'Light model: embroidery, piping, seams and stitches are painted on (colour and relief), so they are flat from the edge.', 'Not tested: Unity import, the web game itself, a sword in the hand, sitting cross-legged, LODs.']
    faults += ['His face is a little heavier and older than the painted one, as in the accepted Mortal look.', 'His topknot is a little larger and rounder in front than drawn.'] if m else ['Her face is a little longer and more mature than the painted one, as in the accepted Mortal look.', 'Her hair is smoother in front, with fewer separate locks than drawn; the thin plait over each ear stands out more in front.', 'Her shoulders read a little rounder than drawn.']
    t = f'''# Early {s} player: inspection report (2026-12-23)

Built on the accepted Mortal body, head and skeleton. **Accepted by the owner on 2026-12-23.** Nothing in the game was replaced.

## Files here
- `{s}-early.blend`: the detailed master, each garment a separate object in named collections.
- `{s}-early-game.blend`, `{s}-early.glb`: the light figure on the game's own skeleton, and the same packed for the web. `{s}-baked.blend`, `{s}-raw.glb`{'' if m else ' and `female-plies.npz`'} are steps in between.
- `compare/`: comparisons with the sheet, close-ups, expressions, poses, light figure.

The sheet's arms hang at another angle than the Mortal sheet's. The saved file keeps the shared resting pose; for the pictures the skeleton is turned to the sheet's pose.

## Outline overlap with the sheet (floor shadow left out)
{chr(10).join(f"- {a}: {b}%" for a, b in iou)}

Aim: 98%, **not reached**. Worst view: {w} ({v[w]}%). The three-quarter camera angles (43 and -137 degrees) and their sideways places were fitted by trying several, so those two scores flatter the model a little.

## Face
Same head as Mortal. {fit[0] if fit else 'No fit line in the log.'} (my own marks, read by eye, uncertain by about 0.7 mm; aim under 1%).

## Hair
{st[0] if st else 'No strand line in the log.'}
Counted on the evaluated curves of the build. "Rooted on the scalp" is main plus loose; bun{'' if m else ', plaits'}, brows and lashes are not in it.

## Colour, linear light ("spread" is local contrast)
{chr(10).join('- ' + c for c in col)}

## Checks on the saved files
{chr(10).join('- ' + c for c in chk + pk)}

## Choices I had to make
- The stage sheet decides shape and hardware; the costume close-ups only helped with seams and stitching.
- The ivory clouds are cut from the outline of your own drawing and built as raised stitched cloth. Where the sheet hides part of a cloud, the rest is my reading.
- {'The narrow green strip in his side slit is read from the profile drawing.' if m else 'Her belt cords cross behind the clasp, as in the front and back drawings.'}
- What the sheet never shows (under the skirt, inside the collar, the soles) is my reading.

## Known differences and faults
{chr(10).join('- ' + f for f in faults)}

## Make it again
In `art/blender/likeness/`, each with `STAGE=early` in front: `bash round.sh six,sil,near,head 1024 40`, {'' if m else '`bash run.sh plies.py female`, '}`SEX={s} bash game.sh`, `bash poses.sh 420 20`, `bash finish.sh looks`, `bash finish.sh checks`, `bash finish.sh copy`.
'''
    open(f'{R}{s}/early/INSPECTION.md', 'w', encoding='utf8', newline='\n').write(t); print(s, len(t), 'checks', len(chk), 'views', len(iou))

"""python report_mid.py : writes INSPECTION.md for both Mid players from the logs of the last round"""
import re, os
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/mid/'; R = 'C:/Users/keife/Project/cultivation-idle/art/blender/out/likeness/players/'
rd = lambda p: open(S + p, encoding='utf8', errors='replace').read() if os.path.exists(S + p) else ''
for s in ('male', 'female'):
    m = s == 'male'; iou = re.findall(r'^(front34|front|right|back|rear34|left|mean)\s+([\d.]+)%', rd(f'iou_{s}.txt'), re.M); v = {a: float(b) for a, b in iou}; w = min((x for x in v if x != 'mean'), key=v.get)
    chk = [l[6:] for l in rd(f'ck_{s}.log').splitlines() if l.startswith('CHECK') and not l.startswith(('CHECK clips', 'CHECK size'))] + [l for l in rd('clips.txt').splitlines() if l.startswith(s + ' ')]; pk = [l for l in rd(f'pk_{s}.log').splitlines() if l.startswith('READBACK')]; col = [l[len(s) + 1:] for l in rd('colours.txt').splitlines() if l.startswith(s + ' ') and not (l.startswith('female hair'))]; st = re.findall(r'STRANDS.*', rd(f'mk_{s}.log')); fit = re.findall(r'FIT.*?face width', rd(f'mk_{s}.log'))
    faults = ['The outline aim of 98% is not reached.', 'The gauze leaves are shaped folds, not a simulation of your exact folds, and the leaves are plainer than drawn: longer straight falls, fewer curling overlaps.', 'Cloth folds are real geometry but do not fall fold for fold where the sheet draws them; the drawn cloth has stronger light and dark.', 'The woven pattern on the silk is my own curls in the spirit of the drawn one, not a copy of it, and it reads fainter.', 'The buckle is larger and more open than drawn: its silver lines stand apart where the sheet shows a closed plate.', 'The scrollwork round the cuffs and bracers is my own running cloud scroll: it covers the same places as drawn and is as light, but the sheet is too small to copy it curl for curl. The upper sleeves are plain silk where the sheet lets the gauze run up over them.', 'The long hair at the back falls straighter and calmer than drawn, with less light and dark between its locks, and a little of the belt still shows between the ends.', 'The boots carry simpler patterns than drawn.', 'The skirt and the gauze follow the limbs by weights, not by simulation: in wide stances and with raised arms they stretch.', 'Seen in the twelve poses: running lets the under-skirt show in patches through the back of the skirt; kneeling pulls the front of the skirt into a stiff sheet; bowing low lifts the long hair off the back; swimming lays the gauze over the body.', 'Light model: the long hair still sinks into the clothes in fast or wide poses (' + ('running 4.5% of its points, walking 3%, standing 1.4%' if m else 'sword guard 16% of its points, running 4%, standing none') + '; before the shoulder repair ' + ('14.9, 14.9 and 12.6%' if m else '31.6, 15.7 and 4.9%') + ', measured by buried.py).', 'Light model: embroidery, piping, seams and stitches are painted on (colour and relief), so they are flat from the edge.', 'Not tested: Unity import, the web game itself, a sword in the hand, sitting cross-legged, LODs.']
    faults += ['His face is a little heavier and older than the painted one, as in the accepted looks.', 'The curls, claws and clouds round the dragons are traced by eye and a little simpler than drawn; the two small dragons on the back are still cut from the drawing'+chr(39)+'s outline and flatter.'] if m else ['Her face is a little longer and more mature than the painted one, as in the accepted looks.', 'The swept locks at the back of her head are heavier and simpler than the drawn braids.']
    t = f'''# Mid {s} player: inspection report (2026-12-23, sharpened once)

Built on the accepted Mortal body, head and skeleton. **Accepted by the owner on 2026-12-24.** Nothing in the game was replaced.

## Files here
- `{s}-mid.blend`: the detailed master, each garment a separate object in named collections.
- `{s}-mid-game.blend`, `{s}-mid.glb`: the light figure on the game's own skeleton, and the same packed for the web. `{s}-baked.blend`, `{s}-raw.glb`{'' if m else ''} are steps in between.
- `compare/`: comparisons with the sheet, close-ups, expressions, poses, light figure.

The sheet's arms hang at another angle than the Mortal sheet's. The saved file keeps the shared resting pose; for the pictures the skeleton is turned to the sheet's pose.

## Outline overlap with the sheet (floor shadow left out)
{chr(10).join(f"- {a}: {b}%" for a, b in iou)}

Aim: 98%, **not reached**. Worst view: {w} ({v[w]}%). The three-quarter camera angles (30 and -140 degrees) and their sideways places were fitted by trying several, so those two scores flatter the model a little. In the sharpening round the front three-quarter camera was moved {9 if m else 6} sheet pixels sideways to where the drawing puts the figure; that alone raised that view from {'82.9% to 89.7%' if m else '84.4% to 88.1%'} and the mean by about {'1.1' if m else '0.6'} points, with no change to the model.

## Face
Same head as Mortal. {fit[0] if fit else 'No fit line in the log.'} (my own marks, read by eye, uncertain by about 0.7 mm; aim under 1%).

## Hair
{st[0] if st else 'No strand line in the log.'}
Counted on the evaluated curves of the build. "Rooted on the scalp" is main, long and loose; the bun{'' if m else ', the swept locks'}, brows and lashes are not in it.

## Colour, linear light (red green blue)
{chr(10).join('- ' + c for c in col)}

## Checks on the saved files
{chr(10).join('- ' + c for c in chk + pk)}

## Choices I had to make
- The stage sheet decides shape and hardware; the costume close-ups only helped with seams and stitching.
- {'The dragons' if m else 'The cranes'} and the scrolls below them on the front panels are traced by eye from the sheet enlarged nine to eleven times, and built as padded bodies with separate sewn cords. The patterns on the back panel are cut from the outline of your own drawing. Detail finer than the sheet's own pixels is my reading.
- The gauze is built as six separate leaves on each arm. Their gold edges are traced from the profile drawing; how far each stands out is read from the front, back and rear three-quarter views. Those views do not agree with each other as one solid shape, so the drape is the best middle way between them.
- The pleats seen between the boots go on across the front under the middle panel.
- What the sheet never shows (under the skirt, inside the collar, the soles) is my reading.

## Known differences and faults
{chr(10).join('- ' + f for f in faults)}

## Make it again
In `art/blender/likeness/`, each with `STAGE=mid` in front: `bash round.sh six,sil,near,head 1024 40`, {'' if m else ''}`SEX={s} bash game.sh`, `bash poses.sh 420 20`, `bash finish.sh looks`, `bash finish.sh checks`, `bash finish.sh copy`.
'''
    open(f'{R}{s}/mid/INSPECTION.md', 'w', encoding='utf8', newline='\n').write(t); print(s, len(t), 'checks', len(chk), 'views', len(iou))

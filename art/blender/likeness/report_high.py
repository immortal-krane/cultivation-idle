"""python report_high.py : writes INSPECTION.md for both High players from the logs of the last round"""
import re, os
S = 'C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/high/'; R = 'C:/Users/keife/Project/cultivation-idle/art/blender/out/likeness/players/'
rd = lambda p: open(S + p, encoding='utf8', errors='replace').read() if os.path.exists(S + p) else ''
for s in ('male', 'female'):
    m = s == 'male'; iou = re.findall(r'^(front34|front|right|back|rear34|left|mean)\s+([\d.]+)%', rd(f'iou_{s}.txt'), re.M); v = {a: float(b) for a, b in iou}; w = min((x for x in v if x != 'mean'), key=v.get)
    chk = [l[6:] for l in rd(f'ck_{s}.log').splitlines() if l.startswith('CHECK') and not l.startswith(('CHECK clips', 'CHECK size'))] + [l for l in rd('clips.txt').splitlines() if l.startswith(s + ' ')]; pk = [l for l in rd(f'pk_{s}.log').splitlines() if l.startswith('READBACK')]; col = [l[len(s) + 1:] for l in rd('colours.txt').splitlines() if l.startswith(s + ' ') and not (l.startswith('female hair'))]; st = re.findall(r'STRANDS.*', rd(f'mk_{s}.log')); fit = re.findall(r'FIT.*?face width', rd(f'mk_{s}.log'))
    exec(open(S + 'faults.txt', encoding='utf8').read())
    t = f'''# High {s} player: inspection report (2026-12-25, second round: feathers, gauze, hems, gold and dragons)

Built on the accepted Mortal body, head and skeleton. **Accepted by the owner on 2026-12-25.** Nothing in the game was replaced.

## Files here
- `{s}-high.blend`: the detailed master, each garment a separate object in named collections.
- `{s}-high-game.blend`, `{s}-high.glb`: the light figure on the game's own skeleton, and the same packed for the web. `{s}-baked.blend`, `{s}-raw.glb`{'' if m else ''} are steps in between.
- `compare/`: comparisons with the sheet, close-ups, expressions, poses, light figure.

The sheet's arms hang at another angle than the Mortal sheet's. The saved file keeps the shared resting pose; for the pictures the skeleton is turned to the sheet's pose.

## Outline overlap with the sheet (floor shadow left out)
{chr(10).join(f"- {a}: {b}%" for a, b in iou)}

Aim: 98%, **not reached**. Worst view: {w} ({v[w]}%). The three-quarter camera angles ({'41 and -139' if m else '38 and -146'} degrees) and their sideways places were fitted by trying several, so those two scores flatter the model a little.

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
{chr(10).join('- ' + c for c in choices)}
- What the sheet never shows (under the skirt, inside the collar, the soles) is my reading.

## Known differences and faults
{chr(10).join('- ' + f for f in faults)}

## Make it again
In `art/blender/likeness/`, each with `STAGE=high` in front: `bash round.sh six,sil,near,head 1024 40`, {'' if m else ''}`SEX={s} bash game.sh`, `bash poses.sh 420 20`, `bash finish.sh looks`, `bash finish.sh checks`, `bash finish.sh copy`.
'''
    open(f'{R}{s}/high/INSPECTION.md', 'w', encoding='utf8', newline='\n').write(t); print(s, len(t), 'checks', len(chk), 'views', len(iou))

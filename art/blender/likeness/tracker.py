"""python tracker.py : writes ModelReferences/Tracker/production.csv. Keeps every value already typed in; only adds missing rows."""
import csv, os
R = 'C:/Users/keife/Project/cultivation-idle/'; M = R + 'ModelReferences/'; OUT = M + 'Tracker/production.csv'; os.makedirs(M + 'Tracker', exist_ok=True)
COLS = 'phase,model_id,name,category,reference,reference_row,source_model,modeling,sculpting,texturing,hair_fur,rigging,animation,optimization,reference_comparison,unity,problems,finished_files'.split(',')
WORK = COLS[7:15]; rd = lambda p: list(csv.DictReader(open(p, encoding='utf-8-sig')))
rows = {}
def add(phase, i, name, cat, ref, row='', src=''):
    rows.setdefault((cat, i), dict(zip(COLS, [phase, i, name, cat, ref, row, src] + ['not started'] * 8 + ['', ''])))
ST = ['mortal', 'early', 'mid', 'high', 'immortal']
for n, s in enumerate(ST, 1):
    for x in ('male', 'female'): add(1 if n == 1 else 2, f'player-{x}-{s}', f'Player {x}, {s}', 'player', f'ModelReferences/PlayerConcepts/Stages/{x}-{n:02d}-{s}.png', '', f'art/models/player-{x}.glb')
inv = rd(M + 'Worlds/inventory.csv'); src = {(r['category'], r['id']): r['source'] for r in inv}; anysrc = {r['id']: r['source'] for r in inv if r['source']}
for r in rd(M + 'Worlds/people.csv'): add({'cast': 3, 'townsfolk': 4, 'children': 4}.get(r['category'], 5), r['id'], r['name'], r['category'], 'ModelReferences/Worlds/' + r['concept'], r['position'], src.get((r['category'], r['id']), ''))
for r in inv:
    if r['category'] in ('Elder', 'Merchant', 'Traveller'): add(5, r['id'], r['name'], r['category'], 'ModelReferences/Worlds/' + r['reference'], r['row'], r['source'])
for i, n, sh, w in (('wanderTeaSeller', 'Tea seller', 1, 'top'), ('wanderLostChild', 'Lost child', 1, 'middle'), ('wanderPainter', 'Landscape painter', 1, 'bottom'), ('wanderDuellist', 'Wandering swordsman', 2, 'top'), ('wanderPilgrim', 'Pilgrim', 2, 'middle'), ('wanderHerbalist', 'Herbalist', 2, 'bottom')): add(5, i, n, 'roadside', f'ModelReferences/Worlds/Boards/road-{sh}.png', w)
PH = {'Beast': 6, 'World boss': 7, 'Calamity': 7, 'Festival guardian': 7, 'Vault guardian': 7, 'Mortal': 8, 'Terror': 8, 'Upper': 9, 'Below': 10, 'Puppet base': 11, 'Beyond': 13}
for r in rd(M + 'Sheet-map.csv'): add(PH[r['group']], r['id'], r['name'], r['group'], 'ModelReferences/' + r['sheet'], r['row'], anysrc.get(r['id'], ''))
for i, n in dict(jian='Straight sword', dao='Saber', qiang='Spear', gun='Staff', bian='Whip or chain', shan='War fan', fist='Gauntlets', gong='Bow', xian='Puppet threads', huabi='Painting brush', maobi='Writing brush').items(): add(12, 'weapon-' + i, n, 'weapon', 'ModelReferences/Worlds/Equipment/gear-1.png to gear-5.png')
if os.path.exists(OUT):
    for r in rd(OUT):
        k = (r['category'], r['model_id'])
        if k in rows: rows[k].update({c: r[c] for c in COLS[7:]})
        else: rows[k] = r
with open(OUT, 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.DictWriter(f, COLS); w.writeheader(); w.writerows(sorted(rows.values(), key=lambda r: (int(r['phase']), r['category'])))
c = {}
for r in rows.values(): c[(int(r['phase']), r['category'])] = c.get((int(r['phase']), r['category']), 0) + 1
print(len(rows), sorted(c.items()))

"""After art/blender/landhomes/build_land.py and BEFORE install.py: is a land's new set of houses what tall-houses.patch meant? Changes nothing.

python unity/out/handover/world-overhaul/prep/faults/tall-houses-check.py kunlun
Prints for each two-storeyed house on which side its door and its stair are, and which new files differ from the kit's."""
import glob, json, os, struct, sys
OUT, KIT = 'art/blender/out/homes-' + sys.argv[1] + '/', 'art/models/steam/kit/'
part = json.load(open(glob.glob(OUT + 'homes*.json')[0], encoding='utf8'))


def read(path):
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    return json.loads(d[20:20 + n]), d[28 + n:]


def shapes(path):
    """Every part's points by its name and material, so that a file only written anew does not count as changed."""
    j, b = read(path); out = []
    for x in j['nodes']:
        if 'mesh' not in x: continue
        for p in j['meshes'][x['mesh']]['primitives']:
            a = j['accessors'][p['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
            out.append((x['name'], j['materials'][p['material']]['name'] if 'material' in p else '', sorted(tuple(round(q, 3) for q in struct.unpack_from('<3f', b, o + i * v.get('byteStride', 12))) for i in range(a['count']))))
    return sorted(out)


bad = 0
for v in part['variants']:
    if v['storeys'] < 2 or not v['name'].endswith('Open'): continue
    ramp = [P for n, _, P in shapes(OUT + v['name'] + '.glb') if n.endswith('_RAMP')][0]
    door, stair = v['sockets']['doors'][0]['x'], sum(p[0] for p in ramp) / len(ramp); bad += door * stair > 0
    print('WRONG' if door * stair > 0 else 'ok   ', v['name'], 'door at', round(door, 2), 'stair at', round(stair, 2))
names = [v['name'] for v in part['variants']]; new = [n for n in names if not os.path.exists(KIT + n + '.glb')]
diff = [n for n in names if n not in new and shapes(OUT + n + '.glb') != shapes(KIT + n + '.glb')]
meant = [n for n in diff if ('TallHouse' in n or 'ShopTall' in n) and ('Open' in n or 'Room' in n)]
print('changed as meant:', meant); print('changed besides, to be looked at:', [n for n in diff if n not in meant] or 'none'); print('not in the kit yet:', new or 'none')
sys.exit(1 if bad else 0)

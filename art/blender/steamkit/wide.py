"""Models whose one detail level holds more than 65,535 points.

Unity keeps such a level as one mesh with a base point for each part, and short (16-bit) point numbers. When the game is packed, still
things are joined and the base is added into those numbers; past 65,535 they start again from nothing and the last parts are drawn
between the wrong points (the Mother Tree's posts and lamps, 2026-12-22). One part with long (32-bit) numbers makes the whole mesh long.
Nothing about the shape changes.

    python wide.py <model.glb> [more.glb]      mends them where they lie, and says which needed it
"""
import json
import struct
import sys


def widen(data):
    """The .glb's bytes with long point numbers wherever a mesh needs them, or None if none does."""
    size = struct.unpack_from('<I', data, 12)[0]
    j, raw = json.loads(data[20:20 + size]), bytearray(data[28 + size:28 + size + struct.unpack_from('<I', data, 20 + size)[0]])
    changed = False
    for mesh in j['meshes']:
        parts = [p for p in mesh['primitives'] if 'indices' in p]
        if sum(j['accessors'][p['attributes']['POSITION']]['count'] for p in parts) <= 65535 or any(j['accessors'][p['indices']]['componentType'] == 5125 for p in parts):
            continue
        p = min(parts, key=lambda q: j['accessors'][q['indices']]['count'])  # the smallest part: it costs the least
        a = j['accessors'][p['indices']]
        view = j['bufferViews'][a['bufferView']]
        at = view.get('byteOffset', 0) + a.get('byteOffset', 0)
        kind = {5121: 'B', 5123: 'H'}[a['componentType']]
        nums = struct.unpack_from(f"<{a['count']}{kind}", raw, at)
        while len(raw) % 4:
            raw.append(0)
        new = dict(a, componentType=5125, bufferView=len(j['bufferViews']))
        new.pop('byteOffset', None)
        j['bufferViews'].append({'buffer': 0, 'byteOffset': len(raw), 'byteLength': 4 * len(nums), 'target': 34963})
        raw += struct.pack(f'<{len(nums)}I', *nums)
        p['indices'] = len(j['accessors'])
        j['accessors'].append(new)
        changed = True
    if not changed:
        return None
    while len(raw) % 4:
        raw.append(0)
    j['buffers'][0]['byteLength'] = len(raw)
    text = json.dumps(j, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    return (b'glTF' + struct.pack('<II', 2, 28 + len(text) + len(raw)) + struct.pack('<I', len(text)) + b'JSON' + text
            + struct.pack('<I', len(raw)) + b'BIN\0' + bytes(raw))


if __name__ == '__main__':
    for path in sys.argv[1:]:
        with open(path, 'rb') as f:
            made = widen(f.read())
        print(path, 'mended' if made else 'needs nothing')
        if made:
            with open(path, 'wb') as f:
                f.write(made)

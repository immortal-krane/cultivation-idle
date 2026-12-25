"""look_hole3.py <sex>: open edges of the light petticoat at each step of game.py, without the bake"""
import re
t = open('game.py', encoding='utf8').read().split('\ndef charts(')[0]
def tell(tag, o):
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); b = [e for e in bm.edges if len(e.link_faces) == 1]; zz = [(e.verts[0].co.z + e.verts[1].co.z) / 2 for e in b]
    print('HOLE', tag, 'faces', len(bm.faces), 'open', len(b), np.histogram(zz, np.arange(0, 1.3, .1))[0].tolist(), 'front', sum(1 for e in b if e.verts[0].co.y < 0 and .25 < e.verts[0].co.z < .6), 'span', round(min(zz or [0]), 2)); bm.free()
a = "layer(nm['skirt_petti'], [nm['skirt_main']] + ov, .0090);"; assert t.count(a) == 1
t = t.replace(a, "tell('thinned', nm['skirt_petti']); " + a + " tell('layered', nm['skirt_petti']);") + "\ntell('end', nm['skirt_petti']); tell('main', nm['skirt_main'])\n"
exec(compile(t, 'game.py', 'exec'))

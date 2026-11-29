"""Four glazed wine jars of different heights, from art/model-refs/props/wineJars.png, sealed with cloth."""
import kit
import parts as P


def build():
    m = kit.Model('wineJars')
    P.jar(m, (-0.45, 0.2, 0), 1.7, body='#5a2f24', lid='#a83a2a')
    P.jar(m, (0.45, 0.3, 0), 1.35, body='#3f4a3a', lid='#c9b58a')
    P.jar(m, (0.1, -0.45, 0), 1.1, body='#6b3a22', lid='#a83a2a')
    P.jar(m, (-0.6, -0.5, 0), 0.85, body='#4a3328', lid='#c9b58a')
    return m.finish()


obj, tris = build()
result = {"object": obj.name, "triangles": tris, "size": [round(d, 2) for d in obj.dimensions]}

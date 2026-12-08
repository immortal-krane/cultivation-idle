"""The Red Cord Tower of Redcord Watch in the Southern Wilds (docs/map-sheets/southern-wilds.md,
"Changed after your notes"; first drawn as the pagoda watchtower, 1): 8 m square and about 22 m
tall on a rise across the footbridge, three storeys under three roofs, a lookout gallery on the
top one, red frames and red cords, where it sees both Redcord Falls and the raised causeway.

Built by the red city's pagoda (redcity.py) in its colours. The front faces -Y.
"""
import redcity as C


def build():
    return C.pagoda('redCordTower', [3.4, 2.9, 2.5], [6.2, 4.8, 4.4], 4.0, 1.8)


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}

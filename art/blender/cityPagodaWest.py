"""Red Dust City's West Pagoda (docs/map-sheets/red-dust.md, number 2): four roofs, about 14 m
square at its terrace and 27 m tall, beside the Great Pagoda.

Built as the Great Pagoda is (redcity.py, pagoda), one storey fewer and narrower. The front faces -Y.
"""
import redcity as C

obj, tris = C.pagoda('cityPagodaWest', [5.4, 4.4, 3.6, 2.9], [4.8, 3.6, 3.3, 3.0], 7.0, 2.6)
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}

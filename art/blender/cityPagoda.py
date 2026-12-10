"""Red Dust City's Great Pagoda (docs/map-sheets/red-dust.md, number 1): five roofs, about 18 m
square at its terrace and 36 m to the top of its finial, the tallest thing in the city.

A stone terrace and stair, a broad first storey with its studded door, four narrower storeys above
it, a slate skirt roof between each with red lanterns at the corners, and a pointed top roof with a
tall gilt finial. The front faces -Y.
"""
import redcity as C

obj, tris = C.pagoda('cityPagoda', [7.0, 5.7, 4.7, 3.9, 3.2], [6.0, 4.0, 3.6, 3.3, 3.0], 9.0, 3.2)
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}

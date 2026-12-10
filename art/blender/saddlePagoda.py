"""The Saddle Pagoda of Cloudsaddle Monastery on Cloudpiercer (docs/map-sheets/cloudpiercer.md, 1):
twelve metres square on its terrace and 34 m tall, seven storeys of pale wall in red frames under
slate roofs, lanterns at every corner, a tall gilt finial over the sea of cloud.

Built by the city's pagoda (redcity.py) in its colours. The front faces -Y.
"""
import redcity as C


def build():
    return C.pagoda('saddlePagoda', [4.8, 4.2, 3.7, 3.2, 2.8, 2.4, 2.0], [4.2, 3.6, 3.3, 3.1, 2.9, 2.7, 2.5], 6.0, 2.2)


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}

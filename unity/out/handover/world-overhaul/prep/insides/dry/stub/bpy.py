import json,os
from unittest.mock import MagicMock
class Mat:
    def __init__(s,n): s.name=n; s.diffuse_color=(.5,.5,.5,1); s.node_tree=MagicMock(); s.use_nodes=False; s.new=True
class Mats(dict):
    def get(s,n,d=None): return dict.get(s,n,d)
    def new(s,n): s[n]=Mat(n); return s[n]
    def __iter__(s): return iter(s.values())
class D: pass
data=D(); data.materials=Mats(); data.images=MagicMock(); data.objects=MagicMock(); data.meshes=MagicMock(); data.collections=MagicMock()
data.images.get=lambda n:None
context=MagicMock(); ops=MagicMock(); types=MagicMock(); app=MagicMock()
_f=os.environ.get('MATS')
if _f and os.path.exists(_f):
    for n,c in json.load(open(_f)).items(): data.materials.new(n).diffuse_color=tuple(c)
KIT=set(data.materials.keys())

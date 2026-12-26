"""The fire that stands in the forge's mouth (wayside.py), kept for look8.py."""
import os,pickle
from d_kit import V, build, mesh
v=[x for x in V if x[1]=='mouthFire'][0]; pickle.dump(mesh(build(v)[0]),open('fire.pkl','wb'))

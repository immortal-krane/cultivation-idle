"""Draws the hall with stand-ins for Blender and keeps it for hall_check.py and pic.py. Run by try.sh."""
import faulthandler
import pickle

faulthandler.dump_traceback_later(90, exit=True)
from d_kit import V, build, mesh  # noqa: E402

m, k = build(next(v for v in V if v[1] == 'cavernAbode'))
T = mesh(m)
print('triangles', len(T[0]), '| lamps', len(k['lights']), '| solid things', len(k['boxes']), '| colours', sorted({x.name for x in m.mats}))
pickle.dump((T, k), open('now.pkl', 'wb'))

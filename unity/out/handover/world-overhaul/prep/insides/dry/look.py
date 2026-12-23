"""look.py <name> <views.json>: pictures of what house.py built: from outside, from inside, and each level from above (views.json: out, in, plans)."""
import sys,json,pickle
from dry import *; import os; os.makedirs('out',exist_ok=True)
n=sys.argv[1]; d=pickle.load(open(n+'.pkl','rb')); L=[(l['x'],l['y'],l['z'],l['reach']*1.25,(1,.78,.52),1.1) for l in d['lights']]
both=tuple(np.concatenate([a,b]) for a,b in zip(d['O'],d['R'])); V=json.load(open(sys.argv[2])); I=dict(sunp=0,ambient=(.2,.2,.21))
out=[]
for v in V['out']: out.append(draw(d[v.get('of','O')],v['eye'],v['to'],W=760,H=560,ground=0,lens=v.get('lens',35)))
png(f'out/{n}_out.png',grid(out,2))
ims=[draw(both,v['eye'],v['to'],W=760,H=560,lens=v.get('lens',18),lights=[l for l in L if abs(l[2]-v['eye'][2])<7],**I) for v in V['in']]
png(f'out/{n}_in.png',grid(ims,3))
pl=[]
for z0,z1 in V['plans']:
    T=d['R'][0]; k=(T[:,:,2].min(1)>z0-.1)&(T[:,:,2].max(1)<z1); q=tuple(a[k] for a in d['R']); pl.append(draw(q,(0,0,60),(0,.001,0),W=900,H=660,ortho=26,sunp=.5,ambient=(.5,.5,.52)))
png(f'out/{n}_plans.png',grid(pl,2))

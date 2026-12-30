"""doors.py <name>, from the repository's root, after try.sh <name>: is a wall drawn across a door? The walk cannot tell: a drawn wall stops nobody.
Says what stands within 0.8 m of the sill, in the room's model or the open one, over the middle of the opening. Blender's python has numpy."""
import pickle,sys,json
n=sys.argv[1]; sys.path.insert(0,f'art/blender/out/_dry_{n}')
import numpy as np
d=pickle.load(open(f'art/blender/out/_dry_{n}/{n}.pkl','rb')); b=json.load(open(f'art/blender/out/_dry_{n}/{n}.boxes.json'))
for g in b['insides']:
    for q in g['doors']:
        ax=1 if q['face']%180==0 else 0; o=1-ax
        for who in 'OR':
            T=d[who][0]; hits=set()
            for fu in (-.3,0,.3):
                for fz in (.3,.6,.85):
                    u=q['xy'[o]]+fu*q['w']; z=q['z']+fz*q['h']
                    A,B,C=(T[:,i][:,[o,2]] for i in range(3)); P=np.array([u,z])
                    s=lambda p,r:(p[:,0]-P[0])*(r[:,1]-P[1])-(p[:,1]-P[1])*(r[:,0]-P[0])
                    a,bb,c=s(A,B),s(B,C),s(C,A); t=a+bb+c; ok=(abs(t)>1e-9)&(((a>=0)&(bb>=0)&(c>=0))|((a<=0)&(bb<=0)&(c<=0)))
                    y=(T[ok,2,ax]*a[ok]+T[ok,0,ax]*bb[ok]+T[ok,1,ax]*c[ok])/t[ok]
                    hits|={round(float(v),2) for v in y if abs(v-q['xy'[ax]])<.8}
            if hits: print('ACROSS THE DOOR',(q['x'],q['y'],q['z']),{'O':'open model','R':'room'}[who],sorted(hits))
print(n,'doors looked at')

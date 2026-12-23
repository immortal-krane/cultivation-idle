"""house.py <name>: builds an insides.py house, open model and room, without Blender: sizes, colours, and what walk.py and look.py read."""
import sys,json; NAME=sys.argv[1]
from d_kit import *
import insides
row={v[1]:v for v in insides.opened(None)+insides.opened(insides.of({'base':NAME}).set)+insides.rooms()}
KIT=set(json.load(open(LIVE+'/../models/steam/kit/kit.json'))['materials']); before=set(bpy.data.materials)
H=insides.of({'base':NAME}); O={}; wings=[build(row[f'{NAME}Room{k}']) for k in range(len(H.wings))]; rm=wings[0][0]
Ms=[]
for k,(rm,rk) in enumerate(wings):
    Ms.append(mesh(rm)); looks=sum(1 for q in rk['spots'] if q.get('look'))
    print(f'room {k} ({H.wings[k]["use"]}): triangles',len(Ms[-1][0]),'| places',len(rk['spots']),'people',looks,'| lamps',len(rk['lights']),'| colours off the shared sheet:',sorted({x.name for x in rm.mats}-KIT) or 'none')
    if looks>12: print('  TOO MANY people for one wing: 12 is the most')
    if len(rk['lights'])>16: print('  TOO MANY lamps for one wing: 16 is the most')
    if len(Ms[-1][0])>35000: print('  TOO HEAVY: 35,000 triangles is the most')
    if not any(len(q.get('way') or [])>1 for q in rk['spots']): print('  NO PLACE WITH A WAY from its door or entry: the game check needs one')
Rm=tuple(np.concatenate(q) for q in zip(*Ms)); rk={n:[q for _,w in wings for q in w[n]] for n in ('spots','lights','boxes')}
for lod in (0,1,2):
    sp=build(row[NAME+'Open'],lod); O[lod]=(mesh(sp[0]),sp[1]); 
    c=H.closed(dict(name=NAME,w=row[NAME+'Open'][2],d=row[NAME+'Open'][3],storeys=1,wealth=0,roof=None,seed=sum(ord(q)*(i+1) for i,q in enumerate(NAME))),lod); cm=mesh(c[0]); print('lod',lod,'closed',len(cm[0]),'open',len(O[lod][0][0]),'new colours',sorted({x.name for x in sp[0].mats}-{x.name for x in c[0].mats}),'boxes',len(c[1]['cols']),'->',len(sp[1]['cols']))
    if lod==0: C=cm
sk=O[0][1]
for q in sk['insides']: print(json.dumps(q))
json.dump({'open':[list(q) for q in sk['cols']],'room':rk['boxes'],'spots':rk['spots'],'insides':sk['insides'],'apart':getattr(H,'apart','')},open(NAME+'.boxes.json','w'))
import pickle; pickle.dump({'C':C,'O':O[0][0],'R':Rm,'lights':rk['lights'],'levels':[list(l) for g in H.wings for l in g['levels']]},open(NAME+'.pkl','wb'))
for g in H.wings:
    for a,b in g['shafts']:
        T=O[0][0][0]; c=T.mean(1); lid=(np.ptp(T[:,:,2],axis=1)<.01)&(abs(c[:,2]-b[2])<.05)&(T[:,:,0].min(1)<b[0]-.05)&(T[:,:,0].max(1)>a[0]+.05)&(T[:,:,1].min(1)<b[1]-.05)&(T[:,:,1].max(1)>a[1]+.05)
        mid=np.array([(a[0]+b[0])/2,(a[1]+b[1])/2]); inside=0
        for t in T[lid][:,:,:2]:
            s=[(t[(i+1)%3]-t[i])@np.array([[0,1],[-1,0]])@(mid-t[i]) for i in range(3)]; inside+=all(q>=0 for q in s) or all(q<=0 for q in s)
        if inside: print('  A FLOOR LIES ACROSS THE STAIR that comes up at',[round(float(v),2) for v in (*mid,b[2])])

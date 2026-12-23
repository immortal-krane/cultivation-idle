import sys; N=sys.argv[1]; from d_kit import *
v=[q for q in V if q[1]=='emptyArmoury'][0]; ims=[]
for lod in (0,1,2):
    q=build(v,lod); m=mesh(q[0]); print(N,lod,'triangles',len(m[0]),'mats',sorted(x.name for x in q[0].mats),'boxes',len(q[1]['cols']),'top',round(float(m[0][:,:,2].max()),2),'wide',[round(float(np.ptp(m[0][:,:,k])),2) for k in (0,1)])
    if lod==1: ims[3]=draw(m,(-14,-15,5),(0,0,1.3),W=760,H=460,ground=0,lens=32)
    if lod==0:
        for e in ((-20,-3,2.6),(20,3,2.6),(-14,-15,5),(9,-13,4)): ims.append(draw(m,e,(0,0,1.3),W=760,H=460,ground=0,lens=32))
png(N+'.png',grid(ims,2))

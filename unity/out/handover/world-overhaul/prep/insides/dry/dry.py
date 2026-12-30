"""Builds kit models with stand-ins for Blender's own modules and draws them in plain colours. Used by house.py and look.py."""
import sys,os,math,json,zlib,struct,time
import numpy as np
S=os.path.dirname(os.path.abspath(__file__)); LIVE=os.path.abspath(S+'/../..').replace('\\','/'); COPY=os.environ['COPY']
sys.path[:0]=[S+'/stub',COPY,LIVE+'/steamkit',LIVE]
from mathutils import Vector,Matrix
import kit,kits,market,landmarks,country,places,rooms,lodging,caverns,gathering,willow,soul,frost,streetlife,watertown
kits.PROPS.update(market.PROPS)
def mesh(m,flip=False):
    """triangles, colour, glow, smooth normals of a kit.Model"""
    bm=m.bm; idx={id(v):i for i,v in enumerate(bm.verts)}; P=np.array([v.co.d for v in bm.verts],float)
    T=[];C=[];G=[];N=[];vn=np.zeros_like(P); rows=[]
    for f in bm.faces:
        n=np.array(f._n().d); l=np.linalg.norm(n); ii=[idx[id(v)] for v in f.verts]
        if f.smooth: vn[ii]+=n
        rows.append((f,n/l if l>1e-12 else n,ii))
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
    for f,n,ii in rows:
        mt=m.mats[f.material_index]; c=mt.diffuse_color[:3]; g=1.0 if mt.name.startswith('lanternPaper') or mt.name=='caveSky' else 0.0
        for k in range(1,len(ii)-1):
            t=(ii[0],ii[k],ii[k+1]); T.append(P[list(t)]); C.append(c); G.append(g); N.append(vn[list(t)] if f.smooth else np.array([n,n,n]))
    return np.array(T),np.array(C),np.array(G),np.array(N)
def raster(P,W,H,eyez,attrs=None):
    """P: (n,3,3) screen x,y and depth (1/z linear for persp). gives id buffer and bary."""
    Z=np.full((H,W),-np.inf); I=np.full((H,W),-1,int); B=np.zeros((H,W,2))
    x0=np.clip(np.floor(P[:,:,0].min(1)),0,W).astype(int); x1=np.clip(np.ceil(P[:,:,0].max(1))+1,0,W).astype(int)
    y0=np.clip(np.floor(P[:,:,1].min(1)),0,H).astype(int); y1=np.clip(np.ceil(P[:,:,1].max(1))+1,0,H).astype(int)
    for i in np.nonzero((x1>x0)&(y1>y0))[0]:
        a,b,c=P[i]; d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        X=np.arange(x0[i],x1[i])+.5; Y=(np.arange(y0[i],y1[i])+.5)[:,None]
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d
        k=(u>=0)&(v>=0)&(u+v<=1)
        if not k.any(): continue
        z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]); s=(slice(y0[i],y1[i]),slice(x0[i],x1[i])); k&=z>Z[s]
        Z[s][k]=z[k]; I[s][k]=i; B[s][k]=np.stack([np.broadcast_to(u,k.shape)[k],np.broadcast_to(v,k.shape)[k]],1)
    return Z,I,B
def basis(d):
    f=np.array(d,float); f/=np.linalg.norm(f); r=np.cross(f,(0,0,1.)); r=r/np.linalg.norm(r) if np.linalg.norm(r)>1e-4 else np.array((1.,0,0)); return r,np.cross(r,f),f
def clip_near(T,extra,e,f,near=.05):
    """cut triangles at the near plane"""
    D=(T-e)@f; ok=(D>near).all(1); out=[T[ok]]; ex=[[a[ok] for a in extra]]
    for i in np.nonzero((D>near).any(1)&~ok)[0]:
        poly=[];q=T[i];n=extra[-1][i];d=D[i]
        for k in range(3):
            j=(k+1)%3
            if d[k]>near: poly.append((q[k],n[k]))
            if (d[k]>near)!=(d[j]>near): t=(near-d[k])/(d[j]-d[k]); poly.append((q[k]+t*(q[j]-q[k]),n[k]+t*(n[j]-n[k])))
        for k in range(1,len(poly)-1):
            out.append(np.array([[poly[0][0],poly[k][0],poly[k+1][0]]])); ex.append([a[i:i+1] for a in extra[:-1]]+[np.array([[poly[0][1],poly[k][1],poly[k+1][1]]])])
    return np.concatenate(out),[np.concatenate([x[j] for x in ex]) for j in range(len(extra))]
def draw(M,eye,to,W=640,H=480,lens=35,ortho=None,ground=None,gcol=(.25,.24,.2),night=False,lights=(),sun=(-.55,-.75,1.1),cull=True,ss=2,ambient=None,sunp=1.0):
    T,C,G,N=M
    if ground is not None:
        g=60.; q=[]
        n=24; xs=np.linspace(-g,g,n+1)
        gt=np.array([[(-g,-g,ground),(g,-g,ground),(g,g,ground)],[(-g,-g,ground),(g,g,ground),(-g,g,ground)]],float)
        T=np.concatenate([T,gt]);C=np.concatenate([C,[gcol]*2]);G=np.concatenate([G,[0,0]]);N=np.concatenate([N,np.tile((0,0,1.),(2,3,1))])
    e=np.array(eye,float); r,u,f=basis(np.array(to,float)-e); W2,H2=W*ss,H*ss
    if cull:
        fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); k=((e-T[:,0])*fn).sum(1)>0 if ortho is None else (fn@f)<0
    else: k=np.ones(len(T),bool)
    T0=T; T,C,G,N=T[k],C[k],G[k],N[k]
    if ortho is None:
        T,(C,G,N)=clip_near(T,[C,G,N],e,f); R=T-e; z=R@f; s=lens/36*W2; P=np.stack([W2/2+R@r/z*s,H2/2-R@u/z*s,1/z],2)
    else:
        R=T-e; s=W2/ortho; P=np.stack([W2/2+R@r*s,H2/2-R@u*s,-(R@f)],2)
    Z,I,B=raster(P,W2,H2,0); hit=I>=0; i=I[hit]; b=B[hit]
    # true weights
    if ortho is None:
        w=np.stack([1-b[:,0]-b[:,1],b[:,0],b[:,1]],1)*P[i,:,2]; w/=w.sum(1,keepdims=True)
    else: w=np.stack([1-b[:,0]-b[:,1],b[:,0],b[:,1]],1)
    pos=(w[:,:,None]*T[i]).sum(1); nor=(w[:,:,None]*N[i]).sum(1); nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-9)
    amb=np.array((.10,.13,.22))*.35 if night else np.array((.5,.54,.6))*.75
    if ambient is not None: amb=np.array(ambient)
    light=amb*(.65+.35*nor[:,2:3])
    if sunp:
        L=np.array(sun,float); L/=np.linalg.norm(L); sr,su,sf=basis(-L)
        body=T0[:len(T0)-(2 if ground is not None else 0)]; lo=body.reshape(-1,3).min(0); hi=body.reshape(-1,3).max(0); c=(lo+hi)/2; rad=max(np.linalg.norm(hi-lo)/2,1)*1.05; n=1000; k=n/2/rad
        Q=np.stack([n/2+(body-c)@sr*k,n/2-(body-c)@su*k,-((body-c)@sf)],2); SZ,_,_=raster(Q,n,n,0)
        q=pos+nor*.012*max(1,rad/3)-c; sx=np.clip((n/2+q@sr*k).astype(int),0,n-1); sy=np.clip((n/2-q@su*k).astype(int),0,n-1); lit=-(q@sf)+.012*rad>SZ[sy,sx]
        col=np.array((.45,.55,.9))*.16 if night else np.array((1.,.95,.86))*2.4*sunp
        light=light+np.maximum(nor@L,0)[:,None]*lit[:,None]*col
    for (x,y,z_,reach,lc,p) in lights:
        d=np.array((x,y,z_))-pos; l=np.linalg.norm(d,axis=1); fall=np.clip(1-l/reach,0,1)**2; light=light+(np.maximum((nor*d).sum(1)/np.maximum(l,1e-6),0)*.8+.2)[:,None]*fall[:,None]*np.array(lc)*p
    c=C[i]*light; g=G[i]; c=np.where(g[:,None]>0,np.maximum(c,C[i]*(1.6 if night or not sunp else 1.0)),c)
    im=np.zeros((H2,W2,3))+(np.array((.012,.018,.035)) if night else np.array((.55,.62,.7))); im[hit]=c
    im=im.reshape(H,ss,W,ss,3).mean((1,3)); im=np.clip(im/(1+im*.18),0,1); return np.where(im<=.0031308,im*12.92,1.055*im**(1/2.4)-.055)
def png(path,im):
    a=(np.clip(im,0,1)*255+.5).astype(np.uint8); h,w=a.shape[:2]; raw=b''.join(b'\0'+a[y].tobytes() for y in range(h))
    k=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)); open(path,'wb').write(b'\x89PNG\r\n\x1a\n'+k(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+k(b'IDAT',zlib.compress(raw,6))+k(b'IEND',b''))
def grid(ims,cols):
    h,w=ims[0].shape[:2]; rows=(len(ims)+cols-1)//cols; o=np.ones((rows*(h+4),cols*(w+4),3))*.05
    for k,im in enumerate(ims): y,x=divmod(k,cols); o[y*(h+4):y*(h+4)+h,x*(w+4):x*(w+4)+w]=im
    return o

# The rule of Ink.shader "Lines", worked out on made-up ground (numpy only; no Unity).
import numpy as np, zlib, struct, sys
W,H=800,450; FOV=60
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def dunes(x,z): return 2.6*np.sin(z*.105+.6*np.sin(x*.03))+.8*np.sin(x*.07+z*.02)
def bank(x,z): return 1.5*ss(14,16.5,z+1.2*np.sin(x*.08))*-1+.3*np.sin(x*.05)
def cliffup(x,z): return 14*ss(38,44,z+3*np.sin(x*.06))-6*ss(60,90,z)
def cliffdown(x,z): return -16*ss(5,9,z+.8*np.sin(x*.2))+.4*np.sin(x*.05+z*.05)
def hills(x,z): return 9*np.exp(-((x-14)**2+(z-55)**2)/500)+7*np.exp(-((x+25)**2+(z-80)**2)/700)
def scene(g,pitch,eye,things):
    tn=np.tan(np.radians(FOV/2)); X,Y=np.meshgrid(((np.arange(W)+.5)/W*2-1)*tn*W/H,(1-(np.arange(H)+.5)/H*2)*tn)
    p=np.radians(pitch); D=np.stack([X,Y*np.cos(p)+np.sin(p),-Y*np.sin(p)+np.cos(p)],-1); E=np.array([0,float(g(0.,0.))+eye,0])
    t=np.full((H,W),.3); hit=np.zeros((H,W),bool); last=t.copy()
    N=H*W; F=D.reshape(-1,3); t=t.ravel(); hit=hit.ravel(); last=last.ravel(); live=np.arange(N)
    while live.size:
        P=E+F[live]*t[live,None]; u=P[:,1]<g(P[:,0],P[:,2]); hit[live[u]]=True; live=live[~u]
        last[live]=t[live]; t[live]+=np.maximum(.012*t[live],.03); live=live[t[live]<900]
    t,hit,last=t.reshape(H,W),hit.reshape(H,W),last.reshape(H,W)
    a,b=last,t
    for i in range(26):
        m=(a+b)/2; P=E+D*m[...,None]; under=P[...,1]<g(P[...,0],P[...,2]); b=np.where(under,m,b); a=np.where(under,a,m)
    d=np.where(hit,b,5000.); ground=hit.copy()
    if things:
        for lo,hi in [((-9,-3,24),(-3,4.5,30))]:
            lo,hi=np.array(lo,float),np.array(hi,float); lo[1]+=g(-6.,24.); hi[1]+=g(-6.,24.)
            with np.errstate(all='ignore'): q,r=(lo-E)/D,(hi-E)/D
            n,f=np.minimum(q,r).max(-1),np.maximum(q,r).min(-1); s=(n<f)&(n>0)&(n<d); d=np.where(s,n,d); ground&=~s
        c=np.array([5,g(5.,12.)+.2,12]); R=1.1; A=(D**2).sum(-1); B=(D*(E-c)).sum(-1); q=B*B-A*(((E-c)**2).sum()-R*R); n=(-B-np.sqrt(np.maximum(q,0)))/A; s=(q>0)&(n>0)&(n<d); d=np.where(s,n,d); ground&=~s
    return d,ground,E,D
def roll(a,x,y): # the pixel x to the right and y up
    return np.roll(a,(y,-x),(0,1))
def ink(d,ground,E,D,keep):
    L=np.log(d); T={(x,y):roll(L,x,y) for x in(-1,0,1) for y in(-1,0,1)}
    gx=-T[-1,1]-2*T[-1,0]-T[-1,-1]+T[1,1]+2*T[1,0]+T[1,-1]; gy=-T[-1,-1]-2*T[0,-1]-T[1,-1]+T[-1,1]+2*T[0,1]+T[1,1]
    e=np.hypot(gx,gy); s=ss(5,25,d); lo,hi=.18+(.8-.18)*s,.45+(1.3-.45)*s; line=ss(lo,hi,e)*(1-ss(70,190,d))*(d<=4900)
    line[[0,1,-1,-2]]=0; line[:,[0,1,-1,-2]]=0
    if keep>=1: return line
    m=(ground|(d>150)).astype(float); bare=np.min([roll(m,x,y) for x in(-1,0,1) for y in(-1,0,1)],0)
    K=[(-1,1),(0,1),(1,1),(-1,0),(1,0),(-1,-1),(0,-1),(1,-1)]
    least,most=L.copy(),L.copy(); n=np.zeros((H,W,2)); f=np.zeros((H,W,2))
    for k in K:
        c=T[k]<least; least=np.where(c,T[k],least); n[c]=k; c=T[k]>most; most=np.where(c,T[k],most); f[c]=k
    aw=n-f+[0,-.001]; aw/=np.hypot(*np.moveaxis(aw,-1,0))[...,None]; P=E+D*d[...,None]; J,I=np.mgrid[0:H,0:W]
    def at(o): return P[np.clip(np.floor(J+.5-o[...,1]).astype(int),0,H-1),np.clip(np.floor(I+.5+o[...,0]).astype(int),0,W-1)]
    side=np.stack([-aw[...,1],aw[...,0]],-1); p=at(aw*2); al=at(aw*4)-p
    def up(q): c=np.cross(al,q-p); return np.abs(c[...,1])/np.maximum(np.linalg.norm(c,axis=-1),1e-12)
    flat=np.maximum(up(at(aw*2+side*2)),up(at(aw*2-side*2))); v=p-E; down=-v[...,1]/np.linalg.norm(v,axis=-1)
    drop=at(n)[...,1]-at(f)[...,1]; cl=np.maximum(1-ss(.6,.76,flat),ss(.17,.3,down)*ss(5,10,drop))
    return np.where(bare>.99,line*(keep+(1-keep)*cl),line)
def paint(d,ground,E,D,line,sand):
    P=E+D*d[...,None]; n=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)); n/=np.maximum(np.linalg.norm(n,axis=-1),1e-9)[...,None]; s=.6+.4*np.abs(n@np.array([.5,.7,-.5]))
    c=np.where(ground[...,None],np.array(sand)*s[...,None],np.array([.55,.5,.47])*s[...,None]); c[d>4900]=[.72,.78,.84]
    c=c*(1-line[...,None]*.85)+np.array([.2,.22,.23])*line[...,None]*.85*.6; return (np.clip(c,0,1)*255).astype(np.uint8)
def png(p,a):
    h,w,_=a.shape; raw=b"".join(b"\0"+r.tobytes() for r in a); k=lambda t,b:struct.pack(">I",len(b))+t+b+struct.pack(">I",zlib.crc32(t+b))
    open(p,"wb").write(b"\x89PNG\r\n\x1a\n"+k(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+k(b"IDAT",zlib.compress(raw,6))+k(b"IEND",b""))
rows=[]
print("%-22s %9s %9s %9s %9s"%("scene","ground 1","ground 0","things 1","things 0"))
for name,g,pitch,eye,th,sand in [("dunes",dunes,-7,2.3,1,(.85,.72,.45)),("low bank",bank,-10,2.3,1,(.42,.38,.35)),("hills on the sky",hills,-3,2.3,1,(.5,.6,.35)),("snow bank from above",lambda x,z:bank(x,z)*1.7,-30,7,1,(.86,.88,.92)),("cliff from below",cliffup,0,2.3,0,(.55,.52,.5)),("cliff looked over",cliffdown,-35,2.3,0,(.55,.52,.5))]:
    s=scene(g,pitch,eye,th); a,b=ink(*s,1),ink(*s,0); t=~s[1]&(s[0]<150); near=np.max([roll(t,x,y) for x in(-1,0,1) for y in(-1,0,1)],0)
    print("%-22s %9.0f %9.0f %9.0f %9.0f"%(name,a[~near].sum(),b[~near].sum(),a[near].sum(),b[near].sum()))
    rows.append(np.concatenate([paint(*s,a,sand),paint(*s,b,sand)],1)[::1])
png(sys.argv[1],np.concatenate(rows,0)); png(sys.argv[2],np.concatenate(rows[:2]+rows[4:],0))

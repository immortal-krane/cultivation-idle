import re,sys
sys.stdout.reconfigure(line_buffering=True)
t=open(__import__("os").path.join(__import__("os").path.dirname(__file__),"sim.py")).read(); t=t[:t.index("rows=[]")].replace("W,H=800,450","W,H=200,450")
new=t.replace("cl=np.maximum(1-ss(.6,.76,flat),ss(.17,.3,down)*ss(5,10,drop))","""
    vv=-v/np.linalg.norm(v,axis=-1)[...,None]
    def gr(q): c=np.cross(al,q-p); c/=np.maximum(np.linalg.norm(c,axis=-1),1e-12)[...,None]; return np.abs(c[...,1]),np.abs((c*vv).sum(-1))
    ua,ga=gr(at(aw*2+side*2)); ub,gb=gr(at(aw*2-side*2)); gz=np.where(ua>ub,ga,gb); ratio=gz/np.maximum(down,1e-3)
    cl=np.maximum(1-ss(.6,.76,flat),ss(.17,.3,down)*ss(5,10,drop)*ss(LO,HI,ratio)); R.append((ratio,line*(bare>.99)*ss(.17,.3,down)*ss(5,10,drop)))""")
assert new!=t
A={}; exec(t,A); B={"R":[],"LO":.5,"HI":.8}; exec(new,B); import numpy as np; ss=A["ss"]
def grid(g,s): # the land's own triangles, s metres
    def f(x,z):
        x,z=np.asarray(x,float),np.asarray(z,float); a,b=np.floor(x/s)*s,np.floor(z/s)*s; u,v=(x-a)/s,(z-b)/s; h00,h11=g(a,b),g(a+s,b+s)
        return np.where(u>v,h00+(g(a+s,b)-h00)*u+(h11-g(a+s,b))*v,h00+(g(a,b+s)-h00)*v+(h11-g(a,b+s))*u)
    return f
def knoll(R,deg): # a crest of radius R that ends in a slope of deg, 14 m down
    T=np.tan(np.radians(deg))
    def g(x,z): r=np.maximum(z-4+.6*np.sin(x*.2),0); w=R*np.sin(np.radians(deg)); y=np.where(r<w,-(R-np.sqrt(np.maximum(R*R-np.minimum(r,w)**2,0))),-(R-R*np.cos(np.radians(deg)))-(r-w)*T); return np.maximum(y,-14)+.2*np.sin(x*.11)
    return g
def lip(w): return lambda x,z:-16*np.clip((z-6+.8*np.sin(x*.2))/w,0,1)+.3*np.sin(x*.05+z*.05)
S=[("cliff, 1 m to fall 16",lip(1.)),("cliff, 3 m",lip(3.)),("cliff, 4 m, rounded",A["cliffdown"]),("knoll R 25, 25 deg",knoll(25,25)),("knoll R 12, 30 deg",knoll(12,30)),("knoll R 6, 35 deg",knoll(6,35)),("knoll R 3, 35 deg",knoll(3,35))]
print("%-24s %5s %5s %8s %8s %8s   ratio 10/50/90%%"%("scene","grid","eye","as was","today","new"))
for n,g in S:
    for s in (1.,):
        for eye,pitch in((3.4,-16),):
            q=A["scene"](grid(g,s),pitch,eye,0); B["R"].clear(); a,b,c=A["ink"](*q,1),A["ink"](*q,0),B["ink"](*q,0); r,w=B["R"][0]; k=w>.05
            print("%-24s %5.1f %5.1f %8.0f %8.0f %8.0f   %s"%(n,s,eye,a.sum(),b.sum(),c.sum(),np.round(np.percentile(r[k],[10,50,90]),2) if k.sum()>5 else "-"))

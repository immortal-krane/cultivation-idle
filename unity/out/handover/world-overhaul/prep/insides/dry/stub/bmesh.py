from mathutils import Vector
from collections import defaultdict
class V:
    __slots__=('co','link_faces','index')
    def __init__(s,c): s.co=c; s.link_faces=[]
class L:
    __slots__=('vert','uv')
    def __init__(s,v): s.vert=v; s.uv={}
    def __getitem__(s,k): return s.uv.setdefault(k,U())
class U: uv=(0,0)
class F:
    def __init__(s,vs): s.verts=list(vs); s.loops=[L(v) for v in vs]; s.material_index=0; s.smooth=False; s.normal=Vector()
    def _n(s):
        n=Vector(); p=[v.co for v in s.verts]
        for a,b in zip(p,p[1:]+p[:1]): n+=Vector(((a.y-b.y)*(a.z+b.z),(a.z-b.z)*(a.x+b.x),(a.x-b.x)*(a.y+b.y)))
        return n
    def normal_update(s): s.normal=s._n().normalized()
    def normal_flip(s): s.verts.reverse(); s.loops.reverse(); s.normal=-s.normal
    def calc_area(s): return s._n().length/2
    def calc_center_median(s):
        c=Vector()
        for v in s.verts: c+=v.co
        return c/len(s.verts)
class Seq(list):
    def __init__(s,own=None): s.own=own
    def ensure_lookup_table(s): pass
    def index_update(s): pass
class Verts(Seq):
    def new(s,c): v=V(Vector(c)); s.append(v); return v
class Faces(Seq):
    seen=None
    def new(s,vs):
        k=frozenset(id(v) for v in vs)
        if s.seen is None: s.seen=set()
        if k in s.seen: raise ValueError('face exists')
        if len(k)!=len(vs): raise ValueError('same vert')
        s.seen.add(k); f=F(vs); s.append(f)
        for v in vs: v.link_faces.append(f)
        return f
class Edges(Seq):
    def get(s,k): return None
class Uv:
    def new(s,n): return n
class Lay: uv=Uv()
class Lp: layers=Lay()
class BM:
    def __init__(s): s.verts=Verts(); s.faces=Faces(); s.edges=Edges(); s.loops=Lp()
    def free(s): pass
def new(): return BM()
class ops:
    @staticmethod
    def recalc_face_normals(bm,faces):
        S=set(map(id,faces)); em=defaultdict(list)
        for f in faces:
            f.normal_update()
            for a,b in zip(f.verts,f.verts[1:]+f.verts[:1]): em[frozenset((id(a),id(b)))].append((f,id(a)))
        done=set()
        for f0 in faces:
            if id(f0) in done: continue
            comp=[f0]; done.add(id(f0)); st=[f0]
            while st:
                f=st.pop()
                vs=f.verts
                for a,b in list(zip(vs,vs[1:]+vs[:1])):
                    for g,_ in em[frozenset((id(a),id(b)))]:
                        if id(g) in done: continue
                        gv=g.verts; same=any(x is a and y is b for x,y in zip(gv,gv[1:]+gv[:1]))
                        if same: g.normal_flip()
                        done.add(id(g)); comp.append(g); st.append(g)
            c=Vector(); w=0
            for f in comp: a=f.calc_area(); c+=f.calc_center_median()*a; w+=a
            c=c/w if w else c
            far=max(comp,key=lambda f:(f.calc_center_median()-c).length_squared)
            if (far.calc_center_median()-c).dot(far.normal)<0:
                for f in comp: f.normal_flip()
    @staticmethod
    def delete(bm,geom,context):
        g=set(map(id,geom))
        if context=='FACES': keep=[f for f in bm.faces if id(f) not in g]
        else: keep=[f for f in bm.faces if not any(id(v) in g for v in f.verts)]; bm.verts[:]=[v for v in bm.verts if id(v) not in g]
        bm.faces[:]=keep
        for v in bm.verts: v.link_faces=[]
        for f in keep:
            for v in f.verts: v.link_faces.append(f)
    @staticmethod
    def bisect_plane(bm,geom,dist,plane_co,plane_no):
        pass  # near enough for a look

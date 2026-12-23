"""A stand-in for the few parts of Blender's mathutils the kit uses."""
import math
class Vector:
    __slots__=('d',)
    def __init__(s,v=(0,0,0)): s.d=[float(c) for c in v]
    def __iter__(s): return iter(s.d)
    def __len__(s): return len(s.d)
    def __getitem__(s,i): return s.d[i]
    def __setitem__(s,i,v): s.d[i]=float(v)
    def _q(s,o):
        if not isinstance(o,Vector): raise TypeError('Vector and %s'%type(o))
        if len(o.d)!=len(s.d): raise ValueError('sizes')
        return o.d
    def __add__(s,o): return Vector([a+b for a,b in zip(s.d,s._q(o))])
    def __sub__(s,o): return Vector([a-b for a,b in zip(s.d,s._q(o))])
    def __iadd__(s,o): s.d=[a+b for a,b in zip(s.d,s._q(o))]; return s
    def __isub__(s,o): s.d=[a-b for a,b in zip(s.d,s._q(o))]; return s
    def __mul__(s,o): return Vector([a*b for a,b in zip(s.d,o.d)]) if isinstance(o,Vector) else Vector([a*float(o) for a in s.d])
    __rmul__=__mul__
    def __truediv__(s,o): return Vector([a/o for a in s.d])
    def __neg__(s): return Vector([-a for a in s.d])
    def __eq__(s,o): return isinstance(o,Vector) and s.d==o.d
    __hash__=None
    def __repr__(s): return 'V%s'%s.d
    def dot(s,o): return sum(a*b for a,b in zip(s.d,Vector(o).d))
    def __matmul__(s,o): return s.dot(o)
    def cross(s,o):
        a,b,c=s.d; x,y,z=Vector(o).d; return Vector((b*z-c*y,c*x-a*z,a*y-b*x))
    @property
    def length(s): return math.sqrt(sum(a*a for a in s.d))
    @property
    def length_squared(s): return sum(a*a for a in s.d)
    def normalized(s): l=s.length; return Vector([a/l for a in s.d]) if l>0 else Vector(s.d)
    def normalize(s): s.d=s.normalized().d
    def lerp(s,o,t): return Vector([a+(b-a)*t for a,b in zip(s.d,Vector(o).d)])
    def copy(s): return Vector(s.d)
    def to_2d(s): return Vector(s.d[:2])
    def to_3d(s): return Vector((s.d+[0,0])[:3])
    def angle(s,o,*k): return math.acos(max(-1,min(1,s.dot(o)/(s.length*Vector(o).length))))
    def to_track_quat(s,t,u):
        z=s.normalized()
        if t[0]=='-': z=-z
        assert t[-1]=='Z' and u=='Y',(t,u)
        x=Vector((0,0,1)).cross(z); x=x.normalized() if x.length>1e-5 else Vector((1,0,0))
        y=z.cross(x); return Quaternion(Matrix([[x[i],y[i],z[i]] for i in range(3)]))
    def rotate(s,q): raise NotImplementedError
def _p(i,n):
    def g(s): return s.d[i]
    def f(s,v): s.d[i]=float(v)
    return property(g,f)
for i,n in enumerate('xyzw'): setattr(Vector,n,_p(i,n))
Vector.xy=property(lambda s:Vector(s.d[:2])); Vector.xyz=property(lambda s:Vector(s.d[:3]))
class Quaternion:
    def __init__(s,m): s.m=m
    def to_matrix(s): return s.m
class Matrix:
    def __init__(s,r=None): s.r=[[float(c) for c in q] for q in r] if r is not None else [[float(i==j) for j in range(4)] for i in range(4)]
    def __getitem__(s,i): return s.r[i]
    def __len__(s): return len(s.r)
    def __iter__(s): return iter(Vector(q) for q in s.r)
    def copy(s): return Matrix(s.r)
    @staticmethod
    def Identity(n): return Matrix([[float(i==j) for j in range(n)] for i in range(n)])
    @staticmethod
    def Translation(v): m=Matrix(); [m.r[i].__setitem__(3,float(v[i])) for i in range(3)]; return m
    @staticmethod
    def Diagonal(v): n=len(v); return Matrix([[float(v[i]) if i==j else 0. for j in range(n)] for i in range(n)])
    @staticmethod
    def Scale(f,n,axis=None):
        assert axis is None or True
        if axis is None: return Matrix.Diagonal([f]*3+[1]*(n-3))
        a=Vector(axis).normalized(); m=Matrix.Identity(n)
        for i in range(3):
            for j in range(3): m.r[i][j]+=(f-1)*a[i]*a[j]
        return m
    @staticmethod
    def Rotation(t,n,axis='Z'):
        a={'X':(1,0,0),'Y':(0,1,0),'Z':(0,0,1)}.get(axis,axis) if isinstance(axis,str) else axis
        x,y,z=Vector(a).normalized(); c,s=math.cos(t),math.sin(t); k=1-c
        r=[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]
        return Matrix(r) if n==3 else Matrix([q+[0] for q in r]+[[0,0,0,1]])
    def __matmul__(s,o):
        n=len(s.r)
        if isinstance(o,Matrix):
            if len(o.r)!=n: raise ValueError('matrix sizes')
            return Matrix([[sum(s.r[i][k]*o.r[k][j] for k in range(n)) for j in range(n)] for i in range(n)])
        if not isinstance(o,Vector): raise TypeError('Matrix @ %s'%type(o))
        if n==4 and len(o)==3: x,y,z=o.d; return Vector([q[0]*x+q[1]*y+q[2]*z+q[3] for q in s.r[:3]])
        if len(o)!=n: raise ValueError('sizes')
        return Vector([sum(a*b for a,b in zip(q,o.d)) for q in s.r])
    def to_3x3(s): return Matrix([q[:3] for q in s.r[:3]])
    def to_4x4(s): return Matrix([list(q[:3])+[0] for q in s.r[:3]]+[[0,0,0,1]]) if len(s.r)==3 else s.copy()
    def to_scale(s): return Vector([math.sqrt(sum(s.r[i][j]**2 for i in range(3))) for j in range(3)])
    @property
    def translation(s): return Vector([s.r[i][3] for i in range(3)])
    @translation.setter
    def translation(s,v): [s.r[i].__setitem__(3,float(v[i])) for i in range(3)]
    def inverted(s):
        import numpy as np; return Matrix(np.linalg.inv(np.array(s.r)).tolist())
    def transposed(s): return Matrix([list(c) for c in zip(*s.r)])
    def determinant(s):
        import numpy as np; return float(np.linalg.det(np.array(s.r)))
class noise:
    """Something as uneven as Blender's noise and as steady; not the same numbers."""
    @staticmethod
    def noise(p,**k):
        import math
        x,y,z=Vector(p).d; return .5*math.sin(1.7*x+2.3*math.sin(1.1*y))*math.cos(1.3*y+1.9*z)+.3*math.sin(2.9*z+1.3*x)
    @staticmethod
    def noise_vector(p,**k):
        q=Vector(p); return Vector([noise.noise(q+Vector((a,a*2,a*3))) for a in (0,7.1,13.7)])

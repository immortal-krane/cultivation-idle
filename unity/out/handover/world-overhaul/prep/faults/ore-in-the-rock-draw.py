# The shared mine's seams as MineOre.cs has them (n) and set into the rock by ore-in-the-rock.patch (s), drawn from the kit's own model by its lamps. A sketch: flat rock, no shader.
# python -I ore-in-the-rock-draw.py MineOre.cs out.png land:seam:n,land:seam:s ...
import json,struct,re,collections,random,math,zlib,sys
exec(open(sys.path[0]+'/contrast.py').read().split("want=dict")[0]) if False else None
A='unity/AscendantDaoSteam/Assets/'; src=open(A+'Scripts/Game/HandColours.cs',encoding='utf8').read()
of={m[0]:m[1:] for m in re.findall(r'\{ "(mine_\w+)", new\[\] \{ "(\w+)", "(#\w+)", "(#\w+)", "(#?\w*)"',src)}
us=open(A+'Scripts/Game/Underground.cs',encoding='utf8').read(); rock={m[0]:m[1:] for m in re.findall(r'"(\w+)", new Rock\("(#\w+)", "(#\w+)", "(#\w+)"',us)}
gives={m[0]:re.findall(r'mine_\w+',m[1]) for m in re.findall(r'\{ "(\w+)", new\[\] \{ (.*?) \} \}',open(sys.argv[1],encoding='utf8').read())}
def lin(h): return [(lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (1,3,5)]
b=open(A+'Models/steam/kit/cavernMine.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; f={5126:'f',5125:'I',5123:'H'}[a['componentType']]; st=v.get('byteStride',struct.calcsize(f)*k)
    return [struct.unpack_from('<%d%s'%(k,f),B,o+q*st) for q in range(a['count'])]
s=open(A+'World/Built/Common/Resources/Rooms/cavernMine.prefab').read()
sp=[(m[0],[float(q) for q in m[1:4]],[float(q) for q in m[4:7]]) for m in re.findall(r'act: ore\s+look: (\w+)\s+at: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)\}\s+facing: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)\}',s)]
tris=[]; lumps=[]
for m in j['meshes']:
    for p in m['primitives']:
        if 'material' not in p: continue
        name=j['materials'][p['material']]['name']; pos=[(-x,y,z) for x,y,z in acc(p['attributes']['POSITION'])]; ix=[t[0] for t in acc(p['indices'])]; T=[(pos[ix[i]],pos[ix[i+1]],pos[ix[i+2]]) for i in range(0,len(ix),3)]
        if name!='steamKit': tris+=[(t,name) for t in T]; continue
        root=list(range(len(pos))); key={}
        def f(a):
            while root[a]!=a: root[a]=root[root[a]]; a=root[a]
            return a
        for i,q in enumerate(pos): root[f(i)]=f(key.setdefault(q,i))
        for t in range(0,len(ix),3): root[f(ix[t])]=f(ix[t+1]); root[f(ix[t+1])]=f(ix[t+2])
        g=collections.defaultdict(list)
        for k,t in enumerate(T): g[f(ix[k*3])].append(t)
        for v in g.values():
            if len(v)==56: lumps.append(v)
            else: tris+=[(t,'other') for t in v]
def mid(v): q=[p for t in v for p in t]; return [(min(p[a] for p in q)+max(p[a] for p in q))/2 for a in range(3)]
def add(a,b,k=1): return tuple(x+y*k for x,y in zip(a,b))
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def nrm(a): l=math.sqrt(dot(a,a)) or 1; return tuple(x/l for x in a)
def apart(a,b): return (max(a,b)+.05)/(min(a,b)+.05)
OLD={'copper':'#c27a3a','iron':'#8a3a2a','jade':'#63b394'}
ROCK=[t for t,n in tris if 'caveRock' in n]
def hit(o,d,T):
    best=None
    for a,b,c in T:
        e1=add(b,a,-1); e2=add(c,a,-1); p=cross(d,e2); de=dot(e1,p)
        if abs(de)<1e-9: continue
        s=add(o,a,-1); u=dot(s,p)/de
        if u<0 or u>1: continue
        q=cross(s,e1); v=dot(d,q)/de
        if v<0 or u+v>1: continue
        t=dot(e2,q)/de
        if 0<t<3 and (best is None or t<best): best=t
    return best
SIDES=14; STEPS=10
def setin(v,c,into,nth,rnd,bed,wall,out):
    """the lump moved into the rock, or None where no rock is found; its bed and its line go to out"""
    near=[t for t in ROCK if min(math.dist(p,c) for p in t)<1.6]; A=nrm(cross((0,1,0),into)); U=(0,1,0)
    face=lambda p,no: (lambda h: no if h is None else h-1.5)(hit(add(p,into,-1.5),into,near))
    h=face(c,None)
    if h is None: return None
    deep=max(abs(dot(add(p,c,-1),into)) for t in v for p in t); wide=max(math.hypot(dot(add(p,c,-1),A),dot(add(p,c,-1),U)) for t in v for p in t)
    stand=h+deep; sink=max(0,stand-(.08+.35*wide)); v=[tuple(add(p,into,sink) for p in t) for t in v]
    if stand<.03: return v
    # how far out, each way, the lump still stands before the rock
    reach=[]; big=max(math.hypot(dot(add(p,c,-1),A),dot(add(p,c,-1),U)) for q in v for p in q)
    for i in range(SIDES):
        s=i*2*math.pi/SIDES; far=0
        for k in range(1,STEPS+1):
            r=big*k/STEPS; p=add(add(c,A,math.cos(s)*r),U,math.sin(s)*r); o=hit(add(p,into,-1.5),into,v)
            if o is not None and o-1.5<face(p,h)-.018: far=r
        reach.append(far)
    if max(reach)==0: return v
    def fan(grow,more,rough,lift,col):
        rings=[]; mid0=add(c,into,h-lift); R=[]
        for i in range(SIDES):
            s=i*2*math.pi/SIDES; R.append((reach[i]*grow+more)*(1+rough*(rnd.random()*2-1)))
        for part,down in ((.55,0),(1,0),(1.1,.03)):
            ring=[]
            for i in range(SIDES):
                s=i*2*math.pi/SIDES; p=add(add(c,A,math.cos(s)*R[i]*part),U,math.sin(s)*R[i]*part); g=max(h-.3,min(h+.3,face(p,h))); ring.append(add(p,into,g-lift+down))
            rings.append(ring)
        for i in range(SIDES):
            m=(i+1)%SIDES; z=.94+.12*rnd.random(); co=[x*z for x in col]; out.append(((mid0,rings[0][i],rings[0][m]),co,0))
            for a,b in ((0,1),(1,2)): out.append(((rings[a][i],rings[b][i],rings[b][m]),co,0)); out.append(((rings[a][i],rings[b][m],rings[a][m]),co,0))
    fan(1.2,.05,.16,.008+nth*.0004,[x*.8+y*.2 for x,y in zip(bed,wall)]); fan(1,.02,0,.018+nth*.0004,lin('#0b0d0e'))
    return v
def scene(land,k,new):
    look,at,d=sp[k]; w,fl,lamp=rock.get(land,('#66675f','#4a4036','#ffcc8c')); out=[]
    for t,name in tris:
        if min(math.dist(t[0],at),math.dist(t[1],at),math.dist(t[2],at))>6.5: continue
        out.append((t,lin(fl if 'Floor' in name else w if 'caveRock' in name else '#e8d9b4' if 'glow' in name else '#5a4632'),0))
    L=lin(lamp); br=lambda c:sum(a*x*y for a,x,y in zip((.2126,.7152,.0722),c,L)); rnd=random.Random(5); nth=0
    for v in lumps:
        c=mid(v); best=2.5; hit=None
        for q,(lk,a,dd) in enumerate(sp):
            r=math.hypot(c[0]-a[0],c[2]-a[2])
            if r<best and .4<c[1]-a[1]<2.7: best=r; hit=q
        if math.dist(c,at)>7: continue
        if not new: col=lin(OLD[sp[hit][0]] if hit is not None else '#56777a'); out+=[(t,col,0) for t in v]; continue
        act=gives[land][{'copper':0,'iron':1,'jade':2}[sp[hit][0]] if hit is not None else 0]; form,_,ore,glow=of[act]; o=lin(ore); g=[x*.175 for x in lin(glow)] if glow else 0
        P,D=lin('#e2d6bd'),lin('#26221f'); W=lin(w); bo=br([x+(g[m] if g else 0) for m,x in enumerate(o)]); bed=D if glow else P if min(apart(br(P),bo),apart(br(P),br(W)))>=min(apart(br(D),bo),apart(br(D),br(W))) else D
        light=[x*.65+.35 for x in o]; into=sp[hit][2] if hit is not None else (0,0,0); st=hit is not None
        deep=max(abs(dot(add(p,c,-1),into)) if st else p[1]-c[1] for t in v for p in t)
        if st and new=='s':
            nth+=1; w2=setin(v,c,into,nth,rnd,bed,W,out)
            if w2 is not None: v=w2; c=mid(v)
        elif st:
            for t in v:
                fl2=[]
                for p in t: q=add(p,c,-1); a=dot(q,into); fl2.append(add(add(c,into,a*.6),add(q,into,-a),1.65))
                z=.88+.24*rnd.random(); out.append((tuple(fl2),[x*z for x in bed],0))
        sink=(0,0,0)
        for t in v: z=.88+.24*rnd.random(); out.append((tuple(add(p,sink) for p in t),light if rnd.randrange(7)==0 else [x*z for x in o],g))
        if form=='crystal':
            for _ in range(3):
                way=tuple(-x for x in into) if st else (0,1,0); lean=(rnd.random()-.5,rnd.random()*.9-.2,rnd.random()-.5); up=nrm(add(way,lean,1.1)); u=nrm(cross(up,(0,1,0) if abs(up[1])<.9 else (1,0,0))); vv=cross(up,u); r=deep*.3; tall=deep*(1.15+.45*rnd.random()); fr=add(c,sink)
                for i in range(5):
                    a,bb=[tuple((u[x]*math.cos(s)+vv[x]*math.sin(s))*r for x in range(3)) for s in (i*math.pi*.4,(i+1)*math.pi*.4)]; z=.85+.3*rnd.random(); col=light if i==1 else [x*z for x in o]
                    a0,b0=add(fr,a),add(fr,bb); a1,b1=add(a0,up,tall),add(b0,up,tall); out+=[((a0,b0,b1),col,g),((a0,b1,a1),col,g),((a1,b1,add(fr,up,tall+r*1.5)),col,g)]
    return out,L
def draw(land,k,new,Wd=460,Ht=300):
    out,L=scene(land,k,new); _,at,d=sp[k]; eye=add(add(at,d,-1.7),(0,1.9,0)); fw=nrm(add(add(add(at,d,1.2),(0,1.15,0)),eye,-1)); rt=nrm(cross((0,1,0),fw)); up=cross(fw,rt); F=Ht*.95
    lamp=add(add(at,(-d[2]*-.95,0,d[0]*-.95)),(0,.95,0)); lamp=add(add(at,(d[2]*-.95,.95,-d[0]*-.95)),d,-.15); lamp2=add(at,(0,2.6,0),1); lamp2=add(lamp2,d,-1.2)
    Z=[1e9]*(Wd*Ht); I=[(0,0,0)]*(Wd*Ht)
    for t,col,g in out:
        v=[]; ok=True
        for p in t:
            q=add(p,eye,-1); z=dot(q,fw)
            if z<.15: ok=False;break
            v.append((Wd/2+dot(q,rt)/z*F,Ht/2-dot(q,up)/z*F,z))
        if not ok: continue
        area=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(v[1][1]-v[0][1])
        if abs(area)<1e-6: continue
        N=nrm(cross(add(t[1],t[0],-1),add(t[2],t[0],-1))); ce=tuple(sum(p[a] for p in t)/3 for a in range(3))
        if dot(N,add(eye,ce,-1))<0: N=tuple(-x for x in N)
        li=.12
        for lp,pw in ((lamp,1.5),(lamp2,2.6)): q=add(lp,ce,-1); r=math.sqrt(dot(q,q)); li+=pw*max(0,dot(N,q)/r)/(1+r*r)
        c=[min(1,x*l*li+(g[m] if g else 0)) for m,(x,l) in enumerate(zip(col,L))]; c=tuple(int(255*(12.92*x if x<.0031308 else 1.055*x**(1/2.4)-.055)) for x in c)
        for y in range(max(0,int(min(q[1] for q in v))),min(Ht-1,int(max(q[1] for q in v))+1)+1):
            for x in range(max(0,int(min(q[0] for q in v))),min(Wd-1,int(max(q[0] for q in v))+1)+1):
                a=((v[1][0]-x)*(v[2][1]-y)-(v[2][0]-x)*(v[1][1]-y))/area; bb=((v[2][0]-x)*(v[0][1]-y)-(v[0][0]-x)*(v[2][1]-y))/area; cc=1-a-bb
                if a<0 or bb<0 or cc<0: continue
                z=1/(a/v[0][2]+bb/v[1][2]+cc/v[2][2])
                if z<Z[y*Wd+x]: Z[y*Wd+x]=z; I[y*Wd+x]=c
    return I
def png(path,rows,w,h):
    raw=b''.join(b'\0'+bytes(v for px in r for v in px) for r in rows); ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(path,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw,9))+ch(b'IEND',b''))
W,H=460,300; rows=[]
for line in sys.argv[3:]:
    ims=[draw(l,int(k),nw) for l,k,nw in (x.split(':') for x in line.split(','))]
    for y in range(H): rows.append([px for im in ims for px in im[y*W:(y+1)*W]])
png(sys.argv[2],rows,W*len(ims),H*len(sys.argv[3:]))

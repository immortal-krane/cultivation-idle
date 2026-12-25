# Every building of two builds of a land, by where it stands: same kind, other kind, gone from its spot, new. A house of today's game keeps its kind and place.
#   python unity/tools/houses-today.py <land>      today's build is the one in the main checkout; it is only read
import sys,re,glob,collections,math
L=sys.argv[1]; A='C:/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam/Assets/World/Built/'+L+'/'; B='unity/AscendantDaoSteam/Assets/World/Built/'+L+'/'
kit=re.compile(r'^(res|shop|compoundGate|stall|wt|farmHouse|country|inn|teahouse|restaurant|stiltHouse|sect|cabin|hm)\w*$')
def rot(q,v):
    x,y,z,w=q; a,b,c=v; tx,ty,tz=2*(y*c-z*b),2*(z*a-x*c),2*(x*b-y*a); return (a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx)
def read(d):
    out={}
    for f in glob.glob(d+'Tiles/T*.unity')+glob.glob(d+'Heart.unity'):
        names,tr={}, {}; kind=None; cur=None
        with open(f,encoding='utf-8',errors='replace') as h:
            for l in h:
                if l.startswith('--- '):
                    m=re.match(r'--- !u!(\d+) &(-?\d+)',l); kind,cur=(m[1],m[2]) if m else (None,None)
                    if kind=='4': tr[cur]=t={'p':(0,0,0),'q':(0,0,0,1),'s':(1,1,1),'f':'0','g':None}
                elif kind=='1' and l.startswith('  m_Name: '): names[cur]=l[10:].strip()
                elif kind=='4':
                    if l.startswith('  m_GameObject:'): t['g']=re.search(r'-?\d+',l)[0]
                    elif l.startswith('  m_Father:'): t['f']=re.search(r'fileID: (-?\d+)',l)[1]
                    elif l.startswith('  m_LocalPosition:') or l.startswith('  m_LocalScale:') or l.startswith('  m_LocalRotation:'):
                        n=tuple(float(x) for x in re.findall(r': (-?[\d.e+-]+)[,}]',l)); t[{'P':'p','S':'s','R':'q'}[l[9]]]=n
        for i,t in tr.items():
            n=names.get(t['g'],'')
            if n.endswith('Open'): n=n[:-4]
            if not kit.match(n) or '_LOD' in n or 'Room' in n: continue
            p=(0,0,0); k=t; hops=0; nested=False
            while True:
                p=tuple(a*b for a,b in zip(p,k['s'])); p=rot(k['q'],p); p=tuple(a+b for a,b in zip(p,k['p']))
                if k['f']=='0' or k['f'] not in tr: break
                k=tr[k['f']]
                m=names.get(k['g'],''); m=m[:-4] if m.endswith('Open') else m
                if kit.match(m): nested=True
            if not nested: out[round(-p[0],1),round(-p[2],1)]=(n,round(t['q'][1],2),t['s'][0]<0)
    return out
a,b=read(A),read(B); print('buildings today',len(a),'ours',len(b))
grid=collections.defaultdict(list)
for q in b: grid[int(q[0]//2),int(q[1]//2)].append(q)
def at(p):
    c=[q for i in (-1,0,1) for j in (-1,0,1) for q in grid[int(p[0]//2)+i,int(p[1]//2)+j] if math.dist(p,q)<1.0]; return min(c,key=lambda q:math.dist(p,q)) if c else None
same=other=gone=0; ch=collections.Counter(); G=[]; pools=collections.Counter(); used=set(); mir=0
for p,(n,y,m) in a.items():
    q=at(p)
    if q is None: gone+=1; G.append((n,p)); continue
    used.add(q); o=b[q]
    if o[0]==n: same+=1; mir+=o[2]!=m
    else: other+=1; pools[re.match(r'res|shop|compoundGate|stall|wt|\w+?(?=[A-Z]|$)',n)[0]]+=1; ch[n,o[0]]+=1
print('same kind',same,'(mirrored other way',mir,') other kind',other,'gone from the spot',gone,'new spots',len(b)-len(used)); print('changed by family',dict(pools)); print(ch.most_common(8)); print('gone:',collections.Counter(n for n,_ in G).most_common(20)); print(G[:14])
if L=='willowmere':
    towns={'willowmereTown':(-1846,-1200,420)}
    import json
    r=json.load(open('unity/AscendantDaoSteam/Assets/World/Regions/willowmere.json',encoding='utf-8'))
    for s in r['sites']:
        if s.get('id') in ('reedLanding','paddyford','dykeEnd','millrace','goosewater'): towns[s['id']]=(*s.get('at',s.get('near')),float(s.get('radius',s.get('rad',90)))+60)
    def where(p):
        for k,(x,y,q) in towns.items():
            if math.dist(p,(x,y))<q: return k
        return 'country'
    t=collections.defaultdict(collections.Counter)
    for p,(n,_,_) in a.items():
        q=at(p); t[where(p)]['gone' if q is None else 'same' if b[q][0]==n else 'other']+=1
    for k,v in t.items(): print(k,towns.get(k),dict(v))
else:
    for n,p in G: print(n,p,'ours near:',[(b[q][0],q) for q in b if math.dist(p,q)<25][:6])

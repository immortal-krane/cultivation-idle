"""doors.py <out> <land> <e,n,radius> [limit]: each building's door side as the builder picks it (Front), the first street before it, the height between and the steepest metre on the way."""
import sys,math; sys.path.insert(0,sys.path[0]); from land import Land
L=Land(sys.argv[1],sys.argv[2]); E,N,R=map(float,sys.argv[3].split(',')); lim=float(sys.argv[4]) if len(sys.argv)>4 else 1
road=L.read('road'); water=L.read('water'); feet=L.d['feet']
def g(e,n,G):
    v=L.h(e,n,G); return v
def inside(f,e,n,r):
    a=math.radians(f['yaw']); x,z=-(e-f['at'][0]),-(n-f['at'][1]); u=x*math.cos(a)-z*math.sin(a); v=x*math.sin(a)+z*math.cos(a); return abs(u)<f['d']/2+r and abs(v)<f['w']/2+r
out=[]; none=0; tot=0
for f in feet:
    e,n=f['at']
    if math.dist((e,n),(E,N))>R or f['cat'] in('wall','gate','stall','guard','podium','array') or 'pier' in str(f['model']): continue
    tot+=1; a=math.radians(f['yaw']); lx=(-math.cos(a),math.sin(a)); lz=(-math.sin(a),-math.cos(a)); best=(-9,)  # east, north
    near=[o for o in feet if o is not f and math.dist(o['at'],f['at'])<30]
    for d,hd,hw,pen in((lx,f['d']/2,f['w']/2,0),((-lx[0],-lx[1]),f['d']/2,f['w']/2,0),(lz,f['w']/2,f['d']/2,.05),((-lz[0],-lz[1]),f['w']/2,f['d']/2,.05)):
        s=(-d[1],d[0]); t=-hw; q=0; k=0
        while t<=hw: q+=g(e+d[0]*(hd+2.5)+s[0]*t,n+d[1]*(hd+2.5)+s[1]*t,road); k+=1; t+=1
        shut=sum(any(inside(o,e+d[0]*(hd+m)+s[0]*u,n+d[1]*(hd+m)+s[1]*u,0) for o in near) for m in(.7,1.4,2.1) for u in(-.8,0,.8))/9
        q=q/max(1,k)-pen-3*shut
        if q>best[0]: best=(q,d,hd)
    _,d,hd=best; H=[]; hit=None
    for i in range(0,33):
        o=.5+i*.5; x,y=e+d[0]*(hd+o),n+d[1]*(hd+o); H.append(L.h(x,y))
        if g(x,y,road)>.8: hit=o; break
    if hit is None: none+=1; continue
    up=f['y']-H[-1]; H=[f['y']]+H; st=max([abs(H[i+2]-H[i]) for i in range(len(H)-2)] or [abs(H[-1]-H[0])])
    out.append((abs(up),up,hit,st,f))
out.sort(key=lambda r:-r[0]); bad=[r for r in out if r[0]>=lim]
print('%d buildings, %d with no street before the door; %d over %.1f m, %d with a metre steeper than 0.6'%(tot,none,len(bad),lim,sum(r[3]>.6 for r in out)))
for _,up,hit,st,f in bad: print('  %-18s %-10s %6.0f,%6.0f %4.1fx%4.1f  %+5.1f over %4.1f m, steepest metre %.1f'%(f['model'],f['cat'],*f['at'],f['w'],f['d'],up,hit,st))

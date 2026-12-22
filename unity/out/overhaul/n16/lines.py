import json,math,struct,sys
P='C:/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam/Assets/World/Regions/'
land,D=sys.argv[1:3]
d=json.load(open(f'{D}/{land}.json',encoding='utf8')); plan=json.load(open(P+land+'.json',encoding='utf8')); fw,fh,x0,z0=(int(d[k]) for k in('fw','fh','x0','z0')); G=open(f'{D}/{land}.ground','rb')
def g(e,n):
    x,z=round(-e-x0),round(-n-z0)
    if not(0<=x<fw and 0<=z<fh): return float('nan')
    G.seek(4*(z*fw+x)); return struct.unpack('<f',G.read(4))[0]
def feet(e,n,r): return sorted((round(math.dist(f['at'],(e,n)),1),f['model'] or f['cat']) for f in d['feet'] if math.dist(f['at'],(e,n))<r)[:4]
def bear(a,b): return round(math.degrees(math.atan2(b[0]-a[0],b[1]-a[1])))%360
def over(a,b,up):
    s=g(*a)+1.3; t=g(*b)+up; L=math.dist(a,b); return max(g(a[0]+(b[0]-a[0])*k/80,a[1]+(b[1]-a[1])*k/80)-(s+(t-s)*k/80) for k in range(2,int(80*(1-12/L)) if L>24 else 4))
big=[(k['name'],k['at']) for k in d['kept'] if k['kind'] in('landmark','lair','hidden')]
t=plan['town']; a=t['arrive']; print('ARRIVE',a,'facing',t['facing'],'feet',feet(*a,14)); f=math.radians(t['facing']); print('  ahead',[(k,feet(a[0]+math.sin(f)*k,a[1]+math.cos(f)*k,max(6,k*.12)),round(g(a[0]+math.sin(f)*k,a[1]+math.cos(f)*k)-g(*a),1)) for k in(8,16,30,50,80)])
print('SEATS')
for k in d['kept']:
    if k['kind']!='seat': continue
    s=k['at']; print(' ',k['id'],[round(v) for v in s],'looks',round(math.degrees(math.atan2(*k['front'])))%360)
    for n,b in sorted(big,key=lambda q:math.dist(q[1],s)):
        L=math.dist(b,s)
        if L<900: print('     ',n,'%.0f m, bearing %d, ground over the line to 8 m up it: %.1f m, 20 m up: %.1f'%(L,bear(s,b),over(s,b,8),over(s,b,20)))
print('LANDMARKS')
for k in d['kept']:
    if k['kind'] in('landmark','lair','hidden'):
        c,fr=k['at'],k['front']; print(' ',k['id'],[round(v) for v in c],'front',bear((0,0),fr),'rise',[round(g(c[0]+fr[0]*t,c[1]+fr[1]*t)-g(*c),1) for t in(10,20,30,45)],'things',feet(*c,45)[1:])
print('SECRETS'); 
for k in d['kept']:
    if k['kind']=='secret': print(' ',k['id'],[round(v) for v in k['at']],feet(*k['at'],20))
print('HALTS')
for p in d['places']:
    if 'halt' in p['id']: print(' ',p['id'],[round(v) for v in p['at']],'r',p['r'],feet(*p['at'],22))

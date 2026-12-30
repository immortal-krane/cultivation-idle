import sys,json,re,math; sys.path.insert(0,'out/overhaul/n16'); from front import *
OUT='out/handover/world-overhaul/prep/plans/draft-5-14/'
def line(s,i):
    m=re.search(r'^.*"id": "%s".*$'%re.escape(i),s,re.M); assert m and len(re.findall(r'^.*"id": "%s".*$'%re.escape(i),s,re.M))==1,i; return m[0]
def edit(s,i,f):
    a=line(s,i); b=f(a); assert a!=b,i; return s.replace(a,b)
def sub(a,b): 
    def f(l): assert l.count(a)==1,(a,l[:200]); return l.replace(a,b)
    return f
def about(new):
    def f(l):
        i=l.index('"about": ['); j=l.rindex(']'); return l[:i]+'"about": '+json.dumps(new)+l[j+1:]
    return f
T=lambda w,x,y,t=None:dict(what=w,at=[x,y],**({'turn':t} if t is not None else {}))
# ---- Fallen Battlefield
s=open(P+'fallenBattlefield.json',encoding='utf8',newline='').read()
s=edit(s,'seatGod',lambda l:l.replace('"at": [1868, -4016], "within": 160','"at": [1876, -4159], "within": 12, "face": [1760, -3830]'))
s=edit(s,'seatSand',lambda l:l.replace('"at": [4150, -3700], "within": 420','"at": [3772, -3661], "within": 12, "face": [3916, -3770]'))
dead={'what':'trees/deadTree','at':[-10.5,-7],'height':6}
old=json.loads(line(s,'haltMarsh').strip().rstrip(','))['about']; dead=next(a for a in old if a['what']=='trees/deadTree')
soldiers=lambda way:[T('campTentA',-9.5,2),T('hitchRail',7.2,2.6),T('waystone',*way),T('goodsJars',7.8,-1.4),T('outdoorWeaponRack',6.6,-4.6),T('waterVat',-5.6,-3.6),T('campFire',-5,3.8),dead]
mourners=[T('stoneLantern',-3.6,3.4),T('stoneLantern',3.6,3.4),T('waystone',5.8,3.2),T('goodsJars',-5.2,1.2),T('goodsJars',-5.8,-.4),T('stoneBench',6.6,-1,90),dead]
miners=[T('waystone',3.8,3.4),T('oreCart',7,1.4,30),T('oreHeap',7.6,-2.6),T('woodPile',-6,-1,90),T('waterTrough',-6.2,2.6),T('campFire',-4.4,-5.4),dead]
wreck=[T('waystone',4,3.4),T('spearLine',-10.5,-3,70),T('goodsCrates',6.4,-1.6),T('goodsBarrels',6.8,-3.4),T('campFire',5.2,.8),T('hideRack',-5,-6),dead]
for i,a in(('haltMarsh',None),('haltRedDust',miners),('haltJungle',mourners),('haltMirage',soldiers((3.8,3.4))),('haltFens',mourners),('haltSouthWay',wreck),('haltFensShore',[T('waystone',3.2,1.4)]+wreck[1:4]+[T('campFire',3.4,-3.8)]+wreck[5:])):
    if a: s=edit(s,i,about(a))
for i in('haltRedDust','haltJungle'): s=edit(s,i,sub('"to": 34','"to": 14'))
json.loads(s); open(OUT+'fallenBattlefield.json','w',encoding='utf8',newline='').write(s)
b=s
for i,m in(('swordGrave',560),('lastBanner',400),('generalsSeat',620),('generalsMound',620)): b=edit(b,i,sub('"exact": true','"exact": true, "path": %d'%m))
b=edit(b,'brokenBanner',sub('"clear": 4','"clear": 4, "path": 320')); json.loads(b); open(OUT+'fallenBattlefield-paths.json','w',encoding='utf8',newline='').write(b)
# ---- Ember, on top of ember-plan, emberhook-pine and the two rooms
s=open('out/handover/batch/x-finds/plans/emberWastes.json',encoding='utf8',newline='').read()
s=edit(s,'seatCrater',lambda l:l.replace('"at": [6230, -770], "within": 300','"at": [6284, -1035], "within": 12, "face": [6060, -500]'))
assert s.count('"at": [4990, -884]')==1; s=s.replace('"at": [4990, -884]','"at": [4935, -882]')
s=edit(s,'ashColossus',sub('"clear": 5','"clear": 14, "stand": 14')); s=edit(s,'firstFurnace',sub('"clear": 6','"clear": 12, "stand": 16.5'))
m=re.search(r'"bare": 0\.1\b',s); assert len(re.findall(r'"bare": 0\.1\b',s))==1; s=s.replace(m[0],'"bare": 0.2, "bushes": 0')
base=lambda way:[T('campTentA',-7.6,2.5),T('hitchRail',7.2,2.6),T('waystone',*way),T('stoneBench',5.4,-3.6),T('potClay',7.8,-1.4),T('stoneLantern',-4.2,-4.6),T('waterVat',-7.8,-2.2)]
ore=[T('waystone',-5.4,5.6),T('oreCart',7,1.6,30),T('oreHeap',7.4,-2.4),T('woodPile',-6.4,-1,90),T('waterTrough',-6.4,2.4)]
trade=[T('waystone',3.6,3.6),T('goodsMat',-6,1.6),T('goodsBarrels',-6.4,-1.2),T('goodsBaskets',-5,-3),T('hitchRail',7.2,2.6),T('waterTrough',7,-1.4,90)]
bare=[T('waystone',-5.4,5.6),T('stoneBench',5.6,1.4,-90),T('stoneBench',-5.6,.8,90),T('stoneLantern',4,4),T('potClay',4.6,-3.4)]
for i,a in(('haltKunlun',base((3.6,3.6))),('haltIsles',trade),('haltRainy',bare),('haltDust',ore)): s=edit(s,i,about(a))
for at in('[5580, -1330]','[6100, -2130]','[4150, -1150]'):
    assert s.count('{"at": %s'%at)==1; s=s.replace('{"at": %s'%at,'{"at": %s, "clumps": 0.45'%at)
json.loads(s); open(OUT+'emberWastes.json','w',encoding='utf8',newline='').write(s)
# ---- check on the last dry runs' ground
K={v['name']:v for v in json.load(open('../art/models/steam/kit/kit.json',encoding='utf8'))['variants']}
for land,D,g in(('emberWastes','out/handover/batch/x-finds/unity/out/',{4935:-882}),('fallenBattlefield','out/handover/batch/x-c1316/new/fallenBattlefield/',{})):
    w=L(land,D); pl=json.load(open(OUT+land+'.json',encoding='utf8')); gates=[q['at'] for q in w.d['gates'] if round(q['at'][0])!=5103]+[[a,b] for a,b in g.items()]
    for p in w.d['places']:
        if not p['id'].startswith('halt'): continue
        pj=next(q for q in pl['places'] if q['id']==p['id']); c,f=p['at'],p['front']; o=[]
        if pj['to']==14: print(' ',p['id'],'moves nearer',pj['near'],'at least %.0f m from its arch'%(min(math.dist(q,pj['near']) for q in gates)-14),'flat',[round(max(w.at('ground',pj['near'][0]+x,pj['near'][1]+y) for x in(-5,0,5) for y in(-5,0,5))-min(w.at('ground',pj['near'][0]+x,pj['near'][1]+y) for x in(-5,0,5) for y in(-5,0,5)),1)]); continue
        for a in pj['about']:
            assert a['what'].split('/')[0] in('trees','nature') or a['what'] in K or a['what'] in('waystone','outdoorWeaponRack'),a
            for sd in(1,-1):
                x,y=a['at']; e,n=c[0]+sd*f[1]*x+f[0]*y,c[1]-sd*f[0]*x+f[1]*y
                if min(math.dist(q,(e,n)) for q in gates)<11: o.append((a['what'],'near arch'))
                if w.at('road',e,n)>.05: o.append((a['what'],'on the road, side %+d'%sd))
        print(' ',land,p['id'],o or 'clear')

"""Where everything of Willow Staff Hall stands, and whether it can (docs/world-plan/WILLOW-STAFF-HALL-BUILD.md).

Metres from the middle of the yard: x to the east, y to the north. `python willow_layout.py` checks it and writes the plan's
entries (willow-staff-hall.plan.json) and the drawing (willow-staff-hall.svg) beside itself. Nothing in Unity is touched."""
import heapq,json,math,os
CX,CY=-960.,-1120.; HEDGE=36.5
def fr(b): b=math.radians(b); return (math.sin(b),math.cos(b))
def loc(o,mx,my):           # a point of a building's own drawing (x across, y with the front negative) in the yard
    fx,fy=fr(o['f']); return (o['x']-fy*mx-fx*my, o['y']+fx*mx-fy*my)
B={}
def b(id,model,x,y,f,w,d,h,doors=(),use=None,name=''): B[id]=dict(id=id,model=model,x=x,y=y,f=f,w=w,d=d,h=h,doors=doors,use=use,name=name)
b('gate','villageGate',0,-36.5,180,9.4,3.8,6.8,name='the gate of Willow Staff Hall')
b('hall','wtMerchantHall',0,27,180,16,8,6.8,[(0,1.8)],'school','Willow Staff Hall')
b('terrace','terraceWide',-24.5,-1,90,22,14,1.2,name='the drill terrace')
b('books','wtStoneHouse',-19,22,155,8.4,9,5.5,[(0,1.1)],'bookroom','the book room')
b('kitchen','wtLoftHouse',24.5,11,270,6.5,8.2,7.5,[(-1.625,1.8)],'schoolKitchen','the hall kitchen')
b('bath','wtLoftHouse',24.5,-4,270,6.5,8.2,7.5,[(-1.625,1.8)],'bathhouse','the bath house')
b('dormW','wtBoardHouse',-17,-22,12,12,6.5,5,[(-1.5,1.1)],'pupils','the west sleeping house')
b('dormE','wtBoardHouse',17,-22,348,12,6.5,5,[(-1.5,1.1)],'pupils','the east sleeping house')
b('shedWood','countryShed',29,3.4,270,4.6,3,3.1,name='the wood shed')
b('shedStaves','countryShed',-28.6,15.6,125,4.6,3,3.1,name='the shed where the staves dry')
RING=(5.,0.); R=3.6
P={k:(RING[0]+R*math.sin(math.radians(202.5+45*(k-1))),RING[1]+R*math.cos(math.radians(202.5+45*(k-1)))) for k in range(1,9)}
M={'corner1':(-11,-13),'corner2':(-10,13.5),'corner3':(14.5,14),'corner4':(14.5,-13),'middle':RING,'gate':(0,-32.2),'hall (night watch ends)':(0,20)}
bj=loc(B['bath'],1.7,-4.1-2.1); M['jars']=bj
T={'willow':[(-13.2,15.6,9.5),(11.8,18.6,8.5),(-8.6,-17.4,9),(10.4,-16.8,8),(-7.5,-42.5,11),(8.5,-43,10)]}
props=[]
def pr(what,x,y,turnTo,w,d): props.append(dict(what=what,x=x,y=y,f=turnTo,w=w,d=d))
pr('noticeBoard',-4.6,21.6,180,2.9,0.9)
for x in (4.2,6.2,8.2): pr('stoneBench',x,20.9,180,1.7,0.45)
pr('gateBell',3.9,-32.6,180,0.8,0.8); pr('stoneBench',-3.9,-32.4,0,1.7,0.45)
pr('postLanternCream',-5.6,-39.6,180,0.3,0.9); pr('postLanternCream',5.6,-39.6,180,0.3,0.9)
pr('stoneLantern',-2.6,21.2,180,0.6,0.6); pr('stoneLantern',2.4,21.2,180,0.6,0.6)
gx,gy=loc(B['bath'],1.7,-4.1-0.75); pr('goodsJars',gx,gy,270,1.2,1.0)
for i,(x,y) in enumerate([(13.4,29.4),(13.4,26.4),(13.4,23.4)]): pr('vegBed',x,y,90,2.6,1.5)      # onions, in the hall's east light
for x in (19.6,22.6): pr('vegBed',x,17.4,0,2.6,1.5)                                            # beans, along the kitchen wall
pr('waterVat',19.2,20.6,180,1.2,1.2); pr('woodPile',26.4,16.9,180,2.2,0.6); pr('goodsBaskets',19.4,9.0,270,1.1,1.0)
SEAT=(-12.2,9.6)
def room(id,mx,my): return loc(B[id],mx,my)
IN='in'  # in a room: a spot of the room's own, by its name in section 5 of the sheet
PEOPLE=[
 ('qiu','Master Qiu','teaMaster',[(5,12,(8.3,19.7),180,'sits','the end of the pupils’ bench'),(12,17,(-22.6,17.6),300,'works','cutting staves by the shed'),(17,21,IN,'hall','sits','the head of the hall'),(21,23.25,'hedge',0,'walks','once round the outside of the hedge, 1.6 metres a second'),(23.25,5,IN,'hall','sleeps','the side room of the hall')]),
 ('dou','Dou Bo','porter',[(5,9,(-18.9,-1),270,'stands','the front of the terrace, facing the drill'),(9,18,(9.8,3.4),225,'stands','by the ring of posts'),(18,21,IN,'kitchen','sits','the kitchen'),(21,5,IN,'dormW','sleeps','the west sleeping house')]),
 ('sang','Sang Mei','washerwoman',[(6,11,(15.8,26.4),270,'kneels','the onion beds'),(11,16,IN,'books','stands','by the shelf'),(16,21,(18.6,-1.0),270,'stands','the bath house door'),(21,6,IN,'bath','sleeps','over the bath house')]),
 ('niu','Niu Dazhu','townsman',[(5,9,'drill',0,'drills','the drill'),(9,13,(-0.2,2.2),100,'stands','beside post four, which he put back'),(13,18,(25.3,3.4),90,'lifts','the wood shed'),(18,21,IN,'dormW','rests','the west sleeping house, awake'),(21,5,IN,'dormW','sleeps','the west sleeping house')]),
 ('ji','Ji Xiaolan','youthFemale',[(5,9,'drill',0,'stands','the drill'),(9,14,(-13.6,14.2),150,'stands','before the book room'),(14,18,IN,'books','stands','the book room'),(18,21,IN,'dormE','rests','the east sleeping house, awake'),(21,5,IN,'dormE','sleeps','the east sleeping house')]),
 ('cui','Cui An','youthMale',[(5,9,'drill',0,'stands','the drill, at the back'),(9,18,(31.6,-4.5),180,'stands','behind the bath house'),(18,21,IN,'dormW','rests','the west sleeping house, awake'),(21,5,IN,'dormW','sleeps','the west sleeping house')]),
 ('meng','Old Meng','oldMan',[(6,9,'drill',0,'stands','the drill'),(9,18,(-3.9,-31.9),0,'sits','the bench by the gate'),(18,21,IN,'dormW','rests','the west sleeping house, awake'),(21,6,IN,'dormW','sleeps','the west sleeping house')]),
 ('mo','Mo Er','youthFemale',[(5,9,'drill',0,'stands','the drill, at the front'),(9,18,(7.4,-29.6),330,'stands','by the hedge inside the gate'),(18,21,IN,'dormE','rests','the east sleeping house, awake'),(21,5,IN,'dormE','sleeps','the east sleeping house')]),
]
# The drill on the terrace: five rows across, facing Dou Bo in the east. The five with a name have a place in it.
DRILL=[(-21.9-2.0*c,-1+2.4*(k-2)) for c in range(4) for k in range(5)]
OWN={'mo':0,'niu':2,'meng':4,'ji':7,'cui':19}
def rect(o,g=0.):
    fx,fy=fr(o['f']); sx,sy=-fy,fx; w,d=o['w']/2+g,o['d']/2+g
    return [(o['x']+sx*a*w+fx*c*d,o['y']+sy*a*w+fy*c*d) for a,c in((-1,-1),(1,-1),(1,1),(-1,1))]
def sep(p,q):
    best=-9e9
    for poly in(p,q):
        for i in range(4):
            a,b_=poly[i],poly[(i+1)%4]; n=(b_[1]-a[1],a[0]-b_[0]); L=math.hypot(*n); n=(n[0]/L,n[1]/L)
            pa=[n[0]*v[0]+n[1]*v[1] for v in p]; pb=[n[0]*v[0]+n[1]*v[1] for v in q]; best=max(best,min(pb)-max(pa),min(pa)-max(pb))
    return best
def dist(p,poly):
    sides=set(); d=9e9
    for i in range(4):
        a,c=poly[i],poly[(i+1)%4]; ex,ey=c[0]-a[0],c[1]-a[1]; t=max(0,min(1,((p[0]-a[0])*ex+(p[1]-a[1])*ey)/(ex*ex+ey*ey))); d=min(d,math.dist(p,(a[0]+ex*t,a[1]+ey*t)))
        sides.add(ex*(p[1]-a[1])-ey*(p[0]-a[0])>0)
    return -d if len(sides)==1 else d  # less than nothing: inside it
def world(p): return (round(CX+p[0],1),round(CY+p[1],1))
# the hedge: 4 m pieces round the ring, from one side of the gate to the other, with a gap for the path to the stream
GAP=112.
H=[]
for a,c in ((180+7.0,360+GAP-2.2),(GAP+2.2,180-7.0)):
    n=math.ceil(math.radians(c-a)*HEDGE/4)
    for i in range(n):
        be=(a+(c-a)*(i+.5)/n)%360; H.append(dict(what='willowHedge',x=HEDGE*math.sin(math.radians(be)),y=HEDGE*math.cos(math.radians(be)),f=be,w=4.1,d=0.9))
STAIR=dict(x=-24.5+7+1.2,y=-1,f=90,w=4,d=2.4)
if __name__=='__main__':
    bad=0
    assert dist((0,27),rect(B['hall']))<0<dist((0,0),rect(B['hall']))  # the check itself: the middle of the hall is inside the hall, the yard is not
    def no(s):
        global bad; bad+=1; print('  WRONG',s)
    bs=list(B.values())
    for q in props:
        if q['what'] not in('postLanternCream',) and max(math.hypot(*c) for c in rect(q))>HEDGE-.9: no('%s is outside the hedge'%q['what'])
    for i,o in enumerate(bs):
        if o['id']!='gate' and max(math.hypot(*c) for c in rect(o))>HEDGE-1.6: no('%s is %.1f from the middle'%(o['id'],max(math.hypot(*c) for c in rect(o))))
        for q in bs[i+1:]:
            s=sep(rect(o),rect(q)); 
            if s<1.6: no('%s and %s are %.1f m apart'%(o['id'],q['id'],s))
        for (dx,dw) in o['doors']:
            for out in (0.6,1.5,2.5,3.5):
                p=loc(o,dx,-o['d']/2-out)
                for q in bs+props+H+[STAIR]:
                    if q is o: continue
                    if dist(p,rect(q))<max(.7,dw/2+.1): no('the door of %s: %s stands %.1f m from the way in'%(o['id'],q.get('id',q.get('what','stair')),dist(p,rect(q))))
            print('  door of %-8s at %s'%(o['id'],world(loc(o,dx,-o['d']/2))))
    for i,o in enumerate(props):
        for q in bs+props[i+1:]+H+[STAIR]:
            s=sep(rect(o),rect(q)); 
            if s<0.12: no('%s at %.1f,%.1f and %s: %.2f'%(o['what'],o['x'],o['y'],q.get('id',q.get('what','stair')),s))
    for h in H:
        for q in bs+[STAIR]:
            if sep(rect(h),rect(q))<(-0.5 if q.get('id')=='gate' else 0.9): no('hedge at %.0f,%.0f and %s: %.2f'%(h['x'],h['y'],q.get('id','stair'),sep(rect(h),rect(q))))
    solid=bs+props+H+[STAIR]
    for k,p in list(M.items())+[('post%d'%k,p) for k,p in P.items()]+[('seat',SEAT)]:
        for q in solid:
            need=1.0 if not k.startswith('post') else 1.8
            if k=='jars' and q.get('what')=='goodsJars': need=.5
            if dist(p,rect(q))<need: no('%s is %.2f from %s'%(k,dist(p,rect(q)),q.get('id',q.get('what','stair'))))
        for tx,ty,_ in T['willow']:
            if math.dist(p,(tx,ty))<2: no('%s is %.1f from a willow'%(k,math.dist(p,(tx,ty))))
    for tx,ty,_ in T['willow']:
        for q in solid:
            if dist((tx,ty),rect(q))<1.5: no('willow %.1f,%.1f is %.2f from %s'%(tx,ty,dist((tx,ty),rect(q)),q.get('id',q.get('what','stair'))))
    # nobody comes in but by the gate and the gap
    holes=[]
    for a in range(0,3600):
        be=math.radians(a/10); v=(HEDGE*math.sin(be),HEDGE*math.cos(be))
        if min(dist(v,rect(h)) for h in H)>0 and dist(v,rect(B['gate']))>0: holes.append(a/10)
    if not holes or min(holes)<GAP-3 or max(holes)>GAP+3: no('the hedge is open at %s to %s'%(min(holes),max(holes)))
    print('the hedge is open from %.1f to %.1f degrees: %.1f m'%(min(holes),max(holes),math.radians(max(holes)-min(holes))*HEDGE))
    print('hedge pieces',len(H)); print('wrong:',bad)
    spots=[(n+' '+w[5],w[2]) for _,n,_,ws in PEOPLE for w in ws if isinstance(w[2],tuple)]
    for k,p in spots:
        for q in solid:
            if q.get('what')=='stoneBench' or (q.get('id')=='terrace' and 'terrace' in k): continue
            if dist(p,rect(q))<.55: no('%s is %.2f from %s'%(k,dist(p,rect(q)),q.get('id',q.get('what','stair'))))
        for tx,ty,_ in T['willow']:
            if math.dist(p,(tx,ty))<1.2: no('%s is in a willow'%k)
        for n_,v in P.items():
            if math.dist(p,v)<1.0: no('%s is on post %d'%(k,n_))
    for p in DRILL:
        if dist(p,rect(B['terrace']))>-1.0: no('a place in the drill is off the terrace')
    top=max(CY+HEDGE,CY+40+34); print('levelled ground ends at N %.0f; the matched strip begins at N -1046'%top)
    # every way on foot, on a grid of 0.4 m with a body of 0.45 m
    import heapq
    st=.4; N=int(46/st); block=set()
    for i in range(-N,N+1):
        for j in range(-N,N+1):
            p=(i*st,j*st)
            for q in solid:
                if q.get('id')=='gate' :
                    if dist(p,rect(q))<.45 and abs(p[0])>2.6: block.add((i,j)); break
                    continue
                if q is B['terrace'] or q is STAIR: 
                    if q is B['terrace'] and dist(p,rect(q))<.45 : block.add((i,j)); break
                    continue
                if abs(q['x']-p[0])+abs(q['y']-p[1])<16 and dist(p,rect(q))<.45: block.add((i,j)); break
            else:
                if any(math.dist(p,v)<.6 for v in P.values()) or any(math.dist(p,(a,c))<.9 for a,c,_ in T['willow']): block.add((i,j))
    def way(a,c):
        s=(round(a[0]/st),round(a[1]/st)); g=(round(c[0]/st),round(c[1]/st)); pq=[(0,0,s)]; best={s:0}
        while pq:
            f,d,u=heapq.heappop(pq)
            if math.dist(u,g)<=2: return d*st
            if d>best[u]: continue
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    v=(u[0]+dx,u[1]+dy)
                    if (dx,dy)==(0,0) or v in block or abs(v[0])>N or abs(v[1])>N: continue
                    nd=d+math.hypot(dx,dy)
                    if nd<best.get(v,9e9): best[v]=nd; heapq.heappush(pq,(nd+math.dist(v,g),nd,v))
        return None
    start=(0,-41); ends=dict(M); ends.update({o['id']+' door':loc(o,o['doors'][0][0],-o['d']/2-1.2) for o in bs if o['doors']}); ends['terrace stair']=(-14.6,-1); ends['seat']=SEAT; ends['gap to the stream']=((HEDGE+3)*math.sin(math.radians(GAP)),(HEDGE+3)*math.cos(math.radians(GAP))); ends['behind the bath']=(32,-3); ends.update({k:p for k,p in spots if 'terrace' not in k})
    for k,p in ends.items(): w=way(start,p); print('  way from the gate to %-52s %s'%(k.replace('\u2019',"'"),'NONE' if w is None else '%.0f m'%w)); bad+=w is None
    W=[M['corner%d'%i] for i in(1,2,3,4)]; print('  sweeping round: %.0f m'%sum(way(a,c) for a,c in zip([(0,20)]+W,W)))
    # the patterns against their clocks
    pats={'drill':([1,2,3,4,5,6,7,8],45),'posts1':([1,2,3,4,5,6,7,8],60),'posts2':([1,8,2,7,3,6,4,5],56),'posts3':([1,5,2,6,3,7,4,8],52),'posts4':([1,4,7,2,5,8,3,6],48),'posts5':([5,2,7,4,1,6,3,8],44)}
    for k,(o,lim) in pats.items():
        L=[2*(R-.9)*abs(math.sin(math.radians(22.5*((c-a)%8)))) for a,c in zip(o,o[1:])]
        t=lambda v:sum(l/v+.3+.85 for l in L); print('  %-7s %4.1f m of steps: running %.0f s, walking %.0f s, allowed %d s'%(k,sum(L),t(6.2),t(2.4),lim))
    print('  from top to top %.2f m'%math.dist(P[1],P[2]),'posts',{k:world(p) for k,p in P.items()})
    print('WRONG IN ALL',bad)
    if bad: raise SystemExit(1)
    here=os.path.dirname(os.path.abspath(__file__))

    # -- the plan's own words (unity/AscendantDaoSteam/Assets/World/Regions/willowmere.json) and what the running game reads
    f1=lambda v:round(v,2)
    def beside(q,o):  # {what, at: [to its right, in front], turn} of a place that faces south
        return dict(what=q['what'],at=[f1(q['x']-o['x']),f1(o['y']-q['y'])],turn=round((q['f']-180)%360,1))
    def exact(id,o,pid):
        e=dict(id=pid,name=o['name'],model=o['model'],size=[o['w'],o['d'],o['h']],near=list(world((o['x'],o['y']))),to=0,rise=0,on='level',exact=True,facing=o['f'])
        if o['use']: e['use']=o['use']
        return e
    places=[dict(id='willowPosts',name='the eight posts',model='willowPosts',size=[8,8,2],near=list(world(RING)),to=0,rise=1,on='level',facing=180,clear=17.5)]
    for o in bs: places.append(exact(o['id'],o,'willow'+o['id'][0].upper()+o['id'][1:]))
    by={p['id']:p for p in places}
    by['willowHall']['about']=[beside(q,B['hall']) for q in props if q['what'] not in('gateBell','postLanternCream') and not(q['what']=='stoneBench' and q['y']<0)]+[dict(what='trees/willow',at=[f1(x),f1(27-y)],height=h) for x,y,h in T['willow'] if y>-30]
    by['willowHall']['seat']=dict(id='seatWillowHall',name='the seat under the yard willow',at=[SEAT[0],f1(SEAT[1]-27)],up=0)
    by['willowGate']['about']=[beside(q,B['gate']) for q in props if q['what'] in('gateBell','postLanternCream') or q['what']=='stoneBench' and q['y']<0]+[dict(what='trees/willow',at=[f1(x),f1(-36.5-y)],height=h) for x,y,h in T['willow'] if y<=-30]+[beside(q,B['gate']) for q in H]
    plan=dict(
        sites=[dict(id='willowStaffHall',name='Willow Staff Hall',kind='school',at=[-960,-1120],radius=40,height=6.4,ease=34,why='a gentle rise, so that the stream is down the hill')],
        roads=[dict(id='hallLane',name='the lane to Willow Staff Hall',kind='lane',points=[[-1013,-1259],[-985,-1205],[-960,-1162],[-960,-1148]],why='it bends where the lantern stops'),
               dict(id='hallWater',name='the water path',kind='lane',points=[[-930,-1132],[-820,-1143],[-722,-1164]],why='from the gap in the hedge to the stream')],
        places=places)
    def when(w): return dict(hours=[w[0],w[1]],**({'room':w[3],'does':w[4]} if w[2]==IN else {'walk':[list(world((38.6*math.sin(math.radians(a)),38.6*math.cos(math.radians(a))))) for a in list(range(196,360,12))+list(range(0,165,12))],'does':'walks'} if w[2]=='hedge' else {'at':list(world(DRILL[OWN[k]])),'up':1.2,'facing':90,'does':w[4]} if w[2]=='drill' else {'at':list(world(w[2])),'facing':w[3],'does':w[4],**({'up':1.2} if 'terrace' in w[5] else {})}))
    folk=[]
    for k,n,look,ws in PEOPLE: folk.append(dict(id=k,name=n,look=look,day=[when(w) for w in ws]))
    WIDE=dict(corner1=1.8,corner2=1.8,corner3=1.8,corner4=1.8,middle=1.8,gate=4,jars=1.8)
    marks={k:dict(at=list(world(p)),reach=WIDE[k]) for k,p in M.items() if k in WIDE}
    marks['hall']=dict(at=list(world(M['hall (night watch ends)'])),reach=3)
    marks['morning']=dict(marks['gate'],leave=12)
    marks['stream']=dict(at=[-717,-1165],reach=4,find='the water’s edge')
    marks['paddyford']=dict(at=[-1060,-1780],reach=8); marks['millrace']=dict(at=[-1440,-950],reach=8)
    for k,p in P.items(): marks['post%d'%k]=dict(at=list(world(p)),reach=1.4,up=f1(1+.1*(k-1))); marks['top%d'%k]=dict(at=list(world(p)),up=f1(1+.1*(k-1)))
    run=dict(school='willowStaffHall',land='willowmere',rooms={k:list(world((B[k]['x'],B[k]['y']))) for k in('hall','books','kitchen','bath','dormW','dormE')},stair=dict(top=list(world((-18.2,-1))),foot=list(world((-14.6,-1))),up=1.2),people=folk,things=dict(board=dict(at=list(world((-4.6,20.5))),reach=2.2),posts=dict(at=list(world(RING)),reach=5),shelf=dict(room='books',spot='shelf',reach=2),rack=dict(room='hall',spot='rack',reach=2)),marks=marks,
        pupils=[dict(at=list(world(p)),up=1.2,facing=90,hours=[5,9]) for i,p in enumerate(DRILL) if i not in OWN.values()])
    def write(name,text): open(os.path.join(here,name),'w',encoding='utf8',newline='\n').write(text)
    rows=lambda v:'[\n'+',\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in v)+'\n  ]'
    write('willow-staff-hall.plan.json','{\n  "draft": "Not applied. sites, roads and places go at the end of the same lists in willowmere.json; run is read by the game while it plays.",\n'+',\n'.join('  "%s": %s'%(k,rows(v)) for k,v in plan.items())+',\n  "run": {\n    "school": "willowStaffHall", "land": "willowmere",\n    "rooms": '+json.dumps(run['rooms'])+',\n    "stair": '+json.dumps(run['stair'])+',\n    "people": '+rows(folk)+',\n    "things": '+json.dumps(run['things'])+',\n    "marks": {\n'+',\n'.join('      "%s": %s'%(k,json.dumps(v,ensure_ascii=False)) for k,v in marks.items())+'\n    },\n    "pupils": '+rows(run['pupils'])+'\n  }\n}\n')
    json.loads(open(os.path.join(here,'willow-staff-hall.plan.json'),encoding='utf8').read())

    # -- the drawing: 10 to a metre, north up
    X=lambda v:f1(480+v*10); Y=lambda v:f1(450-v*10); g=[]
    def poly(o,fill,line='#4a4136',w=1.5): g.append('<polygon points="%s" fill="%s" stroke="%s" stroke-width="%s"/>'%(' '.join('%s,%s'%(X(a),Y(c)) for a,c in rect(o)),fill,line,w))
    def text(x,y,t,size=13,anchor='middle',weight=400,fill='#2b2620'): g.append('<text x="%s" y="%s" font-size="%d" text-anchor="%s" font-weight="%d" fill="%s">%s</text>'%(X(x),Y(y),size,anchor,weight,fill,t))
    g.append('<rect width="960" height="1045" fill="#eef0e2"/><circle cx="480" cy="450" r="400" fill="#e3e5cf"/>')
    g.append('<circle cx="%s" cy="%s" r="215" fill="#ddccaa"/>'%(X(RING[0]),Y(RING[1])))
    g.append('<path d="M%s,%s L%s,%s L%s,%s" fill="none" stroke="#c9b083" stroke-width="25"/>'%(X(0),Y(-28),X(0),Y(-44),X(-4),Y(-54)))
    g.append('<path d="M%s,%s L%s,%s" fill="none" stroke="#c9b083" stroke-width="25"/>'%(X(29),Y(-11.8),X(48),Y(-14.2)))
    for h in H: poly(h,'#7f9a5a','#5c7340',1)
    for x,y,h in T['willow']: g.append('<circle cx="%s" cy="%s" r="%s" fill="#9fb86f" fill-opacity=".55" stroke="#5c7340"/><circle cx="%s" cy="%s" r="4" fill="#5a4c41"/>'%(X(x),Y(y),f1(h*3),X(x),Y(y)))
    poly(STAIR,'#c9c4b6'); FILL=dict(terrace='#cfcabd',gate='#b9a27d')
    for o in bs: poly(o,FILL.get(o['id'],'#b98f6b' if not o['id'].startswith('shed') else '#a99a80'))
    for o in bs:
        for dx,dw in o['doors']: a=loc(o,dx-dw/2,-o['d']/2); c=loc(o,dx+dw/2,-o['d']/2); g.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#fff6d8" stroke-width="6"/>'%(X(a[0]),Y(a[1]),X(c[0]),Y(c[1])))
    for q in props: poly(q,{'vegBed':'#8fae62','noticeBoard':'#e0b64a','gateBell':'#e0b64a'}.get(q['what'],'#8a7a66'),'#4a4136',1)
    for p in DRILL: g.append('<circle cx="%s" cy="%s" r="4" fill="#5a4c41"/>'%(X(p[0]),Y(p[1])))
    for k,p in P.items(): g.append('<circle cx="%s" cy="%s" r="9" fill="#5a4c41"/>'%(X(p[0]),Y(p[1]))); text(p[0],p[1]-.45,str(k),12,weight=700,fill='#fff')
    for k,p in M.items():
        if k=='middle': continue
        g.append('<circle cx="%s" cy="%s" r="9" fill="none" stroke="#9c3f2e" stroke-width="3"/>'%(X(p[0]),Y(p[1])))
    for t,x,y in (('1',-11,-13),('2',-10,13.5),('3',14.5,14),('4',14.5,-13)): text(x+(-1.5 if t=='3' else 1.7),y-.4,'corner '+t,12,'end' if t=='3' else 'start',600,'#9c3f2e')
    text(1.6,-32.6,'gate',12,'start',600,'#9c3f2e'); text(M['jars'][0]-1.3,M['jars'][1]-.4,'jars',12,'end',600,'#9c3f2e'); text(0,17.8,'end of the night watch',12,weight=600,fill='#9c3f2e')
    g.append('<rect x="%s" y="%s" width="12" height="12" fill="#3f6f8c"/>'%(X(SEAT[0])-6,Y(SEAT[1])-6)); text(SEAT[0]+1.1,SEAT[1]-.4,'seat',12,'start',600,'#2f566d')
    for k,n,look,ws in PEOPLE:
        w=next(w for w in ws if isinstance(w[2],tuple) and 'terrace' not in w[5]); x,y=w[2]; g.append('<circle cx="%s" cy="%s" r="7" fill="#d9662b" stroke="#fff"/>'%(X(x),Y(y)))
        dx,dy,an={'qiu':(.3,-3.2,'middle'),'dou':(1,-.2,'start'),'sang':(0,-1.8,'middle'),'niu':(-1,-.4,'end'),'ji':(-1.1,-.4,'end'),'cui':(0,-1.8,'middle'),'meng':(-1.2,-.4,'end'),'mo':(1.1,-.4,'start')}[k]; text(x+dx,y+dy,n,12,an,600,'#8a3a10')
    for id,t,dy in (('hall','Hall: rack, broom',0),('books','Book room',0),('kitchen','Kitchen',0),('bath','Bath house',0),('dormW','Sleeping house',0),('dormE','Sleeping house',0),('terrace','Drill terrace',-9),('gate','Gate',-3.4)): text(B[id]['x'],B[id]['y']+dy-.4,t,13,weight=700)
    text(B['shedWood']['x']+.2,B['shedWood']['y']-.4,'wood',11); text(B['shedStaves']['x'],B['shedStaves']['y']-.4,'staves',11); text(-4.6,22.8,'board',11); text(13.4,31.2,'onions',11); text(21,18.8,'beans',11); text(4.6,-34.4,'bell',11,'start'); text(5,-.4,'the ring',12)
    text(-6,-51,'to the mill road',12,'end'); text(47.6,-17.4,'to the stream, 210 m',12,'end'); text(5,-6.8,'yard',13)
    g.append('<path d="M900,90 L900,50 M892,62 L900,48 L908,62" stroke="#2b2620" stroke-width="2.5" fill="none"/><text x="900" y="110" font-size="13" text-anchor="middle" fill="#2b2620">north</text><path d="M60,970 L160,970 M60,963 L60,977 M160,963 L160,977" stroke="#2b2620" stroke-width="2" fill="none"/><text x="110" y="958" font-size="13" text-anchor="middle" fill="#2b2620">10 metres</text>')
    g.append('<text x="60" y="1005" font-size="14" fill="#2b2620">Red ring: a place a task asks you to go. Orange: where somebody with a name is by day.</text><text x="60" y="1026" font-size="14" fill="#2b2620">Pale line on a wall: a door. Green ring: the willow hedge. Brown dots on the terrace: the morning drill.</text>')
    write('willow-staff-hall.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 1045" font-family="Georgia, serif" role="img" aria-label="Willow Staff Hall from above">\n'+'\n'.join(g)+'\n</svg>\n')
    print('written: the plan and the drawing')

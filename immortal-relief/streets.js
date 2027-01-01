// Street shape, roof, plaster, ridge ornament and local construction tradition.
// Rows follow stable region IDs. Neighbours share materials, not a floor plan.
const traditions=[
 ['cliff',0x324b4c,0xe3cda9,'bell','Bellfounders’ galleries'],
 ['zig',0x354055,0xc7c5b7,'chain','Chain suspension walks'],
 ['arc',0x232438,0xc2bcd7,'moon','Open ink crescents'],
 ['ring',0x452e32,0x873d2b,'kiln','Furnace courts'],
 ['spine',0x405770,0xe6edf2,'gate','Snow lintel road'],
 ['fan',0x276257,0xf6e0bc,'sail','Junk wharves'],
 ['river',0x386765,0xf4efe5,'silk','Loom canals'],
 ['zig',0x347164,0xf6e4bb,'wheel','Rain mill steps'],
 ['ring',0xa6632e,0xe5ba82,'wind','Sunken wind courts'],
 ['arc',0x482d28,0xb46948,'bone','Rib arcades'],
 ['fan',0x8b462c,0xedcc9c,'gate','Vermilion audience courts'],
 ['bend',0x395442,0xc99465,'antler','Antler lodges'],
 ['ring',0x527b66,0xfff4e2,'bloom','Peach canopy terraces'],
 ['spiral',0x3b405c,0xc9cfde,'lamp','Lantern ascent'],
 ['cliff',0x665343,0xe1bd85,'pipe','Wind harp ledges'],
 ['river',0x27424a,0xf3e6ca,'moon','Mirror quays'],
 ['arc',0x224958,0xcee6e2,'coral','Coral vaults'],
 ['spine',0x263446,0x9ea7b5,'blade','Storm fin streets'],
 ['cliff',0x657f95,0xf2f7ff,'fall','Spring stairways'],
 ['river',0x432d39,0xa25a40,'sail','Ember docks'],
 ['ring',0x64919a,0xe0edf4,'glass','Lake observatories'],
 ['spiral',0x8da5a5,0xffeddd,'pearl','Nacre spiral'],
 ['spine',0x773935,0xffdfc9,'bloom','Plum avenues'],
 ['bend',0xa37b3a,0xe8c885,'wing','Reed causeways'],
 ['arc',0x30736e,0xede1c9,'glass','Celadon arcades'],
 ['fan',0x606235,0xe6c979,'grain','Granary squares'],
 ['zig',0xaf7863,0xffead6,'crystal','Salt switchbacks'],
 ['cliff',0x485c3c,0xcca66e,'tea','Hanging tea lofts'],
 ['river',0x292942,0x9998b2,'lamp','Spirit piers'],
 ['ring',0x39534e,0xd4cba6,'wheel','Wellhead circles'],
 ['bend',0x734331,0xd6955d,'root','Root walks'],
 ['spine',0xa56b27,0xf2c98a,'amber','Resin colonnades'],
 ['spiral',0x326061,0xc7bc99,'coin','Mint descents'],
 ['zig',0x775344,0xe8c89a,'blade','Sword edge stairs'],
 ['fan',0x564b41,0xe0c893,'flag','Banner encampments'],
 ['spiral',0x322a30,0x844134,'kiln','Cinder turns'],
 ['bend',0x425857,0xefd0a5,'gate','Cedar caravan lanes'],
 ['arc',0x91452d,0xeec592,'silk','Russet silk courts'],
 ['cliff',0x485775,0xe9ecfb,'bone','Glacier cloisters'],
 ['ring',0x222e4f,0xbab4ad,'star','Meridian observatories'],
 ['fan',0xa46a39,0xe6b782,'sand','Pendulum walks']
]
const streetCache=new WeakMap()
function traceStreet(a,k,x,z,shops,placed){
 const [form,,,motif]=traditions[a.id],m=Math,n=shops.length
 const dock=['sail','coral','pearl','fall','wheel','silk','wing','lamp'].includes(motif)
 const sect=a.sites.find(q=>q.kind==='Sect')
 let best=Infinity,plan
 // Try orientations around the site, favouring gentle grades and a clear approach.
 for(let pass=0;pass<48;pass++){
 let theta=a.id*2.4+k*1.27+pass*m.PI/6,c=m.cos(theta),s=m.sin(theta)
 let offset=pass<12?10:pass<24?28:pass<36?46:a.id===18?98:64
 let ox=x+offset*m.sin(pass*2.399),oz=z+offset*m.cos(pass*2.399)
 let score=offset*n*.14,pts=[],lots=[]
 const obstacles=typeof buildings==='undefined'?[]:buildings.filter(b=>b.a===a&&m.abs(b.x-ox)<90&&m.abs(b.z-oz)<90)
 const point=(u,v)=>[u*c+v*s,v*c-u*s]
 for(let i=0;i<n;i++){
 let half=n/2,j=i%half,side=i<half?1:-1,u=(j-(half-1)/2)*15,v=0,t=side===1?0:m.PI
 if(form==='ring'||form==='arc'||form==='spiral'){
 let step=(form==='ring'?2*m.PI:form==='arc'?3.92:5.35)/n
 t=(i-(n-1)/2)*step
 let radius=m.max(16,14/step)+(form==='spiral'?i*1.36:0)
 u=-radius*m.sin(t);v=-radius*m.cos(t)
 }else if(form==='cliff'){
 u=(i-(n-1)/2)*13.8;v=5*m.sin(i*.87);t=-.27*m.cos(i*.87)
 }else{
 if(form==='fan'){v=-side*(4+j*2);t-=side*.13}
 if(form==='river')v=4*m.sin(j*1.22)-side*3
 if(form==='zig')v=(j%2?4:-4)
 if(form==='bend')v=6*m.sin(j*1.38)
 if(form==='spine'){v=-side*1.6;u+=side*1.9}
 u+=1.1*m.sin(i*1.7+k)
 }
 let [px,pz]=point(u,v),angle=t+theta
 let bx=px-10*m.sin(angle),bz=pz-10*m.cos(angle)
 let levels=[[0,0],[-6,-6],[-6,6],[6,-6],[6,6],[0,6],[0,-6],[-6,0],[6,0]].map(([dx,dz])=>Y(ox+bx+dx,oz+bz+dz))
 let street=Y(ox+px,oz+pz),high=m.max(...levels),low=m.min(...levels)
 let facing=Y(ox+px+4*m.sin(angle),oz+pz+4*m.cos(angle))
 score+=m.max(0,facing-high-2)*9
 score+=high-low+m.abs(high-street)+(high===0&&!dock?55:0)
 if(obstacles.some(b=>(b.x-ox-bx)**2+(b.z-oz-bz)**2<112))score+=150
 if(placed.some(b=>(b.x-ox-bx)**2+(b.z-oz-bz)**2<260))score+=800
 if(sect&&k!==0&&m.hypot(ox+bx-a.x-sect.x,oz+bz-a.z-sect.z+92)<85)score+=420
 if(k===0&&m.hypot(ox+bx-x+67,oz+bz-z-5)<46)score+=240
 if(k===2&&m.hypot(ox+bx-x+m.sign(x-a.x)*63,oz+bz-z)<42)score+=240
 if(m.hypot(ox+bx-a.x,oz+bz-a.z)<85)score+=190
 let h=m.max(1,high+.52,street+.32)
 let b={...shops[i],u:bx,v:bz,t:angle,h}
 lots.push(b);pts.push([px,m.max(.85,street+.28,h-2.5),pz])
 }
 let heights=lots.map(b=>b.h)
 score+=(m.max(...heights)-m.min(...heights))*3
 if(score>=best)continue
 best=score
 let y=lots.reduce((sum,b)=>sum+b.h,0)/n
 let r=m.max(...lots.map(b=>m.hypot(b.u,b.v)))+6
 plan={x:ox,y,z:oz,r,k,shops:lots,pts,form,dock}
 }
 return plan
}
function insideMarket(a,x,z){
 return streetCache.get(a)?.list.some(w=>w&&Math.abs(x-w.x)<w.r+11&&Math.abs(z-w.z)<w.r+11&&
 (w.shops.some(b=>(x-w.x-b.u)**2+(z-w.z-b.v)**2<121)||w.pts.some(p=>(x-w.x-p[0])**2+(z-w.z-p[2])**2<81)))
}
const trades=[
 ['Spirit herb dispensary','Buy roots, compare harvest dates and reserve a living cutting.','leaf'],
 ['Swordsmith','Order a weapon, test its balance or have a damaged blade reforged.','blade'],
 ['Scripture library','Borrow a manual or compare a damaged passage with a sealed copy.','book'],
 ['Pill furnace','Book a furnace and refine ingredients under a master.','pot'],
 ['Contribution hall','Choose a commission and exchange merit for instruction.','scroll'],
 ['Formation workshop','Fit ward stones to a travelling array.','ring'],
 ['Healing pavilion','Treat damaged meridians and prepare a recovery bath.','pot'],
 ['Spirit beast nursery','Hatch a bonded egg and prepare its first feed.','egg'],
 ['Treasury','Deposit spirit stones or redeem a family seal.','chest'],
 ['Ancestral archive','Trace a bloodline and authenticate a lost branch record.','book'],
 ['Ancestral shrine','Offer incense and petition an ancestor for guidance.','ring'],
 ['Marriage hall','Negotiate a household alliance and record its terms.','scroll'],
 ['Caravan guild','Hire an escort and arrange passage through a closed pass.','chest'],
 ['Land registry','Check a boundary stone against the imperial survey.','scroll'],
 ['Imperial armory','Inspect spearheads and issue equipment to the border guard.','blade'],
 ['Auction house','Appraise relics and enter a sealed bid.','egg'],
 ['Tea house','Buy a pot of spirit tea and listen for caravan news.','pot'],
 ['Seed exchange','Trade seed stock and select a crop for the next season.','leaf'],
 ['Granary','Weigh the harvest or collect a winter ration.','chest'],
 ['Talisman shop','Buy a travel ward or commission a binding charm.','scroll'],
 ['Cultivation chamber','Reserve a quiet chamber and tune its qi flow.','ring'],
 ['Local guild','Learn the local craft.','chest'],
 ['Royal library','Consult the imperial gazetteer and copy an old route.','book'],
 ['Family arms hall','Claim a heritage blade after proving descent.','blade'],
 ['Family medicine garden','Collect a household remedy and replant its rarest ingredient.','leaf'],
 ['Village forge','Repair a plough or sharpen a hunting knife.','blade'],
 ['Ferry office','Reserve a berth and insure fragile cargo.','scroll'],
 ['Dye house','Mix spirit dyes and commission a ceremonial robe.','pot'],
 ['Assay house','Smelt an ore sample and learn which vein holds spirit metal.','pot'],
 ['Silk workshop','Reel moon-silk cocoons and order a bolt of ward cloth.','scroll'],
 ['Net maker','Choose a mesh for the catch and mend a torn spirit net.','ring'],
 ['Mount enclosure','Trade pack beasts and select a guide for the seasonal crossing.','egg'],
 ['Tea roasting room','Roast a batch of leaf to unlock its fragrance.','pot'],
 ['Sluice house','Set the water gates and agree on the next irrigation turn.','ring'],
 ['Bamboo carver','Choose seasoned culms for a flute or a spirit bow.','blade'],
 ['Mill house','Grind spirit grain into flour and collect the bran for feed.','ring'],
 ['Incense maker','Blend sandalwood and resin for a shrine offering.','leaf'],
 ['Border watch','Collect a travel pass or report a broken ward.','scroll']
]
const villageServices={
 'nomad camp':[31,12,0,25], 'mulberry hamlet':[29,27,17,18],
 'mine camp':[28,25,6,21], 'village earth shrine':[36,10,0,17],
 'fishing settlement':[30,26,16,21], 'irrigation weir':[33,25,17,18],
 'frontier outpost':[37,1,12,0], 'tea estate':[32,16,0,21],
 'hamlet':[0,16,25,21], 'bamboo grove':[34,17,19,21],
 'village':[0,25,16,18], 'water mill':[35,18,25,33],
 'clan village':[9,24,10,23], 'threshing ground':[18,17,25,12],
 'temple settlement':[36,10,2,6], 'rice terrace village':[33,17,18,35]
}
function districts(a){
 let p=k=>a.sites.find(q=>q.kind===k),s=p('Sect'),t=p('Town'),[u,v]=estatePoint(a)
 let rows=[
 [s?.name,s?.x+67,s?.z-87,[0,1,2,3,4,5,6,7,19,20]],
 [a.province+' · '+a.capital,0,132,[13,14,22,15,8,12,0,1,19,21]],
 [a.sect+' clan',u-a.x+Math.sign(u-a.x)*63,v-a.z,[10,9,23,24,11,8,7,20]],
 [t?.name,t?.x,t?.z+52,[16,0,1,12,19,21]],
 ...a.sites.filter(q=>q.kind==='Village').map(q=>[q.name,q.x,q.z+42,villageServices[q.name.split(' · ').pop()]??villageServices.village])]

 let stamp=JSON.stringify(rows)
 let old=streetCache.get(a)
 if(old?.stamp===stamp)return old.list
 let placed=[]
 let list=rows.map(([name,u,v,types],k)=>{
 if(!name||!Number.isFinite(u+v)||!traditions[a.id])return null
 const shops=types.map(type=>{
 let [title,service,mark]=trades[type]
 if(type===21){title=a.sect+' workshop';service=a.work[0]+' · '+a.work[1]}
 return {type,title,service,mark}
 })
 let region=traceStreet(a,k,a.x+u,a.z+v,shops,placed)
 for(let b of region.shops)placed.push({x:region.x+b.u,z:region.z+b.v})
 return {name,...region}
 })
 streetCache.set(a,{stamp,list})
 return list
}

const fs=require('fs'),vm=require('vm'),read=f=>fs.readFileSync(f,'utf8'),write=fs.writeFileSync
const seed=read('../../ImmortalRelief.html'),world=JSON.parse(seed.split('id=data>')[1].split('</script>')[0])
const plans=JSON.parse(read('../plans.json')),records=JSON.parse(read('../building-register.json'))
const {districts,traditions}=vm.runInNewContext(read('../streets.js')+'\n;({districts,traditions})',{Y:()=>0,pi:Math.PI,estatePoint:a=>[a.x+91,a.z+57]})
const briefs=read('Brief.md').split(/^#### /m).slice(1),byId={}
const gallery=fs.readdirSync('../../ImmortalReliefGallery')
const shapes=new Set;for(let a of world.nodes){
 const id=a.id,p=a.profile,slug=a.capital.toLowerCase().replace(/[^a-z]+/g,'-')
 let page=briefs.find(b=>b.split('\n')[0].trim().endsWith('• '+a.capital)),png=gallery.find(s=>s.slice(3)===slug+'.png')
 if(!page||!png)throw Error(a.capital)
 byId[id]={capital:a.capital,art:png,plan:page.split(/\n###? /)[0].trim(),form:traditions[id][4],land:world.lands.findIndex(l=>l[3].includes(id)),trade:p.Trade}
 for(let w of districts(a)){
 let site=[a.sites.find(s=>s.kind==='Sect'),a.sites.find(s=>s.kind==='Capital'),a.sites.find(s=>s.kind==='Capital'),a.sites.find(s=>s.kind==='Town'),...a.sites.filter(s=>s.kind==='Village')][w.k]
 for(let b of w.shops){
 let address=[id,site.uid,'market',w.k,b.type].join('_'),index=records.length-7313
 let entry=2+((id+b.type+w.k)%2),bays,pass=0
 do{
 let q=(id+71)*2131+(w.k+5)*421+b.type*43+pass++*937
 function draw(n){q=(Math.imul(q,1664525)+1013904223)>>>0;return Math.floor(q/4294967296*n)}
 bays=Array.from({length:6},(_,i)=>[i===entry?0:draw(2),i===entry?7:4+draw(5),1])
 }while(shapes.has(JSON.stringify(bays))||shapes.has(JSON.stringify(bays.slice().reverse())))
 shapes.add(JSON.stringify(bays))
 let levels=1+Number(b.mark==='book'||[10,13,15].includes(b.type))+Number(['lamp','star','sand'].includes(traditions[id][3]))
 for(let q of bays)q[2]=levels
 plans[address]={bays,span:1.3,entry,pitch:.46,floors:levels,access:w.k%3}
 records.push({address,site:w.name,region:id,siteUid:site.uid,name:b.title,owner:'Unassigned',use:b.service,era:'proposed',siteProfile:p.Landscape,foundation:w.dock?'pier frame':'stepped plinth',loadPath:traditions[id][4]+' · post to sill to plinth',heightToEaves:levels*3.47,roofSlope:'see regional section',frontage:'counter and sheltered central threshold',entry:'bay '+(entry+1),interior:['left loading aisle to work bay and high store','rear unloading court to counter via side aisle','central service passage to screened reserve'][w.k%3],materials:p.Materials,weather:p.Climate,maintenance:p.Support,detail:b.mark,status:'Study service bay. Roof crown excluded.'})
 }
 }
}
for(let r of records){
 let edits=world.edits[r.address]
 if(edits?.name)r.name=edits.name
 r.frame=plans[r.address]
}
write('regions.json',JSON.stringify(byId,null,1))
write('register.json',JSON.stringify(records))
console.log(records.length,Object.keys(byId).length)

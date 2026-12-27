// node lessons.mjs <land> ...: what the first four lands taught, looked for on paper: low houses, lanes off the land, lanes that miss their boardwalk, flights that meet, houses alike
import fs from 'node:fs';import {height,tile} from './ground.mjs';
const segs=l=>l.slice(1).map((b,i)=>[l[i],b]);const sd=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],L=x*x+y*y||1e-6,t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/L));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)};
const tiles=JSON.parse(fs.readFileSync('shared/world/land-tiles.json','utf8'));
for(const land of process.argv.slice(2)){const pl=JSON.parse(fs.readFileSync('shared/world/spots/'+land+'.json','utf8')).places,H=(e,n)=>height('main',land,e,n);const P=JSON.parse(fs.readFileSync('unity/AscendantDaoSteam/Assets/World/Regions/'+land+'.json','utf8'));
console.log('\n== '+land);const kinds={},models={};let houses=0;
const old=fs.existsSync('unity/out/'+land+'-roads.txt')?1:0;
const R=[],W=[],C=[];for(const id in pl){const e=pl[id].entries||{};for(const k in e)if(Array.isArray(e[k]))kinds[k]=(kinds[k]||0)+e[k].length;for(const r of e.roads||[])R.push({id,...r});for(const r of e.walks||[])W.push({id,...r});for(const c of e.climbs||[])C.push({id,...c});
const m={};for(const q of [...(e.places||[]),...(e.posts||[])]){const at=q.near||q.at,h=H(...at);if(/^hm|^wt|^res|^shop|House|Cottage|Hut/i.test(q.model)){houses++;m[q.model]=(m[q.model]||0)+1}
const near=(e.mounds||[]).find(f=>Math.hypot(f.at[0]-at[0],f.at[1]-at[1])<f.radius),y=near?near.level:h;if(Number.isNaN(h))console.log('OFF THE LAND',id,q.model,at.join('/'));else if(y<.35&&!q.afloat&&!/stilt|pier|stage|boat|junk|jetty|landing|walk|wreck|raft|Lashed|drowned|buoy|pole|pile/i.test(q.model)&&!e.sea)console.log('LOW',id,q.model,at.join('/'),'ground',h.toFixed(1),'floor',near?near.level:'-')}
const t=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];const tot=Object.values(m).reduce((a,b)=>a+b,0);if(t&&t[1]>=3&&t[1]/tot>=.4)console.log('ALIKE',id,t[1]+' of '+tot,t[0]);}
for(const [T,L] of [['road',R],['walk',W]])for(const r of L){const p=r.points;for(const [k,q] of [['start',p[0]],['end',p[p.length-1]]]){const h=H(q[0],q[1]);if(Number.isNaN(h))console.log('ENDS OFF THE LAND',T,r.id,r.name||r.key||'',k,q.join('/'))}
if(T==='road')for(const w of W){let d=1e9;for(const q of [p[0],p[p.length-1]])for(const [a,b] of segs(w.points))d=Math.min(d,sd(q,a,b));const cross=Math.min(...[w.points[0],w.points[w.points.length-1]].map(q=>Math.min(...segs(p).map(([a,b])=>sd(q,a,b)))));if(d<6&&cross>2.5)console.log('ROAD MISSES WALK',r.id,'/',w.id,d.toFixed(1),'off; the walk\'s end is',cross.toFixed(1),'from the road')}
}
for(const c of C){const st=c.steps||[];for(const o of C)if(o!==c)for(const a of st)for(const b of o.steps||[])if(Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1])<2.2&&c.id<=o.id&&C.indexOf(c)<C.indexOf(o)){console.log('FLIGHTS MEET',c.id,o.id,a.model,b.model,a.at.join('/'),a.y,b.y)}
for(let i=0;i<st.length;i++)for(let j=i+2;j<st.length;j++)if(Math.hypot(st[i].at[0]-st[j].at[0],st[i].at[1]-st[j].at[1])<1.6)console.log('STEP OVER STEP',c.id,st[i].model,st[j].model,st[i].at.join('/'),st[i].y,st[j].y)}
console.log(JSON.stringify(kinds),'houses of ours',houses,'newFloors',P.newFloors)}

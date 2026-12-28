// views-lands.mjs <out> <lands...>: up to twelve views a land for ViewTour, one of each of its largest new places, seen from the lane one comes by.
import fs from 'node:fs';const [,,out,...L]=process.argv,rows=[];
for(const l of L){const s=JSON.parse(fs.readFileSync(`shared/world/spots/${l}.json`)).places,all=[];
 for(const k in s){const p=s[k],e=p.entries||{},b=[...e.places||[],...e.posts||[]].map(j=>j.near||j.at).filter(Boolean);if(!b.length)continue;
  const c=[0,1].map(i=>b.reduce((a,q)=>a+q[i],0)/b.length),r=Math.max(10,...b.map(q=>Math.hypot(q[0]-c[0],q[1]-c[1])));
  const lane=(e.roads||[]).concat(e.walks||[])[0]?.points;let from=lane?[lane[0],lane.at(-1)].map(q=>[q,Math.hypot(q[0]-c[0],q[1]-c[1])]).sort((a,b)=>a[1]-b[1])[0][0]:[c[0],c[1]-10];
  let d=Math.hypot(from[0]-c[0],from[1]-c[1]);const u=d>2?[(from[0]-c[0])/d,(from[1]-c[1])/d]:[0,-1],far=Math.min(85,Math.max(24,r*1.35)),up=Math.max(5,far*.32),at=[c[0]+u[0]*far,c[1]+u[1]*far];
  const yaw=(Math.atan2(-u[0],-u[1])*180/Math.PI+360)%360;all.push([b.length,`${l}-${k} eye ${at[0].toFixed(1)} ${at[1].toFixed(1)} ${up.toFixed(0)} ${yaw.toFixed(0)} ${(Math.atan2(up-3,far)*180/Math.PI).toFixed(0)} 0`])}
 all.sort((a,b)=>b[0]-a[0]);rows.push('# '+l,...all.slice(0,12).map(a=>a[1]))}
fs.writeFileSync(out,rows.join('\n')+'\n');console.log(rows.length,'lines');

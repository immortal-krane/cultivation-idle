// Ground in ridges a metre wide, today's game beside the build here: node ridges.mjs <land> [how many of ours to name]
// The same rule as CombedGround in LandTerraces.cs: five bends in a row, each 0.3 m or more, each the other way.
import fs from 'node:fs';import {HERE,MAIN,height} from './ground.mjs';
const [,,land,many='15']=process.argv;const out={};
for(const w of ['main','ours']){const dir=(w==='main'?MAIN:HERE)+'/unity/AscendantDaoSteam/Assets/World/Built/'+land;const at=new Set();for(const f of fs.readdirSync(dir,{recursive:true})){const m=String(f).match(/(-?\d+)_(-?\d+)[^\\/]*$/);if(m)at.add(m[1]+' '+m[2])}
 const found=new Map();for(const s of at){const [a,b]=s.split(' ').map(Number);if(Number.isNaN(height(w,land,-(a*256+5),-(b*256+5))))continue;const H=[];for(let i=0;i<=256;i++){const r=new Float64Array(257);for(let j=0;j<=256;j++)r[j]=height(w,land,-(a*256+Math.min(i,255.4)),-(b*256+Math.min(j,255.4)));H.push(r)}
  const g=(i,j,t,k)=>t?H[i+k]?.[j]:H[i][j+k];for(let i=1;i<250;i++)for(let j=1;j<250;j++)for(const t of [0,1]){let last=0,n=0;for(let k=0;k<5;k++){const c=g(i,j,t,k),bend=c-(g(i,j,t,k-1)+g(i,j,t,k+1))/2;if(!(Math.abs(bend)>=0.3)||(k&&bend*last>=0))break;last=bend;n++}if(n<5)continue;const key=Math.round(-(a*256+i)/20)*20+' E, '+Math.round(-(b*256+j)/20)*20+' N';found.set(key,(found.get(key)||0)+1)}}
 out[w]=found;console.log(w,'spots',found.size,'m2',[...found.values()].reduce((x,y)=>x+y,0))}
const fresh=[...out.ours].filter(([k,v])=>v>(out.main.get(k)||0)+1).sort((a,b)=>b[1]-a[1]);console.log('more than today at',fresh.length);for(const [k,v] of fresh.slice(0,+many))console.log(' ',v,'m2 at',k,' today',out.main.get(k)||0);

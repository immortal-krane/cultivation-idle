// Every named thing of every built tile, with its spot: land, name, east, north, height, yaw (its front looks to yaw + 180), depth. 5 seconds.
//   node unity/out/handover/world-overhaul/prep/views/built-index.mjs <out.tsv>
import fs from 'node:fs';import {fileURLToPath} from 'node:url';const MAIN=fileURLToPath(new URL('../../../../../../',import.meta.url)).replace(/\\/g,'/').replace(/\/$/,'');
const W=''+MAIN+'/.claude/worktrees/world-save/unity/AscendantDaoSteam/Assets/World/Built/';
const out=fs.createWriteStream(process.argv[2]);const num='(-?[\\d.eE+-]+)';
const P=new RegExp('m_LocalPosition: \\{x: '+num+', y: '+num+', z: '+num),Q=new RegExp('m_LocalRotation: \\{x: '+num+', y: '+num+', z: '+num+', w: '+num);
let c=0;
for(const land of fs.readdirSync(W)){const d=W+land+'/Tiles';if(!fs.existsSync(d))continue;
 for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.unity'))){const G={},T={};
  for(const b of fs.readFileSync(d+'/'+f,'latin1').split(/^--- !u!/m)){const h=b.match(/^(\d+) &(-?\d+)/);if(!h)continue;
   if(h[1]==='1')G[h[2]]=(b.match(/m_Name: (.*)/)||[,''])[1].trim();
   else if(h[1]==='4'){const p=b.match(P),q=b.match(Q);T[h[2]]={g:b.match(/m_GameObject: \{fileID: (-?\d+)/)[1],p:p&&p.slice(1).map(Number),q:q&&q.slice(1).map(Number),f:b.match(/m_Father: \{fileID: (-?\d+)/)[1]};}}
  for(const k in T){const t=T[k];let par=T[t.f],dep=0,x=t.p.slice(),a=par;while(a){dep++;const y=2*Math.atan2(a.q[1],a.q[3]),s=Math.sin(y),co=Math.cos(y);x=[x[0]*co+x[2]*s+a.p[0],x[1]+a.p[1],-x[0]*s+x[2]*co+a.p[2]];a=T[a.f];}
   if(dep>3)continue;const n=G[t.g];if(!n||/^LOD|_LOD\d|^COL/.test(n))continue;const yaw=2*Math.atan2(t.q[1],t.q[3])*180/Math.PI;
   out.write([land,n,(-x[0]).toFixed(1),(-x[2]).toFixed(1),x[1].toFixed(1),Math.round(yaw),dep].join('\t')+'\n');c++;}}}
out.end();console.log(c);

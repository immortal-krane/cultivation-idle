// The height of the built ground, read out of the tiles Unity wrote. height('ours' | 'main', land, east, north)
import fs from 'node:fs';import {execSync} from 'node:child_process';import {dirname} from 'node:path';
/** Here, and the main checkout (the same folder where there is no worktree). */
export const HERE=execSync('git rev-parse --show-toplevel',{encoding:'utf8'}).trim(),MAIN=dirname(execSync('git rev-parse --path-format=absolute --git-common-dir',{encoding:'utf8'}).trim()).replace(/\\/g,'/');

const R={ours:HERE+'/',main:MAIN+'/'};
const N=257;const mem={};
export function rep(which,land){const t=fs.readFileSync(R[which]+'unity/out/'+land+'-report.txt','utf8');const m=t.match(/heights kept from (-?[\d.]+) over ([\d.]+) m/);return{base:+m[1],range:+m[2]}}
const SIG=Buffer.from('0000000000000000000001000000550100000000','hex');export function tile(which,land,a,b){const id=which+land+a+'_'+b;if(id in mem)return mem[id];const f=R[which]+`unity/AscendantDaoSteam/Assets/World/Built/${land}/Tiles/Ground ${a}_${b}.asset`;if(!fs.existsSync(f))return mem[id]=null;const d=fs.readFileSync(f);const k=Buffer.alloc(4);k.writeInt32LE(N*N);let p=0,at=-1;while((p=d.indexOf(k,p))>=0){const e=p+4+N*N*2;if(e+SIG.length<=d.length&&d.subarray(e,e+SIG.length).equals(SIG)){if(at>=0)throw new Error('two starts in '+f);at=p+4}p++}if(at<0)throw new Error('no heights in '+f);const o=new Int16Array(N*N);for(let j=0;j<N*N;j++)o[j]=d.readInt16LE(at+j*2);return mem[id]=o}
export function height(which,land,E,Nn){const r=rep0(which,land),x=-E,z=-Nn,a=Math.floor(x/256),b=Math.floor(z/256),t=tile(which,land,a,b);if(!t)return NaN;const i=Math.round(x-a*256),j=Math.round(z-b*256);return r.base+t[j*N+i]/32766*r.range}
const rs={};function rep0(w,l){return rs[w+l]??=rep(w,l)}

// Reads a finished pack and names every joined mesh whose point numbers have run over 65,535 (drawn torn). Only reads; about 15 s, no Unity.
//   node unity/out/handover/world-overhaul/prep/faults/joined.cjs unity/Builds/World/AscendantDao_Data/data.unity3d
// 2026-12-23, last pack: 3,151 joined meshes, one torn, the Mother Tree. It must say "torn: none".
const U={};
const fs=require('fs');
function lz4(src,n){const o=Buffer.allocUnsafe(n);let i=0,p=0;while(i<src.length){const t=src[i++];let l=t>>4;if(l===15){let b;do{b=src[i++];l+=b}while(b===255)}src.copy(o,p,i,i+l);i+=l;p+=l;if(i>=src.length)break;const d=src[i]|src[i+1]<<8;i+=2;let m=(t&15);if(m===15){let b;do{b=src[i++];m+=b}while(b===255)}m+=4;let q=p-d;if(d>=m){o.copy(o,p,q,q+m);p+=m}else while(m--)o[p++]=o[q++]}if(p!==n)throw 'lz4 '+p+' '+n;return o}
U.open=f=>{const h=fs.openSync(f,'r');const rd=(at,n)=>{const b=Buffer.alloc(n);let g=0;while(g<n){const r=fs.readSync(h,b,g,n-g,at+g);if(!r)throw 'eof';g+=r}return b};
let b=rd(0,256),p=0;const str=()=>{const e=b.indexOf(0,p);const s=b.toString('latin1',p,e);p=e+1;return s};const sig=str();p+=4;const v1=str(),v2=str();const ver=b.readUInt32BE(8);const size=Number(b.readBigInt64BE(p));p+=8;const c=b.readUInt32BE(p),u=b.readUInt32BE(p+4),fl=b.readUInt32BE(p+8);p+=12;if(ver>=7)p=(p+15)&~15;
let at=p,info;if(fl&0x80)info=rd(size-c,c);else{info=rd(p,c);at=p+c}const k=fl&63;if(k===2||k===3)info=lz4(info,u);else if(k)throw 'comp '+k;if(fl&0x200)at=(at+15)&~15;
let q=16;const n=info.readUInt32BE(q);q+=4;const bl=[];let uo=0;for(let i=0;i<n;i++){const us=info.readUInt32BE(q),cs=info.readUInt32BE(q+4),f=info.readUInt16BE(q+8);q+=10;bl.push({us,cs,f,at,uo});at+=cs;uo+=us}
const m=info.readUInt32BE(q);q+=4;const files=[];for(let i=0;i<m;i++){const off=Number(info.readBigInt64BE(q)),sz=Number(info.readBigInt64BE(q+8));q+=20;const e=info.indexOf(0,q);files.push({name:info.toString('latin1',q,e),off,sz});q=e+1}
const cache=new Map();const block=i=>{if(cache.has(i))return cache.get(i);const x=bl[i];let d=rd(x.at,x.cs);const k=x.f&63;if(k===2||k===3)d=lz4(d,x.us);else if(k)throw 'bcomp '+k;cache.set(i,d);if(cache.size>600)cache.delete(cache.keys().next().value);return d};
const read=(o,n)=>{let lo=0,hi=bl.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(bl[m].uo<=o)lo=m;else hi=m-1}const out=Buffer.allocUnsafe(n);let g=0;while(g<n){const d=block(lo),s=o+g-bl[lo].uo;const t=Math.min(n-g,d.length-s);d.copy(out,g,s,s+t);g+=t;lo++}return out};
return{sig,ver,v2,size,fl,bl,files,read}};
U.serialized=(B,f)=>{const R=(o,n)=>B.read(f.off+o,n);let h=R(0,48);const ver=h.readUInt32BE(8);const meta=h.readUInt32BE(20);const dataOff=Number(h.readBigInt64BE(32));const le=h[16]===0;const M=R(48,Math.min(meta+64,f.sz-48));let p=0;const z=()=>{const e=M.indexOf(0,p);const s=M.toString('latin1',p,e);p=e+1;return s};const uv=z();p+=4;const tt=M[p++];const nt=M.readInt32LE(p);p+=4;const types=[];if(tt)throw 'typetree';for(let i=0;i<nt;i++){const id=M.readInt32LE(p);p+=4;p++;const si=M.readInt16LE(p);p+=2;if(id===114||si>=0)p+=16;p+=16;types.push(id)}
const no=M.readInt32LE(p);p+=4;const base=(48+p)&3;const obs=[];for(let i=0;i<no;i++){p=((p+48+3)&~3)-48;const pid=M.readBigInt64LE(p);const off=Number(M.readBigInt64LE(p+8));const sz=M.readUInt32LE(p+16);const t=M.readInt32LE(p+20);p+=24;obs.push({pid,off:off+dataOff,sz,cls:types[t]})}return{ver,uv,obs,get:(o,n)=>R(o.off,Math.min(n||o.sz,o.sz))}};
const B=U.open(process.argv[2]),by=new Map(B.files.map(f=>[f.name,f]));
const g=U.serialized(B,by.get('globalgamemanagers')),d=g.get(g.obs.find(o=>o.cls===141)),scenes=[];
for(let i=0,p=4,n=d.readInt32LE(0);i<n;i++){const l=d.readInt32LE(p);p+=4;scenes.push(d.toString('latin1',p,p+l));p=(p+l+3)&~3}
const parts=(s,o)=>{let d=s.get(o,65536);const l=d.readInt32LE(0),name=d.toString('latin1',4,4+l);let p=(4+l+3)&~3;const n=d.readInt32LE(p);p+=4;if(p+n*48>d.length)d=s.get(o,p+n*48);const sub=[];for(let k=0;k<n;k++,p+=48)sub.push({n:d.readUInt32LE(p+4),first:d.readUInt32LE(p+16),points:d.readUInt32LE(p+20)});return{name,sub}};
let joined=0;const torn=[];
scenes.forEach((scene,i)=>{for(const nm of ['level'+i,'sharedassets'+i+'.assets']){const f=by.get(nm);if(!f)continue;const s=U.serialized(B,f);for(const o of s.obs)if(o.cls===43){const h=parts(s,o);if(!/^Combined/.test(h.name))continue;joined++;
  // a part that crosses the limit claims all 65,536 points; one wholly past it starts again near nought
  if(h.sub.some((x,k)=>x.points>=65536||k&&x.n&&h.sub[k-1].first>40000&&x.first+x.points<=h.sub[k-1].first))torn.push(scene+' "'+h.name+'" '+JSON.stringify(h.sub))}}});
console.log(scenes.length+' scenes, '+joined+' joined meshes, torn: '+(torn.length?torn.length+'\n'+torn.join('\n'):'none'));process.exit(torn.length?1:0);

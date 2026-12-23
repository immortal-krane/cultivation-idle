// Measures the ground before and behind every courtyard gate in the built lands, from their scenes and terrain files. Reads only. From the repo root: node unity/out/handover/world-overhaul/prep/stairs/gates.cjs
const fs=require('fs');const B='unity/AscendantDaoSteam/Assets/World/Built/';
const out=[];
for(const land of ['emberWastes','redDust','azureFoothills']){
 const D=B+land+'/Tiles/';
 for(const f of fs.readdirSync(D).filter(x=>/^T-?\d+_-?\d+\.unity$/.test(x))){
  const s=fs.readFileSync(D+f,'latin1');if(!/m_Name: compoundGate/.test(s))continue;
  const [,a,b]=f.match(/^T(-?\d+)_(-?\d+)/).map(Number);
  const objs=s.split('\n--- ').map(o=>o.replace(/\r/g,''));const byId={};const tr={};const name={};
  for(const o of objs){const h=o.match(/^!u!(\d+) &(\d+)/);if(!h)continue;
   if(h[1]=='1'){const m=o.match(/m_Name: (.*)/);if(m)name[h[2]]=m[1];}
   if(h[1]=='4'){const go=o.match(/m_GameObject: \{fileID: (\d+)/),p=o.match(/m_LocalPosition: \{x: ([^,]+), y: ([^,]+), z: ([^}]+)/),r=o.match(/m_LocalRotation: \{x: ([^,]+), y: ([^,]+), z: ([^,]+), w: ([^}]+)/),fa=o.match(/m_Father: \{fileID: (\d+)/);if(go&&p)tr[h[2]]={go:go[1],p:p.slice(1).map(Number),r:r.slice(1).map(Number),fa:fa&&fa[1]};}}
  const world=t=>{let p=[...t.p],q=t.fa;while(q&&q!='0'&&tr[q]){p=p.map((v,i)=>v+tr[q].p[i]);q=tr[q].fa;}return p;};
  // terrain
  const g=fs.readFileSync(D+`Ground ${a}_${b}.asset`);let hs=-1;const n=257*257;
  
  let sy=null;for(let i=136224;i+12<g.length;i++)if(g.readFloatLE(i)===1&&g.readFloatLE(i+8)===1){const y=g.readFloatLE(i+4);if(y>1&&y<3000&&g.readInt32LE(i-136224)===n){sy=y;hs=i-136224+4;break;}}
  let ty=null;for(const t of Object.values(tr))if(/^(Terrain|Ground)/.test(name[t.go]||''))ty=world(t);
  if(hs<0||sy===null||!ty){out.push({land,f,err:[hs,sy,ty]});continue;}
  const H=(x,z)=>{const u=x-ty[0],v=z-ty[2];const i=Math.max(0,Math.min(255,Math.floor(u))),j=Math.max(0,Math.min(255,Math.floor(v)));const h=(p,q)=>g.readInt16LE(hs+2*(q*257+p))/32766*sy+ty[1];const fu=u-i,fv=v-j;return u<0||v<0||u>256||v>256?NaN:(h(i,j)*(1-fu)+h(i+1,j)*fu)*(1-fv)+(h(i,j+1)*(1-fu)+h(i+1,j+1)*fu)*fv;};
  for(const t of Object.values(tr)){const nm=name[t.go];if(!/^compoundGate(Rich)?$/.test(nm||''))continue;const p=world(t);const yaw=2*Math.atan2(t.r[1],t.r[3]);const fx=Math.sin(yaw),fz=Math.cos(yaw);
   const rich=/Rich/.test(nm),R2=rich?1.55:.95,nn=rich?4:2,ph=(rich?.7:.45)*(.95+.13*Math.abs(Math.sin(p[0]*3.17+p[2]*1.91)));
   const hat=(d,q)=>H(p[0]+fx*d+fz*q,p[2]+fz*d-fx*q)-p[1];const bm=[];{let before=0;for(let i=0;i<12;i++){const top=.02-i*.18,q=2+R2+.15+i*.3;let low=hat(q,0);if(i==0)low=Math.min(low,hat(2+R2+.45,0));if(!(before-low>=.13))break;before=top;bm.push([q-.16,q+.16,top]);}}
   const kit=[[-2.35,2.35,ph]];for(let k=0;k<nn;k++)kit.push([2.35+.3*k,2.35+.3*(k+1),ph-(k+1)*ph/(nn+1)]);
   const way=(bx,q)=>{const top=d=>Math.max(hat(d,q),...bx.filter(b=>d+.35>b[0]&&d-.35<b[1]).map(b=>b[2]));let z=top(9),w=0;for(let d=9;d>1.5;d-=.02){const t=top(d);if(!isNaN(t-z))w=Math.max(w,t-z);z=t;}return w;};
   const best=bx=>Math.min(...[-.6,-.3,0,.3,.6].map(q=>way(bx,q)));const step={kit:+best(kit).toFixed(2),both:+best([...kit,...bm]).toFixed(2),beams:bm.length};
   const run=/Rich/.test(nm)?1.2:.6;const at=d=>[-.8,0,.8].map(s=>H(p[0]+fx*d+fz*s,p[2]+fz*d-fx*s)-p[1]);
   const mm=v=>[Math.min(...v),Math.max(...v)];
   const front=mm([2.35+run+.1,2.35+run+.4].flatMap(at)),back=mm([-2.45,-2.75].flatMap(at)),mid=mm([-2,-1,0,1,2].flatMap(at));
   out.push({step,sill:ph-hat(2.7,0),land,nm,at:[-p[0],-p[2]].map(v=>+v.toFixed(0)),front:front.map(v=>+v.toFixed(2)),back:back.map(v=>+v.toFixed(2)),under:mid.map(v=>+v.toFixed(2)),yaw:+(yaw*57.3).toFixed(0)});}
 }}
const ok=out.filter(o=>!o.err);console.log('err',out.filter(o=>o.err).slice(0,5),'gates',ok.length);
for(const l of ['azureFoothills','redDust','emberWastes'])console.log(l,ok.filter(o=>o.land==l&&o.nm=='compoundGate').length,ok.filter(o=>o.land==l&&/Rich/.test(o.nm)).length);
const lim=o=>/Rich/.test(o.nm)?.3-.14:.3-.15;
const cut=[.1,.15,.3,.5,1];for(const k of ['front','back'])console.log(k,'ground below base by more than',cut.map(c=>c+': '+ok.filter(o=>-o[k][0]>c).length).join(', '),'| above by more than',cut.map(c=>c+': '+ok.filter(o=>o[k][1]>c).length).join(', '));
const lost=ok.filter(o=>-o.front[1]>(/Rich/.test(o.nm)?.16:.15));console.log("shut from the street",lost.length);for(const l of ["azureFoothills","redDust","emberWastes"])console.log(l,lost.filter(o=>o.land==l).map(o=>o.nm.slice(8)+" "+o.at+" "+o.front[1]).join("; "));

console.log('one step over .3 m, kit alone:',ok.filter(o=>o.step.kit>.3).length,'| with the steps down:',ok.filter(o=>o.step.both>.3).length);
for(const o of ok)if(o.step.both>.28||o.step.beams)console.log(o.land,o.nm,o.at+'',JSON.stringify(o.step));
for(const n of ['compoundGate','compoundGateRich']){const a=ok.filter(o=>o.nm==n);console.log(n,'too high for villagers',a.filter(o=>o.sill>.465).length,'of',a.length);}
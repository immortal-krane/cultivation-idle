// node ft.cjs: D1's frame times by place, against C2b and with one draft switched off
const fs=require('fs'),path=require('path'),D={};
const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):/\.txt$/.test(e.name)?[path.join(d,e.name)]:[]):[];
const S={new:3,old:3,'sv-new':5,'sv-old':5,'v-new':2,'v-old':2},name=(s,i)=>(s[1]=='-'||s[2]=='-'?s:'f-'+s)+i;
for(const s in S)for(let i=1;i<=S[s];i++)for(const f of walk(path.join(__dirname,name(s,i))))for(const l of fs.readFileSync(f,'utf8').split('\n')){const m=l.match(/(\S+): median ([\d.]+) ms, 99% under ([\d.]+), worst ([\d.]+)/);if(m)((D[s]??={})[m[1]]??=[])[i-1]=m.slice(2,5).map(Number)}
const med=a=>{a=[...a].sort((x,y)=>x-y);const n=a.length;return n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2},mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const[a,b]of[['new','old'],['sv-new','sv-old'],['v-new','v-old']]){
 const V=Object.keys(D[a]).filter(v=>D[b]?.[v]);let all=[[],[],[],[]],out=[];
 for(const v of V){const x=D[a][v].filter(Boolean),y=D[b][v].filter(Boolean);if(x.length<S[a]||y.length<S[b])console.log(v,'MISSING RUN',a,x.length,b,y.length);
  const t=[med(x.map(q=>q[0])),med(y.map(q=>q[0])),med(x.map(q=>q[1])),med(y.map(q=>q[1]))];t.forEach((q,i)=>all[i].push(q));out.push([t[0]-t[1],`${v.padEnd(32)} ${x.map(q=>q[0].toFixed(1)).join(' ')} | ${y.map(q=>q[0].toFixed(1)).join(' ')} | p99 ${t[2].toFixed(1)} ${t[3].toFixed(1)} | worst ${x.map(q=>q[2].toFixed(0)).join(' ')} | ${y.map(q=>q[2].toFixed(0)).join(' ')}`])}
 console.log(`\n${a} against ${b}: ${V.length} places, mean median ${all.slice(0,2).map(q=>mean(q).toFixed(2)).join(' / ')}, p99 ${all.slice(2).map(q=>mean(q).toFixed(2)).join(' / ')}`);
 const R=[1,2,3,4,5].slice(0,S[a]).map(i=>[a,b].map(s=>mean(V.map(v=>D[s][v][i-1]?.[0]??NaN)).toFixed(2)).join('/'));console.log('  turn by turn',R.join('  '));
 out.sort((p,q)=>q[0]-p[0]);const sh=true?out:[...out.slice(0,6),...out.slice(-3)];for(const[d,l]of sh)console.log((d>=0?'+':'')+d.toFixed(2),l)}

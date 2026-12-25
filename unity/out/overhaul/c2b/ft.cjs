// node ft.cjs: median frame times of C2b (f-new1-3) against World-b3b (f-old1-3), by place
const fs=require('fs'),path=require('path'),D={},R=['f-new1','f-new2','f-new3','f-old1','f-old2','f-old3'];
const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):/\.txt$/.test(e.name)?[path.join(d,e.name)]:[]):[];
for(const r of R)for(const f of walk(path.join(__dirname,r)))for(const l of fs.readFileSync(f,'utf8').split('\n')){const m=l.match(/(\S+): median ([\d.]+) ms, 99% under ([\d.]+), worst ([\d.]+)/);if(m)(D[m[1]]??={})[r]=m.slice(2,5).map(Number)}
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],T=[];
for(const[v,x]of Object.entries(D)){const n=R.slice(0,3).map(r=>x[r]),o=R.slice(3).map(r=>x[r]);if([...n,...o].some(q=>!q)){console.log(v,'MISSING');continue}
const g=(a,k)=>a.map(q=>q[k].toFixed(1)).join(' '),t=[med(n.map(q=>q[0])),med(o.map(q=>q[0])),med(n.map(q=>q[1])),med(o.map(q=>q[1]))];T.push(t);console.log(v.padEnd(34),g(n,0),'|',g(o,0),'| p99',g(n,1),'|',g(o,1),'| worst',g(n,2),'|',g(o,2),t[0]-t[1]>.25?'SLOWER '+(t[0]-t[1]).toFixed(1):'')}
if(T.length)console.log(T.length,'places, mean: new med, old med, new p99, old p99',[0,1,2,3].map(i=>(T.reduce((s,t)=>s+t[i],0)/T.length).toFixed(2)).join(' '));

// node ft.cjs: F3's frame times by place against F2 (or 't': swaying trees against -stilltrees), three runs each, trees four (cost.sh; t 2 and 3 were disturbed); only the try that counted
const fs=require('fs'),path=require('path'),K=process.argv[2]||'f',D={new:{},old:{}};
for(const s in D)for(const[j,i]of(K=='t'?[1,4,5,6]:[1,2,3]).entries()){const u=fs.readFileSync(path.join(__dirname,'../f3-play/cost',`${K}-${s}${i}.used`),'utf8').trim(),d=path.join(__dirname,'../f3-play/cost',u);
 for(const f of fs.readdirSync(d).filter(f=>/^savecheck.*\.txt$/.test(f)&&!/sofar/.test(f)))for(const l of fs.readFileSync(path.join(d,f),'utf8').split('\n')){const m=l.match(/(\S+): median ([\d.]+) ms, 99% under ([\d.]+), worst ([\d.]+)/);if(m)(D[s][m[1]]??=[])[j]=m.slice(2,5).map(Number)}}
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],mean=a=>a.reduce((x,y)=>x+y,0)/a.length,V=Object.keys(D.new).filter(v=>D.old[v]),R=[],q=(s,v,k)=>med(D[s][v].map(x=>x[k]));
for(const v of V)R.push([q('new',v,0)-q('old',v,0),v.padEnd(26)+D.new[v].map(x=>x[0].toFixed(2)).join(' ')+' | '+D.old[v].map(x=>x[0].toFixed(2)).join(' ')+` | p99 ${q('new',v,1)} ${q('old',v,1)} | worst ${D.new[v].map(x=>x[2]).join(' ')} | ${D.old[v].map(x=>x[2]).join(' ')}`]);
console.log(`${K=='t'?'Swaying trees against still ones':'F3 against F2'}: ${V.length} places, middle ${['new','old'].map(s=>mean(V.map(v=>q(s,v,0))).toFixed(2)).join(' / ')} ms, 99 of 100 under ${['new','old'].map(s=>mean(V.map(v=>q(s,v,1))).toFixed(2)).join(' / ')}`);
console.log('run by run '+(K=='t'?[0,1,2,3]:[0,1,2]).map(i=>['new','old'].map(s=>mean(V.map(v=>D[s][v][i][0])).toFixed(2)).join('/')).join('  '));
R.sort((a,b)=>b[0]-a[0]);for(const[d,l]of R)console.log((d>=0?'+':'')+d.toFixed(2),l)

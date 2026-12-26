const r=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'rows.json'),'utf8'));const a=Array.isArray(r)?r:(r.rows||Object.values(r));
const o=a.filter(x=>['partial','missing','unverified'].includes(x.state));const t=x=>(x.next||'').toLowerCase();
const g={expansion:[],rebuild:[],words:[],ear:[],e1:[],look:[],pack:[],parts:[],rest:[]};
for(const x of o){const n=t(x);let k;
 if(/expansion|waits for unity/.test(n))k='expansion';
 else if(/rebuil|built again|kit build|next build|\bd2\b|a build|land plan/.test(n))k='rebuild';
 else if(/words.md|owner to read|owner's yes|wait for the owner|read by the owner|waits for the owner/.test(n))k='words';
 else if(/parts below|hold the steps|^as l|as l\d+ *$/.test(n))k='parts';
 else if(/packed with/.test(n))k='e1';
 else if(/owner (must |plays|hears)|not heard|hear /.test(n))k='ear';
 else if(/pack|\.cs/.test(n))k='pack';
 else if(/picture|look|judg|check|play|measure/.test(n))k='look';
 else k='rest';g[k].push(x)}
const rng=x=>{const l=x.line||0;return l<=907||l>5152?'findings':l<1460?'general':l<2858||(l>=4634&&l<=5152)?'lands':l<3300?'life':l<3800?'systems':'records'};
for(const k in g){const m={};for(const x of g[k])m[rng(x)]=(m[rng(x)]||0)+1;console.log(k,g[k].length,JSON.stringify(m))}
// node groups.cjs <group> [range]: the rows of one group, one a line
const [,,G,R]=process.argv;if(G)for(const x of g[G]||[])if(!R||rng(x)===R)console.log(x.id,x.state,'|',x.next);

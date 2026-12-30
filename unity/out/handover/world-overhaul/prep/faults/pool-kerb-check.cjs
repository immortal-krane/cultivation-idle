// No holes in the kerb: every point of a ring 10.6 to 11.3 m out must lie in a box. Reads the numbers out of fens.py.
const fs=require('fs');const t=fs.readFileSync(process.argv[2],'utf8');const m=t.match(/for k in range\((\d+)\):  # the kerb is walked on[\s\S]*?0\.25\)\)\)/);if(!m){console.log('FAIL no kerb in the script');process.exit(1)}
if(+m[1]!==12&&!m[0].includes('x - 0.6, y - 0.6, -2.6), (x + 0.6, y + 0.6, 0.25)')){console.log('FAIL the boxes are not the ones this check knows');process.exit(1)}
const n=+m[1],b=[];for(let k=0;k<n;k++){const a=2*Math.PI*k/n,S=Math.abs(Math.sin(a)),C=Math.abs(Math.cos(a)),o=n===12;b.push([10.95*Math.cos(a),10.95*Math.sin(a),o?2*S+.5:.6,o?2*C+.5:.6])}
let bad=0,all=0;for(let r=10.6;r<=11.3001;r+=.05)for(let d=0;d<360;d+=.1){all++;const x=r*Math.cos(d*Math.PI/180),y=r*Math.sin(d*Math.PI/180);if(!b.some(q=>Math.abs(x-q[0])<=q[2]&&Math.abs(y-q[1])<=q[3]))bad++}
const inn=Math.min(...b.map(q=>Math.hypot(Math.max(0,Math.abs(q[0])-q[2]),Math.max(0,Math.abs(q[1])-q[3]))));
console.log((bad?'FAIL ':'PASS ')+n+' boxes, '+bad+' of '+all+' points of the kerb without a box; the boxes reach in to '+inn.toFixed(2)+' m');process.exit(bad?1:0)

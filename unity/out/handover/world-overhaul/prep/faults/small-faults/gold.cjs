const fs=require('fs');const U='C:/Users/keife/Project/cultivation-idle/unity/';const o=U+'out/handover/batch/x-b3a/unity/out/thousandIsles';const d=JSON.parse(fs.readFileSync(o+'.json','utf8').replace(/^\uFEFF/,''));const g=new Float32Array(fs.readFileSync(o+'.ground').buffer.slice(0));
const H=(e,n)=>{const x=-e-d.x0,z=-n-d.z0,i=x|0,j=z|0,u=x-i,w=z-j,k=j*d.fw+i;return(g[k]*(1-u)+g[k+1]*u)*(1-w)+(g[k+d.fw]*(1-u)+g[k+d.fw+1]*u)*w};
for(const b of [105,120,135,150]){const r=b*Math.PI/180;console.log(b,Array.from({length:29},(_,i)=>i*2).map(s=>H(9690+Math.sin(r)*s,-2140+Math.cos(r)*s).toFixed(1)).join(' '))}
// the boat's 24 m of clear water, 1 m deep, straight off, 3 wide
for(const b of [105,120,135,150])for(const s0 of [22,23,24]){const r=b*Math.PI/180;let ok=[];for(const off of [4.5,6,7.5,9]){let open=true;for(let s=-2.8;s<=24;s+=2)for(const c of [-1.3,0,1.3]){const t=s0+off+s,e=9690+Math.sin(r)*t+Math.cos(r)*c,n=-2140+Math.cos(r)*t-Math.sin(r)*c;if(H(e,n)>-1)open=false}if(open)ok.push(off)}console.log(b,'stand at',s0,'height',H(9690+Math.sin(r)*s0,-2140+Math.cos(r)*s0).toFixed(2),'boat fits at',ok.join())}
console.log(Object.keys(d).join(' ').slice(0,600));

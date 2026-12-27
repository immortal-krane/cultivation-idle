// node lane-try.mjs <land> <from e,n> <to e,n> [ours]: the easiest way on foot that stays inside the land's own squares, dry, by the metre climbed; prints its corners
import fs from 'node:fs';import {height} from './ground.mjs';const [,,land,A,B]=process.argv,a=A.split(',').map(Number),b=B.split(',').map(Number),G=4,pad=320;
const x0=Math.min(a[0],b[0])-pad,y0=Math.min(a[1],b[1])-pad,W=Math.ceil((Math.abs(a[0]-b[0])+2*pad)/G),H=Math.ceil((Math.abs(a[1]-b[1])+2*pad)/G),h=new Float32Array(W*H);
for(let j=0;j<H;j++)for(let i=0;i<W;i++)h[j*W+i]=height(process.argv[5]||'main',land,x0+i*G,y0+j*G);
const at=p=>Math.round((p[1]-y0)/G)*W+Math.round((p[0]-x0)/G),s=at(a),e=at(b),D=new Float64Array(W*H).fill(1e18),F=new Int32Array(W*H).fill(-1),Q=[[0,s]];D[s]=0;
const push=q=>{let i=Q.push(q)-1;while(i){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[i][0]<=Q[c][0])break;[Q[c],Q[i]]=[Q[i],Q[c]];i=c}}return r};
const N=[];for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if((x||y)&&!(Math.abs(x)%2===0&&Math.abs(y)%2===0))N.push([x,y]);
while(Q.length){const [d,c]=pop();if(d>D[c])continue;if(c===e)break;const cx=c%W,cy=(c/W)|0;for(const [x,y] of N){const i=cx+x,j=cy+y;if(i<0||j<0||i>=W||j>=H)continue;const k=j*W+i;if(!(h[k]>.3))continue;const L=Math.hypot(x,y)*G,g=Math.abs(h[k]-h[c])/L,v=d+L*(1+g*6+(g>.3?(g-.3)*60:0));if(v<D[k]){D[k]=v;F[k]=c;push([v,k])}}}
if(F[e]<0){console.log('no way inside the land');process.exit()}
let P=[];for(let c=e;c>=0;c=F[c])P.push([x0+(c%W)*G,y0+((c/W)|0)*G]);P.reverse();P[0]=a;P[P.length-1]=b;
const off=(p,q,r)=>{const x=r[0]-q[0],y=r[1]-q[1],t=Math.max(0,Math.min(1,((p[0]-q[0])*x+(p[1]-q[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-q[0]-x*t,p[1]-q[1]-y*t)},thin=p=>{let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=off(p[i],p[0],p[p.length-1]);if(d>m){m=d;k=i}}return m>5?[...thin(p.slice(0,k+1)),...thin(p.slice(k)).slice(1)]:[p[0],p[p.length-1]]};
const T=thin(P);let len=0,most=0;for(let i=1;i<T.length;i++){const L=Math.hypot(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]);len+=L;for(let d=6;d<=L;d+=6){const f=z=>height(process.argv[5]||'main',land,T[i-1][0]+(T[i][0]-T[i-1][0])*z/L,T[i-1][1]+(T[i][1]-T[i-1][1])*z/L);most=Math.max(most,Math.abs(f(d)-f(d-6))/6)}}
console.log(Math.round(len)+' m, steepest over 6 m',most.toFixed(2));console.log(JSON.stringify(T.map(q=>q.map(Math.round))));

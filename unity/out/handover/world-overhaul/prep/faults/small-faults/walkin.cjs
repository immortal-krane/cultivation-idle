// Walks in at each door in steps of 1/60 s: how long the figure is not drawn, today and with the stoop.
const C=require('./cam.cjs');const MT=(a,b,k)=>Math.abs(b-a)<=k?b:a+Math.sign(b-a)*k;const D=Math.PI/180;
const LOOK=+(process.env.LOOK||.4),NEAR=+(process.env.NEAR||1.3),DOWN=+(process.env.DOWN||70),MIN=+(process.env.MIN||-16);
function run(n,speed,pitch,stoop,off){const S=C.load(n),v=S.v,d=v.sockets.insides?v.sockets.insides[0].doors[0]:v.sockets.doors[0],face=(d.face||0)*D,o=[Math.sin(face),0,Math.cos(face)];
 const depth=v.sockets.insides||v.name.startsWith('countryStore')?2.0:3;const dt=1/30;let held=-1,hid=false,t=0,low=0,inside=0,min=9,worst=0,free0=0,jump=0,last=null,keep=0,want=0;
 const room=(s,tilt,dist)=>{const y=d.z+groundAt(S,d,o,s);const f=[d.x-o[0]*s+(off||0)*o[2],y+1.6,-d.y-o[2]*s-(off||0)*o[0]],c=Math.cos(tilt*D);return C.clear(S,f,[o[0]*c,Math.sin(tilt*D),o[2]*c],dist)};
 for(let s=-1.9;s<depth+speed*.6;s+=speed*dt){const p=Math.min(s,depth),mv=s<depth?speed:0;inside=MT(inside,p>-.3?1:0,3*dt);const dist=6.5+(3.4-6.5)*inside,base=pitch+(Math.max(pitch,24)-pitch)*inside;
  if(stoop){const a=Math.min(1,mv*LOOK);let ok=t=>Math.min(room(p,t,dist),room(p+a,t,dist));let w=0;if(ok(base)<NEAR){let best=ok(base),bt=base;for(let q=base-4;;q-=4){q=Math.max(q,MIN);const r=ok(q);if(r>best+.05){best=r;bt=q}if(r>=NEAR||q<=MIN)break}w=best<NEAR&&best<ok(base)+.4?0:base-bt}
   if(w>=want){want=w;keep=.25}else if((keep-=dt)<0)want=w;low=want>low?MT(low,want,DOWN*dt):low+(want-low)*(1-Math.exp(-3*dt))}
  const tilt=base-low,fr=room(p,tilt,dist);held=held<0||fr<held?fr:held+(fr-held)*(1-Math.exp(-3.5*dt));hid=held<(hid?1.05:.9);if(hid)t+=dt;min=Math.min(min,held);if(last!=null)jump=Math.max(jump,Math.abs(tilt-last));last=tilt}
 return `${t.toFixed(2)} s, nearest ${min.toFixed(1)} m`}
function groundAt(S,d,o,s){if(s>=0)return 0;// what the feet stand on before the sill: highest box or slope under them, not above the sill
 if(S.g==null)S.g={};const k=s.toFixed(2);if(k in S.g)return S.g[k];const x=d.x-o[0]*s,z=-d.y-o[2]*s;let y=Math.min(0,d.z)-.0;let b=0;for(const q of S.boxes)if(!q.room&&x>=q[0][0]&&x<=q[1][0]&&z>=q[0][2]&&z<=q[1][2]&&q[1][1]<=d.z+.4)b=Math.max(b,q[1][1]);
 for(const t of S.mesh){const [a,e,c]=t,det=(e[2]-c[2])*(a[0]-c[0])+(c[0]-e[0])*(a[2]-c[2]);if(Math.abs(det)<1e-9)continue;const l=((e[2]-c[2])*(x-c[0])+(c[0]-e[0])*(z-c[2]))/det,m=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/det;if(l<0||m<0||l+m>1)continue;const h=l*a[1]+m*e[1]+(1-l-m)*c[1];if(h<=d.z+.4)b=Math.max(b,h)}
 return S.g[k]=b-d.z}
for(const n of process.argv.slice(2)){console.log(n);for(const [sp,pi] of [[1.9,16],[1.9,30],[5,16]])console.log(`  ${sp} m/s, view ${pi} down: today ${run(n,sp,pi,false)}  |  mended ${run(n,sp,pi,true)}`)}

// zones no one rides into, near a point, from a tile's scene: node zones.cjs <tile.unity> <east> <north> <within>
const fs=require('fs');const [,,f,e,n,r]=process.argv;const X=-e,Z=-n;const o={};
for(const b of fs.readFileSync(f,'utf8').split(/^--- !u!/m).slice(1)){const m=b.match(/^(\d+) &(-?\d+)/);o[m[2]]={t:+m[1],b}}
const V=(b,k)=>{const m=b.match(new RegExp(k+': \\{x: ([-\\d.e]+), y: ([-\\d.e]+), z: ([-\\d.e]+)(?:, w: ([-\\d.e]+))?'));return m&&m.slice(1).map(Number)};
const qr=(q,v)=>{const [x,y,z,w]=q,[a,b,c]=v;const ix=w*a+y*c-z*b,iy=w*b+z*a-x*c,iz=w*c+x*b-y*a,iw=-x*a-y*b-z*c;return[ix*w+iw*-x+iy*-z-iz*-y,iy*w+iw*-y+iz*-x-ix*-z,iz*w+iw*-z+ix*-y-iy*-x]};
const tf={};for(const i in o)if(o[i].t==4)tf[o[i].b.match(/m_GameObject: \{fileID: (-?\d+)/)[1]]=i;
const W=(i,p)=>{while(i&&i!='0'&&o[i]){const b=o[i].b,s=V(b,'m_LocalScale'),q=V(b,'m_LocalRotation'),t=V(b,'m_LocalPosition');p=qr(q,p.map((x,k)=>x*s[k])).map((x,k)=>x+t[k]);i=(b.match(/m_Father: \{fileID: (-?\d+)/)||[])[1]}return p};
const name=i=>{const g=o[i].b.match(/m_GameObject: \{fileID: (-?\d+)/)[1];return (o[g].b.match(/m_Name: (.*)/)||[])[1]};
let c=0;for(const i in o)if(o[i].t==65&&/m_IsTrigger: 1/.test(o[i].b)){const g=o[i].b.match(/m_GameObject: \{fileID: (-?\d+)/)[1];const t=tf[g];if(!t)continue;const k=V(o[i].b,'m_Center'),s=V(o[i].b,'m_Size');const p=W(t,k);if(Math.hypot(p[0]-X,p[2]-Z)>+r)continue;c++;
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>W(t,[k[0]+a*s[0]/2,k[1],k[2]+b*s[2]/2])).map(q=>`${(-q[0]).toFixed(1)} E ${(-q[2]).toFixed(1)} N`);
 const fa=(o[t].b.match(/m_Father: \{fileID: (-?\d+)/)||[])[1];console.log(name(t),'of',fa&&o[fa]?name(fa):'?','| height',p[1].toFixed(1),'size',s.map(x=>x.toFixed(1)).join('x'),'|',corners.join(' ; '))}
console.log(c+' zones')

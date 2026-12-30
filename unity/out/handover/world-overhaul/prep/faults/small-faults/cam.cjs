// The camera at a doorway, on the kit models themselves: FollowCamera.Clear in numbers, the player walking straight in.
const fs=require('fs');const K='C:/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam/Assets/Models/steam/kit/';
const kit=JSON.parse(fs.readFileSync(K+'kit.json'));const list=Array.isArray(kit)?kit:(kit.variants||kit.items||Object.values(kit)[0]);
function glb(n){const b=fs.readFileSync(K+n+'.glb');const l=b.readUInt32LE(12);const j=JSON.parse(b.slice(20,20+l));const o=20+l+8;
 const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],T={5126:[4,'readFloatLE'],5123:[2,'readUInt16LE'],5125:[4,'readUInt32LE'],5121:[1,'readUInt8'],5122:[2,'readInt16LE']}[a.componentType],c={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],s=v.byteStride||T[0]*c,r=[];
  for(let k=0;k<a.count;k++){const q=[];for(let m=0;m<c;m++)q.push(b[T[1]](o+(v.byteOffset||0)+(a.byteOffset||0)+k*s+m*T[0]));r.push(q)}return r};
 return j.nodes.filter(n=>n.mesh!=null).map(n=>{const tr=[],vs=[];for(const p of j.meshes[n.mesh].primitives){let P=acc(p.attributes.POSITION);const t=n.translation||[0,0,0],s=n.scale||[1,1,1];P=P.map(q=>q.map((x,i)=>x*s[i]+t[i]));vs.push(...P);const I=acc(p.indices).map(q=>q[0]);for(let i=0;i<I.length;i+=3)tr.push([P[I[i]],P[I[i+1]],P[I[i+2]]])}return{name:n.name,tr,vs}})}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
function triD(p,[a,b,c]){const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);const L=q=>{const d=sub(p,q);return Math.sqrt(dot(d,d))};if(d1<=0&&d2<=0)return L(a);const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return L(b);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return L(add(a,ab,d1/(d1-d3)));const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return L(c);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return L(add(a,ac,d2/(d2-d6)));const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0)return L(add(b,sub(c,b),(d4-d3)/((d4-d3)+(d5-d6))));const den=1/(va+vb+vc);return L(add(add(a,ab,vb*den),ac,vc*den))}
const boxD=(p,b)=>{let s=0;for(let i=0;i<3;i++){const d=Math.max(b[0][i]-p[i],0,p[i]-b[1][i]);s+=d*d}return Math.sqrt(s)};
const bnd=v=>[[0,1,2].map(i=>Math.min(...v.map(q=>q[i]))),[0,1,2].map(i=>Math.max(...v.map(q=>q[i])))];
exports.load=(n)=>{const v=list.find(v=>v.name==n);const parts=glb(n);const S={boxes:[],mesh:[],lens:[],v};const near=v.kit=='land'||v.kit;
 for(const p of parts){if(p.name.startsWith('COL_')){if(/_RAMP|_MESH/.test(p.name))S.mesh.push(...p.tr);else{const b=bnd(p.vs);if(b[1][0]-b[0][0]>.5||b[1][2]-b[0][2]>.5)S.boxes.push(b)}}
  else if(p.name.endsWith('_LOD0'))S.lens.push(...p.tr);else if(p.name.endsWith('_LOD1'))S.mesh.push(...p.tr)}
 const room=list.find(r=>r.name==n.replace(/Open$/,'Room0'));for(const b of (room&&room.sockets.boxes)||[]){const q=[[Math.min(b.x0,b.x1),Math.min(b.z0,b.z1),Math.min(-b.y0,-b.y1)],[Math.max(b.x0,b.x1),Math.max(b.z0,b.z1),Math.max(-b.y0,-b.y1)]];S.boxes.push(q);S.boxes[S.boxes.length-1].room=1}
 return S};
exports.clear=(S,f,back,want)=>{ // sphere .25, then the line, then the lens off the true outline
 const near=(p,r,tr,bx)=>{for(const b of bx)if(boxD(p,b)<r)return true;for(const t of tr){let far=false;for(let i=0;i<3;i++){const lo=Math.min(t[0][i],t[1][i],t[2][i]),hi=Math.max(t[0][i],t[1][i],t[2][i]);if(p[i]<lo-r||p[i]>hi+r){far=true;break}}if(!far&&triD(p,t)<r)return true}return false};
 const bx=S.boxes.filter(b=>boxD(f,b)>=.25),touch=S.boxes.filter(b=>boxD(f,b)<.25);const tr=S.mesh.filter(t=>triD(f,t)>=.25),tt=S.mesh.filter(t=>triD(f,t)<.25);
 let free=want;for(let d=.02;d<want;d+=.02){const p=add(f,back,d);if(near(p,.25,tr,bx)){free=d;break}}
 for(let d=.02;d<Math.min(want,free+.25);d+=.02){const p=add(f,back,d);if(near(p,.012,tt,touch)){free=Math.min(free,d-.25);break}}
 free=Math.max(.05,free-.03);for(let d=free;d>.6;d-=.15){if(!near(add(f,back,d),.2,S.lens,[]))return d}return free};
if(require.main===module){for(const n of process.argv.slice(2)){const S=exports.load(n),d=S.v.sockets.insides?S.v.sockets.insides[0].doors[0]:S.v.sockets.doors[0];const face=(d.face||0)*Math.PI/180;
 const out=[Math.sin(face),0,Math.cos(face)];console.log(n,'opening',d.h,'high');
 for(const tilt of [16,24,10,4,0,-6]){let r=[];for(let s=-1.2;s<=2.01;s+=.2){const y=d.z+(s<-.0?0:0);const f=[d.x-out[0]*s,y+1.6,-d.y-out[2]*s];const c=Math.cos(tilt*Math.PI/180);const back=[out[0]*c,Math.sin(tilt*Math.PI/180),out[2]*c];r.push(exports.clear(S,f,back,3.4).toFixed(1))}
 console.log(' tilt',String(tilt).padStart(3),' inside by -1.2..2.0 m:',r.join(' '))}}}

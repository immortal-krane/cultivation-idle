// node wire.mjs <out.png> <front|side> <a0> <a1> <z0> <z1> <scale px/mm> [labels 1/0]
import sharp from 'sharp'; import fs from 'fs'
const [,, out, view, a0,a1,z0,z1,s,lab='1',file='base-head.json'] = process.argv
const [A0,A1,Z0,Z1,S]=[a0,a1,z0,z1,s].map(Number)
const m=JSON.parse(fs.readFileSync(new URL(file,import.meta.url))); const f=view==='front'
const pt=i=>{const p=m.v[i]; return [((f?p[0]:-p[1])-A0)*S,(Z1-p[2])*S]}, ok=i=>{const p=m.v[i],a=f?p[0]:-p[1]; return p[f?3:4]&&a>=A0&&a<=A1&&p[2]>=Z0&&p[2]<=Z1}
const W=Math.round((A1-A0)*S),H=Math.round((Z1-Z0)*S); let g=''
for(const [a,b] of m.e) if(ok(a)&&ok(b)){const p=pt(a),q=pt(b); g+=`<path d="M${p}L${q}" stroke="#889" stroke-width=".7"/>`}
for(const i in m.v) if(ok(i)){const p=pt(i); g+=`<circle cx="${p[0]}" cy="${p[1]}" r="1.4" fill="red"/>`; if(lab==='1') g+=`<text x="${p[0]+1}" y="${p[1]-1}" font-size="9" font-family="Arial">${i}</text>`}
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/>${g}</svg>`)).png().toFile(out)

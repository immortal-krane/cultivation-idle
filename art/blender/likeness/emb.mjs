// node emb.mjs <stages folder>: cuts the drawn cloud embroidery out of the Early sheets, six dots to a px, green ground 0, ivory thread 1. early.py turns the outlines into raised stitching
import sharp from 'sharp'
const R={front:[184,298,78,80],back:[184,814,80,74],cufff:[136,150,52,72],cuffs:[1230,150,60,72]}
for(const s of ['male','female'])for(const [n,[x,y,w,h]] of Object.entries(R)){const {data,info}=await sharp(`${process.argv[2]}/${s}-02-early.png`).removeAlpha().extract({left:x,top:y,width:w,height:h}).resize(w*6,h*6,{kernel:'cubic'}).raw().toBuffer({resolveWithObject:true})
const o=Buffer.alloc(info.width*info.height);for(let i=0;i<o.length;i++){const r=data[i*3],g=data[i*3+1],b=data[i*3+2];o[i]=Math.max(0,Math.min(255,((.34*r+.33*g+.33*b)-(s==='male'?42:52))/(s==='male'?128:122)*255))}
await sharp(o,{raw:{width:info.width,height:info.height,channels:1}}).png().toFile(`emb/${s}_${n}.png`)}
console.log('ok')

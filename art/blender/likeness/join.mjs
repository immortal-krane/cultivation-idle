// node join.mjs <out> <height> <img>...   pictures side by side
import sharp from 'sharp'; const [,,out,h,...f]=process.argv; const H=+h; const b=await Promise.all(f.map(x=>sharp(x).resize({height:H}).flatten({background:'#888'}).toBuffer({resolveWithObject:true})))
let x=0; const c=b.map(i=>{const o={input:i.data,left:x,top:0}; x+=i.info.width; return o})
await sharp({create:{width:x,height:H,channels:3,background:'#888'}}).composite(c).jpeg({quality:88}).toFile(out)

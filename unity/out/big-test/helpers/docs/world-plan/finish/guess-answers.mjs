import fs from 'node:fs'
// each guess of the shipped tasks: the words that stand on its page on the day, and the choice that is right then
const out={}; // made anew: node docs/world-plan/finish/guess-answers.mjs <where to write it>
let n=0;const all=[]
const take=(o,id)=>{if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(x=>take(x,id));return}
 if(typeof o.id==='string'&&o.id.includes(':')&&o.parts)id=o.id
 if(o.is==='guess'&&id){n++;const m=out[id]??={};for(const a of o.among){if(!a.tell){all.push(id+' '+a.id+' has no tell');continue}m[a.tell]=a.id}}
 for(const k in o)take(o[k],id)}
let bad=0;const t=fs.readFileSync('src/steam/spots/shipped.ts','utf8')
for(const m of t.matchAll(/^.*"parts":.*$/gm)){let l=m[0].trim();const a=l.indexOf('{');l=l.slice(a).replace(/[,;]\s*$/,'');let ok=false;for(const e of [l,l.replace(/\]$/,''),l.replace(/\)$/,'')])try{take(JSON.parse(e));ok=true;break}catch{};if(!ok)bad++}
fs.writeFileSync(process.argv[2],JSON.stringify(out,null,1));console.log(n,'guesses',Object.keys(out).length,'tasks; lines not read',bad,'; without a tell',all.length,all.slice(0,4))
for(const k of ['mirageSands:yongsha.tower','thousandIsles:lashedMarket.faces','mirageSands:townPottersShade.shard'])console.log(k,Object.keys(out[k]??{}).length)

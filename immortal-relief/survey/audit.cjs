const fs=require('fs'),rows=require('./register.json')
let key=(a,b)=>a.region===b.region&&a.siteUid===b.siteUid
function profile(a,mirror){
 let {bays,span,entry,pitch}=a.frame
 return [bays.length*5,(mirror?bays.length-1-entry:entry)*2,span*2,pitch*3,...(mirror?bays.slice().reverse():bays).flat()]
}
let normal=rows.map(a=>profile(a,false)),rev=rows.map(a=>profile(a,true))
let best=rows.map(()=>Infinity)
for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
 let lim=Math.max(best[i],best[j]);if(!lim)continue
 let a=normal[i],b=normal[j],c=rev[j],d=0,e=0
 for(let k=0;k<Math.max(a.length,b.length);k++){
 d+=((a[k]||0)-(b[k]||0))**2;e+=((a[k]||0)-(c[k]||0))**2
 if(d>lim&&e>lim)break}
 let score=Math.min(d,e)
 if(score<lim)for(let [u,v] of [[i,j],[j,i]])if(score<best[u]){
 best[u]=score;let target=rows[u]
 target.nearest=rows[v].address;target.mirror=e<d;target.score=score
 target.difference=score===0?'Repeated shell. Requires layout review.':['width in bays','door bay','span','pitch','bay geometry'].filter((_,n)=>n===4?a.slice(4).join()!==(e<d?c:b).slice(4).join():a[n]!== (e<d?c:b)[n]).join(', ')
 }}
console.log('exact or mirrored',best.filter(v=>!v).length)
fs.writeFileSync('audit.json',JSON.stringify(rows))

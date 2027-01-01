const {chromium}=require('playwright'),assert=require('assert/strict'),fs=require('fs')
const path=require('url').pathToFileURL
const dir='immortal-relief/survey/'
function raw(file,id){
 const s=fs.readFileSync(file,'utf8'),i=s.indexOf('id='+id)
 assert(i>=0,id)
 const start=s.indexOf('>',i)+1,end=s.indexOf('</script>',start)
 assert(end>start,id)
 return s.slice(start,end)
}
;(async()=>{
for(let id of ['data','assets','plates']){
 let original=raw('ImmortalRelief.html',id);assert(original.length>50);assert(original===raw('ImmortalRelief-Study.html',id))
}
let b=await chromium.launch(),p=await b.newPage(),errors=[]
try{
p.on('pageerror',e=>errors.push(e.message))
await p.goto(path(dir+'Review.html').href)
assert.deepEqual(errors,[])
await p.evaluate(async()=>{
 for(let i=0;i<41;i++){
 let r=document.getElementById('region')
 r.value=i;r.onchange()
 await document.getElementById('art').decode()
 if(!document.getElementById('address').length||!document.getElementById('routeName').textContent)throw Error('absent '+i)
 }
 await Promise.all(Object.values(cache).map(image=>image.decode()))
})
await p.click('[data-tab=register]')
await p.fill('#search','swordsmith')
assert(await p.locator('#address option').count())
await p.click('#mirror')
await p.click('[data-tab=routes]')
await p.selectOption('#other','18')
await p.click('[data-tab=coverage]')
assert.deepEqual(errors,[])
console.log('Exact original data, plates, kit assets, 41 galleries, sheets, register and route controls passed')
}finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,390));process.exitCode=1})

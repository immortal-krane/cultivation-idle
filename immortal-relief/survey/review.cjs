const {chromium}=require('playwright'),url=require('url').pathToFileURL,sharp=require('sharp')
;(async()=>{let before=process.argv.includes("--before"),b=await chromium.launch({args:['--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:336,height:216}}),errors=[]
try{
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,420))})
await p.goto(url(before?'ImmortalRelief.html':'ImmortalRelief-Study.html').href)
if(errors.length)throw Error(errors[0])
console.log(await p.innerText('#stats'))
await p.evaluate(()=>{document.querySelector('#life').checked=false;document.body.classList.add('clean')})
async function sheet(name,items,cols){
let imgs=[]; if(before&&!['journeys','daylight'].includes(name))return
for(let [i,[id,mode]] of items.entries()){
let url=await p.evaluate(async([id,mode])=>{
let $=k=>document.getElementById(k)
$('bare').checked=mode!=='relic'
$('province').value=id;$('seek').click()
$('lensMode').value=mode;$('lensMode').onchange()
$('light').selectedIndex=1;$('light').dispatchEvent(new Event('change'));await new Promise(r=>requestAnimationFrame(r));return $('world').toDataURL('image/jpeg',.94)
},[id,mode])
if(errors.length)throw Error(errors[0])
let input=await sharp(Buffer.from(url.split(',')[1],'base64')).resize(336,216).png().toBuffer()
imgs.push({input,left:i%cols*336,top:Math.floor(i/cols)*216})
if(i%10===0)console.log(name,i)
}
await sharp({create:{width:336*cols,height:216*Math.ceil(items.length/cols),channels:3,background:'black'}}).composite(imgs).jpeg({quality:92}).toFile('immortal-relief/survey/'+(before?'before-':'')+name+'.jpg')
}
let ids=Array.from({length:41},(_,i)=>i),tour=[0,12,7,6,8,38,21]

await sheet('journeys',tour.flatMap(id=>['far','flight','peak','roof','road'].map(mode=>[id,mode])),5)
await sheet('daylight',ids.map(i=>[i,'peak']),5)
await sheet('context',ids.map(i=>[i,'relic']),5)
await sheet('streets',ids.flatMap(id=>['road','joint','wild','gate','returning'].map(mode=>[id,mode])),5)
await sheet('sections',ids.flatMap(id=>['seatCut','clanCut','sectCut'].map(mode=>[id,mode])),3)
if(errors.length)throw Error(errors[0])
}finally{await b.close()}})().catch(e=>{console.error(e.message.slice(0,380));process.exitCode=1})

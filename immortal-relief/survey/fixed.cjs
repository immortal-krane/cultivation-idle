const {chromium}=require('playwright'),fs=require('fs'),url=require('url').pathToFileURL,sharp=require('sharp')
const dir='immortal-relief/survey/'
;(async()=>{
let b=await chromium.launch({args:['--enable-unsafe-swiftshader']}),images=[],errors=[]
try{
for(let side of [0,1]){
let p=await b.newPage({viewport:{width:600,height:360}})
p.on('pageerror',e=>errors.push(e.message))
let src=fs.readFileSync(side?'ImmortalRelief-Study.html':'ImmortalRelief.html','utf8')
let patch='if(window.lock){let [u,v,r,h,az]=window.lock;activeCamera.position.set(u+r*Math.sin(az),h,v+r*Math.cos(az));activeCamera.lookAt(u,33,v);activeCamera.updateMatrixWorld();}renderer.render(scene, activeCamera);'
let filename=dir+'Camera-test.html'
fs.writeFileSync(filename,src.replace('renderer.render(scene, activeCamera);',()=>patch))
await p.goto(url(filename).href)
let worlds=await p.evaluate(()=>JSON.parse(document.getElementById('data').textContent).nodes)
for(let [i,id] of [0,1,20,28,6,7,8,38,12].entries()){
let a=worlds.find(n=>n.id===id)
let data=await p.evaluate(async({x,z,id})=>{
 let f=id===0?1.36:id===1?.4:id===12?-.5:id===38?1:.23
 window.lock=[x,z,347,211,f]
 let el=id=>document.getElementById(id)
 document.body.classList.add('clean')
 el('life').checked=false;el('bare').checked=true;el('ambientQi').checked=false
 el('province').value=id;el('seek').click()
 el('lensMode').value='peak';el('lensMode').onchange()
 el('light').selectedIndex=1;el('light').onchange()
 await new Promise(requestAnimationFrame)
 return el('world').toDataURL('image/jpeg',.96)
},a)
if(errors.length)throw Error(errors[0])
images.push({input:Buffer.from(data.split(',')[1],'base64'),left:side*600,top:i*360})
}
await p.close()
fs.unlinkSync(filename)
}
await sharp({create:{width:1200,height:3240,channels:3,background:'black'}}).composite(images).jpeg({quality:93}).toFile(dir+'fixed.jpg')
console.log('Nine identical camera pairs passed')
}finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,370));process.exitCode=1})

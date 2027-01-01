const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert'),url=require('url').pathToFileURL
const dir='immortal-relief/survey/',file='ImmortalRelief-Study.html'
;(async()=>{
let b=await chromium.launch({args:['--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1024,height:640}}),errors=[]
try{
p.setDefaultTimeout(60000)
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,290))})
let start=Date.now()
await p.goto(url(file).href)
await p.waitForFunction(()=>window.studyCounters)
let results={loadMs:Date.now()-start,bytes:fs.statSync(file).size}
fs.writeFileSync(dir+'measurements.json',JSON.stringify(await p.evaluate(()=>window.surveyMeasurements())))
await p.uncheck('#life')
await p.click('#home')
for(let mode of ['atlas','flight','road']){
 if(mode!=='atlas'){await p.selectOption('#tour','1');await p.selectOption('#lensMode',mode)}
 await p.waitForFunction(m=>window.studyCounters.lens===m,mode)
 results[mode]=await p.evaluate(async()=>{
 let times=[]
 for(let i=0;i<9;i++){
 let t=performance.now()
 document.getElementById('light').onchange()
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 times.push(performance.now()-t)
 }
 return {...window.studyCounters,medianTwoRafMs:times.slice(1).sort((a,b)=>a-b)[3]}
 })
 console.log(mode,results[mode])
}
fs.writeFileSync(dir+'metrics.json',JSON.stringify(results,null,2))
await p.selectOption('#lensMode','atlas')
await p.click('#ref');await p.waitForFunction(()=>document.getElementById('photo').naturalWidth>500);await p.click('#return')
await p.locator('#myths summary').first().click()
if(!await p.isVisible('#province'))await p.locator('#myths summary').first().click()
await p.selectOption('#province','40')
await p.click('#myths details summary')
await p.fill('#east','93');await p.fill('#lift','12');await p.click('#applyRelic')
await p.locator('#myths summary').first().click()
await p.click('#home')
await p.click('#atlas');await p.fill('#search','Root Court Lane');await p.locator('#list button').first().click()
await p.fill('#name','Copper Kettle 7313');await p.click('#close')
let download=p.waitForEvent('download');await p.click('#save');await(await download).saveAs(dir+'Test-reopen.html')
results.savedBytes=fs.statSync(dir+'Test-reopen.html').size
await p.goto(url(dir+'Test-reopen.html').href)
await p.waitForFunction(()=>window.studyCounters)
if(!await p.isVisible('#province'))await p.locator('#myths summary').first().click()
await p.selectOption('#province','40')
assert.equal(await p.inputValue('#east'),'93');assert.equal(await p.inputValue('#lift'),'12')
await p.locator('#myths summary').first().click();await p.click('#atlas');await p.fill('#search','Copper Kettle 7313');assert(await p.locator('#list button').count())
assert.deepEqual(errors,[])
fs.writeFileSync(dir+'metrics.json',JSON.stringify(results,null,2))
console.log('edit, reference and offsets passed')
}finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,540));process.exitCode=1})

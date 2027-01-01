const fs=require('fs'),raw=fs.readFileSync('book.part','utf8')
const regions=require('./regions.json')
for(let line of fs.readFileSync('routes.txt','utf8').trim().split(/\r?\n/)){
 let [capital,title,access,work]=line.split('|')
 Object.values(regions).find(r=>r.capital===capital).route=[title,access,work]
}
const page=raw.replace('<h3>Approach comparison</h3>','<h3>Approach comparison</h3><p><a href="fixed.jpg">Nine locked camera pairs</a> · Bellhaven, Chainwall, Glasswater, Deep Ferry, Jade Capital, Rainweir, Dawn of Brass, Ivory Hoof and Seed of Day. Original left, study right.</p>').replace('<p id=trade></p>','<p id=trade></p><h3 id=routeName></h3><p id=operation></p><p id=repair></p>').replace("$('trade').textContent=","$('routeName').textContent=r.route[0];$('operation').textContent='Proposed arrival · '+r.route[1];$('repair').textContent='Repair study · '+r.route[2];$('trade').textContent=")
fs.writeFileSync('Review.html',page.replace('PAYLOAD',()=>JSON.stringify([regions,...['measurements','audit','metrics'].map(f=>require('./'+f+'.json'))]).replaceAll('<','\\u003c')))

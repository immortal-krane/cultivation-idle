const fs=require('fs'),r=f=>fs.readFileSync(f,'utf8')
let html=r('../../ImmortalRelief.html')
const regions=require('./regions.json'),audit=require('./audit.json')
function change(a,b){
 if(!html.includes(a))throw Error(a)
 html=html.replace(a,()=>b)
}
let plans={}
for(let entry of audit.slice(7313)){
 let [id,uid,_,k,type]=entry.address.split('_')
 plans[[id,k,type]]=entry.frame
}
change('function districtPoint(a, p, x, z) {','const surveyRegions='+JSON.stringify(regions)+', serviceLayouts='+JSON.stringify(plans)+';\n'+r('works.js')+'\nfunction districtPoint(a,p,x,z){return streetStudy(a,p,x,z)}\nfunction oldDistrict(a, p, x, z) {')
change('h = terrainProfile(a, l, b, d, h, f);','h = groundStudy(a,l,b,d,terrainProfile(a, l, b, d, h, f));')
let proxy=html.split('\n').find(l=>l.includes('for (let b of buildings) if (b.a === a && b.p.kind === "Capital"'))
change(proxy,'surveyWorks(a,true);')
change('surroundings(a);','surroundings(a);surveyWorks(a,false);')
change('b(0, z + 1.64, -.54, 2 * r - .45, 2.95, 5.48, core);',`
 const layout=serviceLayouts[[id,k,type]]
 if(!layout)b(0,z+1.64,-.54,2*r-.45,2.95,5.48,core)
 else for(let [bay,[front,rear]] of layout.bays.entries()){
 let x=(bay-2.5)*1.3,F=2.2-front*.48,B=2.2-rear*.83
 if(bay===layout.entry&&!j){
 b(x,z+1.53,B,1.3,2.84,.22,wood)
 b(x,z+.21,(B+F)/2,1.3,.21,F-B,wood)
 }else{
 b(x,z+1.61,(B+F)*.5,1.29,2.89,F-B,core)
 b(x,z+2.97,B,1.34,.18,1.2,roof)
 b(x,z+1.73,B-.06,.55,.86,.16,wood)
 }
 }`)
change('function readRelic() {','function readRelic() {if(surveyRegions[province.value])$("regional").textContent=surveyRegions[province.value].plan;')
change('proposals[province.value].replaceAll','(surveyRegions[province.value]?.plan||proposals[province.value]).replaceAll')
change('renderer.render(scene, activeCamera);','renderer.render(scene, activeCamera);window.studyCounters={draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,lens:$("lensMode").value};')
change('let { path } = route;',`let { path } = route;
 for(let u of [.15,.53,.78,.94]){
 let [x,y,z]=path(u,0),n=a.id%5+2
 for(let i=0;i<n;i++){
 let t=i*.68,dx=2.7+sin(t)
 put("block",stone,x+dx,y+.12,z+i*.62,.8,.24,.49)
 if(a.id%3===0)put("disk",wood,x+dx,y+.32,z+i*.62,.23,.28,.23)
 else if(a.id%3===1)put("block",wood,x+dx,y+.75,z+i*.62,.16,1.42,.15,t)
 else put("spire",stone,x+dx,y+.5,z+i*.62,.34,.84,.31)
 }}
`)
change('let h = Y(x, z), d = lens === "clanCut"', 'if(lens==="seatCut"){let seat=datum(a);x=seat[0];z=seat[2]}let h = Y(x, z), d = lens === "clanCut"')
change('if ([7, 18].includes(a.id)) centre = 40;','centre=datum(a)[1]+14;')

change('for (let [k, list] of Object.entries(batches)) {',`
for (let [k, source] of Object.entries(batches)) {
 const groups=new Map()
 let cell=g===terrain?670:span>2200?1600:span>650?480:245
 if(source.length>420||['eave','hoop','wire','petal','flower'].includes(k)){
 for(let pair of source){
 let e=pair[0].elements,id=floor(e[12]/cell)*100000+floor(e[14]/cell)
 if(!groups.has(id))groups.set(id,[])
 groups.get(id).push(pair)
 }}else groups.set(0,source)
 for(let list of groups.values()){`)
change('g.add(m);\n\t\t}\n\t\tbatches = {};','m.computeBoundingSphere();g.add(m);}} batches = {};')
change('function draw() {',r('measures.js')+'\nwindow.surveyMeasurements=surveyMeasurements;\nfunction draw(){')
change('Immortal relics · 41 views','Field study · 41 regions')
change('const silkMat = new MeshStandardMaterial({','const silkMat = new MeshStandardMaterial({')
change('marbleMat.onBeforeCompile =',`silkMat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight += diffuseColor.rgb*.48*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);\\n#include <opaque_fragment>')
 }
 marbleMat.onBeforeCompile =`)
change('let m = new InstancedMesh(geo[k],','let m = new InstancedMesh(geo[k], k==="wire"||k==="hoop"?surveyBronze:')
change('let mat = new MeshStandardMaterial({ flatShading: true });','let mat = new MeshStandardMaterial({ flatShading: true });const surveyBronze=new MeshStandardMaterial({metalness:.46,roughness:.32});')
fs.writeFileSync('../../ImmortalRelief-Study.html',html)

function surveyMeasurements(){
 const round=v=>Math.round(v*100)/100
 return data.nodes.map(a=>{
 let transect=seq(100,t=>[round(730*t-365),round(Y(a.x+730*t-365,a.z))])
 let trip=expedition(a),legs=[]
 if(trip)for(let side of [0,1]){
 let points=seq(88,t=>trip.path(t,side).map(round)),steep=[],wet=0
 if(side)points.reverse()
 for(let j=1;j<points.length;j++){
 let [x,h,z]=points[j],[u,y,v]=points[j-1]
 if(abs(y-h)>.5*dist(x-u,z-v))steep.push(j)
 if(h<1.3)wet++
 }
 legs.push({points,steep,wet})
 }
 let lots=buildings.filter(b=>b.a===a&&plans[b.key])
 let entries=lots.map(b=>{
 let p=plans[b.key],u=(p.entry-(p.bays.length-1)/2)*p.span*b.scale,v=(3.2-p.bays[p.entry][0]*.8)*b.scale
 let x=b.x+u*cos(b.angle)+(v+1.8)*sin(b.angle),z=b.z-u*sin(b.angle)+(v+1.8)*cos(b.angle)
 let risk=abs(Y(x,z)-b.y)>2.1||lots.some(q=>q!==b&&dist(q.x-x,q.z-z)<2.4*q.scale)
 return [b.key,round(b.x-a.x),round(b.z-a.z),round(b.angle),risk]
 })
 let lanes=ribbons.filter(r=>r.a===a&&r.nodes).map(r=>r.nodes.map(([x,z])=>[round(x-a.x),round(z-a.z)]))
 let bridges=ribbons.filter(r=>r.a===a&&r.bridge).map(r=>r.bridge.slice(0,4).map((x,i)=>round(x-(i%2?a.z:a.x))))
 return {id:a.id,x:a.x,z:a.z,transect,legs,entries,lanes,bridges}
 })
}

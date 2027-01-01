function groundStudy(a,u,v,d,q){
 const g=surveyRegions[a.id];if(!g)return q
 let t=a.id*.71,along=u*cos(t)+v*sin(t),across=-u*sin(t)+v*cos(t)
 let wave=along*.021+a.id,cut=abs(across-44*sin(wave)-19*sin(wave*2.7))
 let m=smooth((d-154)/124)*(1-smooth((d-a.r*.73)/(a.r*.32)))
 let seam=1-smooth(cut/26),ridge=1-smooth(abs(cut-99)/58),grain=noise(u/37,v/37)
 let relief=[ridge*78-36*seam,18*floor(4*ridge)+7*grain,seam*(-36)+ridge*16,
 floor(ridge*6)*4-seam*14,9*sin(across*.16+5*sin(wave))+ridge*26,
 116*ridge**1.7-46*seam,54*ridge-64*seam][g.land]
 if(a.id===7&&v<0&&abs(u)<110)q=mix(q,Math.floor(q/4)*4,smooth(-v/42)*.72)
 if(a.id===6&&abs(u)<130&&abs(v)<135)q-=7*(1-smooth(abs(u-28*sin(v/21))/8))
 return q+m*relief*(.56+.7*grain)
}
function streetStudy(a,p,x,z){
 let [i,j]=oldDistrict(a,p,x,z),g=surveyRegions[a.id]
 if(!g||p.kind!=='Capital')return [i,j]
 let u=i-a.x,v=j-a.z,r=dist(u,v),t=Math.atan2(v,u),f=traditions[a.id][0]
 let k=a.id*.61,m=smooth(r/22)*(1-smooth((r-151)/74))
 let b=m*(.19*sin(3*t+k)+.08*cos(5*t+k))
 if(f==='spiral'||f==='ring'||f==='arc'){
 let h=t+m*(f==='spiral'?r*.0085:.16*sin(k+t*2))
 let R=mix(r,Math.round(r/21)*21,m*.55)
 return [a.x+R*cos(h),a.z+R*sin(h)]
 }
 if(a.id===6)return [i+8*sin(v/27),j]
 if(a.id===7)return [i,a.z+mix(v,Math.round(v/19)*19,.68)]
 if(a.id===20)return [i,a.z+v*.75+16*sin(u/42)]
 if(a.id===28)return [a.x+u+sin(v*.04)*22,a.z+v+sin(u/18)*7]
 if(f==='cliff'||f==='zig')return [i+12*sin(v/22+k),j+14*Math.tanh(3*sin(u/41+k))]
 if(f==='fan')return [i+v*.17,j+m*abs(u)*sin(k+t)*.37]
 if(f==='river')return [i+14*sin(v/37),j+9*sin(u/19+k)]
 return [a.x+u*cos(b)-v*sin(b),a.z+v*cos(b)+u*sin(b)]
}
function surveyWorks(a,distant){
 let g=surveyRegions[a.id];if(!g)return
 let id=a.id,[shape,roof,wall,motif]=traditions[id],gold=0xba894a
 let [x,h,z]=datum(a),b=a.id*.39
 function unit(u,v,H,w,D,top,c=wall){
 let X=x+u,Z=z+v,f=Y(X,Z)-2
 top=max(f+3,top)
 put('block',c,X,(f+top)/2,Z,w,top-f,D)
 put('eave',roof,X,top,Z,w*.68,H,D*.71)
 return [X,top,Z]
 }
 if(distant){
 for(let i=-3;i<=3;i++){
 let t=i*.73+b,r=26+id%6*4
 unit(shape==='ring'?r*sin(t):i*15,shape==='ring'?r*cos(t):sin(t)*21,6,13,16,h+8+abs(3-i)*(1+id%4))
 }
 return
 }
 const bracket=(p,q,w,c)=>beam(p,q,w,w,c)
 const villages=a.sites.filter(s=>s.kind==='Village')
 for(let [i,p] of villages.entries()){
 let X=a.x+p.x,Z=a.z+p.z,dx=X-a.x,dz=Z-a.z,L=dist(dx,dz)
 if(L<40)continue
 let target=[a.x+dx/L*111,a.z+dz/L*111],route=[]
 for(let j=0;j<=24;j++){
 let t=j/24,curve=sin(t*pi)*sin(id+4*t)*(9+g.land*2)
 let U=mix(X,target[0],t)+curve*dz/L,V=mix(Z,target[1],t)-curve*dx/L
 route.push([U,max(1,Y(U,V)+.73),V])
 if(j)beam(route[j-1],route[j],i?1.5:2.8,.4,g.land===2?wood:stone)
 if(j===4||j===21){
 let q=route[j],u=U+5,v=V-3,f=Y(u,v),y=max(f,q[1])
 for(let s of [-1,1])for(let t of [-1,1])put('block',wood,u+s*3,(f+y+4)/2,v+t*2,.41,y+6-f,.41)
 put('block',wall,u,y,v,7,.6,5)
 put('eave',roof,u,y+4,v,5,2+i,4)
 for(let l=0;l<3+i;l++)put(['disk','block','spire'][g.land%3],i?wood:gold,u-1.8+l*1.22,y+1,v,.56,1.6,.67)
 bracket([u,y+3,v],[U,q[1]+4,V],.26,wood)
 bracket([U,q[1]+4,V],[U,q[1]+1,V],.07,gold)
 }}
 if(i===0)routes.push(route)
 }
 // Opposing chambers and an open vote, stepped flues, ship connections and flooded galleries.
 if(id===0){
 for(let s of [-1,1]){
 let p=unit(0,s*73,15,45,32,h+37)
 for(let i=-2;i<=2;i++){
 let q=[x+i*7,h+6,z+s*15]
 bracket([x+i*8,p[1],p[2]],q,.53,gold)
 put('block',wood,q[0],h-6,q[2],5,5,6)
 bracket(q,[q[0],h-6,q[2]],.18,gold)
 }}
 put('disk',gold,x,h+5,z,17,1,17)
 }else if(id===1){
 for(let s of [-1,1])for(let j=0;j<4;j++){
 let H=h+33-j*10,U=x+s*(72-j*6)
 put('block',stone,U,H,z+9,9,8,10)
 bracket([U,H,z+9],[x+s*87,h+54,z],.56,gold)
 }
 }else if(id===3||id===8){
 for(let i=0;i<9;i++){
 let t=2*pi*i/9,X=x+80*cos(t),Z=z+79*sin(t),y=Y(X,Z)
 let tall=id===8?34+18*sin(i):17+7*cos(i)
 put('disk',id===8?wall:roof,X,y+tall/2,Z,5,tall,5)
 for(let j=0;j<6;j++)put('block',gold,X+5*cos(j*pi/3),y+tall*.57,Z+5*sin(j*pi/3),.71,tall*.9,.71)
 }
 }else if(id===5||id===6||id===7){
 for(let s of [-1,1]){
 let prev
 for(let i=0;i<6;i++){
 let t=i*.46,U=id===5?72*sin(t):s*(31+i*7),V=id===5?72*cos(t)*s:i*16-42
 let q=unit(U,V,4,11,10,id===7?h+24-i*5:h+6+i%2*3)
 if(prev)beam(prev,q,3,.57,gold)
 prev=q
 }}
 }else if(id===11||id===4||id===12){
 for(let s of [-1,1]){
 let p=unit(s*64,0,10,22,24,h+46)
 bracket(p,[x,h+53,z],4,wood)
 if(id===12)for(let n=0;n<6;n++)bracket([x+s*(20+n*7),h,z+sin(n)*25],[x+s*11,h-81,z+6*n],1.3,wood)
 }}
 // Reserve a distinct receiving room behind each institutional section.
 let [sx,sy,sz]=schoolBase(a)||[x,h,z],[ex,ez]=estatePoint(a)
 for(let [idx,[X,H,Z]] of [[x,h,z],[ex,Y(ex,ez)+6,ez],[sx,sy,sz]].entries()){
 let U=X+(idx===0?-25:idx===1?10:-13),V=Z-3,y=max(H+4,Y(U,V)+3)
 let W=8+(id+idx)%5
 put('block',stone,U,y-2,V,W,1,7)
 put('block',wall,U,y+2,V-3,W,6,.53)
 put('block',wood,U,y+1,V,W,.44,7)
 put('eave',roof,U,y+6,V,W*.67,3,5)
 for(let s of [-1,1]){
 let X=U+s*(W/2-.4),f=Y(X,V)
 put('block',wood,X,(f+y+6)*.5,V,.53,y+8-f,.56)
 put('block',gold,X,y+5,V,.81,.5,1.1)
 put('block',wood,U+s*1.63,y-.83,V,2,1.3,1.82)
 }
 put('block',wood,U+2,y+1.54,V,2,.7,2)
 put('lit',0xffb655,U-2,y+2.84,V,.32,.62,.32)
 put('spire',roof,U,y+1.91,V,.41,1.44,.41)
 put('petal',0xd8b393,U,y+2.86,V,.24,.29,.24)
 }
}

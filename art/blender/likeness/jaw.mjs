// node jaw.mjs <scratch>: width of the lower face, row by row, reference against render (px of the 640-high comparison)
import sharp from 'sharp'
const S=process.argv[2]
for(const q of ['m','f']){const {data:d,info:i}=await sharp(`${S}/cmp_${q}.jpg`).removeAlpha().raw().toBuffer({resolveWithObject:true});const px=(x,y)=>{const o=(y*i.width+x)*3;return[d[o],d[o+1],d[o+2]]}
 // the jaw edge: strongest colour step walking outward from inside the cheek
 const edge=(cx,y,dir)=>{let b=0,bx=0;for(let r=60;r<150;r++){let s=0;for(let k=1;k<=3;k++){const a=px(cx+dir*(r-k),y),c=px(cx+dir*(r+k),y);s+=Math.abs(a[0]-c[0])+Math.abs(a[1]-c[1])+Math.abs(a[2]-c[2])}if(s>b){b=s;bx=r}}return bx}
 const c=q=='m'?297:297;console.log(q,'y  ref L/R  mine L/R');for(let y=470;y<=590;y+=15)console.log(y,edge(c,y,-1),edge(c,y,1),'|',edge(c+595,y,-1),edge(c+595,y,1))}

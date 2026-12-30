// the quay's top along a body's way from the deck to the door, in the gate's own frame: a along the bastion, o out from its middle toward the city
const lerp=(a,b,t)=>a+(b-a)*t,deckE=E=>{const t=(E-234)/40;return lerp(31.84,29.728,t)+1.6*4*t*(1-t)};
const face=6.08-.15,door=14,sill=30.51+.12-.03,top=deckE(270-(face-.7))-.03,W=1.85,outer=face+W,flat=door-1.4,end=door+1.6;
const solids=[['pier',5,7,-4.5,4.5],['bastion',7,18,-5.9,5.9],['rail of the bridge',5.14,5.46,270-264.2,40],['parapet',5.5,end,outer-.22,outer],['parapet end',end-.22,end,face,outer]];
function ground(a,o){if(a<5.4)return deckE(270-o);if(a<=7)return o>=face-1.35&&o<=outer?top:NaN;if(o<face||o>outer)return NaN;return a<flat?lerp(top,sill,(a-6.95)/(flat-6.95)):a<=end?sill:NaN}
const way=[[4,5.15],[6.2,5.15],[6.2,6.8],[14,6.8],[14,6.0]];let last=null,worst=0,near=9,who='';
for(let i=1;i<way.length;i++)for(let t=0;t<=1;t+=.02){const a=lerp(way[i-1][0],way[i][0],t),o=lerp(way[i-1][1],way[i][1],t),y=ground(a,o);if(Number.isNaN(y)){console.log('no ground at',a,o);process.exit(1)}
 if(last!=null)worst=Math.max(worst,Math.abs(y-last));last=y;
 for(const[n,a0,a1,o0,o1]of solids){if(n=='bastion'&&a>13&&i>=3)continue;const d=Math.hypot(Math.max(a0-a,0,a-a1),Math.max(o0-o,0,o-o1));if(d<near){near=d;who=n+' at '+a.toFixed(1)+','+o.toFixed(1)}}}
console.log({top:+top.toFixed(2),sill:+sill.toFixed(2),slope:+((top-sill)/(flat-7)).toFixed(3),biggestStep:+worst.toFixed(3),nearestSolid:+near.toFixed(2),who,needs:.35});

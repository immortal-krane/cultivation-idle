// node move-spots.mjs <land> <what terrace-try.mjs said>: its MOVE lines into the layout's wishes ("moved"). People and marks at most 6.5 m, things at most 3.5 m
// (a thing lies at the piece it belongs to). Steeper than 20 is no slope but the land's edge. What is not moved is printed: look at it in Unity.
import fs from 'node:fs';
const [,,land,file]=process.argv,p='scripts/spots-layout/'+land+'.json';let t=fs.readFileSync(p,'utf8');const nl=t.includes('\r\n')?'\r\n':'\n',J=JSON.parse(t),add={},left=[];let n=0;
for(const l of fs.readFileSync(file,'utf8').split(/\r?\n/)){const m=l.match(/MOVE (\S+) (.+?) (-?[\d.]+) (-?[\d.]+) -> (?:NOWHERE|(-?[\d.]+) (-?[\d.]+)) \((.*?)\)/);if(!m)continue;const [,id,who,a,b,c,d,why]=m,f=[+a,+b],far=c?Math.hypot(+c-a,+d-b):99,steep=+(why.match(/steep ([\d.]+)/)||[0,0])[1];
if(steep>20||far>(who.startsWith('thing:')?3.5:6.5)){left.push(`${id} ${who} ${a} ${b}${c?' would go '+far.toFixed(1)+' m':' finds no place'} (${why.trim()})`);continue}
const A=add[id]??=[];if(!A.some(q=>Math.hypot(q[0]-f[0],q[1]-f[1])<.02)){A.push([f[0],f[1],+c,+d]);n++}}
for(const id in add){const s=J[id]??{};// a spot that was moved once and must move again keeps its first place
const have=s.moved??[];for(const q of add[id]){const w=have.find(h=>Math.hypot(h[2]-q[0],h[3]-q[1])<.02);if(w){w[2]=q[2];w[3]=q[3]}else have.push(q)}
const body=JSON.stringify(have);const at=t.match(new RegExp('^ *"'+id+'": \\{','m'));if(!at){t=t.replace(/\{\r?\n/,x=>x+` "${id}": {"moved": ${body}, "why": "somebody or something stood on a slope or in a wall"},`+nl);continue}
const i=t.indexOf(at[0])+at[0].length;let depth=1,j=i,str=false;for(;depth;j++){const ch=t[j];if(str){if(ch==='\\')j++;else if(ch==='"')str=false}else if(ch==='"')str=true;else if(ch==='{')depth++;else if(ch==='}')depth--}
let inner=t.slice(i,j-1);if(s.moved&&/"moved":/.test(inner)){const k=inner.indexOf('"moved":'),b=inner.indexOf('[',k);let q=b,e=0;do{if(inner[q]==='[')e++;if(inner[q]===']')e--;q++}while(e);inner=inner.slice(0,b)+body+inner.slice(q)}else inner=`"moved": ${body}`+(inner.trim()?', ':'')+inner.replace(/^\s+/,'');t=t.slice(0,i)+inner+t.slice(j-1)}
JSON.parse(t);fs.writeFileSync(p,t);console.log(land,n,'moved;',left.length,'left:');for(const l of left)console.log('  '+l);

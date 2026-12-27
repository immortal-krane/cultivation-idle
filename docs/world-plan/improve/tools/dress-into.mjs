// node dress-into.mjs <land> <what dress.mjs wrote>: its sets into the land's plan, at the end of "stands"; a set of the same name that dress.mjs wrote before is replaced
import fs from 'node:fs';const [,,land,file]=process.argv,p='unity/AscendantDaoSteam/Assets/World/Regions/'+land+'.json';let t=fs.readFileSync(p,'utf8');const nl=t.includes('\r\n')?'\r\n':'\n';const {sets}=JSON.parse(fs.readFileSync(file,'utf8'));
const span=(s,i)=>{let d=0,q=false;for(let j=i;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='['||c==='{')d++;else if(c===']'||c==='}'){if(!--d)return j}}throw 'open'};
const was=JSON.parse(t).stands.length;for(const s of sets){const line='    '+JSON.stringify(s),k=t.indexOf('    {"set":'+JSON.stringify(s.set)+',"why":'+JSON.stringify(s.why));if(k>=0){t=t.slice(0,k)+line+t.slice(span(t,k+4)+1);continue}
const a=t.indexOf('[',t.search(/^ {2}"stands": \[/m)),e=span(t,a);t=t.slice(0,e).trimEnd()+','+nl+line+nl+'  '+t.slice(e)}
const J=JSON.parse(t);fs.writeFileSync(p,t);console.log(land,'sets',was,'->',J.stands.length,'things',J.stands.reduce((n,s)=>n+(s.things||[]).length,0));

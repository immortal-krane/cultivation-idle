// node unity/tools/edges-from-main.mjs <folder of a built world>: the levels at which every land's rivers cross its borders in today's game -> shared/world/edges-today.json.
// A land built before its neighbours finds none of theirs, and a river ten centimetres off moved a bridge, a road and 82 houses of Red Dust. LandPlaces.cs, ReadEdges.
import fs from 'node:fs';const from=process.argv[2],all={};for(const d of fs.readdirSync(from).sort()){const f=`${from}/${d}/edges.json`;if(fs.existsSync(f))all[d]=JSON.parse(fs.readFileSync(f,'utf8')).rivers}
fs.writeFileSync('shared/world/edges-today.json','{\n'+Object.entries(all).map(([k,v])=>`  "${k}": ${JSON.stringify(v)}`).join(',\n')+'\n}\n');console.log(Object.keys(all).length,'lands');

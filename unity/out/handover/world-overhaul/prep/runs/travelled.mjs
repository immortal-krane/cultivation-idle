// A test cultivator who has made the journey to every land, copied from another test cultivator, for the checks that ask for it. Never for a real save.
//   node travelled.mjs <account folder to copy> <new account folder>
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const [from, to] = process.argv.slice(2).map(p => p?.replace(/\\/g, '/'));
if (!from || !to || !from.includes('/unity/out/') || !to.includes('/unity/out/')) { console.log('MISSING: two folders under unity/out'); process.exit(1); }
if (!existsSync(from + '/slot0.json')) { console.log('MISSING the account ' + from); process.exit(1); }
const s = JSON.parse(readFileSync(from + '/slot0.json', 'utf8'));
s.data.map.visited = [...new Set([...s.data.map.visited, ...'azureFoothills willowmere blackwindMarsh redDust emberWastes frostpeak kunlun mirageSands leviathanCoast soulValley venomJungle thousandIsles ghostlightFens fallenBattlefield cloudpiercer southernWilds'.split(' ')])];
mkdirSync(to, { recursive: true }); writeFileSync(to + '/slot0.json', JSON.stringify(s)); writeFileSync(to + '/THROWAWAY.txt', 'a test cultivator, made by travelled.mjs\n');
console.log(to + ': ' + s.data.map.visited.length + ' lands');

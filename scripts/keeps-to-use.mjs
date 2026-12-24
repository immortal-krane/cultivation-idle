#!/usr/bin/env node
// Which keepsakes do nothing yet but be looked at: every `keep` of an activity without a `use` (src/steam/tasks/types.ts, KeepUse).
// The owner wants each of them to do something. It reads the drafts of all lands and changes nothing.
//
//   node scripts/keeps-to-use.mjs             all lands
//   node scripts/keeps-to-use.mjs redDust     one land
import { readDrafts } from './ship-spots.mjs';

const only = process.argv.slice(2);
const [drafts, , { idle }] = await readDrafts(['src/steam/spots/list.ts', 'src/steam/tasks/keeps.ts']);
let left = 0, all = 0;
for (const d of drafts.filter((x) => !only.length || only.includes(x.land))) {
  if (d.broken.length) console.log(`${d.land}: ${d.broken.map((x) => x.split('\n')[0]).join('; ')}`);
  const kept = d.tasks.filter((t) => t.keep), none = d.tasks.flatMap((t) => idle(t).map((k) => `  ${t.id}: ${k}`));
  all += kept.length; left += none.length;
  console.log(`${d.land}: ${kept.length} activities leave a keepsake, ${none.length} keepsakes without a use${none.length ? `\n${none.join('\n')}` : ''}`);
}
console.log(`${left} keepsakes without a use, of ${all} activities that leave one.`);
process.exit(0);

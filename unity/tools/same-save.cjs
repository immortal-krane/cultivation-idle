// After the check nextlife, once the game has closed: is the save the one it was, byte for byte?
//   node unity/tools/same-save.cjs <the account folder as made> <the account folder as played>
// It only reads. 0: the same. 1: not. 2: asked wrongly.
const fs = require('fs'), path = require('path'); const [, , made, played] = process.argv;
if (!made || !played || path.resolve(made) === path.resolve(played)) { console.log('two folders: the account as made, and the copy the game played on'); process.exit(2); }
const slots = (d) => fs.readdirSync(d).filter((f) => f.startsWith('slot')).sort(); const a = slots(made), b = slots(played); let bad = 0; if (!a.length) { console.log('no save in ' + made); process.exit(2); }
for (const f of b) if (!a.includes(f)) { bad++; console.log('FAIL ' + f + ' was not there before: something was written'); }
for (const f of a) { const same = b.includes(f) && fs.readFileSync(path.join(made, f)).equals(fs.readFileSync(path.join(played, f))); if (!same) bad++; console.log((same ? 'PASS ' : 'FAIL ') + f + (same ? ' is the same, byte for byte' : ' is another, or gone')); }
process.exit(bad ? 1 : 0);

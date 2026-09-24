// window.confirm/alert/prompt can be suppressed by the browser, and a suppressed confirm() returns
// false forever: the button then silently does nothing. That is what broke the sect entrance exam.
// Irreversible actions use ConfirmButton (src/ui/components.tsx) instead.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BANNED = /\bwindow\.(confirm|alert|prompt)\s*\(/;
const hits = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.tsx?$/.test(full)) {
      readFileSync(full, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          // The explanation in components.tsx names them on purpose.
          if (BANNED.test(line) && !line.trimStart().startsWith('*') && !line.trimStart().startsWith('//')) {
            hits.push(`${full}:${i + 1}  ${line.trim().slice(0, 90)}`);
          }
        });
    }
  }
}
walk('src');

if (hits.length) {
  console.error('\nNative dialogs found. Use ConfirmButton instead:\n');
  for (const h of hits) console.error('  ' + h);
  process.exit(1);
}
console.log('NO_NATIVE_DIALOGS');

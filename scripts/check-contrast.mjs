// Checks every foreground/background pair the UI actually uses against WCAG 2.1 AA.
// Run with: npm run contrast
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const css = readFileSync(fileURLToPath(new URL('../src/index.css', import.meta.url)), 'utf8');
const vars = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,8});/g)].map((m) => [m[1], m[2]]));

const srgb = (hex) => {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
};
const luminance = (hex) =>
  srgb(hex)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// Foreground token, the backgrounds it appears on, and the minimum ratio it must clear.
// 4.5 for body text, 3 for large text (18px+ or 14px bold) and for UI component boundaries.
const BACKGROUNDS = ['bg', 'bg-2', 'panel', 'panel-2'];
const CHECKS = [
  ['text', BACKGROUNDS, 4.5],
  ['text-dim', BACKGROUNDS, 4.5],
  ['text-faint', BACKGROUNDS, 4.5],
  ['jade', BACKGROUNDS, 4.5],
  ['gold', BACKGROUNDS, 4.5],
  ['crimson', BACKGROUNDS, 4.5],
  ['warning', BACKGROUNDS, 4.5],
  ['violet', BACKGROUNDS, 4.5],
  ['azure', BACKGROUNDS, 4.5],
  // Decorative card edges use --border; anything interactive uses --border-strong, which must clear 3:1.
  ['border-strong', ['bg', 'bg-2', 'panel'], 3],
  // Button text sits on the button's own fill, not on a panel.
  ['text', ['jade-button'], 4.5],
  ['jade-dim', ['panel', 'bg-2'], 3],
];

let failed = 0;
const rows = [];
for (const [fg, bgs, min] of CHECKS) {
  for (const bg of bgs) {
    if (!vars[fg] || !vars[bg]) continue;
    const ratio = contrast(vars[fg], vars[bg]);
    const pass = ratio >= min;
    if (!pass) failed++;
    rows.push(`${pass ? 'PASS' : 'FAIL'}  ${fg.padEnd(10)} on ${bg.padEnd(8)} ${ratio.toFixed(2)}:1 (min ${min})`);
  }
}
// ── Colours that live in the data rather than in the stylesheet ──────────────
//
// Everything above reads CSS custom properties, which meant that every colour written into a .ts
// file — sect alignments, rival relations, companion affinity, the almanac's verdicts — was never
// looked at by this script. The Demonic red shipped at 4.15:1 against a panel, and it took axe on
// a page the accessibility walk was not visiting to find it. So this reads the source too.
const SRC = fileURLToPath(new URL('../src', import.meta.url));
const SURFACES = ['bg', 'bg-2', 'panel', 'panel-2'].filter((k) => vars[k]);

function sources(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sources(full));
    else if (/\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name)) out.push(full);
  }
  return out;
}

const dataColours = new Map();
for (const file of sources(SRC)) {
  // `color: '#rrggbb'` is the shape every one of these takes: a value destined to be text.
  for (const m of readFileSync(file, 'utf8').matchAll(/\bcolor: '(#[0-9a-fA-F]{6})'/g)) {
    if (!dataColours.has(m[1])) dataColours.set(m[1], relative(SRC, file));
  }
}

const dataRows = [];
for (const [hex, where] of dataColours) {
  const worst = Math.min(...SURFACES.map((bg) => contrast(hex, vars[bg])));
  const pass = worst >= 4.5;
  if (!pass) failed++;
  dataRows.push(`${pass ? 'PASS' : 'FAIL'}  ${hex} worst surface ${worst.toFixed(2)}:1 (min 4.5)  ${where}`);
}

console.log(rows.join('\n'));
console.log(`\n${dataColours.size} colour(s) defined in source:`);
console.log(dataRows.sort().join('\n'));
console.log(failed ? `\n${failed} pair(s) below WCAG AA.` : '\nAll pairs meet WCAG AA.');
process.exit(failed ? 1 : 0);

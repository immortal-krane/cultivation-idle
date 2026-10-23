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
const BACKGROUNDS = ['bg', 'bg-2', 'panel', 'panel-2', 'panel-hover'];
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
const SURFACES = ['bg', 'bg-2', 'panel', 'panel-2', 'panel-hover'].filter((k) => vars[k]);

function sources(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    // Not src/world3d: its `color:` values are the materials of 3D meshes (ink outlines, robes,
    // roofs), never text. The walking mode's text is its heads-up display, styled with the same
    // CSS variables as the rest of the game and audited by e2e/walk.spec.ts.
    if (entry.isDirectory() && entry.name === 'world3d') continue;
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
// And every colour in the palette, which is where all of them live now. The palette writes them as
// bare strings in arrays and objects (`'#9aa39f', // plain`), which the pattern above never matched:
// for a while after the palette was introduced, this script checked no data colour at all and said
// so in one quiet line — "0 colour(s) defined in source" — while reporting success. A tag in the
// Fire colour on a hovered card was below AA the whole time.
const PALETTE = join(SRC, 'data', 'palette.ts');
const paletteHex = [...readFileSync(PALETTE, 'utf8').matchAll(/'(#[0-9a-fA-F]{6})'/g)].map((m) => m[1]);
if (paletteHex.length < 10) {
  console.log(`FAIL  read only ${paletteHex.length} colours from palette.ts — the check would be looking at nothing`);
  failed++;
}
for (const hex of paletteHex) if (!dataColours.has(hex)) dataColours.set(hex, relative(SRC, PALETTE));

const dataRows = [];
for (const [hex, where] of dataColours) {
  const worst = Math.min(...SURFACES.map((bg) => contrast(hex, vars[bg])));
  const pass = worst >= 4.5;
  if (!pass) failed++;
  dataRows.push(`${pass ? 'PASS' : 'FAIL'}  ${hex} worst surface ${worst.toFixed(2)}:1 (min 4.5)  ${where}`);
}

// ── Ink on paper ──────────────────────────────────────────────────────────────
//
// Inside .on-paper (src/ui/layout.css) the text tokens are redefined as inks, to be read on the
// parchment. They are checked against the parchment's own colour and against the darkest tone of
// the painted parchment tile, which is what an unlucky line of text actually sits on.
const layoutCss = readFileSync(fileURLToPath(new URL('../src/ui/layout.css', import.meta.url)), 'utf8');
const paperBlock = layoutCss.match(/\.on-paper \{([^}]*)\}/)?.[1] ?? '';
const inks = [...paperBlock.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6});/g)];
// #d8c29e: the darkest 1% of art/ui/parchment.png, measured; only stray fibres are darker.
const PAPERS = { parchment: vars.parchment, 'parchment, darkest tone': '#d8c29e' };
if (inks.length < 6) {
  rows.push(`FAIL  read only ${inks.length} inks from .on-paper — the check would be looking at nothing`);
  failed++;
}
for (const [, name, hex] of inks) {
  for (const [paper, bg] of Object.entries(PAPERS)) {
    const ratio = contrast(hex, bg);
    const pass = ratio >= 4.5;
    if (!pass) failed++;
    rows.push(`${pass ? 'PASS' : 'FAIL'}  on paper: ${name.padEnd(10)} on ${paper} ${ratio.toFixed(2)}:1 (min 4.5)`);
  }
}

// ── The themes, and the accent on each ──────────────────────────────────────────
//
// src/themes.css redefines the grounds, edges and text for each theme a player can pick, and the
// accent on top of any of them. Every pair above, and every data colour, is checked again for every
// theme with every accent: one that passes on the default and fails on Cinnabar is still a failure.
const themesCss = readFileSync(fileURLToPath(new URL('../src/themes.css', import.meta.url)), 'utf8');
const blocks = { theme: {}, accent: {} };
for (const m of themesCss.matchAll(/:root\[data-(theme|accent)='([\w-]+)'\][^{]*\{([^}]*)\}/g)) {
  // Merged, not replaced: a theme can be written in more than one block (its colours, its wash).
  blocks[m[1]][m[2]] = { ...(blocks[m[1]][m[2]] ?? {}), ...Object.fromEntries([...m[3].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,8});/g)].map((x) => [x[1], x[2]])) };
}
const themeIds = Object.keys(blocks.theme);
const accentIds = Object.keys(blocks.accent);
if (themeIds.length < 4 || accentIds.length < 4) {
  rows.push(`FAIL  read only ${themeIds.length} themes and ${accentIds.length} accents from themes.css — the check would be looking at nothing`);
  failed++;
}
let combos = 0;
for (const theme of ['default', ...themeIds]) {
  for (const accent of ['its own', ...accentIds]) {
    const v = { ...vars, ...(blocks.theme[theme] ?? {}), ...(blocks.accent[accent] ?? {}) };
    combos++;
    for (const [fg, bgs, min] of CHECKS) {
      for (const bg of bgs) {
        if (!v[fg] || !v[bg]) continue;
        const ratio = contrast(v[fg], v[bg]);
        if (ratio < min) {
          failed++;
          rows.push(`FAIL  theme ${theme}, accent ${accent}: ${fg} on ${bg} ${ratio.toFixed(2)}:1 (min ${min})`);
        }
      }
    }
    for (const [hex, where] of dataColours) {
      const worst = Math.min(...SURFACES.map((bg) => contrast(hex, v[bg])));
      if (worst < 4.5) {
        failed++;
        rows.push(`FAIL  theme ${theme}, accent ${accent}: ${hex} worst surface ${worst.toFixed(2)}:1 (min 4.5)  ${where}`);
      }
    }
  }
}
rows.push(`Checked ${combos} theme and accent combinations (${themeIds.join(', ')}; ${accentIds.join(', ')}).`);

console.log(rows.join('\n'));
console.log(`\n${dataColours.size} colour(s) defined in source:`);
console.log(dataRows.sort().join('\n'));
console.log(failed ? `\n${failed} pair(s) below WCAG AA.` : '\nAll pairs meet WCAG AA.');
process.exit(failed ? 1 : 0);

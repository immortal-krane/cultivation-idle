// Cuts the brush face down to the characters the game actually writes.
//
//   npm run fonts
//
// Ma Shan Zheng covers every Chinese character in common use, which makes it about 5 MB; the game
// writes a few dozen (src/ui/han.ts, and the handful of names in the data). This finds every Chinese
// character in src/, takes each one's glyph out of the @fontsource/ma-shan-zheng files, and writes
// one small font with only those: src/assets/fonts/ma-shan-zheng.woff2, plus the list of what it
// holds (ma-shan-zheng.json), which src/ui/han.test.ts checks the source against.
//
// The Latin faces (Cinzel, Alegreya Sans) need none of this: their Latin files are already small
// and are imported straight from their packages in src/fonts.css.
//
// Needs Python with fonttools and brotli (`pip install fonttools brotli`), the same as docs/SPEC.md ("Fonts").
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const PKG = repo('node_modules/@fontsource/ma-shan-zheng');
const OUT = repo('src/assets/fonts');

/** Every CJK ideograph written anywhere in the source, sorted. */
export function hanInSource(dir = repo('src')) {
  const found = new Set();
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(tsx?|css)$/.test(f)) for (const c of readFileSync(p, 'utf8').match(/[一-鿿]/g) ?? []) found.add(c);
    }
  };
  walk(dir);
  return [...found].sort();
}

/** The package's chunks: which file holds which code points. */
function chunks() {
  const css = readFileSync(join(PKG, '400.css'), 'utf8');
  return [...css.matchAll(/url\(\.\/files\/([\w-]+\.woff2)\)[^;]*;\s*unicode-range:\s*([^;]+);/g)].map(([, file, ranges]) => ({
    file,
    ranges: ranges.split(',').map((r) => {
      const [a, b] = r.trim().replace(/^U\+/i, '').split('-');
      return [parseInt(a, 16), parseInt(b ?? a, 16)];
    }),
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const chars = hanInSource();
  const all = chunks();
  const byFile = new Map();
  const missing = [];
  for (const c of chars) {
    const cp = c.codePointAt(0);
    const hit = all.find((k) => k.ranges.some(([a, b]) => cp >= a && cp <= b));
    if (!hit) missing.push(c);
    else byFile.set(hit.file, (byFile.get(hit.file) ?? '') + c);
  }
  if (missing.length) console.log(`build-fonts: Ma Shan Zheng has no ${missing.join('')}; those fall back to the system face.`);

  mkdirSync(OUT, { recursive: true });
  const jobs = [...byFile].map(([file, text]) => ({ path: join(PKG, 'files', file), text }));
  const py = `
import json, sys, io
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
jobs, out = json.loads(sys.argv[1]), sys.argv[2]
parts = []
for i, job in enumerate(jobs):
    font = TTFont(job['path'])
    opts = subset.Options()
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    s = subset.Subsetter(opts)
    s.populate(text=job['text'])
    s.subset(font)
    font.flavor = None
    tmp = out + f'.part{i}.ttf'
    font.save(tmp)
    parts.append(tmp)
merged = Merger().merge(parts) if len(parts) > 1 else TTFont(parts[0])
merged.flavor = 'woff2'
merged.save(out)
import os
for p in parts: os.remove(p)
`;
  const dest = join(OUT, 'ma-shan-zheng.woff2');
  execFileSync('python', ['-c', py, JSON.stringify(jobs), dest], { stdio: 'inherit' });
  const kept = chars.filter((c) => !missing.includes(c)).join('');
  writeFileSync(join(OUT, 'ma-shan-zheng.json'), JSON.stringify({ note: 'Written by npm run fonts. The characters the cut brush face holds.', chars: kept }, null, 2) + '\n');
  console.log(`build-fonts: ${kept.length} characters from ${jobs.length} chunks -> ${(statSync(dest).size / 1024).toFixed(1)} KB`);
}

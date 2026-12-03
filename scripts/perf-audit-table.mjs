// Writes docs/PERF_AUDIT.md from what the performance audit measured (playwright.audit.config.ts):
// docs/perf-audit/baseline and docs/perf-audit/after, side by side. Run it after both exist:
//
//   node scripts/perf-audit-table.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const DIR = 'docs/perf-audit';
const read = (label, file) => (existsSync(`${DIR}/${label}/${file}`) ? JSON.parse(readFileSync(`${DIR}/${label}/${file}`, 'utf8')) : null);
const ms = (n) => (n === null || n === undefined ? '—' : n >= 10_000 ? `${(n / 1000).toFixed(1)} s` : `${Math.round(n)} ms`);
const pair = (a, b, f = ms) => `${f(a)} → ${f(b)}`;

const out = ['# Performance Audit', '', '> **Generated file.** Produced by `node scripts/perf-audit-table.mjs` from docs/perf-audit/. Do not edit by hand.', ''];

const env = read('after', 'routes-shot.json')?.env ?? read('baseline', 'routes-shot.json')?.env;
const card = Object.values(read('baseline', 'walk.json')?.regions ?? {})[0]?.drawing?.card ?? '';
out.push(
  `Measured on: ${card.replace(/^ANGLE \(|, D3D11\)$/g, '')}; ${env?.cores} threads, ${env?.memoryGb} GB; ${env?.userAgent?.match(/Chrome\/[\d.]+/)?.[0]}, a real window (not headless); viewport ${env?.viewport}, device pixel ratio ${env?.devicePixelRatio}, browser zoom 100%. A production build served locally, so the network is not in these numbers.`,
  '',
  'Each cell is **before → after**. Before is the game as it was on 2026-12-03 (`a73a14e`).',
  '',
  '- **Answered**: from the click to the first change painted on screen. The target is 100 ms.',
  '- **Usable**: the new page’s controls are there.',
  '- **Finished**: nothing more is loading, decoding or blocking the page.',
  '- **Blocked**: time the page could not respond at all while that happened (tasks over 50 ms).',
  '- **Cold** is the first time in a fresh browser; **again** is the second.',
  '',
  '## What it found',
  '',
  '- **Slow clicks**: one page. A very full Storage Ring redrew every slot ten times a second, and its "Better than what you wear" list tried on every piece of gear in the ring during the click. The slots are now kept between ticks, the first 240 are drawn at once, and the gear list tries the best grade of each piece after the page is drawn. On the maxed save the first open is now about 120 ms (just over the 100 ms target) and 45 ms after that; it no longer stutters while open.',
  '- **Entering the walk** the first time: the ground is drawn and the figure answers after 1 to 2 seconds; then the region’s 44 to 64 models arrive and the picture stutters until they are all in. Every figure’s ink outline compiled a shader of its own as it arrived (about fifty of them). They now share one: 128 shader programs became 82 in Azure Foothills, the stutter frames 34 became 27, and it settles in about 6.2 to 6.7 seconds instead of 7.5. Still a miss: see "The first walk, in pieces".',
  '- **Alchemy’s first opening on the maxed save** is still about 200 ms. A profile of the press shows the time is the page’s first layout (235 ms in an unminified build), not the game’s own code. Its ingredient list no longer builds a number formatter per row, which measured no gain by itself.',
  '- **Launch** is a 4 MB script; the first paint comes at about half a second on a local server.',
  '- **Soft 3D**: the ink outlines were drawn at half the screen’s size (960x540 on a 1080p screen) and nothing smooths edges. The outlines are now drawn at the screen’s own size on a desktop; phones and the lighter path keep half size. Edges are still stepped: the card’s own smoothing costs about 6 ms a frame on this machine, so it stays off.',
  '- **Soft 2D**: nothing is stretched at 100% scaling. On a screen scaled to 150% seven paintings are stretched: the Cultivation backdrop 1.58 times (it would want 2430 pixels across) and six page banners 1.34 times (2054 across). Their masters in art/headers are themselves 1536x1024, so there is no larger picture to ship: it needs new paintings, and only those seven.',
  '- Medians of 7 ms against 14 ms in the walk table are the screen’s 144 Hz rhythm (one frame or two), not a change in the game.',
  '- A phone-sized window (390x844 at 3x) could not be driven by this harness; the lighter path needs a real phone.',
  '',
);

for (const [save, title] of [['shot', 'A lived-in save (Spirit Severing, an ordinary storage ring)'], ['dev', 'A maxed save (the last realm, 14,700 things on the Storage Ring page)']]) {
  const b = read('baseline', `routes-${save}.json`);
  const a = read('after', `routes-${save}.json`);
  if (!b) continue;
  out.push(`## Clicks: ${title}`, '', '| What was pressed | | Answered | Usable | Finished | Blocked |', '|---|---|---|---|---|---|');
  const seen = {};
  const key = (r) => r.label.replace(/ \(first paint.*$/, '');
  const afterRows = {};
  for (const r of a?.rows ?? []) (afterRows[key(r)] ??= []).push(r);
  for (const r of b.rows) {
    const k = key(r);
    const n = (seen[k] = (seen[k] ?? 0) + 1);
    const x = afterRows[k]?.[n - 1];
    const slow = x ? x.ack > 100 : r.ack > 100;
    out.push(`| ${k}${slow ? ' **(misses 100 ms)**' : ''} | ${r.cache ?? (n === 1 ? 'cold' : 'again')} | ${pair(r.ack, x?.ack)} | ${pair(r.usable, x?.usable)} | ${pair(r.finished, x?.finished)} | ${pair(r.longTaskMs, x?.longTaskMs)} |`);
  }
  out.push('');
}

const sb = read('baseline', 'scan-dev.json');
const sa = read('after', 'scan-dev.json');
if (sb) {
  const rows = (d) => (Array.isArray(d) ? d : d.pages ?? d.rows ?? Object.values(d));
  const after = Object.fromEntries(rows(sa ?? []).map((r) => [r.page, r]));
  out.push('## Every page on the maxed save: opened, then left open', '', 'Only the pages that miss a target before or after. "Idle" is the page sitting open for 2.5 seconds: the worst frame, and frames over 50 ms.', '', '| Page | Answered | Idle worst frame | Idle frames over 50 ms | Things on the page |', '|---|---|---|---|---|');
  let listed = 0;
  for (const r of rows(sb)) {
    const x = after[r.page];
    if (!(r.ack > 100 || r.idleOver50 > 0 || (x && (x.ack > 100 || x.idleOver50 > 0)))) continue;
    listed++;
    out.push(`| ${r.page} | ${pair(r.ack, x?.ack)} | ${pair(r.idleWorst, x?.idleWorst)} | ${r.idleOver50} → ${x?.idleOver50 ?? '—'} | ${r.dom} → ${x?.dom ?? '—'} |`);
  }
  out.push('', `${rows(sb).length} pages opened; ${rows(sb).length - listed} of them answer inside 100 ms and hold a steady frame both times.`, '');
}

const wb = read('baseline', 'walk.json');
const wa = read('after', 'walk.json');
if (wb) {
  out.push('## The 3D walk: frame times', '', 'The frame cap is on (what the screen shows). Median, 95th percentile and worst frame in milliseconds, and frames over 50 ms. The budget is 16.7 ms.', '', '| Region | Doing | Median | p95 | Worst | Over 50 ms |', '|---|---|---|---|---|---|');
  for (const [k, r] of Object.entries(wb.regions)) {
    const x = wa?.regions?.[k];
    for (const [phase, name] of [['arriving', 'the first 8 seconds'], ['still', 'standing'], ['turning', 'turning'], ['moving', 'walking']]) {
      const p = r[phase];
      const q = x?.[phase];
      if (!p) continue;
      out.push(`| ${k.replace(/@.*/, '')} | ${name} | ${p.median} → ${q?.median ?? '—'} | ${p.p95} → ${q?.p95 ?? '—'} | ${p.worst} → ${q?.worst ?? '—'} | ${p.over50} → ${q?.over50 ?? '—'} |`);
    }
  }
  const d = Object.values(wb.regions)[0].drawing;
  const e = Object.values(wa?.regions ?? {})[0]?.drawing;
  out.push(
    '',
    '### What the 3D canvas draws at',
    '',
    `- Canvas on the page: ${d.cssSize}. Drawing buffer: ${d.buffer}. Render scale ${d.renderScale}, pixel ratio ${d.renderPixelRatio} (the walk caps it at 1.5 on a desktop, 2 on a phone, 1 on the lighter path).`,
    `- Edge smoothing from the graphics card: ${d.antialias ? 'on' : 'off'} (${d.samples} samples)${e ? `, after: ${e.antialias ? 'on' : 'off'}` : ''}. Shadows ${d.shadows ? 'on' : 'off'}. Texture filtering up to ${d.maxAnisotropy}× offered by the card.`,
    `- In Azure Foothills: ${d.geometries} shapes, ${d.textures} textures, ${d.programs} shader programs.`,
    '',
    '### Memory over repeated visits',
    '',
    '| Region | Before the first visit | After visits 1 to 4 (MB) |',
    '|---|---|---|',
  );
  for (const [k, r] of Object.entries(wb.regions)) out.push(`| ${k.replace(/@.*/, '')} | ${r.heapBeforeMb} MB | ${(r.leftBehindAfterEachVisit ?? []).map((v) => v.heapMb).join(', ')} |`);
  out.push('', 'It does not climb visit on visit: what is kept is the cache of models and textures, and it shrinks as the browser collects.', '');
}

const eb = read('entry-before', 'entry-azureFoothills.json');
const ea = read('entry-after', 'entry-azureFoothills.json');
if (eb && ea) {
  const sec = (n) => (n === null || n === undefined ? '—' : `${(n / 1000).toFixed(1)} s`);
  out.push(
    '## The first walk, in pieces',
    '',
    'A fresh browser with nothing cached, from the press on "Walk". **Canvas**: the 3D view is on the page. **Control**: the ground is drawn and the figure answers. **Settled**: the last frame over 50 ms. **Blocked**: time the page could not respond. Served from this machine, so the 17 to 23 MB of models arrive in a second or two; over a real network they are the longer wait.',
    '',
    '### Azure Foothills, before and after the shared outline shader (the same readable build both times)',
    '',
    '| | Canvas | Control | Settled | Frames over 50 ms | Blocked | Shader programs | Time compiling shaders |',
    '|---|---|---|---|---|---|---|---|',
  );
  const compile = (e) => `${e.processor.find((l) => /onFirstUse/.test(l))?.trim().split(' ms')[0] ?? '—'} ms`;
  out.push(`| Before | ${ms(eb.canvasMs)} | ${sec(eb.controlMs)} | ${sec(eb.settledMs)} | ${eb.framesOver50} | ${sec(eb.blockedMs)} | ${eb.programsAtEnd} | ${compile(eb)} |`);
  out.push(`| After | ${ms(ea.canvasMs)} | ${sec(ea.controlMs)} | ${sec(ea.settledMs)} | ${ea.framesOver50} | ${sec(ea.blockedMs)} | ${ea.programsAtEnd} | ${compile(ea)} |`);
  out.push('', '### As it is now, three regions (the build players get)', '', '| Region | Canvas | Control | Settled | Frames over 50 ms | Blocked | Models | Last file arrived |', '|---|---|---|---|---|---|---|---|');
  for (const r of ['azureFoothills', 'blackwindMarsh', 'frostpeak']) {
    const e = read('after', `entry-${r}.json`);
    if (e) out.push(`| ${r} | ${ms(e.canvasMs)} | ${sec(e.controlMs)} | ${sec(e.settledMs)} | ${e.framesOver50} | ${sec(e.blockedMs)} | ${e.network.models.files} files, ${(e.network.models.kb / 1024).toFixed(1)} MB | ${sec(e.network.lastArrivedMs)} |`);
  }
  out.push(
    '',
    'Where the first seven seconds go in Azure Foothills (the processor’s time, readable build, after):',
    '',
    '- Before the first frame (about 1.8 s): laying out the ground and paths, and compiling the first 29 shaders.',
    '- After it: each model as it arrives is unpacked, repainted in the region’s colours, given its outline, and its shaders compiled. The stutters are these, one model at a time.',
    '',
    '```',
    ...ea.processor.slice(0, 14),
    '```',
    '',
    'Next, in order of what they would buy: warm each model’s shaders off screen before showing it; do the repainting and outlining a model at a time between frames; begin the downloads at the press instead of after the ground is laid.',
    '',
  );
}

const ab = [['ab-half', 'Ink lines at half size (as it was)'], ['ab-full', 'Ink lines at the screen’s own size (as it is now)'], ['ab-full-msaa', 'And the card’s edge smoothing (MSAA ×4)'], ['ab-half2', 'Half size, measured again'], ['ab-full2', 'Full size, measured again']];
if (read('ab-half', 'walk.json')) {
  out.push('## What sharper drawing costs', '', 'Azure Foothills with the frame cap off, so the cost of a frame shows. Median / p95 in milliseconds. The two repeats show how much one run differs from the next on this machine: more than the ink does.', '', '| Drawing | Standing | Turning | Walking |', '|---|---|---|---|');
  for (const [label, name] of ab) {
    const r = Object.values(read(label, 'walk.json')?.regions ?? {})[0];
    if (!r) continue;
    out.push(`| ${name} | ${r.still.median} / ${r.still.p95} | ${r.turning.median} / ${r.turning.p95} | ${r.moving.median} / ${r.moving.p95} |`);
  }
  out.push('');
}

for (const [label, title] of [['baseline', 'at 100% scaling (before)'], ['after', 'at 100% scaling (after)']]) {
  const im = read(label, 'images-dpr1.json');
  if (!im) continue;
  const n = Object.values(im.stretchedImages).flat().length;
  out.push(`## 2D pictures ${title}`, '', `${Object.keys(im.stretchedImages).length} pages checked: ${n} picture${n === 1 ? '' : 's'} shown larger than its own pixels. Fonts loaded: ${[...new Set(im.fonts.loaded.map((f) => f.replace(/ \d+$/, '')))].join(', ')}. No blur filters and no scaling transforms on text.`, '');
}
const im15 = read('after', 'images-dpr1.5.json');
if (im15) {
  const all = Object.entries(im15.stretchedImages).flatMap(([page, list]) => list.map((x) => ({ page, ...x })));
  out.push('## 2D pictures on a screen scaled to 150%', '', all.length ? '| Page | Picture | Its own size | Shown at (device pixels) | Stretched |\n|---|---|---|---|---|' : 'No picture is shown larger than its own pixels.');
  for (const x of all.slice(0, 30)) out.push(`| ${x.page} | ${String(x.src ?? x.name ?? '').split('/').pop()} | ${x.natural ?? `${x.naturalWidth}x${x.naturalHeight}`} | ${x.shown ?? `${x.width}x${x.height}`} | ${x.stretch ?? x.ratio ?? ''} |`);
  out.push('');
}

writeFileSync('docs/PERF_AUDIT.md', out.join('\n'));
console.log('wrote docs/PERF_AUDIT.md', out.length, 'lines');

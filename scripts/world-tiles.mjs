#!/usr/bin/env node
// Which land builds which square of the walked world, written where a checker can read it (shared/world/land-tiles.json).
// The Unity builder shares the ground out among the lands in 256 m squares (Assets/Editor/Lands.cs, Share): a land builds only
// its own squares, and a place's id carries the land that builds it. This repeats that sharing from the rough heights, which
// are not in git, so it is run by hand when the ground or mortal.json changes:
//
//   node scripts/world-tiles.mjs <repo with the built ground>
//
// Written as runs: for each land, [row, first, last], where a place at east E and north N stands in row floor(-N / 256) and
// column floor(-E / 256).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIZE = 256;
/** The Foothills are the first land of the list; their square is theirs whatever the ground says. */
const FOOTHILLS = 0;

/** The land of every square, as Lands.Share decides it: the most of its ground wins, and a square of nobody's follows its neighbours. */
export function shareGround(heights, mortal) {
  const W = heights.readInt32LE(0), H = heights.readInt32LE(4), step = heights.readFloatLE(8), ox = heights.readFloatLE(12), oy = heights.readFloatLE(16), n = W * H;
  const height = (k) => heights.readFloatLE(20 + 4 * k), flags = heights.subarray(20 + 4 * n, 20 + 5 * n), region = heights.subarray(20 + 6 * n, 20 + 7 * n);
  const ids = mortal.regions.map((r) => r.id), box = mortal.foothillsBox, per = Math.round(SIZE / step);
  const own = new Map(), lost = new Map(), key = (a, q) => `${a},${q}`;
  for (let q = Math.floor((-oy * step) / SIZE); q < Math.ceil(((H - 1 - oy) * step) / SIZE); q++) {
    for (let a = Math.floor(((ox - (W - 1)) * step) / SIZE); a < Math.ceil((ox * step) / SIZE); a++) {
      const e = -(a + 0.5) * SIZE, no = -(q + 0.5) * SIZE;
      if (e > box[0] && e < box[1] && no < box[2] && no > -box[3]) { own.set(key(a, q), FOOTHILLS); continue; }
      if (a * SIZE < (ox - (W - 1)) * step || (a + 1) * SIZE > ox * step || q * SIZE < -oy * step || (q + 1) * SIZE > (H - 1 - oy) * step) continue;
      const count = ids.map(() => 0), i1 = Math.round(ox - (a * SIZE) / step), j0 = Math.round(oy + (q * SIZE) / step);
      let land = 0;
      for (let j = j0; j <= j0 + per; j++) for (let i = i1 - per; i <= i1; i++) {
        const k = Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i));
        if (height(k) < 0 && !(flags[k] & 3)) continue;
        land++;
        if (region[k] !== FOOTHILLS) count[region[k]]++;
      }
      if (!land) continue;
      const most = Math.max(...count);
      if (most > 0) own.set(key(a, q), count.indexOf(most)); else lost.set(key(a, q), [a, q]);
    }
  }
  for (let t = 0; t < 8 && lost.size; t++) {
    const given = [];
    for (const [k, [a, q]] of lost) for (const [da, dq] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
      const o = own.get(key(a + da, q + dq));
      if (o !== undefined && o !== FOOTHILLS) { given.push([k, o]); break; }
    }
    for (const [k, o] of given) { own.set(k, o); lost.delete(k); }
  }
  const lands = Object.fromEntries(ids.map((id) => [id, []]));
  const cells = [...own].map(([k, o]) => [...k.split(',').map(Number), o]).sort((x, y) => x[1] - y[1] || x[0] - y[0]);
  for (const [a, q, o] of cells) {
    const runs = lands[ids[o]], last = runs[runs.length - 1];
    if (last && last[0] === q && last[2] === a - 1) last[2] = a; else runs.push([q, a, a]);
  }
  return { size: SIZE, tiles: own.size, lands };
}

/** "land" for a place at east e and north n, or null where nothing is built. */
export function landAt(tiles, e, n) {
  const a = Math.floor(-e / tiles.size), q = Math.floor(-n / tiles.size);
  for (const [land, runs] of Object.entries(tiles.lands)) if (runs.some(([row, from, to]) => row === q && a >= from && a <= to)) return land;
  return null;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const from = process.argv[2] ? resolve(process.argv[2]) : ROOT;
  const world = join(from, 'unity/AscendantDaoSteam/Assets/World');
  const out = shareGround(readFileSync(join(world, 'Built/Rough/heights.bytes')), JSON.parse(readFileSync(join(world, 'mortal.json'), 'utf8')));
  const lands = Object.entries(out.lands).map(([id, runs]) => `    ${JSON.stringify(id)}: ${JSON.stringify(runs)}`).join(',\n');
  writeFileSync(join(ROOT, 'shared/world/land-tiles.json'), `{\n  "about": "Which land builds which 256 m square: [row, first, last], row = floor(-north / 256), column = floor(-east / 256). Written by scripts/world-tiles.mjs.",\n  "size": ${out.size},\n  "tiles": ${out.tiles},\n  "lands": {\n${lands}\n  }\n}\n`);
  console.log(`world-tiles: ${out.tiles} squares, ${Object.keys(out.lands).length} lands`);
}

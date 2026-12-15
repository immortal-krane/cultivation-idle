// The mortal lands checked for broken things (docs/LANDS-AUDIT-PLAN.md, step 1). `npm run lands` builds
// each of the sixteen lands without a screen and compares what is drawn with what stops you: a wall you
// walk through, open ground that stops you, a place nobody can reach, a piece in the air or the water,
// something standing in a lane. It changes nothing in the game and writes docs/lands-audit/: findings.json
// and a report for each land. Skipped in the normal test run, as the balance report is.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { describe, expect, it } from 'vitest';
import { REGIONS } from '../src/data/combat';
import { REGION_MAP } from '../src/data/map';
import { afloat, buildingModelName, eavesOf, fitBuilding, type Box } from '../src/world3d/buildingModels';
import { buildSite } from '../src/world3d/architecture';
import { BODY_RADIUS, inside, type Solid } from '../src/world3d/controller';
import { peopleFor } from '../src/world3d/people';
import { siteFor, standing, type Piece, type Site } from '../src/world3d/site';
import { alongSegment, heightAt, WALK_RADIUS } from '../src/world3d/terrain';
import { OUTSKIRTS } from '../src/world3d/townPlan';
import { standHeight } from '../src/world3d/walker';

const RUN = import.meta.env.MODE === 'lands';
const MODELS = 'src/assets/models/buildings';
/** What a body meets, knee to chest, in metres over the ground: eaves over your head are no wall. */
const BAND = [0.5, 1.2] as const;
/** A model this far past what stops you is a wall you walk into, not a sleeve brushing it. */
const DEEP = 1;
/** Open on purpose (site.ts, OPEN_PROPS, and what you walk over): you go under, over or between these. */
const OPEN = /^(leviathan(Ribs|Tail)|soulCrack|ropeBridge|steppingStones|bridgehead|giantHelm|emberBridge|lanternBridge|skyBridge|starArray|fieldPlot|memorialArch|moonGate|boat)/;
/** Made to stand in water, a wheel's frame and a sluice among them, or drowned on the map. */
const WET = /^(leviathan|seaStack|soulCrack|steppingStones|millFrame|sluiceGate|brokenPavilion|canopyTree|motherTree|boat|ferryBoat)/;
/** A stilt hut's deck stands 2.4 m up its posts (site.ts): in less water than this it is dry. */
const STILT_DECK = 2;
/** Thin blades driven into the ground and vines hung in a gateway: you go between them. */
const BRUSHED = new Set(['swordGrave', 'swordCliff', 'vineEatenGate']);
/** Drawn by code and walked over, on purpose: the ground's own paving, and decks and steps. */
const UNDERFOOT = new Set(['paving', 'kerb', 'stairs', 'terraceStair', 'footbridge', 'bridge', 'pier', 'array', 'crater', 'pool']);
const wetOnTheMap = new Set(Object.values(OUTSKIRTS).flatMap((o) => o.buildings.filter((b) => b.inWater).map((b) => b.id)));
const CELL = 0.25;

interface Model { box: Box; tris: Float32Array }
export interface Finding { land: string; kind: string; what: string; x: number; z: number; size: number; note: string; /** Where to stand to see it: deepest in the wall, or where the empty ground stops you. */ at?: [number, number] }

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const loaded = new Map<string, Model>();
async function load(name: string): Promise<Model> {
  const hit = loaded.get(name);
  if (hit) return hit;
  await MeshoptDecoder.ready;
  io.registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.read(`${MODELS}/${name}.glb`);
  const out: number[] = [];
  // The near mesh only: its far copy is the same shape, lighter.
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh || /_far$/.test(mesh.getName()) || /_far$/.test(node.getName())) continue;
    const m = node.getWorldMatrix();
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION')!;
      const idx = prim.getIndices();
      const n = idx ? idx.getCount() : pos.getCount();
      const v = [0, 0, 0];
      for (let i = 0; i < n; i++) {
        pos.getElement(idx ? idx.getScalar(i) : i, v);
        out.push(m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]);
      }
    }
  }
  const box: Box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  for (let i = 0; i < out.length; i++) {
    box.min[i % 3] = Math.min(box.min[i % 3], out[i]);
    box.max[i % 3] = Math.max(box.max[i % 3], out[i]);
  }
  const model = { box, tris: new Float32Array(out) };
  loaded.set(name, model);
  return model;
}

/** Every bit of the model's skin as it stands in the land, no further apart than a third of a cell. */
function skin(model: Model, name: string, p: Piece, site: Site, each: (x: number, y: number, z: number) => void) {
  // A piece drawn by code is laid out at its own size already, about its own middle.
  const { scale, offset } = name ? fitBuilding(model.box, p, eavesOf(name)) : { scale: [1, 1, 1], offset: [0, 0, 0] };
  const sinks = name ? afloat(name) : null;
  const base = sinks === null ? p.y : site.land.waterLevel - sinks;
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  const t = model.tris;
  const at = (i: number) => {
    const x = t[i] * scale[0] + offset[0], y = t[i + 1] * scale[1] + offset[1], z = t[i + 2] * scale[2] + offset[2];
    return [p.x + x * c + z * s, base + y, p.z - x * s + z * c];
  };
  for (let i = 0; i < t.length; i += 9) {
    const a = at(i), b = at(i + 3), d = at(i + 6);
    const long = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), Math.hypot(d[0] - b[0], d[1] - b[1], d[2] - b[2]));
    const n = Math.max(1, Math.ceil(long / (CELL / 1.5)));
    for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) {
      const q = u / n, r = w / n, o = 1 - q - r;
      each(a[0] * o + b[0] * q + d[0] * r, a[1] * o + b[1] * q + d[1] * r, a[2] * o + b[2] * q + d[2] * r);
    }
  }
}

/** A piece with no model, as architecture.ts draws it, in its own frame. Null if it draws nothing. */
function drawnByCode(site: Site, p: Piece): Model | null {
  const bare = { ...p, x: 0, y: 0, z: 0, rot: 0 };
  const { body, glow } = buildSite({ ...site, land: { ...site.land, waterLevel: site.land.waterLevel - p.y }, pieces: [bare] });
  const out: number[] = [];
  for (const g of [body, glow]) {
    const pos = g?.getAttribute('position');
    if (!pos) continue;
    const idx = g!.getIndex();
    for (let i = 0; i < (idx ? idx.count : pos.count); i++) {
      const k = idx ? idx.getX(i) : i;
      out.push(pos.getX(k), pos.getY(k), pos.getZ(k));
    }
  }
  if (!out.length) return null;
  const box: Box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  out.forEach((v, i) => {
    box.min[i % 3] = Math.min(box.min[i % 3], v);
    box.max[i % 3] = Math.max(box.max[i % 3], v);
  });
  return { box, tris: new Float32Array(out) };
}

/** How far a point is outside a solid (0 in it). */
function outside(x: number, z: number, o: Solid): number {
  const dx = x - o.x, dz = z - o.z, c = Math.cos(o.rot), s = Math.sin(o.rot);
  return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - o.hw), Math.max(0, Math.abs(dx * s + dz * c) - o.hd));
}

const has = (n: string) => existsSync(`${MODELS}/${n}.glb`);
const called = (p: Piece, name: string | null) => `${name ?? p.kind}${p.label ? ` (${p.label})` : ''}${p.id ? ` [${p.id}]` : ''}`;

/** Every metre you can walk to from where you arrive. Water is waded; lava is not walked. */
function walked(site: Site) {
  const N = Math.ceil(WALK_RADIUS / 0.5), W = 2 * N + 1;
  const seen = new Uint8Array(W * W);
  const ok = (i: number, j: number) => {
    const x = i / 2, z = j / 2;
    return Math.hypot(x, z) <= WALK_RADIUS && !inside(x, z, site.solids) && (!site.land.lava || standHeight(site, x, z) >= site.land.waterLevel + 0.1);
  };
  const from = [Math.round(site.spawn.x * 2), Math.round(site.spawn.z * 2)];
  const queue = [from];
  seen[(from[0] + N) * W + from[1] + N] = 1;
  while (queue.length) {
    const [i, j] = queue.pop()!;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (i + a + N) * W + j + b + N;
      if (Math.abs(i + a) > N || Math.abs(j + b) > N || seen[k] || !ok(i + a, j + b)) continue;
      seen[k] = 1;
      queue.push([i + a, j + b]);
    }
  }
  return (x: number, z: number, near = 1.5) => {
    const c = Math.ceil(near * 2);
    for (let a = -c; a <= c; a++) for (let b = -c; b <= c; b++) {
      const i = Math.round(x * 2) + a, j = Math.round(z * 2) + b;
      if (Math.hypot(a, b) / 2 <= near + 0.5 && Math.abs(i) <= N && Math.abs(j) <= N && seen[(i + N) * W + j + N]) return true;
    }
    return false;
  };
}

/** The kinds of fault, the worst first, and what each means in the report. */
const KINDS: [string, string][] = [
  ['shut in', 'cannot be reached on foot'],
  ['in the water', 'its floor is under the water, or the lava; metres deep'],
  ['blocked way', 'something stands in the way; metres left to pass'],
  ['invisible wall', 'you stop in open ground; metres from where you stop to anything drawn, at its worst'],
  ['floating', 'part of its foot hangs clear of the ground; metres, at its worst'],
  ['sunk', 'buried in the ground; metres deep'],
  ['people', 'somebody stands in something solid'],
  ['walk-through', 'you walk into its porch, steps, base or roots; the number is the square metres of it you can stand in'],
];

/** One land's report: each fault numbered, the same model's walk-throughs on one line. */
function report(land: string, name: string, n: { pieces: number; modelled: number; places: number }, mine: Finding[]): string {
  const pictures = existsSync(`docs/lands-audit/pictures/${land}.jpg`) ? `\n![The picture tour](pictures/${land}.jpg)\n` : '';
  const out = [`# ${name}: what the checker found`, '', 'Written by `npm run lands` (docs/LANDS-AUDIT-PLAN.md): run it again rather than editing this. x runs east, z south, from the middle of the land.', '',
    `${n.pieces} pieces looked over, ${n.modelled} of them against their 3D model, and ${n.places} places walked to.`, pictures];
  let k = 0;
  for (const [kind, means] of KINDS) {
    const all = mine.filter((f) => f.kind === kind).sort((a, b) => b.size - a.size);
    if (!all.length) continue;
    out.push(`## ${kind[0].toUpperCase()}${kind.slice(1)} (${all.length})`, '', `${means[0].toUpperCase()}${means.slice(1)}.`, '', '| No. | What | Where (x, z) | How much | |', '| --- | --- | --- | --- | --- |');
    const rows = new Map<string, Finding[]>();
    for (const f of all) {
      const key = kind === 'walk-through' ? f.what.replace(/ [[(].*/, '') : `${rows.size}`;
      rows.set(key, [...(rows.get(key) ?? []), f]);
    }
    for (const [key, fs] of rows) {
      const many = fs.length > 1;
      out.push(`| ${++k} | ${many ? `${key}, ${fs.length} of them` : fs[0].what} | ${fs.slice(0, 4).map((f) => `${f.x}, ${f.z}`).join('; ')}${fs.length > 4 ? '; ...' : ''} | ${fs[0].size} | ${fs[0].note} |`);
    }
    out.push('');
  }
  if (!k) out.push('Nothing found.', '');
  return out.join('\n');
}

describe.skipIf(!RUN)('the lands', () => {
  it('are looked over', async () => {
    const found: Finding[] = [];
    const counts: Record<string, { pieces: number; modelled: number; places: number }> = {};
    for (const { id: land } of REGION_MAP) {
      const site = siteFor(land);
      const add = (kind: string, what: string, x: number, z: number, size: number, note = '', at?: [number, number]) => found.push({ land, kind, what, x: +x.toFixed(1), z: +z.toFixed(1), size: +size.toFixed(2), note, ...(at ? { at: [+at[0].toFixed(2), +at[1].toFixed(2)] as [number, number] } : {}) });

      // Shut in.
      const can = walked(site);
      let places = 0;
      const reach = (what: string, p: { x: number; z: number }, near?: number) => { places++; if (!can(p.x, p.z, near)) add('shut in', what, p.x, p.z, 0); };
      for (const d of site.doors) reach(`the door to ${d.name}`, d);
      for (const n of peopleFor(site).npcs) reach(n.name, n, 2.5);
      for (const s of site.spots) reach(`gathering spot ${s.i}`, s);
      for (const s of site.secrets) reach(`the secret ${s.id}`, s);
      for (const g of site.grounds) reach(g.name, g, g.r / 2);
      for (const w of site.waystones) reach(`the road stone to ${w.to}`, w, 3);
      for (const p of site.places) reach(p.name, p, p.r);
      for (const l of site.landmarks) reach(l.name, l, l.r + 2);

      let modelled = 0;
      const coded = new Map<string, number>();
      for (const p of site.pieces) {
        const modelName = buildingModelName(p, has);
        if (!modelName && UNDERFOOT.has(p.kind)) continue;
        const model = modelName ? await load(modelName) : drawnByCode(site, p);
        if (!model) {
          if (p.solid && p.kind !== 'post') add('invisible wall', called(p, null), p.x, p.z, Math.max(p.w, p.d), 'draws nothing at all');
          continue;
        }
        if (modelName) modelled++;
        else coded.set(p.kind, (coded.get(p.kind) ?? 0) + 1);
        const name = modelName ?? '';
        // Where anything at all is drawn, from the ankle to the head: for the invisible walls.
        const drawn = new Set<string>();
        const through = new Map<string, number>();
        const near = site.solids.filter((o) => Math.hypot(o.x - p.x, o.z - p.z) < Math.max(Math.hypot(p.w, p.d) / 2, modelName ? 0 : Math.hypot(model.box.max[0] - model.box.min[0], model.box.max[2] - model.box.min[2])) + Math.hypot(o.hw, o.hd) + 4);
        let foot = 0, air = 0, deepest = 0;
        const scale = name ? fitBuilding(model.box, p, eavesOf(name)).scale : [1, 1, 1];
        const tall = (model.box.max[1] - model.box.min[1]) * scale[1];
        const heights = new Map<string, number>();
        const base = !name || afloat(name) === null ? p.y : site.land.waterLevel - afloat(name)!;
        skin(model, name, p, site, (x, y, z) => {
          const i = Math.round(x / CELL), j = Math.round(z / CELL), k = `${i},${j}`;
          let g = heights.get(k);
          if (g === undefined) heights.set(k, (g = standHeight(site, i * CELL, j * CELL)));
          // What touches the ground: the lowest twentieth of the model, or its lowest 15 cm.
          if (y - base < Math.max(0.15, Math.min(0.3, tall * 0.05))) {
            foot++;
            const land0 = heightAt(site.land, x, z);
            if (y - land0 > 0.3) air++;
            deepest = Math.max(deepest, y - land0);
          }
          if (y - g > 0.05 && y - g < 2) drawn.add(k);
          if (y - g < BAND[0] || y - g > BAND[1]) return;
          // The lip of a ruin's floor: a step up onto it, not a wall.
          if (p.kind === 'ruin' && y - base < 0.51) return;
          if (through.has(k)) return;
          const far = near.length ? Math.min(...near.map((o) => outside(i * CELL, j * CELL, o))) : 99;
          if (far > BODY_RADIUS) through.set(k, far);
        });
        // Walk-through.
        const far = Math.max(0, ...through.values());
        if (far >= DEEP && through.size * CELL * CELL > 0.4 && !OPEN.test(name) && !BRUSHED.has(p.mark ?? '')) {
          add('walk-through', called(p, name || null), p.x, p.z, through.size * CELL * CELL, far > 50 ? 'no footprint at all' : `reaches ${far.toFixed(1)} m past what stops you`, [...through].find(([, d]) => d === far)![0].split(',').map((v) => +v * CELL) as [number, number]);
        }
        // An invisible wall: the edge of its footprint, and how far in the model's own side is.
        if (p.solid && drawn.size && name !== 'fieldPlot' && name !== 'boat') {
          let edge = 0, gap = 0, most = 0, spot: [number, number] = [p.x, p.z];
          const pts = [...drawn].map((k) => k.split(',').map((v) => +v * CELL));
          const blocks = standing(p);
          for (const o of blocks) for (let t = 0; t < 1; t += 0.125 / Math.max(0.1, o.hw + o.hd)) {
            const c = Math.cos(o.rot), s = Math.sin(o.rot);
            const u = t * 4, side = Math.floor(u), q = (u - side) * 2 - 1;
            const lx = side === 0 ? q * o.hw : side === 1 ? o.hw : side === 2 ? -q * o.hw : -o.hw;
            const lz = side === 0 ? -o.hd : side === 1 ? q * o.hd : side === 2 ? o.hd : -q * o.hd;
            const x = o.x + lx * c + lz * s, z = o.z - lx * s + lz * c;
            if (blocks.some((q) => q !== o && outside(x, z, q) === 0)) continue;
            let d = Infinity;
            for (const [a, b] of pts) d = Math.min(d, Math.hypot(a - x, b - z));
            edge++;
            // A block set inside a house's own wall is no invisible one: the wall is in front of it.
            const nx = side === 1 ? c : side === 3 ? -c : side === 0 ? -s : s, nz = side === 1 ? -s : side === 3 ? s : side === 0 ? -c : c;
            const behind = d > 1 && pts.some(([a, b]) => {
              const out = (a - x) * nx + (b - z) * nz;
              return out > 0 && out < 3 && Math.abs((b - z) * nx - (a - x) * nz) < 0.4;
            });
            if (behind) continue;
            if (d > 1) gap++;
            if (d > most) {
              most = d;
              spot = [x, z];
            }
          }
          if (gap / edge > 0.3) add('invisible wall', called(p, name || null), p.x, p.z, most, `${Math.round((100 * gap) / edge)}% of its edge is over 1 m from anything drawn`, spot);
        }
        if (foot && air / foot > 0.25 && !p.foot && !p.stilts && !p.sunk && (!name || afloat(name) === null)) add('floating', called(p, name || null), p.x, p.z, deepest, `${Math.round((100 * air) / foot)}% of its base hangs clear`);
        const ground = heightAt(site.land, p.x, p.z);
        if (ground - p.y > 0.5 && (!name || afloat(name) === null) && !p.sunk && !WET.test(name)) add('sunk', called(p, name || null), p.x, p.z, ground - p.y);
        if ((p.sunk ? ground : p.y) < site.land.waterLevel - 0.25 && (!name || afloat(name) === null) && !p.stilts && !WET.test(name) && !(name === 'stiltHut' && site.land.waterLevel - p.y < STILT_DECK) && !wetOnTheMap.has(p.id ?? '')) add('in the water', called(p, name || null), p.x, p.z, site.land.waterLevel - p.y, site.land.lava ? 'in lava' : '');
      }

      // Ways kept clear: along each road, the widest way past whatever stands in it.
      for (const r of site.land.roads ?? []) {
        const len = Math.hypot(r.b.x - r.a.x, r.b.z - r.a.z) || 1;
        const ux = (r.b.x - r.a.x) / len, uz = (r.b.z - r.a.z) / len;
        let worst = { room: Infinity, x: 0, z: 0 };
        // A street may end at a building's foot; where another road goes on from it, it may not.
        const stops = [r.a, r.b].map((e) => !(site.land.roads ?? []).some((q) => q !== r && alongSegment(e.x, e.z, q.a, q.b).d < 1));
        for (let t = stops[0] ? r.width / 2 : 0; t <= len - (stops[1] ? r.width / 2 : 0); t += 0.5) {
          let run = 0, best = 0;
          for (let q = -r.width / 2; q <= r.width / 2; q += 0.1) {
            const x = r.a.x + ux * t - uz * q, z = r.a.z + uz * t + ux * q;
            run = Math.hypot(x, z) < WALK_RADIUS && site.solids.some((o) => outside(x, z, o) === 0) ? 0 : run + 0.1;
            best = Math.max(best, run);
          }
          if (best < worst.room) worst = { room: best, x: r.a.x + ux * t, z: r.a.z + uz * t };
        }
        if (worst.room < Math.min(1.5, r.width * 0.8)) add('blocked way', `a road ${r.width.toFixed(1)} m wide`, worst.x, worst.z, worst.room, `${worst.room.toFixed(1)} m left to pass`);
      }
      for (const d of site.decks) if (!d.stone) for (const end of [-1, 1]) {
        const x = d.x + Math.sin(d.rot) * d.hd * end, z = d.z + Math.cos(d.rot) * d.hd * end;
        if (inside(x, z, site.solids)) add('blocked way', 'the end of a deck or bridge', x, z, 0);
      }
      for (const n of peopleFor(site).npcs) if (inside(n.x, n.z, site.solids, 0.3)) add('people', n.name, n.x, n.z, 0, 'stands in something solid');
      if (process.env.CODED) console.log(land, [...coded].map(([k, n]) => `${k} ${n}`).join(', '));
      counts[land] = { pieces: site.pieces.length, modelled, places };
    }
    mkdirSync('docs/lands-audit', { recursive: true });
    writeFileSync('docs/lands-audit/findings.json', JSON.stringify({ counts, found }, null, 1));
    for (const { id } of REGION_MAP) writeFileSync(`docs/lands-audit/${id}.md`, report(id, REGIONS.find((r) => r.id === id)!.name, counts[id], found.filter((f) => f.land === id)));
    expect(Object.keys(counts)).toHaveLength(16);
  }, 900_000);
});

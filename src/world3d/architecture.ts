import * as THREE from 'three';
import { FOOTBRIDGE_RISE } from './channels';
import { GALLERY, STAIR_RUN, TERRACE_WALL, UNIT } from './sets';
import { Kit, roofGeometry } from './kit';
import { BUILD_SCALE, ribReach, type Piece, type Site } from './site';

/**
 * How each kind of piece is built, from boxes, cylinders and roofs (docs/SPEC.md (M19), M19.2).
 *
 * Every recipe draws in the piece's own frame: centred on the ground, its front facing +z. The
 * Kit puts it where the layout says. Proportions follow the halls in the region paintings: a stone
 * plinth, red pillars, pale walls, and a dark tiled roof with lifted corners over deep eaves.
 */

/** A signboard or an emblem, drawn with a texture rather than vertex colour. */
export interface Plaque {
  x: number;
  y: number;
  z: number;
  rot: number;
  w: number;
  h: number;
  text?: string;
  sect?: string;
}

const DOOR = '#2a1a12';
const LATTICE = '#5a3a24';
const LANTERN = '#ff4a2a';
const GOLD = '#d8b44a';
const BONE = '#d8cfb8';
const STEEL = '#c9d1d6';
const BRONZE = '#8a6a32';
const CLOTH = ['#b8412e', '#d1a23a', '#3f7a5a', '#3a5f8a', '#7a4a8a'];

function darker(hex: string, k = 0.7): string {
  return '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
}

interface Out {
  body: Kit;
  glow: Kit;
  plaques: Plaque[];
}

/** A signboard in the piece's frame, turned into the region's frame. */
function plaque(out: Out, p: Piece, local: [number, number, number], w: number, h: number, extra: Partial<Plaque>) {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  out.plaques.push({ x: p.x + local[0] * c + local[2] * s, y: p.y + local[1], z: p.z - local[0] * s + local[2] * c, rot: p.rot, w, h, ...extra });
}

/** A hall of one or more storeys: plinth, pillars, walls, door and lattice windows, roofs. */
function hall(out: Out, p: Piece, opts: { lanterns?: boolean; balcony?: boolean } = {}): number {
  const { body, glow } = out;
  const st = p.style;
  const w = p.w;
  const d = p.d;
  const storeys = Math.max(1, p.storeys ?? 1);
  const base = 0.5;
  body.box(w + 0.8, base, d + 0.8, st.base, 0, base / 2, 0);
  body.box(2.6, base * 0.5, 0.9, st.base, 0, base * 0.25, d / 2 + 0.85);
  let y = base;
  for (let s = 0; s < storeys; s++) {
    const ww = w - s * 1.8;
    const dd = d - s * 1.8;
    const wallH = s === 0 ? 3.2 : 2.6;
    body.box(ww - 0.5, wallH, dd - 0.5, st.wall, 0, y + wallH / 2, 0);
    // Pillars along the front and back.
    const n = Math.max(2, Math.round(ww / 2.8) + 1);
    for (let i = 0; i < n; i++) {
      const x = -ww / 2 + 0.25 + (i * (ww - 0.5)) / (n - 1);
      for (const z of [dd / 2 - 0.2, -dd / 2 + 0.2]) body.cylinder(0.17, 0.19, wallH, st.pillar, x, y + wallH / 2, z);
    }
    body.box(ww, 0.32, 0.32, st.pillar, 0, y + wallH - 0.16, dd / 2 - 0.15);
    body.box(ww, 0.32, 0.32, st.pillar, 0, y + wallH - 0.16, -dd / 2 + 0.15);
    if (s === 0) {
      body.box(1.7, 2.4, 0.12, DOOR, 0, y + 1.2, dd / 2 - 0.22);
      for (const x of [-ww / 4 - 0.3, ww / 4 + 0.3]) if (Math.abs(x) < ww / 2 - 1) body.box(1.5, 1.2, 0.1, LATTICE, x, y + 1.8, dd / 2 - 0.24);
    }
    const top = s === storeys - 1;
    const rise = top ? 1.6 + dd * 0.1 : 0.8;
    body.add(roofGeometry(ww, dd, rise, top ? 1.0 : 0.75, 0.45), st.roof, Kit.at(0, y + wallH, 0));
    if (top) {
      const ridge = Math.max(0.4, 2 * (ww / 2 + 1 - (dd / 2 + 1) * 0.9));
      body.box(ridge, 0.28, 0.34, darker(st.roof), 0, y + wallH + rise + 0.08, 0);
      for (const side of [-1, 1]) body.box(0.3, 0.7, 0.3, darker(st.roof), side * (ridge / 2), y + wallH + rise + 0.35, 0, 0, 0, side * -0.4);
    }
    if (opts.balcony && s === 1) {
      body.box(ww + 0.6, 0.18, 1.1, st.pillar, 0, y + 0.05, dd / 2 + 0.3);
      body.box(ww + 0.6, 0.5, 0.1, st.pillar, 0, y + 0.4, dd / 2 + 0.82);
    }
    y += wallH + (top ? 0 : 0.95);
  }
  if (opts.lanterns) {
    for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) {
      glow.box(0.42, 0.55, 0.42, LANTERN, x, base + 2.45, d / 2 + 0.7);
      body.box(0.5, 0.08, 0.5, DOOR, x, base + 2.78, d / 2 + 0.7);
    }
  }
  if (p.label) plaque(out, p, [0, base + 2.72, d / 2 + 0.02], Math.min(w * 0.5, 3.6), 0.78, { text: p.label });
  return y;
}

/** A hut: a low plinth (or posts over the marsh), mud walls, a thatched roof. */
function hut(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  const lift = p.stilts ? 1.4 : 0.25;
  if (p.stilts) {
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) body.box(0.22, lift + 0.6, 0.22, st.pillar, (x * p.w) / 2.4, (lift - 0.6) / 2, (z * p.d) / 2.4);
    body.box(1.4, 0.12, 2.2, st.pillar, 0, lift / 2, p.d / 2 + 1.0, 0, -0.55);
  }
  body.box(p.w + 0.4, 0.25, p.d + 0.4, st.base, 0, lift, 0);
  body.box(p.w - 0.4, 2.5, p.d - 0.4, st.wall, 0, lift + 1.35, 0);
  body.box(1.3, 1.9, 0.12, DOOR, 0, lift + 1.05, p.d / 2 - 0.15);
  body.add(roofGeometry(p.w - 0.2, p.d - 0.2, 2.1, 0.8, 0.05), st.roof, Kit.at(0, lift + 2.6, 0));
  if (p.label) plaque(out, p, [0, lift + 2.3, p.d / 2 + 0.02], 2.6, 0.62, { text: p.label });
}

/** A market stall's awning: one of the cloths, by where it stands, so a market is many colours. */
export function stallCloth(p: Pick<Piece, 'x' | 'z'>): string {
  return CLOTH[Math.abs(Math.round(p.x * 7 + p.z * 13)) % CLOTH.length];
}

function stall(out: Out, p: Piece) {
  const { body } = out;
  const cloth = stallCloth(p);
  for (const x of [-p.w / 2 + 0.1, p.w / 2 - 0.1]) for (const z of [-p.d / 2 + 0.1, p.d / 2 - 0.1]) body.box(0.12, 2.3, 0.12, p.style.pillar, x, 1.15, z);
  body.box(p.w, 0.9, p.d * 0.55, '#6a4a2e', 0, 0.45, p.d * 0.2);
  body.box(p.w + 0.5, 0.08, p.d + 0.7, cloth, 0, 2.35, 0, 0, 0.18);
  const goods = ['#c9a24a', '#8fb35a', '#b85a3a', '#d8cfb8'];
  goods.forEach((g, i) => body.box(0.45, 0.3, 0.4, g, -p.w / 2 + 0.5 + i * 0.68, 1.05, p.d * 0.2));
}

function pagoda(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  body.box(p.w + 1, 0.6, p.d + 1, st.base, 0, 0.3, 0);
  let y = 0.6;
  const tiers = p.storeys ?? 5;
  for (let i = 0; i < tiers; i++) {
    const s = p.w * (1 - i * 0.13);
    const h = i === 0 ? 3 : 2.2;
    body.box(s - 0.6, h, s - 0.6, st.wall, 0, y + h / 2, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) body.cylinder(0.15, 0.15, h, st.pillar, (x * (s - 0.6)) / 2, y + h / 2, (z * (s - 0.6)) / 2, 6);
    body.add(roofGeometry(s, s, 0.8, 0.8, 0.4), st.roof, Kit.at(0, y + h, 0));
    y += h + 0.8;
  }
  body.cylinder(0.08, 0.14, 3, GOLD, 0, y + 1.2, 0, 6);
  body.add(new THREE.SphereGeometry(0.3, 8, 6), GOLD, Kit.at(0, y + 2.8, 0));
}

/** A memorial gateway (paifang): pillars, lintels, a board, a tiled roof. */
function gate(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  const half = p.w / 2 - 0.4;
  for (const x of [-half, half]) {
    body.box(0.9, 0.6, 0.9, st.base, x, 0.3, 0);
    body.cylinder(0.3, 0.33, 5.4, st.pillar, x, 2.9, 0, 10);
  }
  body.box(p.w + 0.4, 0.4, 0.5, st.pillar, 0, 4.6, 0);
  body.box(p.w + 0.8, 0.35, 0.55, st.pillar, 0, 5.5, 0);
  body.add(roofGeometry(p.w + 0.6, 0.9, 0.8, 0.6, 0.35), st.roof, Kit.at(0, 5.75, 0));
  body.box(p.w * 0.55, 0.26, 0.3, darker(st.roof), 0, 6.62, 0);
  if (p.sect) plaque(out, p, [0, 7.35, 0.05], 1.5, 1.5, { sect: p.sect });
  if (p.label) plaque(out, p, [0, 5.05, 0.3], Math.min(p.w * 0.8, 5), 0.62, { text: p.label });
}

/** A village's arch, at its way in. */
function arch(out: Out, p: Piece) {
  const { body } = out;
  // Laid out 5 m wide; drawn at whatever size the village gives it, its posts where the walk's are
  // and its roof well over the camera's head as it follows you under.
  const k = p.w / 5;
  for (const x of [-2.2 * k, 2.2 * k]) body.box(0.3 * k, 3.6 * k, 0.3 * k, p.style.pillar, x, 1.8 * k, 0);
  body.box(5.2 * k, 0.28 * k, 0.35 * k, p.style.pillar, 0, 3.4 * k, 0);
  body.add(roofGeometry(5.4 * k, 0.8 * k, 0.6 * k, 0.4 * k, 0.1 * k), p.style.roof, Kit.at(0, 3.6 * k, 0));
}

function wall(out: Out, p: Piece) {
  const { body } = out;
  const low = p.storeys === 1;
  // As tall again as the buildings grew (site.ts, BUILD_SCALE), so a rampart still stands to its gatehouse.
  const h = (low ? 2.2 : 5) * BUILD_SCALE;
  if (p.climb) {
    const run = p.w / p.climb.length;
    p.climb.forEach((up, i) => {
      const x = -p.w / 2 + run * (i + 0.5);
      body.box(run, h + up, p.d * (low ? 0.6 : 0.9), low ? p.style.wall : p.style.base, x, (h + up) / 2, 0);
      if (low) body.box(run + 0.1, 0.25, p.d * 1.1, p.style.roof, x, h + up + 0.1, 0);
      else body.box(0.9, 0.8, p.d * 0.9, p.style.base, x, h + up + 0.4, 0);
    });
    return;
  }
  body.box(p.w, h, p.d * (low ? 0.6 : 0.9), low ? p.style.wall : p.style.base, 0, h / 2, 0);
  if (low) {
    body.box(p.w + 0.2, 0.25, p.d * 1.1, p.style.roof, 0, h + 0.1, 0);
  } else {
    // Crenellations along a rampart's top.
    for (let x = -p.w / 2 + 0.6; x < p.w / 2 - 0.5; x += 1.8) body.box(0.9, 0.8, p.d * 0.9, p.style.base, x, h + 0.4, 0);
  }
}

function gatehouse(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  // Laid out 10 m wide; drawn at whatever size the town gives it, its towers where the walk's posts are.
  const k = p.w / 10;
  for (const x of [-4.75 * k, 4.75 * k]) body.box(5.5 * k, 7 * k, 4.6 * k, st.base, x, 3.5 * k, 0);
  body.box(p.w + k, 1.4 * k, 4.4 * k, st.base, 0, 6.3 * k, 0);
  body.box(p.w - k, 2.6 * k, 3.4 * k, st.wall, 0, 8.3 * k, 0);
  for (let i = -2; i <= 2; i++) body.cylinder(0.16 * k, 0.16 * k, 2.6 * k, st.pillar, i * 2.2 * k, 8.3 * k, 1.75 * k, 6);
  body.add(roofGeometry(p.w - 1, 3.4, 1.8, 1.0, 0.45), st.roof, Kit.at(0, 9.6, 0));
}

function lantern(out: Out, p: Piece) {
  out.body.box(0.14, 2.6, 0.14, '#2a2220', 0, 1.3, 0);
  out.body.box(0.6, 0.1, 0.6, '#2a2220', 0, 2.65, 0);
  out.glow.box(0.42, 0.52, 0.42, LANTERN, 0, 2.95, 0);
  out.body.box(0.55, 0.1, 0.55, '#2a2220', 0, 3.26, 0);
  void p;
}

/** A number from 0 to 1 that is always the same for the same board of the same walk. */
function boardLuck(p: Piece, i: number, salt: number): number {
  const v = Math.sin(p.x * 12.9898 + p.z * 78.233 + i * 37.719 + salt * 4.1414) * 43758.5453;
  return v - Math.floor(v);
}

/** What has become of one board of a worn walk. */
export type Board = 'whole' | 'broken' | 'gone';

/** A worn walk's boards, end to end: about one in six gone and one in nine broken, never two gone together. */
export function wornBoards(p: Piece): Board[] {
  const boards: Board[] = [];
  for (let i = 0; i < Math.max(1, Math.round(p.d / BOARD)); i++) {
    const luck = boardLuck(p, i, 1);
    boards.push(luck < 0.2 && boards[i - 1] !== 'gone' ? 'gone' : luck > 0.89 ? 'broken' : 'whole');
  }
  return boards;
}

/** How much of a walk's length each board takes, in metres. */
const BOARD = 0.46;

/** A plank walk nobody mends: two beams on leaning posts, and across them what is left of its boards. */
function wornPier(out: Out, p: Piece) {
  const { body } = out;
  for (const x of [-0.75, 0.75]) body.box(0.2, 0.22, p.d, '#4a3626', x, 0.26, 0);
  // A hair higher or lower than the next length, so two that overlap at a turn never flicker.
  const lift = boardLuck(p, 0, 2) * 0.03;
  const step = p.d / wornBoards(p).length;
  wornBoards(p).forEach((board, i) => {
    if (board === 'gone') return;
    const z = -p.d / 2 + step * (i + 0.5);
    const grey = ['#6f6556', '#5f574b', '#7a6e5c'][Math.floor(boardLuck(p, i, 3) * 3)];
    const turn = (boardLuck(p, i, 4) - 0.5) * 0.09;
    const side = boardLuck(p, i, 5) < 0.5 ? -1 : 1;
    const wide = board === 'broken' ? p.w * 0.55 : p.w - boardLuck(p, i, 6) * 0.2;
    body.box(wide, 0.09, step - 0.05, grey, board === 'broken' ? (side * (p.w - wide)) / 2 : 0, 0.42 + lift, z, turn, 0, board === 'broken' ? side * 0.05 : 0);
  });
  // Its posts stand clear of the way, some still tall enough to tie a boat to and some snapped low.
  for (let z = -p.d / 2 + 1, i = 0; z < p.d / 2; z += 3, i++) {
    for (const s of [-1, 1]) {
      const over = boardLuck(p, i, 7 + s) < 0.45 ? 0.15 : 0.7 + boardLuck(p, i, 9 + s) * 0.5;
      body.cylinder(0.1, 0.14, 3 + over, '#4a3626', s * (p.w / 2 + 0.12), (over - 2.4) / 2, z, 6);
    }
  }
}

function pier(out: Out, p: Piece) {
  if (p.worn) return wornPier(out, p);
  const { body } = out;
  body.box(p.w, 0.3, p.d, '#7a5a3a', 0, 0.35, 0);
  // Posts from the seabed up to just under the planks.
  for (let z = -p.d / 2 + 1; z < p.d / 2; z += 3) for (const x of [-p.w / 2 + 0.2, p.w / 2 - 0.2]) body.cylinder(0.16, 0.16, 3, '#4a3626', x, -1.3, z, 6);
}

/**
 * Stone paving over level ground: slabs about two metres square, laid in courses with a hair of
 * ground showing between them, each course offset by half a slab.
 */
function paving(out: Out, p: Piece) {
  const slab = 2;
  const gap = 0.08;
  const rows = Math.max(1, Math.round(p.d / slab));
  const cols = Math.max(1, Math.round(p.w / slab));
  const sd = p.d / rows;
  const sw = p.w / cols;
  for (let r = 0; r < rows; r++) {
    const z = -p.d / 2 + sd * (r + 0.5);
    const shift = r % 2 ? sw / 2 : 0;
    for (let c = 0; c <= cols; c++) {
      const x0 = Math.max(-p.w / 2, -p.w / 2 + c * sw - shift);
      const x1 = Math.min(p.w / 2, -p.w / 2 + (c + 1) * sw - shift);
      if (x1 - x0 < 0.3) continue;
      out.body.box(x1 - x0 - gap, 0.12, sd - gap, p.style.base, (x0 + x1) / 2, 0.04, z);
    }
  }
}

/**
 * A stone bridge: one body of masonry with a broad arch cut through it over the water, footed in
 * each bank, a deck on top and parapets either side, as the old bridges over the valley rivers are.
 */
function bridge(out: Out, p: Piece, water: number) {
  const { body } = out;
  const stone = p.style.base;
  const dark = darker(stone);
  // From the deck's underside down past the water, and the arch's mouth across most of the span.
  const deck = 0;
  const foot = water - p.y - 2.4;
  const half = p.d / 2;
  // A humped bridge (townPlan.ts): its deck rises to the middle as the one you walk on does
  // (site.ts, deckHeight), and its arch rises under it. Its abutments are 4 m of masonry each end,
  // so it reads as footed in the banks (docs/map-sheets/BUILT-REGIONS-FIXES.md, Willowmere 2).
  const hump = p.rise ?? 0;
  const mouth = Math.max(2, half - (hump ? 4 : 2.2));
  const top = (z: number) => 0.35 + hump * (1 - (z / half) ** 2);
  const rise = Math.max(1, deck - 0.45 - (water - p.y)) + hump * 0.8;
  const face = new THREE.Shape();
  face.moveTo(-half, foot);
  face.lineTo(half, foot);
  if (hump) {
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const z = half - (2 * half * i) / n;
      face.lineTo(z, top(z) - 0.02);
    }
  } else {
    face.lineTo(half, deck);
    face.lineTo(-half, deck);
  }
  face.closePath();
  const arch = new THREE.Path();
  arch.moveTo(-mouth, foot);
  // Half an ellipse, from one bank's footing up to the crown just under the deck and down again.
  arch.absellipse(0, water - p.y - 0.2, mouth, rise, Math.PI, 0, true);
  arch.lineTo(mouth, foot);
  arch.closePath();
  face.holes.push(arch);
  const g = new THREE.ExtrudeGeometry(face, { depth: p.w - 0.2, bevelEnabled: false, curveSegments: 18 });
  // The face is drawn along the bridge; it is carried across it.
  g.rotateY(-Math.PI / 2);
  g.translate((p.w - 0.2) / 2, 0, 0);
  g.computeVertexNormals();
  body.add(g, dark);
  if (hump) {
    // The paving and a stone parapet either side, following the hump.
    const strip = (thick: number, lift: number) => {
      const sh = new THREE.Shape();
      const n = 16;
      for (let i = 0; i <= n; i++) {
        const z = -half + (2 * half * i) / n;
        if (i === 0) sh.moveTo(z, top(z) + lift);
        else sh.lineTo(z, top(z) + lift);
      }
      for (let i = n; i >= 0; i--) {
        const z = -half + (2 * half * i) / n;
        sh.lineTo(z, top(z) + lift - thick);
      }
      sh.closePath();
      return sh;
    };
    const across = (shape: THREE.Shape, width: number, x: number, colour: string) => {
      const sg = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 1 });
      sg.rotateY(-Math.PI / 2);
      sg.translate(width / 2 + x, 0, 0);
      sg.computeVertexNormals();
      body.add(sg, colour);
    };
    across(strip(0.3, 0), p.w, 0, stone);
    for (const side of [-1, 1]) {
      across(strip(0.75, 0.75), 0.32, side * (p.w / 2 - 0.16), dark);
      for (const end of [-1, 1]) body.box(0.5, 1.05, 0.5, dark, side * (p.w / 2 - 0.16), 0.35 + 0.52, end * (half - 0.25));
    }
    // Wing walls: from each corner, splayed out into the bank, holding it back either side of the way on.
    const splay = 0.6;
    const length = 3.6;
    const wingTop = 0.75;
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const dx = side * Math.sin(splay);
        const dz = end * Math.cos(splay);
        const cx = side * (p.w / 2 - 0.2) + dx * (length / 2);
        const cz = end * half + dz * (length / 2);
        body.box(0.55, wingTop - foot, length, dark, cx, (wingTop + foot) / 2, cz, Math.atan2(dx, dz));
      }
    }
    return;
  }
  body.box(p.w, 0.35, p.d, stone, 0, 0.175, 0);
  for (const side of [-1, 1]) {
    body.box(0.3, 0.65, p.d, dark, side * (p.w / 2 - 0.15), 0.67, 0);
    for (const end of [-1, 1]) body.box(0.45, 0.95, 0.45, dark, side * (p.w / 2 - 0.15), 0.8, end * (half - 0.25));
  }
}

/**
 * A footbridge over a terrace's channel (channels.ts): one stone arch, humped up over the water as
 * the deck you walk on is (site.ts, deckHeight), its ends on the field either side, and a low kerb
 * along each edge following the same curve.
 */
function footbridge(out: Out, p: Piece) {
  const { body } = out;
  const stone = p.style.base;
  const dark = darker(stone);
  const half = p.d / 2;
  // The piece stands 0.35 under the deck's ends (site.ts); the deck's top is 0.35 above it.
  const top = (z: number) => 0.35 + FOOTBRIDGE_RISE * (1 - (z / half) ** 2);
  const curve = (thick: number, lift: number) => {
    const s = new THREE.Shape();
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const z = -half + (2 * half * i) / n;
      if (i === 0) s.moveTo(z, top(z) + lift);
      else s.lineTo(z, top(z) + lift);
    }
    for (let i = n; i >= 0; i--) {
      const z = -half + (2 * half * i) / n;
      s.lineTo(z, top(z) + lift - thick);
    }
    s.closePath();
    return s;
  };
  const across = (shape: THREE.Shape, width: number, x: number, colour: string) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 1 });
    g.rotateY(-Math.PI / 2);
    g.translate(width / 2 + x, 0, 0);
    g.computeVertexNormals();
    body.add(g, colour);
  };
  // The arch itself, deep at the ends where it sits on the field, and the kerbs on it.
  across(curve(0.5, 0), p.w, 0, stone);
  for (const side of [-1, 1]) across(curve(0.2, 0.2), 0.2, side * (p.w / 2 - 0.1), dark);
}

// ── The building sets (sets.ts) ─────────────────────────────────────────────────────────────────

const PLANKS = '#6b4a32';

/**
 * A gable roof along a run, `len` long and `width` across, its ridge `rise` above its eaves, which
 * sit at y = 0. No hips at its ends: bay after bay, the roof runs on unbroken.
 */
function gableRoof(len: number, width: number, rise: number, overhang = 0.55): THREE.BufferGeometry {
  const W = width / 2 + overhang;
  const L = len / 2 + 0.02;
  const e = (x: number, z: number) => [x, 0, z];
  const r = (z: number) => [0, rise, z];
  const tris = [
    e(-W, L), r(L), r(-L), e(-W, L), r(-L), e(-W, -L),
    e(W, -L), r(-L), r(L), e(W, -L), r(L), e(W, L),
    // Underneath, so it is not hollow seen from below.
    e(-W, -L), e(W, -L), e(W, L), e(-W, -L), e(W, L), e(-W, L),
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

/**
 * A bay of the covered gallery, one unit long along +z: a stone floor topped with planks, red
 * pillars at its near end (the next bay or corner brings the far ones), beams, a rail along its
 * outer side, and a tiled gable roof. An end bay has pillars at both ends and a gable closing one.
 */
function galleryBay(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  const g = GALLERY.width / 2;
  const L = UNIT / 2;
  const floor = GALLERY.floor;
  const up = GALLERY.eaves - floor;
  body.box(GALLERY.width, floor - 0.06, UNIT, st.base, 0, (floor - 0.06) / 2, 0);
  body.box(GALLERY.width - 0.1, 0.06, UNIT, PLANKS, 0, floor - 0.03, 0);
  const ends = p.kind === 'galleryEnd' ? [-L + 0.15, L - 0.15] : [-L + 0.15];
  for (const z of ends) for (const x of [-g + 0.15, g - 0.15]) body.cylinder(0.13, 0.15, up, st.pillar, x, floor + up / 2, z, 8);
  // Beams along both eaves, and a tie across at each pillared end.
  for (const x of [-g + 0.15, g - 0.15]) body.box(0.22, 0.24, UNIT, st.pillar, x, GALLERY.eaves - 0.12, 0);
  for (const z of ends) body.box(GALLERY.width - 0.1, 0.2, 0.2, st.pillar, 0, GALLERY.eaves - 0.12, z);
  // The rail along the outer side (the -x side, away from the yard), at sitting height.
  body.box(0.1, 0.08, UNIT, st.pillar, -g + 0.15, floor + 0.55, 0);
  body.box(0.08, 0.5, 0.08, st.pillar, -g + 0.15, floor + 0.3, 0);
  body.add(gableRoof(UNIT, GALLERY.width, 1.1), st.roof, Kit.at(0, GALLERY.eaves, 0));
  body.box(0.18, 0.18, UNIT + 0.04, darker(st.roof), 0, GALLERY.eaves + 1.12, 0);
  if (p.gable) {
    // The gable: the triangle under the roof's end, in the town's white wall, at the closed end.
    const z = p.gable === 'in' ? -L : L;
    const tri = new THREE.Shape();
    tri.moveTo(-g - 0.2, 0);
    tri.lineTo(g + 0.2, 0);
    tri.lineTo(0, 1.05);
    tri.closePath();
    const geo = new THREE.ExtrudeGeometry(tri, { depth: 0.12, bevelEnabled: false });
    geo.translate(0, 0, -0.06);
    body.add(geo, st.wall, Kit.at(0, GALLERY.eaves, z));
  }
}

/** The gallery's corner: a square of floor its width, a pillar at each corner, a hipped roof over it. */
function galleryCorner(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  const g = GALLERY.width / 2;
  const floor = GALLERY.floor;
  const up = GALLERY.eaves - floor;
  body.box(GALLERY.width, floor - 0.06, GALLERY.width, st.base, 0, (floor - 0.06) / 2, 0);
  body.box(GALLERY.width - 0.1, 0.06, GALLERY.width - 0.1, PLANKS, 0, floor - 0.03, 0);
  for (const x of [-g + 0.15, g - 0.15]) for (const z of [-g + 0.15, g - 0.15]) body.cylinder(0.13, 0.15, up, st.pillar, x, floor + up / 2, z, 8);
  for (const x of [-g + 0.15, g - 0.15]) body.box(0.22, 0.24, GALLERY.width, st.pillar, x, GALLERY.eaves - 0.12, 0);
  for (const z of [-g + 0.15, g - 0.15]) body.box(GALLERY.width, 0.24, 0.22, st.pillar, 0, GALLERY.eaves - 0.12, z);
  body.add(roofGeometry(GALLERY.width, GALLERY.width, 1.1, 0.55, 0.25), st.roof, Kit.at(0, GALLERY.eaves, 0));
}

/**
 * A length of terrace wall, or its corner: the stone parapet and coping above the yard's floor. The
 * wall below, down to the ground it holds back, is its foundation (`foot`, drawn by buildSite).
 */
function terraceWall(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  const corner = p.kind === 'terraceCorner';
  const len = corner ? TERRACE_WALL.thick : UNIT;
  const h = TERRACE_WALL.parapet;
  body.box(TERRACE_WALL.thick, h, len + (corner ? 0 : 0.02), st.base, 0, h / 2, 0);
  body.box(TERRACE_WALL.thick + 0.16, 0.12, len + (corner ? 0.16 : 0.02), darker(st.base), 0, h + 0.06, 0);
  if (corner) body.box(TERRACE_WALL.thick + 0.24, 0.5, TERRACE_WALL.thick + 0.24, darker(st.base), 0, h + 0.37, 0);
}

/**
 * The stairs up the courtyard's front: broad stone steps from the ground in front (the -x side)
 * up to the yard, between low cheek walls. The walk climbs the graded road under them (site.ts).
 */
function terraceStair(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  const drop = Math.max(0.3, (p.steps?.to ?? 0) - (p.steps?.from ?? 0));
  const n = Math.max(2, Math.ceil(drop / 0.2));
  const width = UNIT - 0.6;
  const back = TERRACE_WALL.thick / 2;
  for (let i = 0; i < n; i++) {
    // Step i from the top: its tread i steps down and out, its block down to below the ground.
    const tread = -(drop * i) / n;
    const depth = STAIR_RUN / n;
    const h = tread + drop + 0.2;
    body.box(depth + 0.02, h, width, i % 2 ? st.base : darker(st.base, 0.9), back - depth * i - depth / 2, tread - h / 2, 0);
  }
  // The cheek walls: a sloping coping either side, from the parapet down to the ground in front.
  const len = Math.hypot(STAIR_RUN, drop);
  const tilt = Math.atan2(drop, STAIR_RUN);
  for (const side of [-1, 1]) {
    body.box(len, 0.35, 0.3, darker(st.base), back - STAIR_RUN / 2, -drop / 2 + 0.2, side * (width / 2 + 0.15), 0, 0, tilt);
    body.box(0.3, drop + 0.3, 0.3, darker(st.base), back - STAIR_RUN + 0.15, -drop / 2 - 0.05, side * (width / 2 + 0.15));
  }
}

function boat(out: Out, p: Piece, water: number) {
  const { body } = out;
  const y = water - p.y - 0.25;
  body.box(p.w, 0.9, p.d * 0.8, '#5a3e28', 0, y + 0.45, 0);
  body.add(new THREE.ConeGeometry(p.w / 2, p.d * 0.3, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.55, 1), '#5a3e28', Kit.at(0, y + 0.55, p.d * 0.52));
  body.box(p.w * 0.7, 1.1, p.d * 0.28, '#3a2c20', 0, y + 1.4, -p.d * 0.15);
  body.cylinder(0.08, 0.1, 6, '#4a3626', 0, y + 3.8, 0.4, 6);
  body.box(0.08, 3.6, 2.4, '#e6dcc4', 0, y + 4.2, 1.5);
}

function chimney(out: Out, p: Piece) {
  out.body.box(p.w, 7.5, p.d, p.style.base, 0, 3.75, 0);
  out.body.box(p.w + 0.3, 0.3, p.d + 0.3, darker(p.style.base), 0, 7.6, 0);
  out.glow.box(p.w - 0.5, 0.2, p.d - 0.5, '#ff7a2a', 0, 7.8, 0);
}

function shrine(out: Out, p: Piece) {
  const { body, glow } = out;
  body.box(p.w, 0.5, p.d, p.style.base, 0, 0.25, 0);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) body.cylinder(0.14, 0.14, 2.4, p.style.pillar, (x * (p.w - 0.8)) / 2, 1.7, (z * (p.d - 0.8)) / 2, 6);
  body.add(roofGeometry(p.w - 0.6, p.d - 0.6, 1.2, 0.6, 0.35), p.style.roof, Kit.at(0, 2.9, 0));
  body.box(1.1, 0.9, 0.8, '#3a3230', 0, 0.95, 0);
  glow.box(0.3, 0.3, 0.3, '#ffb34a', 0, 1.55, 0);
}

/** A well under its pavilion, until its model arrives: a platform, four posts, a roof, the stone curb. */
function well(out: Out, p: Piece) {
  const { body } = out;
  body.box(p.w, 0.4, p.d, p.style.base, 0, 0.2, 0);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) body.cylinder(0.16, 0.16, 2.7, p.style.pillar, (x * (p.w - 0.9)) / 2, 1.75, (z * (p.d - 0.9)) / 2, 6);
  body.add(roofGeometry(p.w + 0.6, p.d + 0.6, 1.2, 0.6, 0.35), p.style.roof, Kit.at(0, 3.1, 0));
  body.cylinder(0.85, 0.9, 0.9, p.style.base, 0, 0.85, 0, 10);
}

/** A memorial arch, until its model arrives: four stone pillars, a beam over each opening, the middle one higher. */
function paifang(out: Out, p: Piece) {
  const { body } = out;
  const stone = '#9d9b96';
  for (const [x, h] of [[-0.46, 4.2], [-0.19, 5.7], [0.19, 5.7], [0.46, 4.2]]) body.box(0.7, h, 0.7, stone, x * p.w, h / 2, 0);
  body.box(p.w * 0.42, 0.6, 0.6, stone, 0, 5.2, 0);
  for (const s of [-1, 1]) body.box(p.w * 0.3, 0.5, 0.5, stone, s * p.w * 0.325, 3.7, 0);
}

/** A watchtower, until its model arrives: a stone foot, a storey of wall, a lookout under a roof. */
function tower(out: Out, p: Piece) {
  const { body } = out;
  body.box(p.w, 3.4, p.d, p.style.base, 0, 1.7, 0);
  body.box(p.w * 0.72, 2.5, p.d * 0.72, p.style.wall, 0, 4.65, 0);
  body.box(p.w * 0.95, 0.22, p.d * 0.95, p.style.pillar, 0, 6.0, 0);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) body.cylinder(0.15, 0.15, 2.3, p.style.pillar, x * p.w * 0.32, 7.25, z * p.d * 0.32, 6);
  body.add(roofGeometry(p.w + 0.9, p.d + 0.9, 1.25, 0.6, 0.35), p.style.roof, Kit.at(0, 8.4, 0));
}

function sword(out: Out) {
  const { body } = out;
  body.box(3.4, 1, 3.4, '#8d8a80', 0, 0.5, 0);
  body.box(0.9, 7.4, 0.24, STEEL, 0, 4.4, 0);
  body.box(2.6, 0.38, 0.55, GOLD, 0, 8.2, 0);
  body.cylinder(0.2, 0.2, 1.8, '#3a2a22', 0, 9.3, 0, 8);
  body.add(new THREE.SphereGeometry(0.32, 10, 8), GOLD, Kit.at(0, 10.35, 0));
}

function bell(out: Out, p: Piece) {
  const { body } = out;
  const st = p.style;
  body.box(5, 0.5, 5, st.base, 0, 0.25, 0);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) body.cylinder(0.22, 0.24, 5, st.pillar, x * 2, 3, z * 2, 8);
  body.box(4.6, 0.3, 0.3, st.pillar, 0, 5.2, 0);
  body.add(roofGeometry(4.4, 4.4, 1.4, 0.8, 0.4), st.roof, Kit.at(0, 5.4, 0));
  body.cylinder(1.0, 1.45, 2.4, BRONZE, 0, 3.6, 0, 16);
  body.add(new THREE.SphereGeometry(1.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), BRONZE, Kit.at(0, 4.8, 0));
  body.cylinder(1.5, 1.5, 0.2, darker(BRONZE), 0, 2.45, 0, 16);
}

function cauldron(out: Out) {
  const { body, glow } = out;
  body.box(4.2, 0.4, 4.2, '#6f6a58', 0, 0.2, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    body.box(0.35, 1.8, 0.35, BRONZE, Math.sin(a) * 1.1, 1.2, Math.cos(a) * 1.1, a, 0, 0);
  }
  body.cylinder(1.9, 1.3, 1.9, BRONZE, 0, 2.9, 0, 18);
  body.cylinder(2.05, 2.05, 0.25, darker(BRONZE), 0, 3.9, 0, 18);
  for (const x of [-2.1, 2.1]) body.box(0.3, 0.9, 0.9, darker(BRONZE), x, 4.2, 0);
  glow.box(1.3, 0.5, 1.3, '#ff8a2a', 0, 0.75, 0);
  glow.cylinder(1.7, 1.7, 0.05, '#6ae0a0', 0, 3.8, 0, 18);
}

function array(out: Out) {
  const { body, glow } = out;
  body.cylinder(3.3, 3.4, 0.2, '#2a2f4a', 0, 0.1, 0, 36);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    body.box(0.45, 1.6, 0.45, '#6f6c80', Math.sin(a) * 2.9, 0.9, Math.cos(a) * 2.9);
    glow.box(0.3, 0.3, 0.3, '#9fb8ff', Math.sin(a) * 2.9, 1.9, Math.cos(a) * 2.9);
    // The lines between the stars, on the ground.
    const b = ((i + 4) / 9) * Math.PI * 2;
    const mx = ((Math.sin(a) + Math.sin(b)) / 2) * 2.4;
    const mz = ((Math.cos(a) + Math.cos(b)) / 2) * 2.4;
    const len = Math.hypot(Math.sin(b) - Math.sin(a), Math.cos(b) - Math.cos(a)) * 2.4;
    glow.box(0.08, 0.04, len, '#6f8aff', mx, 0.24, mz, Math.atan2(Math.sin(b) - Math.sin(a), Math.cos(b) - Math.cos(a)));
  }
}

function serpent(out: Out) {
  const { body } = out;
  body.box(3.6, 0.8, 3.6, '#6f6a58', 0, 0.4, 0);
  body.add(new THREE.TorusKnotGeometry(1.1, 0.34, 90, 8, 2, 3), '#2f8a5a', Kit.at(0, 2.6, 0));
  body.add(new THREE.ConeGeometry(0.45, 1.3, 8).rotateX(-Math.PI / 2.4), '#2f8a5a', Kit.at(0, 4.3, 0.6));
}

function moon(out: Out) {
  const { body, glow } = out;
  glow.cylinder(2.6, 2.6, 0.06, '#7a0e14', 0, 0.06, 0, 28);
  body.cylinder(2.8, 2.9, 0.3, '#2a2224', 0, 0.02, 0, 28);
  body.box(0.22, 7, 0.22, '#141214', 0, 3.5, -1.2);
  glow.add(new THREE.TorusGeometry(1.4, 0.3, 8, 24, Math.PI * 1.3), '#d42a2a', Kit.at(0, 7.4, -1.2).multiply(new THREE.Matrix4().makeRotationZ(0.9)));
}

function ribs(out: Out, p: Piece) {
  const i = p.storeys ?? 0;
  const r = ribReach(i);
  out.body.add(new THREE.TorusGeometry(r, 0.5, 6, 18, Math.PI * 0.95).rotateY(Math.PI / 2).rotateX(0.12), BONE, Kit.at(0, -0.4, 0));
  if (i === 0) out.body.add(new THREE.CylinderGeometry(0.9, 0.7, 30, 8).rotateZ(Math.PI / 2), BONE, Kit.at(15, 0.3, -r + 0.5));
}

function skull(out: Out, p: Piece) {
  const { body } = out;
  body.add(new THREE.SphereGeometry(1, 12, 10).scale(p.w / 2, 3, p.d / 2), BONE, Kit.at(0, 1.5, 0));
  for (const x of [-1.6, 1.6]) body.add(new THREE.SphereGeometry(0.9, 8, 6), '#1a1614', Kit.at(x, 2.4, p.d / 2 - 0.6));
  for (const x of [-1, 1]) body.add(new THREE.ConeGeometry(0.6, 4, 8).rotateZ(x * -0.8), '#b8ac92', Kit.at(x * 3.4, 4.6, -0.5));
}

function blade(out: Out, p: Piece) {
  out.body.box(0.35, 3.2, 0.1, STEEL, 0, 1.2, 0, 0, 0.12 * Math.sin(p.x), 0.15 * Math.cos(p.z));
  out.body.box(1.1, 0.18, 0.25, '#5a4a3a', 0, 2.8, 0);
}

function banner(out: Out, p: Piece) {
  out.body.box(0.14, 5.5, 0.14, '#3a2c20', 0, 2.75, 0, 0, 0.1);
  out.body.box(1.3, 2.2, 0.06, '#7a2a24', 0.7, 4.2, 0, 0, 0.06);
  void p;
}

// ── The wilds (M19.5) ─────────────────────────────────────────

const BARK = '#4a3a2c';
const DEADWOOD = '#6a625a';
const RUST = '#7a5040';

/** Where a road out ends: a carved stone with a little roof, naming where the road goes. */
function waystone(out: Out, p: Piece) {
  const { body } = out;
  body.box(1.9, 0.4, 1.3, p.style.base, 0, 0.2, 0);
  body.box(1.1, 3.1, 0.5, '#8a857a', 0, 1.95, 0);
  body.add(roofGeometry(1.5, 0.9, 0.45, 0.2, 0.1), p.style.roof, Kit.at(0, 3.5, 0));
  if (p.label) plaque(out, p, [0, 2.3, 0.27], 0.95, 1.5, { text: p.label });
}

/** A carved tablet on a tortoise's back. */
function stele(out: Out, p: Piece) {
  const { body, glow } = out;
  const stone = '#6d6a62';
  body.add(new THREE.SphereGeometry(1, 12, 8).scale(1.3, 0.55, 1.6), stone, Kit.at(0, 0.35, 0));
  body.add(new THREE.SphereGeometry(0.4, 8, 6), stone, Kit.at(0, 0.55, 1.65));
  body.box(1.5, 4.4, 0.5, stone, 0, 2.9, 0);
  body.box(1.8, 0.5, 0.65, darker(stone), 0, 5.3, 0);
  // The nine serpents, round the column; the weeping stele's water; the blank one is blank.
  if (p.mark === 'serpentStele') for (let i = 0; i < 9; i++) body.box(0.12, 0.12, 0.55, '#2f5a3a', -0.5 + (i % 3) * 0.5, 1.5 + Math.floor(i / 3) * 1.2, 0.02, 0, 0, 0.6);
  else if (p.mark === 'weepingStele') glow.box(0.9, 3.6, 0.04, '#7fb8d8', 0, 2.9, 0.27);
  else if (p.mark !== 'skyStele') for (let i = 0; i < 6; i++) body.box(0.08, 3, 0.04, '#3a3834', -0.5 + i * 0.2, 2.9, 0.26);
}

/** A boulder cut clean in two, the cut faces bright. */
function splitStone(out: Out) {
  const { body } = out;
  for (const side of [-1, 1]) {
    const half = new THREE.SphereGeometry(1.9, 12, 9, side < 0 ? Math.PI : 0, Math.PI).scale(0.9, 1, 1.2);
    body.add(half, '#7d786e', Kit.at(side * 0.35, 1.4, 0));
    body.add(new THREE.CircleGeometry(1.9, 16).scale(1.2, 1, 1).rotateY(Math.PI / 2), '#cfcac0', Kit.at(side * 0.33, 1.4, 0).multiply(new THREE.Matrix4().makeRotationY(side < 0 ? 0 : Math.PI)));
  }
}

/** An old tree: a trunk wider than a man is tall, low heavy branches, a broad crown. */
function oldTree(out: Out, p: Piece) {
  const { body } = out;
  const big = p.mark === 'motherTree' ? 1.5 : 1;
  body.cylinder(0.9 * big, 1.4 * big, 7 * big, BARK, 0, 3.5 * big, 0, 10);
  // Roots spreading out along the ground.
  for (let i = 0; i < 6; i++) body.box(0.5 * big, 0.4, 2.4 * big, BARK, Math.sin(i) * 1.4 * big, 0.2, Math.cos(i) * 1.4 * big, i, 0, 0);
  // The seat the disciples wore into the lowest branch.
  body.box(0.55, 0.5, 4.2, BARK, 1.8, 2.4, 0, Math.PI / 2, 0, 0.12);
  for (let i = 0; i < 4; i++) body.box(0.4, 0.4, 3.4 * big, BARK, Math.sin(i * 1.7) * 1.5, 5 * big + i * 0.6, Math.cos(i * 1.7) * 1.5, i * 1.7, 0.5, 0);
  const crown = p.mark === 'motherTree' ? '#3f7a34' : '#4f8a58';
  for (const [x, y, z, r] of [[0, 8.4, 0, 4], [2.6, 7.2, 1, 3], [-2.4, 7.4, -1.2, 3.2], [0.6, 7, -2.6, 2.8], [-1, 9.6, 1.2, 2.6]]) {
    body.add(new THREE.SphereGeometry(r * big, 10, 7).scale(1, 0.62, 1), crown, Kit.at(x * big, y * big, z * big));
  }
}

/** A dead tree: grey, bare, forked. The oath willow wears red, the split pine its talismans. */
function deadTree(out: Out, p: Piece) {
  const { body } = out;
  const split = p.mark === 'thunderSplitPine';
  if (split) for (const side of [-1, 1]) body.box(0.5, 7, 0.9, '#3a3430', side * 0.35, 3.5, 0, 0, 0, side * 0.1);
  else body.cylinder(0.45, 0.75, 6.5, DEADWOOD, 0, 3.25, 0, 8);
  for (let i = 0; i < 6; i++) body.box(0.2, 0.2, 2.6 + (i % 3), DEADWOOD, Math.sin(i * 2.1) * 0.9, 3.5 + i * 0.6, Math.cos(i * 2.1) * 0.9, i * 2.1, -0.7, 0);
  const tag = split ? '#e8d27a' : '#b8201e';
  for (let i = 0; i < 16; i++) {
    const a = i * 2.3;
    const r = 1 + (i % 4) * 0.45;
    body.box(split ? 0.25 : 0.12, split ? 0.4 : 0.9, 0.03, tag, Math.sin(a) * r, (split ? 2 : 3.3) + (i % 5) * 0.7, Math.cos(a) * r, a);
  }
}

/** What is left of a building: its platform, broken pillars, a fallen one. */
function ruin(out: Out, p: Piece) {
  const { body } = out;
  const stone = '#8a857a';
  if (p.mark === 'cloudWashingSteps') {
    // Steps up to a platform with nothing on it.
    for (let i = 0; i < 6; i++) body.box(5 - i * 0.2, 0.35, 1.1, stone, 0, 0.18 + i * 0.35, 3.95 - i * 0.7);
    body.box(8, 2.14, 5, stone, 0, 1.07, -2.6);
  } else {
    body.box(9, 0.5, 7, stone, 0, 0.25, 0);
  }
  const top = p.mark === 'cloudWashingSteps' ? 2.1 : 0.5;
  const heights = [3.6, 1.4, 2.6, 0.9];
  [[-3.5, -2.5], [3.5, -2.5], [-3.5, 2.5], [3.5, 2.5]].forEach(([x, z], i) => body.cylinder(0.42, 0.48, heights[i], p.style.pillar, x, (p.mark === 'cloudWashingSteps' && z > 0 ? 0.5 : top) + heights[i] / 2, z, 10));
  body.add(new THREE.CylinderGeometry(0.42, 0.42, 3.2, 10).rotateZ(Math.PI / 2), p.style.pillar, p.mark === 'cloudWashingSteps' ? Kit.at(0, top + 0.42, -3.9) : Kit.at(0.4, top + 0.42, 0.3, 0.5));
  if (p.mark === 'drownedShrine') {
    // Only its roof and its altar above the water.
    body.add(roofGeometry(8, 6, 1.6, 0.8, 0.4), p.style.roof, Kit.at(0, 3.2, 0));
    body.box(1.4, 1, 0.9, '#3a3230', 0, 1, 0);
    out.glow.box(0.3, 0.3, 0.3, '#ffb34a', 0, 1.65, 0);
  }
  if (p.mark === 'vineEatenGate') {
    // A gate, swallowed by vines.
    for (const x of [-3.5, 3.5]) body.cylinder(0.45, 0.5, 6, '#6a5a4a', x, 3.5, -2.5, 10);
    body.box(9, 0.6, 0.7, '#6a5a4a', 0, 6.3, -2.5);
    for (let i = 0; i < 22; i++) body.box(0.18, 1.6, 0.18, '#3f6a2e', -4 + (i * 0.37) % 8, 1 + (i % 6) * 0.9, -2.1 + (i % 3) * 0.2, 0, 0, 0.4 * Math.sin(i));
  }
}

/** A seated figure, the size of a building. */
function statue(out: Out, p: Piece) {
  const { body } = out;
  const colossus = p.mark === 'ashColossus';
  const idol = p.mark === 'coiledIdol';
  const stone = colossus ? '#8a8078' : idol ? '#7a8a70' : '#9fb4bc';
  const k = colossus ? 1.5 : 1;
  body.box(5, 0.8, 4.4, '#6f6a60', 0, 0.4, 0);
  if (idol) {
    body.add(new THREE.TorusGeometry(1.5, 0.55, 8, 20).rotateX(Math.PI / 2), stone, Kit.at(0, 1.4, 0));
    body.add(new THREE.TorusGeometry(1.1, 0.5, 8, 18).rotateX(Math.PI / 2), stone, Kit.at(0, 2.3, 0));
    body.cylinder(0.45, 0.55, 2.4, stone, 0, 3.8, 0, 10);
    body.add(new THREE.SphereGeometry(0.75, 10, 8).scale(1, 1.1, 0.9), stone, Kit.at(0, 5.3, 0.2));
    body.cylinder(0.55, 0.45, 0.35, '#3a3230', 0, 1, 2.3, 10);
    return;
  }
  body.add(new THREE.ConeGeometry(1.8 * k, 3.4 * k, 10), stone, Kit.at(0, 0.8 + 1.7 * k, -0.2));
  body.box(3.6 * k, 0.9 * k, 1.8 * k, stone, 0, 0.8 + 0.45 * k, 0.8 * k);
  body.add(new THREE.SphereGeometry(0.75 * k, 12, 10), stone, Kit.at(0, 0.8 + 3.9 * k, -0.2));
  if (p.mark === 'frozenSage') {
    // The ice round him, pale and clear enough to see the robes through.
    body.box(4.2, 5.6, 3.6, '#d4ecf4', 0, 3.6, 0);
    body.box(1.6, 0.6, 1.2, '#2f4a6a', 0, 3.2, 0.9);
  }
}

/** Standing stones in a ring, their carved faces turned in. */
function stones(out: Out) {
  const { body } = out;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    body.box(1.1, 2.6 + (i % 3) * 0.5, 0.7, '#6f6c68', Math.sin(a) * 6, 1.3, Math.cos(a) * 6, a);
  }
  body.cylinder(1.6, 1.8, 0.4, '#5f5c58', 0, 0.2, 0, 14);
}

/** A still round pool with a stone rim. */
function pool(out: Out) {
  const { body } = out;
  body.add(new THREE.TorusGeometry(5.2, 0.45, 6, 32).rotateX(Math.PI / 2), '#7a7670', Kit.at(0, 0.2, 0));
  body.add(new THREE.CircleGeometry(5.2, 32).rotateX(-Math.PI / 2), '#b8d0dc', Kit.at(0, 0.12, 0));
}

/** Black glass where the earth fire broke through, still glowing at the bottom. */
function crater(out: Out) {
  const { body, glow } = out;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const r = 5 + (i % 4) * 0.8;
    body.add(new THREE.TetrahedronGeometry(0.8 + (i % 3) * 0.4), '#1a1618', Kit.at(Math.sin(a) * r, 0.4, Math.cos(a) * r, a));
  }
  body.add(new THREE.CircleGeometry(4.8, 28).rotateX(-Math.PI / 2), '#2a2224', Kit.at(0, 0.06, 0));
  glow.add(new THREE.CircleGeometry(1.8, 20).rotateX(-Math.PI / 2), '#ff6a2a', Kit.at(0, 0.1, 0));
}

/** Swords driven point-down in their hundreds, rusted but one. */
function swords(out: Out) {
  const { body } = out;
  for (let i = 0; i < 70; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt(i / 70) * 6.5;
    const colour = i === 23 ? STEEL : RUST;
    body.box(0.2, 1.8, 0.05, colour, Math.sin(a) * r, 0.7, Math.cos(a) * r, a, 0.15 * Math.sin(i), 0.15 * Math.cos(i * 1.3));
    body.box(0.6, 0.1, 0.12, '#3a2c20', Math.sin(a) * r, 1.6, Math.cos(a) * r, a);
  }
}

/** Two jawbones in an arch over the sand, with teeth. */
function jaw(out: Out) {
  const { body } = out;
  for (const z of [-0.8, 0.8]) {
    body.add(new THREE.TorusGeometry(5.2, 0.55, 8, 22, Math.PI), BONE, Kit.at(0, 0, z));
    for (let i = 1; i < 10; i++) {
      const a = (i / 10) * Math.PI;
      body.add(new THREE.ConeGeometry(0.22, 0.9, 6).rotateZ(Math.PI / 2 + a), '#efe8d8', Kit.at(Math.cos(a) * 4.6, Math.sin(a) * 4.6, z));
    }
  }
}

/** A bronze bell sunk slantwise in the sand. */
function tideBell(out: Out) {
  const { body } = out;
  const tilt = new THREE.Matrix4().makeRotationZ(0.45);
  body.add(new THREE.CylinderGeometry(1.1, 1.6, 2.6, 18), BRONZE, Kit.at(0, 1, 0).multiply(tilt));
  body.add(new THREE.SphereGeometry(1.1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), BRONZE, Kit.at(-0.58, 2.2, 0).multiply(tilt));
  body.add(new THREE.TorusGeometry(0.35, 0.1, 6, 12), darker(BRONZE), Kit.at(-1, 3.1, 0).multiply(tilt));
}

/** A furnace the height of three men, cracked from lip to foot. */
function furnace(out: Out) {
  const { body } = out;
  body.box(4.6, 0.5, 4.6, '#5a524a', 0, 0.25, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    body.box(0.5, 2, 0.5, BRONZE, Math.sin(a) * 1.4, 1.4, Math.cos(a) * 1.4);
  }
  body.cylinder(2.2, 1.6, 3.2, darker(BRONZE, 0.8), 0, 4, 0, 18);
  body.cylinder(2.4, 2.4, 0.35, darker(BRONZE, 0.6), 0, 5.7, 0, 18);
  body.box(0.18, 3.6, 0.2, '#120e0c', 0.2, 4, 2.05, 0, 0, 0.12);
}

/** One banner still upright on its hill, colourless with age. */
function tallBanner(out: Out) {
  const { body } = out;
  body.box(0.6, 0.6, 0.6, '#5a524a', 0, 0.3, 0);
  body.cylinder(0.1, 0.13, 9, '#3a2c20', 0, 4.8, 0, 6);
  body.box(1.9, 3.4, 0.05, '#9a9284', 1, 7.4, 0, 0, 0.05);
  body.box(0.4, 1.2, 0.05, '#9a9284', 1.6, 5.2, 0, 0, 0.3);
}

/**
 * Draws every piece of a site into its kits, and says where its signboards hang. Pieces `elsewhere`
 * says are drawn another way (a building's 3D model, buildingModels.ts) are left out.
 */
/** Stone under a piece, down to where the ground falls away to (site.ts, `foot`). */
function foundation(out: Out, p: Piece) {
  const depth = (p.foot ?? 0) + 0.4;
  // A wall's footing is its own width; a building's sits just inside its eaves.
  // A wall's footing is its own width, and runs on into the next length's; a building's sits inside.
  const walled = p.kind === 'wall' || p.kind === 'terraceWall' || p.kind === 'terraceCorner';
  const w = walled ? p.w : p.w * 0.94;
  const d = walled ? p.d * 1.1 : p.d * 0.94;
  // A bridgehead is two pillars with the way between them: a footing under each.
  if (p.model === 'bridgehead') for (const side of [-1, 1]) out.body.box(1.5, depth, d, p.style.base, (side * 2.9 * p.w) / 7.2, 0.05 - depth / 2, 0);
  else out.body.box(w, depth, d, p.style.base, 0, 0.05 - depth / 2, 0);
}

/**
 * The stairs up to a sect: broad stone steps from the road's end to the gate, between low walls
 * that run down to the ground, with a lantern post at either side of the foot. Its front (+z) is
 * the foot; the walk climbs the graded road under it (site.ts), which the steps follow.
 */
function stairs(out: Out, p: Piece) {
  const { body } = out;
  const { from, to } = p.steps!;
  const rise = to - from;
  const n = Math.max(4, Math.round(rise / 0.32));
  const run = p.d / n;
  for (let i = 0; i < n; i++) {
    const top = ((i + 1) / n) * rise;
    // Each step reaches down to the foot, so there is never a gap under the flight.
    const z = p.d / 2 - (i + 0.5) * run;
    body.box(p.w - 1.2, top + 0.6, run + 0.02, p.style.base, 0, top / 2 - 0.3, z);
  }
  for (const x of [-p.w / 2 + 0.3, p.w / 2 - 0.3]) {
    for (let i = 0; i < n; i += 2) {
      const top = ((i + 2) / n) * rise + 0.9;
      const z = p.d / 2 - (i + 1) * run;
      body.box(0.6, top + 0.6, run * 2 + 0.02, p.style.wall, x, top / 2 - 0.3, z);
    }
    body.box(0.8, 2.4, 0.8, p.style.pillar, x, 1.2, p.d / 2 - 0.4);
    body.box(1.1, 0.5, 1.1, p.style.roof, x, 2.6, p.d / 2 - 0.4);
  }
}

export function buildSite(site: Site, elsewhere: (p: Piece) => boolean = () => false): { body: THREE.BufferGeometry; glow: THREE.BufferGeometry | null; plaques: Plaque[] } {
  const out: Out = { body: new Kit(), glow: new Kit(), plaques: [] };
  for (const p of site.pieces) {
    // Its foundation, drawn whether the piece itself is shapes or a model: stone from the lowest
    // ground under it up to just under its floor.
    if (p.foot) {
      out.body.push(Kit.at(p.x, p.y, p.z, p.rot));
      foundation(out, p);
      out.body.pop();
    }
    if (elsewhere(p)) continue;
    const m = Kit.at(p.x, p.y, p.z, p.rot);
    out.body.push(m);
    out.glow.push(m);
    switch (p.kind) {
      case 'house': hall(out, p); break;
      case 'hall': hall(out, p, { lanterns: !!p.label }); break;
      // In a village of thatch, the restaurant and teahouse are huts with a signboard.
      case 'restaurant':
        if (p.style.thatch) hut(out, p);
        else hall(out, p, { lanterns: true });
        break;
      case 'teahouse':
        if (p.style.thatch) hut(out, p);
        else hall(out, p, { balcony: true, lanterns: true });
        break;
      case 'auction': hall(out, p, { lanterns: true }); break;
      case 'hut': hut(out, p); break;
      case 'stall': stall(out, p); break;
      case 'pagoda': pagoda(out, p); break;
      case 'gate': gate(out, p); break;
      case 'arch': arch(out, p); break;
      case 'wall': wall(out, p); break;
      case 'gatehouse': gatehouse(out, p); break;
      case 'lantern': lantern(out, p); break;
      case 'pier': pier(out, p); break;
      case 'boat': boat(out, p, site.land.waterLevel); break;
      case 'bridge': bridge(out, p, site.land.waterLevel); break;
      case 'paving': paving(out, p); break;
      case 'kerb': out.body.box(p.w, 0.3, p.d, darker(p.style.base), 0, 0.15, 0); break;
      case 'footbridge': footbridge(out, p); break;
      case 'galleryRun':
      case 'galleryEnd':
      case 'galleryStair': galleryBay(out, p); break;
      case 'galleryCorner': galleryCorner(out, p); break;
      case 'terraceWall':
      case 'terraceCorner': terraceWall(out, p); break;
      case 'terraceStair': terraceStair(out, p); break;
      case 'chimney': chimney(out, p); break;
      case 'shrine': shrine(out, p); break;
      case 'well': well(out, p); break;
      case 'tower': tower(out, p); break;
      case 'paifang': paifang(out, p); break;
      case 'sword': sword(out); break;
      case 'bell': bell(out, p); break;
      case 'cauldron': cauldron(out); break;
      case 'array': array(out); break;
      case 'serpent': serpent(out); break;
      case 'moon': moon(out); break;
      case 'ribs': ribs(out, p); break;
      case 'skull': skull(out, p); break;
      case 'blade': blade(out, p); break;
      case 'banner': banner(out, p); break;
      case 'waystone': waystone(out, p); break;
      case 'stele': stele(out, p); break;
      case 'splitStone': splitStone(out); break;
      case 'oldTree': oldTree(out, p); break;
      case 'deadTree': deadTree(out, p); break;
      case 'ruin': ruin(out, p); break;
      case 'statue': statue(out, p); break;
      case 'stones': stones(out); break;
      case 'pool': pool(out); break;
      case 'crater': crater(out); break;
      case 'swords': swords(out); break;
      case 'jaw': jaw(out); break;
      case 'tideBell': tideBell(out); break;
      case 'furnace': furnace(out); break;
      case 'tallBanner': tallBanner(out); break;
      case 'stairs': stairs(out, p); break;
      case 'post': break;
      // A prop is drawn by its model alone: until that arrives there is nothing, which is better than a box.
      case 'prop': break;
    }
    out.body.pop();
    out.glow.pop();
  }
  return { body: out.body.build(), glow: out.glow.empty ? null : out.glow.build(), plaques: out.plaques };
}

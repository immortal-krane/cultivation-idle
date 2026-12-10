import type { Style } from './site';

/**
 * Repainting a model's paint in a place's colours, pixel by pixel (buildingModels.ts says which
 * colours). Pure, with nothing but types imported, so the paint worker (paint.worker.ts) can do it
 * off the main thread: done there, arriving in a town no longer stops the picture for each kind of
 * building (2026-12-04).
 */

export const PARTS = ['roof', 'wall', 'pillar', 'base'] as const;

/** Where on a model a pixel of its paint lies (paintZones): which parts it can belong to. */
export const ZONE = { anywhere: 0, low: 1, high: 2 } as const;

/** By zone, whether each part (in PARTS' order) is allowed: low is stone or wood, high not stone. */
const ALLOWED: readonly (readonly boolean[])[] = [
  [true, true, true, true],
  [false, false, true, true],
  [true, true, true, false],
];

/**
 * How high the plinth, its steps and its balustrade reach, as a share of a model's height: a fifth
 * on a hall or a house, much less on a tall pagoda, whose first storey's walls start low.
 */
export const PLINTH = 0.2;

/**
 * Which zone each pixel of a model's paint is in, from the triangles painted with it: a triangle
 * whose middle is in the bottom `plinth` of the model's height is low, any other high; a pixel no triangle
 * uses can be anything. `uv` and `position` are the mesh's, `index` its triangles; the paint is
 * `width` by `height`, its first row at v = 0, as glTF lays it out.
 */
export function paintZones(position: ArrayLike<number>, uv: ArrayLike<number>, index: ArrayLike<number>, width: number, height: number, plinth = PLINTH): Uint8Array {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 1; i < position.length; i += 3) {
    lo = Math.min(lo, position[i]);
    hi = Math.max(hi, position[i]);
  }
  const cut = lo + (hi - lo) * plinth;
  const zones = new Uint8Array(width * height);
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2];
    const zone = (position[3 * a + 1] + position[3 * b + 1] + position[3 * c + 1]) / 3 < cut ? ZONE.low : ZONE.high;
    fillTriangle(zones, width, height, zone, uv[2 * a] * width, uv[2 * a + 1] * height, uv[2 * b] * width, uv[2 * b + 1] * height, uv[2 * c] * width, uv[2 * c + 1] * height);
  }
  return zones;
}

/** Marks every pixel whose centre a triangle (in pixels) covers, edges included. */
function fillTriangle(out: Uint8Array | Int8Array, w: number, h: number, value: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number) {
  eachPixel(w, h, ax, ay, bx, by, cx, cy, (i) => {
    out[i] = value;
  });
}

/** Calls `on` with the index of every pixel whose centre a triangle (in pixels) covers, edges included. */
function eachPixel(w: number, h: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number, on: (i: number) => void) {
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)));
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (Math.abs(area) < 1e-9) return;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
      const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
      const w2 = 1 - w0 - w1;
      // A little slack, so a seam between two triangles leaves no pixel unclaimed.
      if (w0 >= -0.02 && w1 >= -0.02 && w2 >= -0.02) on(y * w + x);
    }
  }
}

/** No part decided for this pixel (`paintParts`): no triangle is painted with it. */
export const NO_PART = -1;
const ROOF = 0;
/** How far up a triangle may face and still be upright, not roof: the y of its unit normal. */
const STEEP = 0.3;

/** A colour as lightness and two hue axes (red against green, yellow against blue). */
function opponent(r: number, g: number, b: number): [number, number, number] {
  return [lum(r, g, b), r - g, (r + g) / 2 - b];
}

/** The y of a triangle's unit normal: 1 facing straight up, 0 upright. */
function upness(position: ArrayLike<number>, a: number, b: number, c: number): number {
  const ux = position[3 * b] - position[3 * a], uy = position[3 * b + 1] - position[3 * a + 1], uz = position[3 * b + 2] - position[3 * a + 2];
  const vx = position[3 * c] - position[3 * a], vy = position[3 * c + 1] - position[3 * a + 1], vz = position[3 * c + 2] - position[3 * a + 2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz);
  return len > 0 ? ny / len : 0;
}

/**
 * Which part of the building (in PARTS' order: roof, wall, pillar, base) each pixel of a model's paint
 * belongs to, decided a triangle at a time rather than a pixel at a time. Judged alone, a tile's lit
 * edge looked like wall and a shadowed one like roof, and a repainted roof came out blotched in two
 * colours; a triangle's paint taken together is plainly roof. Each triangle takes the part nearest its
 * average colour that its height allows (ZONE, `plinth` as paintZones), then follows its neighbours
 * where most of them agree on another, so a stray bright triangle in a roof stays roof. Gilding is left
 * out of the average (recolour keeps it as painted). A pixel no triangle uses is NO_PART.
 */
export function paintParts(position: ArrayLike<number>, uv: ArrayLike<number>, index: ArrayLike<number>, pixels: ArrayLike<number>, width: number, height: number, from: Style, plinth = PLINTH, gilt = true): Int8Array {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 1; i < position.length; i += 3) {
    lo = Math.min(lo, position[i]);
    hi = Math.max(hi, position[i]);
  }
  const cut = lo + (hi - lo) * plinth;
  // Told apart by hue more than by lightness: a model's paint is lighter or darker than the colours it
  // is said to be painted in, and by lightness alone dark stone came out red pillar and dark wood roof.
  const src = PARTS.map((k) => opponent(...rgb(from[k])));
  const triangles = index.length / 3;
  const part = new Int8Array(triangles);
  const near = (r: number, g: number, b: number, zone: number, steep: boolean) => {
    const [l, x, y] = opponent(r, g, b);
    let best = 0;
    let bestD = Infinity;
    for (let k = 0; k < src.length; k++) {
      if (!ALLOWED[zone][k]) continue;
      // A wall, a door or a window is upright; a roof slopes. Its upright edges follow their neighbours.
      if (steep && k === ROOF) continue;
      const [sl, sx, sy] = src[k];
      const d = (l - sl) ** 2 + 3 * ((x - sx) ** 2 + (y - sy) ** 2);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    return best;
  };
  const zoneOf = new Uint8Array(triangles);
  for (let t = 0; t < triangles; t++) {
    const a = index[3 * t], b = index[3 * t + 1], c = index[3 * t + 2];
    const zone = (position[3 * a + 1] + position[3 * b + 1] + position[3 * c + 1]) / 3 < cut ? ZONE.low : ZONE.high;
    zoneOf[t] = zone;
    const steep = Math.abs(upness(position, a, b, c)) < STEEP;
    let r = 0, g = 0, bl = 0, n = 0;
    eachPixel(width, height, uv[2 * a] * width, uv[2 * a + 1] * height, uv[2 * b] * width, uv[2 * b + 1] * height, uv[2 * c] * width, uv[2 * c + 1] * height, (i) => {
      const p = 4 * i;
      if (gilt && isGilt(pixels[p], pixels[p + 1], pixels[p + 2])) return;
      r += pixels[p];
      g += pixels[p + 1];
      bl += pixels[p + 2];
      n++;
    });
    if (n === 0) {
      // Too small to cover a pixel's centre: its paint is the pixel at its middle.
      const x = Math.min(width - 1, Math.max(0, Math.floor(((uv[2 * a] + uv[2 * b] + uv[2 * c]) / 3) * width)));
      const y = Math.min(height - 1, Math.max(0, Math.floor(((uv[2 * a + 1] + uv[2 * b + 1] + uv[2 * c + 1]) / 3) * height)));
      const p = 4 * (y * width + x);
      r = pixels[p];
      g = pixels[p + 1];
      bl = pixels[p + 2];
      n = 1;
    }
    part[t] = near(r / n, g / n, bl / n, zone, steep);
  }
  smoothParts(part, zoneOf, position, index);
  const out = new Int8Array(width * height).fill(NO_PART);
  for (let t = 0; t < triangles; t++) {
    const a = index[3 * t], b = index[3 * t + 1], c = index[3 * t + 2];
    fillTriangle(out, width, height, part[t], uv[2 * a] * width, uv[2 * a + 1] * height, uv[2 * b] * width, uv[2 * b + 1] * height, uv[2 * c] * width, uv[2 * c + 1] * height);
  }
  return out;
}

/**
 * A triangle whose neighbours (sharing an edge in space, however the paint is cut) mostly agree on
 * another part takes theirs, if its height allows it. Twice over, so a pair of strays goes too.
 */
function smoothParts(part: Int8Array, zoneOf: Uint8Array, position: ArrayLike<number>, index: ArrayLike<number>) {
  // Corners at the same place are one corner, though a seam in the paint gives them two indices.
  const corner = new Map<string, number>();
  const id = (v: number) => {
    const key = `${Math.round(position[3 * v] * 1e4)},${Math.round(position[3 * v + 1] * 1e4)},${Math.round(position[3 * v + 2] * 1e4)}`;
    let hit = corner.get(key);
    if (hit === undefined) {
      hit = corner.size;
      corner.set(key, hit);
    }
    return hit;
  };
  const triangles = part.length;
  const ids = new Int32Array(index.length);
  for (let i = 0; i < index.length; i++) ids[i] = id(index[i]);
  const edges = new Map<number, number[]>();
  const edgeKey = (p: number, q: number) => (p < q ? p * 4_194_304 + q : q * 4_194_304 + p);
  for (let t = 0; t < triangles; t++) {
    for (let e = 0; e < 3; e++) {
      const k = edgeKey(ids[3 * t + e], ids[3 * t + ((e + 1) % 3)]);
      const list = edges.get(k);
      if (list) list.push(t);
      else edges.set(k, [t]);
    }
  }
  const neighbours: number[][] = Array.from({ length: triangles }, () => []);
  for (const list of edges.values()) {
    for (const t of list) for (const u of list) if (t !== u) neighbours[t].push(u);
  }
  for (let pass = 0; pass < 2; pass++) {
    const next = Int8Array.from(part);
    for (let t = 0; t < triangles; t++) {
      const ns = neighbours[t];
      if (ns.length < 2) continue;
      const votes = [0, 0, 0, 0];
      for (const u of ns) votes[part[u]]++;
      let best = part[t];
      for (let k = 0; k < votes.length; k++) if (votes[k] > votes[best]) best = k;
      if (best !== part[t] && votes[best] * 2 > ns.length && ALLOWED[zoneOf[t]][best]) next[t] = best;
    }
    part.set(next);
  }
}

export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Whether painting in `to` changes anything of a model painted in `from`. */
export function changesColour(from: Style, to: Style): boolean {
  return PARTS.some((k) => from[k].toLowerCase() !== to[k].toLowerCase());
}

/**
 * Gilding: bright, warm, strongly coloured gold, which stays gold in every place's colours (an
 * auction house's gilded pillars, a hall's brackets). Wood is browner and darker, and is repainted.
 */
export function isGilt(r: number, g: number, b: number): boolean {
  return r > 140 && g > 0.6 * r && g < 0.95 * r && (r - b) / r > 0.5;
}

/**
 * A model's paint turned into another place's colours, in place. Each pixel is taken for the part of
 * a building its colour is nearest (roof, wall, pillar or base, as `from` paints them) and painted
 * in `to`'s colour for that part, as light or as dark as it was against `from`'s: the tiles, the
 * grain and the shading stay, the colours change. Painting a model in its own colours changes
 * nothing. Returns whether anything changed.
 *
 * Which part a pixel belongs to is read from `guide`, a softened copy of the same paint, when there
 * is one: a dark mortar line between stones, judged alone, looks like roof, and came out in the
 * roof's colour, a speckle across every plinth; judged with the stone round it, it is stone.
 *
 * `zones`, one per pixel, says where on the model the pixel is painted (`ZONE`): low down, on the
 * plinth and the steps, it can only be stone or wood; above, never stone. Stone in shadow is as
 * dark as a roof, and colour alone took whole balustrades for roof.
 *
 * `parts`, one per pixel (paintParts), says outright which part a pixel belongs to where a triangle
 * decided it; colour then only says whether it is gilding or a kept colour. Where it is NO_PART the
 * pixel is judged by colour as above.
 */
export function recolour(pixels: Uint8ClampedArray, from: Style, to: Style, guide: Uint8ClampedArray = pixels, zones?: Uint8Array, gilt = true, keep: string[] = [], parts?: Int8Array): boolean {
  if (!changesColour(from, to)) return false;
  const kept = keep.map(rgb);
  const src = PARTS.map((k) => rgb(from[k]));
  const dst = PARTS.map((k) => rgb(to[k]));
  const srcLum = src.map(([r, g, b]) => Math.max(8, lum(r, g, b)));
  // A part that keeps its colour here is left exactly as painted, every shade of it.
  const same = PARTS.map((k) => from[k].toLowerCase() === to[k].toLowerCase());
  for (let i = 0; i < pixels.length; i += 4) {
    if (gilt && isGilt(pixels[i], pixels[i + 1], pixels[i + 2])) continue;
    const r = guide[i], g = guide[i + 1], b = guide[i + 2];
    const zone = zones ? zones[i >> 2] : ZONE.anywhere;
    const decided = parts ? parts[i >> 2] : NO_PART;
    let best = 0;
    let bestD = Infinity;
    let keeps = false;
    for (const [sr, sg, sb] of kept) {
      const d = 2 * (r - sr) ** 2 + 4 * (g - sg) ** 2 + 3 * (b - sb) ** 2;
      if (d < bestD) {
        bestD = d;
        keeps = true;
      }
    }
    for (let k = 0; k < src.length; k++) {
      if (decided !== NO_PART ? k !== decided : !ALLOWED[zone][k]) continue;
      const [sr, sg, sb] = src[k];
      // Weighted the way the eye weighs them, so a grey roof and a grey plinth are told apart by
      // how light they are.
      const d = 2 * (r - sr) ** 2 + 4 * (g - sg) ** 2 + 3 * (b - sb) ** 2;
      if (d < bestD) {
        bestD = d;
        best = k;
        keeps = false;
      }
    }
    if (keeps) continue;
    if (same[best]) continue;
    const k = lum(pixels[i], pixels[i + 1], pixels[i + 2]) / srcLum[best];
    pixels[i] = Math.min(255, dst[best][0] * k);
    pixels[i + 1] = Math.min(255, dst[best][1] * k);
    pixels[i + 2] = Math.min(255, dst[best][2] * k);
  }
  return true;
}

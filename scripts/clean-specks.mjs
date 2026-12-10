// Removes stray marks from a portrait on a transparent ground: the faint "signature" an image model
// sometimes writes along an edge, or a speck of paint left far from the creature.
//
// Found on kneelingStatue.png: a line of blurred fake lettering along the bottom edge, beside the
// statue's base, which the game would have shown next to it in every fight. The original is left
// exactly as it came back (art/README.md); only the copy the game ships is cleaned, by `npm run art`.
//
// Deliberately narrow, because a creature is allowed pieces that are not joined to it - embers off a
// flame, a drop falling from a jaw, a wisp of qi. Two kinds of mark are removed, and nothing else:
//
//   1. A SPECK: small (under half a percent of the picture) and far - wholly outside the creature's
//      bounds grown by 8% of the width. (2% took an ember floating just below a creature for a
//      speck; see the ember test in clean-specks.test.ts.)
//   2. A LINE OF WRITING: four or more tiny marks of about the same height on one straight line,
//      in the outer tenth of the picture, and wholly outside the creature's bounds. Distance alone could not find this one: the statue's signature
//      sits right beside its base, closer than an ember is allowed to be. What gives it away is its
//      shape - a row of little separate letters along an edge - which an ember never has.
//
// Only pixels that are not part of the creature are ever cleared.

const SOLID = 40;
const SMALL_SHARE = 0.005;
const LETTER_SHARE = 0.002;
const MARGIN_SHARE = 0.08;
const EDGE_SHARE = 0.1;
const MIN_LETTERS = 4;
/** A far piece this close (2% of the width) to a kept piece is the next link of a trail, not a speck. */
const CHAIN_SHARE = 0.02;
/** Smaller than this is a fleck of paint, not a letter: about 80 pixels on a 1254px portrait. */
const FLECK_SHARE = 0.00005;

function components(data, W, H) {
  const n = W * H;
  const label = new Int32Array(n).fill(-1);
  const comps = [];
  const stack = [];
  for (let start = 0; start < n; start++) {
    if (label[start] >= 0 || data[start * 4 + 3] <= SOLID) continue;
    const id = comps.length;
    const c = { id, size: 0, minx: W, maxx: 0, miny: H, maxy: 0 };
    label[start] = id;
    stack.push(start);
    while (stack.length) {
      const p = stack.pop();
      const x = p % W;
      const y = (p / W) | 0;
      c.size++;
      if (x < c.minx) c.minx = x;
      if (x > c.maxx) c.maxx = x;
      if (y < c.miny) c.miny = y;
      if (y > c.maxy) c.maxy = y;
      const around = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p >= W ? p - W : -1, p < n - W ? p + W : -1];
      for (const q of around) {
        if (q < 0 || label[q] >= 0 || data[q * 4 + 3] <= SOLID) continue;
        label[q] = id;
        stack.push(q);
      }
    }
    comps.push(c);
  }
  return { label, comps };
}

/** Clears stray marks in place (RGBA, W × H). Returns how many marks were removed. */
export function cleanSpecks(data, W, H) {
  const n = W * H;
  const { label, comps } = components(data, W, H);
  if (comps.length < 2) return 0;
  const main = comps.reduce((a, b) => (b.size > a.size ? b : a));
  // The creature's bounds are those of every large piece of it, not only the largest: the rift
  // serpent and the severing wraith are painted cut through by bands of nothing, deliberately.
  const pieces = comps.filter((c) => c.size >= n * SMALL_SHARE);
  const body = {
    minx: Math.min(...pieces.map((c) => c.minx)),
    maxx: Math.max(...pieces.map((c) => c.maxx)),
    miny: Math.min(...pieces.map((c) => c.miny)),
    maxy: Math.max(...pieces.map((c) => c.maxy)),
  };
  const doomed = new Set();

  // 1. Specks far from the creature.
  const m = Math.round(W * MARGIN_SHARE);
  const small = (c) => c !== main && c.size < n * SMALL_SHARE;
  const isFar = (c) => c.maxx < body.minx - m || c.minx > body.maxx + m || c.maxy < body.miny - m || c.miny > body.maxy + m;
  // A trail of pieces is the creature too: upwardStone sheds a line of rock fragments below it, the
  // last of them past the margin but only a hand's width from the one before. So a small piece that
  // lies close to a piece already kept is kept, link by link. A lone speck has no such neighbour.
  const gap = Math.round(W * CHAIN_SHARE);
  const near = (a, b) =>
    a.minx <= b.maxx + gap && b.minx <= a.maxx + gap && a.miny <= b.maxy + gap && b.miny <= a.maxy + gap;
  const kept = comps.filter((c) => !small(c) || !isFar(c));
  const loose = comps.filter((c) => small(c) && isFar(c) && c.size >= n * FLECK_SHARE);
  for (let grew = true; grew; ) {
    grew = false;
    for (let i = loose.length - 1; i >= 0; i--) {
      if (kept.some((k) => near(k, loose[i]))) {
        kept.push(...loose.splice(i, 1));
        grew = true;
      }
    }
  }
  for (const c of comps) if (small(c) && !kept.includes(c)) doomed.add(c);

  // 2. A line of writing along an edge.
  const ex = W * EDGE_SHARE;
  const ey = H * EDGE_SHARE;
  const nearEdge = (c) => c.maxy > H - ey || c.miny < ey || c.minx < ex || c.maxx > W - ex;
  // Letters sit on one line: their middles within 1% of the height of each other, and their heights
  // within a factor of two. Loose "overlapping in height" also caught the scattered tips of flames,
  // wisps and feathers along six creatures' edges, which are the creature and must stay.
  // And a letter is a mark, not a fleck: every painting has flecks of a few pixels along its edges,
  // and four of those in a line are texture, not writing.
  // And writing is beside the creature, never within its bounds: the torn tips of a serpent's fins
  // and a wraith's trailing robe also lie in a row along the bottom edge, but inside its outline.
  const outside = (c) => c.maxx < body.minx || c.minx > body.maxx || c.maxy < body.miny || c.miny > body.maxy;
  const letters = comps.filter(
    (c) => c !== main && c.size < n * LETTER_SHARE && c.size >= n * FLECK_SHARE && nearEdge(c) && outside(c),
  );
  const mid = (c) => (c.miny + c.maxy) / 2;
  const tall = (c) => c.maxy - c.miny + 1;
  for (const c of letters) {
    const row = letters.filter(
      (o) => Math.abs(mid(o) - mid(c)) < H * 0.01 && tall(o) <= tall(c) * 2 && tall(c) <= tall(o) * 2 && Math.abs(o.minx - c.minx) < W * 0.25,
    );
    if (row.length >= MIN_LETTERS) for (const o of row) doomed.add(o);
  }

  // Clear each mark and the faint blur around it, but never a pixel of the creature or its trail.
  const keep = new Set([...pieces, ...kept].filter((c) => !doomed.has(c)).map((c) => c.id));
  for (const c of doomed) {
    for (let y = Math.max(0, c.miny - 6); y <= Math.min(H - 1, c.maxy + 6); y++) {
      for (let x = Math.max(0, c.minx - 6); x <= Math.min(W - 1, c.maxx + 6); x++) {
        const p = y * W + x;
        if (label[p] >= 0 && keep.has(label[p])) continue;
        data[p * 4 + 3] = 0;
      }
    }
  }
  return doomed.size;
}

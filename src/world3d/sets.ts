/**
 * Building sets: parts that join end to end at marked points with no gaps (docs/3D-WORLD-PLAN.md,
 * release 1, "New building sets"). Two sets so far, the covered timber gallery and the stone
 * terrace, and one thing built from them: the sword courtyard on a foothills terrace.
 *
 * Every part is laid on a grid of `UNIT` metres. Each has its joins (snaps), in its own frame: where
 * the next part meets it and which way that part runs. A run is built by putting each part's first
 * join on the last part's other join, so the parts meet exactly, whatever turns the run takes. Pure,
 * so the joins are tested without a screen (sets.test.ts); architecture.ts draws the parts.
 */

/** The grid, in metres: a gallery bay, a length of terrace wall. */
export const UNIT = 4;
/** A gallery's width, its floor's height and its eaves'. */
export const GALLERY = { width: 3, floor: 0.35, eaves: 2.9 } as const;
/** How far the courtyard's stairs run out in front of its wall. */
export const STAIR_RUN = 3;
/** A terrace wall's thickness, and how far its coping stands above the ground it holds up. */
export const TERRACE_WALL = { thick: 0.6, parapet: 0.45 } as const;

export type PartKind = 'galleryRun' | 'galleryCorner' | 'galleryEnd' | 'galleryStair' | 'terraceWall' | 'terraceCorner' | 'terraceStair';

/** A join: where, in the part's frame (+z ahead, +x its left), and which way the run goes on from it. */
export interface Snap {
  x: number;
  y: number;
  z: number;
  /** The heading the run carries on along, from this join: 0 is +z. */
  rot: number;
}

/** Each part's two joins: the one it is joined by (in) and the one the next part joins (out). */
export const SNAPS: Record<PartKind, { in: Snap; out: Snap }> = {
  // A straight bay of gallery, one unit long.
  galleryRun: { in: { x: 0, y: 0, z: -UNIT / 2, rot: 0 }, out: { x: 0, y: 0, z: UNIT / 2, rot: 0 } },
  // A corner: the run turns left a quarter, about a square the gallery's width.
  galleryCorner: { in: { x: 0, y: 0, z: -GALLERY.width / 2, rot: 0 }, out: { x: GALLERY.width / 2, y: 0, z: 0, rot: Math.PI / 2 } },
  // The end: a gable closes the run. Nothing joins its far side.
  galleryEnd: { in: { x: 0, y: 0, z: -UNIT / 2, rot: 0 }, out: { x: 0, y: 0, z: UNIT / 2, rot: 0 } },
  // A bay that climbs one terrace step, its floor in stairs.
  galleryStair: { in: { x: 0, y: 0, z: -UNIT / 2, rot: 0 }, out: { x: 0, y: 1.6, z: UNIT / 2, rot: 0 } },
  // A unit of terrace wall, its face to the -x side (the low ground), its back to the raised ground.
  terraceWall: { in: { x: 0, y: 0, z: -UNIT / 2, rot: 0 }, out: { x: 0, y: 0, z: UNIT / 2, rot: 0 } },
  // Its outside corner: the wall turns left a quarter round the terrace's corner.
  terraceCorner: { in: { x: 0, y: 0, z: -TERRACE_WALL.thick / 2, rot: 0 }, out: { x: TERRACE_WALL.thick / 2, y: 0, z: 0, rot: Math.PI / 2 } },
  // A flight of stairs up the wall, one unit wide, in the wall's line.
  terraceStair: { in: { x: 0, y: 0, z: -UNIT / 2, rot: 0 }, out: { x: 0, y: 0, z: UNIT / 2, rot: 0 } },
};

/** A part placed in the world: what, where its middle is, and which way it runs. */
export interface Placed {
  kind: PartKind;
  x: number;
  y: number;
  z: number;
  rot: number;
  /** A gallery's end: which of its ends the gable closes. */
  gable?: 'in' | 'out';
}

/** A point in a part's frame, in the world, for a part at (x, y, z) turned `rot`. */
export function toWorld(p: { x: number; z: number; rot: number; y: number }, s: Snap): Snap {
  const c = Math.cos(p.rot);
  const sn = Math.sin(p.rot);
  return { x: p.x + s.x * c + s.z * sn, y: p.y + s.y, z: p.z - s.x * sn + s.z * c, rot: p.rot + s.rot };
}

/**
 * A run of parts, end to end from `start` (a join in the world): each part's `in` join put on the
 * last one's `out`. The parts meet exactly; the test of a set is that they do.
 */
export function run(start: Snap, kinds: PartKind[]): Placed[] {
  const out: Placed[] = [];
  let at = start;
  for (const kind of kinds) {
    const { in: i } = SNAPS[kind];
    // The part turned so its `in` join faces the way the run goes, and moved so that join is at `at`.
    const rot = at.rot - i.rot;
    const c = Math.cos(rot);
    const sn = Math.sin(rot);
    const x = at.x - (i.x * c + i.z * sn);
    const z = at.z - (-i.x * sn + i.z * c);
    const y = at.y - i.y;
    const placed = { kind, x, y, z, rot };
    out.push(placed);
    at = toWorld(placed, SNAPS[kind].out);
  }
  return out;
}

/**
 * The sword courtyard: a square of level ground raised on a terrace wall, a flight of stairs up its
 * front, and a covered gallery round its back and both sides, the yard open in the middle for
 * practice. `size` units a side. Laid in the courtyard's own frame, its front (and stairs) to +z,
 * centred on the origin, the yard's floor at y 0; the site turns and places it (site.ts).
 */
export function courtyard(size = 5): { parts: Placed[]; half: number } {
  const half = (size * UNIT) / 2;
  const t = TERRACE_WALL.thick / 2;
  const parts: Placed[] = [];
  // The terrace wall round the outside, its face out, going round from the front-left corner:
  // along the front (stairs in its middle), up the right side, across the back and down the left.
  // Each corner turns the run a quarter to its left, and the face is on each part's right.
  const mid = Math.floor(size / 2);
  const front: PartKind[] = Array.from({ length: size }, (_, i) => (i === mid ? 'terraceStair' : 'terraceWall'));
  const side: PartKind[] = Array.from({ length: size }, () => 'terraceWall');
  const wall: PartKind[] = [...front, 'terraceCorner', ...side, 'terraceCorner', ...side, 'terraceCorner', ...side, 'terraceCorner'];
  parts.push(...run({ x: -half, y: 0, z: half + t, rot: Math.PI / 2 }, wall));
  // The gallery: round the back and both sides, a gallery's width and a little in from the wall, so
  // its bays fall on the grid between its corners. An end closes it at each front.
  const g = GALLERY.width / 2;
  const bays = size - 2;
  const corner = 2 * bays + g;
  const gallery: Placed[] = run({ x: corner, y: 0, z: -corner + g + UNIT * bays, rot: Math.PI }, [
    'galleryEnd',
    ...Array.from({ length: bays - 1 }, () => 'galleryRun' as const),
    'galleryCorner',
    ...Array.from({ length: bays }, () => 'galleryRun' as const),
    'galleryCorner',
    ...Array.from({ length: bays - 1 }, () => 'galleryRun' as const),
    'galleryEnd',
  ]);
  // The first end's gable faces the yard's front from the start of the run, the last's at its end.
  gallery[0].gable = 'in';
  gallery[gallery.length - 1].gable = 'out';
  parts.push(...gallery);
  return { parts, half };
}

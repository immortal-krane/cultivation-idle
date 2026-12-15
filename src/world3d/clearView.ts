/**
 * Keeping the trees out of the camera's way (docs/SPEC.md ("The redesign"), a small fix that shipped with it).
 *
 * The trees are scenery, not walls: the figure walks between them and the camera follows on its
 * orbit, which in the jungle's close forest put it inside a crown, looking out at leaves, or put a
 * trunk between it and you. A tree in the way now dissolves (an ink dither, WalkScene's
 * `Scattered`) and comes back once the way is clear. The rule for "in the way" is here, pure, so it
 * can be tested without a renderer.
 */

type P3 = { x: number; y: number; z: number };

/**
 * A tree's shape for this purpose, per unit of its scale: a crown (a ball, centred `crownY` up,
 * `crownR` across) on a trunk (`trunkR` thick, from the ground to the crown).
 */
export interface TreeBulk {
  crownY: number;
  crownR: number;
  trunkR: number;
  /**
   * A model's own shape, measured (shapeOf): its foliage in level bands from the ground up, in place
   * of the ball. A willow's curtains hang to the knee and a fir's boughs sweep the ground, and a ball
   * at crown height saw neither, so a willow behind you hid you and stayed.
   */
  shape?: TreeShape;
}

export interface TreeShape {
  /** How tall each band is, in metres at a scale of 1. */
  tall: number;
  /** Each band's middle, from the tree's foot, and how wide its wood and leaves reach round it. */
  bands: { x: number; z: number; r: number }[];
  /** The furthest any band reaches from the foot. */
  reach: number;
}

const BANDS = 12;

/**
 * A model's shape in bands, from its triangles (each three corners, x y z, standing on its foot).
 * Walked along the triangles' edges and not only their corners: a hanging strand is one long
 * triangle, with no corner between its top and its tip. A band reaches as far as most of what is in
 * it, so a few stray twigs do not make a tree as wide as their tips.
 */
export function shapeOf(triangles: ArrayLike<number>[], height: number): TreeShape {
  const tall = height / BANDS;
  const held: [number, number][][] = Array.from({ length: BANDS }, () => []);
  for (const t of triangles)
    for (let i = 0; i + 8 < t.length; i += 9)
      for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) {
        const dy = t[i + b + 1] - t[i + a + 1];
        const steps = Math.max(1, Math.ceil(Math.abs(dy) / (tall / 2)));
        for (let s = 0; s < steps; s++) {
          const k = s / steps;
          const band = Math.min(BANDS - 1, Math.max(0, Math.floor((t[i + a + 1] + dy * k) / tall)));
          held[band].push([t[i + a] + (t[i + b] - t[i + a]) * k, t[i + a + 2] + (t[i + b + 2] - t[i + a + 2]) * k]);
        }
      }
  const bands = held.map((at) => {
    if (!at.length) return { x: 0, z: 0, r: 0 };
    const x = at.reduce((sum, q) => sum + q[0], 0) / at.length;
    const z = at.reduce((sum, q) => sum + q[1], 0) / at.length;
    const far = at.map((q) => Math.hypot(q[0] - x, q[1] - z)).sort((p, q) => p - q);
    return { x, z, r: far[Math.floor((far.length - 1) * 0.9)] };
  });
  return { tall, bands, reach: Math.max(...bands.map((b) => Math.hypot(b.x, b.z) + b.r)) };
}

/**
 * Per kind of tree (regions.ts), sized to the geometries in WalkScene's `treeGeometry` with a
 * little to spare: the broadleaf's three round crowns reach 1.1 m out and 6 m up; the pine's cones
 * run from 1.5 m to 6.8 m. A dead tree is bare sticks, which hide nothing, so it is left alone.
 */
export const TREE_BULK: Record<string, TreeBulk | null> = {
  broadleaf: { crownY: 4.0, crownR: 2.7, trunkR: 0.45 },
  pine: { crownY: 4.1, crownR: 2.4, trunkR: 0.4 },
  snowpine: { crownY: 4.1, crownR: 2.4, trunkR: 0.4 },
  dead: null,
  none: null,
};

/** How close the camera itself may come to a crown's edge before the tree goes: the lens's width. */
const LENS = 0.6;
/** How near the line a branch may come: half the figure's width, or it hides an arm and half a face. */
const BESIDE = 0.25;
/** How many places along the line are looked at. */
const STEPS = 12;

/**
 * Whether a tree hides the figure from the camera, or holds the camera inside it.
 *
 * The line from the camera to the point it looks at (the figure's shoulders) is sampled along its
 * length; the tree is in the way if any sample is inside its crown or its trunk. The figure's own
 * end is left out, so a tree the figure merely stands beside is not taken away.
 */
export function inTheWay(tree: { x: number; y: number; z: number; scale: number; turn?: number }, bulk: TreeBulk, cam: P3, look: P3): boolean {
  const cy = tree.y + bulk.crownY * tree.scale;
  const cr = bulk.crownR * tree.scale;
  const tr = bulk.trunkR * tree.scale;
  const shape = bulk.shape;
  const reach = shape ? shape.reach * tree.scale + BESIDE : cr;
  // Quick out: a tree further from the line's middle than the line is long cannot touch it.
  const mx = (cam.x + look.x) / 2;
  const mz = (cam.z + look.z) / 2;
  const half = Math.hypot(cam.x - look.x, cam.z - look.z) / 2;
  if (Math.hypot(tree.x - mx, tree.z - mz) > half + reach + LENS) return false;
  if (shape) {
    const c = Math.cos(tree.turn ?? 0) * tree.scale;
    const n = Math.sin(tree.turn ?? 0) * tree.scale;
    const within = (x: number, y: number, z: number, more: number) => {
      const b = shape.bands[Math.floor((y - tree.y) / (shape.tall * tree.scale))];
      return !!b && b.r > 0 && Math.hypot(x - (tree.x + b.x * c + b.z * n), z - (tree.z + b.z * c - b.x * n)) < b.r * tree.scale + more;
    };
    if (within(cam.x, cam.y, cam.z, LENS)) return true;
    for (let i = 0; i < STEPS - 1; i++) {
      const t = i / STEPS;
      if (within(cam.x + (look.x - cam.x) * t, cam.y + (look.y - cam.y) * t, cam.z + (look.z - cam.z) * t, BESIDE)) return true;
    }
    return false;
  }
  // The camera in the crown.
  if (Math.hypot(cam.x - tree.x, cam.y - cy, cam.z - tree.z) < cr + LENS) return true;
  // From the camera up to, not including, the last stretch next to the figure.
  for (let i = 0; i < STEPS - 1; i++) {
    const t = i / STEPS;
    const x = cam.x + (look.x - cam.x) * t;
    const y = cam.y + (look.y - cam.y) * t;
    const z = cam.z + (look.z - cam.z) * t;
    if (Math.hypot(x - tree.x, y - cy, z - tree.z) < cr) return true;
    if (y < cy && Math.hypot(x - tree.x, z - tree.z) < tr) return true;
  }
  return false;
}

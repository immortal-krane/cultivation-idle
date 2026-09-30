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

/**
 * Whether a tree hides the figure from the camera, or holds the camera inside it.
 *
 * The line from the camera to the point it looks at (the figure's shoulders) is sampled along its
 * length; the tree is in the way if any sample is inside its crown or its trunk. The figure's own
 * end is left out, so a tree the figure merely stands beside is not taken away.
 */
export function inTheWay(tree: { x: number; y: number; z: number; scale: number }, bulk: TreeBulk, cam: P3, look: P3): boolean {
  const cy = tree.y + bulk.crownY * tree.scale;
  const cr = bulk.crownR * tree.scale;
  const tr = bulk.trunkR * tree.scale;
  // Quick out: a tree further from the line's middle than the line is long cannot touch it.
  const mx = (cam.x + look.x) / 2;
  const mz = (cam.z + look.z) / 2;
  const half = Math.hypot(cam.x - look.x, cam.z - look.z) / 2;
  if (Math.hypot(tree.x - mx, tree.z - mz) > half + cr + LENS) return false;
  // The camera in the crown.
  if (Math.hypot(cam.x - tree.x, cam.y - cy, cam.z - tree.z) < cr + LENS) return true;
  const STEPS = 12;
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

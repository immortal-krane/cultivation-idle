/**
 * Corners of a model that face no way at all (a normal of length nought, as a packed model can carry
 * where a face is folded flat) are turned to face up. Lit as they were, each gave a colour that is
 * not a number: a dark dot on the tree, and in the water's small mirror, smoothed out across its
 * neighbours, a black blob on the lake (Frostpeak's pines, 2026-12-08). Returns how many were mended.
 */
export function mendNormals(normal: { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number; setXYZ(i: number, x: number, y: number, z: number): unknown; needsUpdate?: boolean } | undefined): number {
  if (!normal) return 0;
  let mended = 0;
  for (let i = 0; i < normal.count; i++) {
    const x = normal.getX(i);
    const y = normal.getY(i);
    const z = normal.getZ(i);
    const length = Math.hypot(x, y, z);
    if (length > 1e-4 && Number.isFinite(length)) continue;
    normal.setXYZ(i, 0, 1, 0);
    mended++;
  }
  if (mended) normal.needsUpdate = true;
  return mended;
}

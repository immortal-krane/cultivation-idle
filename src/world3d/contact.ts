import type { Piece } from './site';

/**
 * Contact shading (ContactShadows.tsx): a soft dark patch on the ground under whatever stands on it,
 * so a figure, a beast's paws, a stall's posts and a house's footing sit on the land instead of
 * floating over it. The lighter drawing has no sun shadows at all, and a party standing on flat
 * colour lost every cue of where its feet were (Cloudrest, 2026-12-04). Pure: what gets a patch, and
 * how big it is.
 */

/** One patch: its centre, its half-sizes across and along, its turn, how dark (0 to 1). */
export interface Patch {
  x: number;
  z: number;
  rx: number;
  rz: number;
  rot: number;
  dark: number;
}

/** How many patches the moving ones may use: you, your party and the townsfolk nearest you. */
export const MOVING_MAX = 48;

/** A standing figure's patch, by how tall it is drawn (1 is a person). */
export function figurePatch(x: number, z: number, height = 1, dark = 0.55): Patch {
  const r = 0.42 * height;
  return { x, z, rx: r, rz: r, rot: 0, dark };
}

/** A four-legged beast's patch: longer than wide, along the way it faces. */
export function beastPatch(x: number, z: number, facing: number, height: number, dark = 0.55): Patch {
  return { x, z, rx: 0.42 * height, rz: 0.8 * height, rot: facing, dark };
}

/**
 * The still patches of a town: under each building's footing (a little beyond its walls, where the
 * eaves keep the light off), each stall, lantern post and prop. Bridges, stairs, walls and the wilds'
 * open landmarks have none: their ground is their own.
 */
export function piecePatches(pieces: readonly Piece[]): Patch[] {
  const out: Patch[] = [];
  for (const p of pieces) {
    const k = p.kind;
    if (k === 'lantern') out.push({ x: p.x, z: p.z, rx: 0.45, rz: 0.45, rot: 0, dark: 0.45 });
    else if (k === 'stall' || k === 'prop' || k === 'well' || k === 'shrine') out.push({ x: p.x, z: p.z, rx: p.w * 0.62, rz: p.d * 0.62, rot: p.rot, dark: 0.4 });
    else if (k === 'house' || k === 'hut' || k === 'hall' || k === 'teahouse' || k === 'restaurant' || k === 'auction' || k === 'pagoda' || k === 'tower' || k === 'gatehouse')
      out.push({ x: p.x, z: p.z, rx: p.w * 0.62, rz: p.d * 0.62, rot: p.rot, dark: 0.35 });
  }
  return out;
}

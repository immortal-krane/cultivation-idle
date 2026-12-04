import type { GameState } from '../state';

// The mask as its own identity (docs/MASK-IDENTITY-PLAN.md; JOLicorice, 2026-12-03). The cast knows each
// face apart: the live affinities and rival feelings are the face worn, and the mask keeps the other.
// Swapping them when the mask goes on or off lets every relation rule run unchanged on whichever face is
// worn. Kept free of other systems so anything may ask whether you are masked without an import cycle.

export interface FaceRelations {
  affinity: Record<string, number>;
  rivals: Record<string, number>;
}

/** Whether you are wearing a mask now (made, on, not seen through). */
export function masked(state: GameState): boolean {
  const m = state.renown?.mask;
  return !!m && m.on && !m.exposed;
}

/** A face nobody has met: affinity 0 with everyone, rivals neither warm nor cold. */
export function strangerFace(): FaceRelations {
  return { affinity: {}, rivals: {} };
}

/** The relations of the face you wear now. */
function liveFace(state: GameState): FaceRelations {
  return {
    affinity: { ...state.companions.affinity },
    rivals: Object.fromEntries(Object.entries(state.rivals).map(([id, r]) => [id, r.relation])),
  };
}

/**
 * Change faces: the worn face's relations are set aside in the mask, and the other face's taken up.
 * Your Dao companion is never fooled: their affinity and feeling stay as they are.
 */
export function swapFaces(state: GameState): void {
  const m = state.renown.mask;
  if (!m) return;
  const other = m.relations ?? strangerFace();
  const worn = liveFace(state);
  const partner = state.companions.partner;
  const affinity = { ...other.affinity };
  if (partner) affinity[partner] = worn.affinity[partner] ?? 0;
  state.companions.affinity = affinity;
  for (const [id, r] of Object.entries(state.rivals)) if (id !== partner) r.relation = other.rivals[id] ?? 0;
  m.relations = worn;
}

/** Seen through: every relation falls to the lower of the two faces. The mask's own are gone after. */
export function mergeFacesLower(state: GameState): void {
  const m = state.renown.mask;
  if (!m?.relations) return;
  const other = m.relations;
  const partner = state.companions.partner;
  const ids = new Set([...Object.keys(state.companions.affinity), ...Object.keys(other.affinity)]);
  for (const id of ids) {
    if (id === partner) continue;
    state.companions.affinity[id] = Math.min(state.companions.affinity[id] ?? 0, other.affinity[id] ?? 0);
  }
  for (const [id, r] of Object.entries(state.rivals)) if (id !== partner) r.relation = Math.min(r.relation, other.rivals[id] ?? 0);
  m.relations = null;
}

/** Why this cannot be done in a mask, or null. `what` names the thing the mask sets aside. */
export function maskShut(state: GameState, what: 'sect' | 'ownSect' | 'stage' | 'vow'): string | null {
  if (!masked(state)) return null;
  const name = state.renown.mask!.name;
  switch (what) {
    case 'sect':
      return `${name} belongs to no sect. Take the mask off to go to yours.`;
    case 'ownSect':
      return `Your disciples would not know ${name}. Take the mask off to see to your sect.`;
    case 'stage':
      return `The Martial Stage fights under true names. Take the mask off to enter.`;
    case 'vow':
      return `A Dao vow is sworn with your own face, not ${name}'s.`;
  }
}

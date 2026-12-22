import { CACHES_PER_REGION } from '../data/caches';
import { LANDMARKS, SECRETS, SPOTS_PER_REGION, spotAction } from '../data/explore';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { isDug } from '../engine/systems/caches';
import { hasFoundLandmark, hasFoundSecret, spotBlocker, spotRegrowsIn } from '../engine/systems/explore';
import { glintWaiting, hiddenPlaceShown, wandererWaiting } from '../engine/systems/roads';

// The walk's finds as a plain list (the owner's list, 2026-12-22), for a machine that cannot draw the
// land in 3D. The engine pays the same find by the same rules (systems/explore.ts, caches.ts, roads.ts);
// what the scene's legs did, `sec` does here.

export type FootKind = 'spot' | 'cache' | 'glint' | 'wanderer' | 'landmark' | 'hidden' | 'secret';

/**
 * Seconds to each kind of place. In the walk, at a run, one spot lies about five seconds from the next,
 * a landmark or a cache eight to twelve, and a secret has to be looked for. A little slower here, so the
 * walk itself is never the worse way to go.
 */
export const FOOT_SEC: Record<FootKind, number> = { spot: 8, cache: 12, glint: 12, wanderer: 12, landmark: 12, hidden: 15, secret: 30 };

export interface FootPlace {
  /** Stable for the row, so its button keeps the focus while the count goes down. */
  key: string;
  kind: FootKind;
  name: string;
  /** What is left there, what it takes, or where to look. */
  note: string;
  /** Why it cannot be gone to now, or null. */
  blocker: string | null;
  /** What the engine asks for: a spot's or a cache's number, or an id. */
  target: number | string;
}

const days = (n: number) => (n === 1 ? 'tomorrow' : `in ${n} days`);

/** Everything left to find in a land, in the order worth going: what grows back first, then what is found once. */
export function placesOnFoot(s: GameState, regionId: string): FootPlace[] {
  const out: FootPlace[] = [];
  const beyond: FootPlace[] = [];

  // The spots, one row for each thing that grows here.
  const growing = new Map<string, number[]>();
  for (let i = 0; i < SPOTS_PER_REGION; i++) {
    const a = spotAction(regionId, i);
    if (a) growing.set(a, [...(growing.get(a) ?? []), i]);
  }
  for (const [actionId, spots] of growing) {
    const grown = spots.filter((i) => spotRegrowsIn(s, regionId, i) === 0);
    const next = grown[0] ?? spots[0];
    const soonest = Math.min(...spots.map((i) => spotRegrowsIn(s, regionId, i)));
    const blocker = grown.length ? spotBlocker(s, regionId, next) : 'Picked.';
    // What your realm or skill cannot take yet goes last, with what it asks for and no count.
    const shut = grown.length > 0 && blocker !== null;
    (shut ? beyond : out).push({
      key: `spot:${actionId}`,
      kind: 'spot',
      name: ITEMS[SKILL_ACTIONS[actionId].outputs[0].itemId].name,
      note: shut ? '' : grown.length ? `${grown.length} of ${spots.length} ready` : `all picked, the first grows back ${days(soonest)}`,
      blocker,
      target: next,
    });
  }

  const buried = [...Array(CACHES_PER_REGION).keys()].filter((i) => !isDug(s, regionId, i));
  if (buried.length) out.push({ key: 'cache', kind: 'cache', name: 'Buried cache', note: `${buried.length} of ${CACHES_PER_REGION} left today`, blocker: null, target: buried[0] });
  if (glintWaiting(s, regionId)) out.push({ key: 'glint', kind: 'glint', name: 'Something glinting in the grass', note: 'here today', blocker: null, target: regionId });
  if (wandererWaiting(s, regionId)) out.push({ key: 'wanderer', kind: 'wanderer', name: 'A wandering cultivator', note: 'out in the wilds today', blocker: null, target: regionId });

  for (const l of LANDMARKS) {
    if (l.regionId === regionId && !hasFoundLandmark(s, l.id)) out.push({ key: l.id, kind: 'landmark', name: l.name, note: 'a landmark', blocker: null, target: l.id });
  }
  for (const p of HIDDEN_PLACES) {
    if (p.regionId === regionId && hiddenPlaceShown(s, p.id) && !s.roads.found.includes(p.id)) out.push({ key: p.id, kind: 'hidden', name: p.name, note: p.hint, blocker: null, target: p.id });
  }
  for (const x of SECRETS) {
    if (x.regionId === regionId && !hasFoundSecret(s, x.id)) out.push({ key: x.id, kind: 'secret', name: 'A secret', note: x.hint, blocker: null, target: x.id });
  }
  return [...out, ...beyond];
}

export interface Reached {
  said: string;
  /** What is read there, for a landmark, a hidden place or a secret. */
  lore?: string;
  /** A wanderer's encounter, to be answered. */
  meeting?: number;
}

const listed = (got: { itemId: string; qty: number }[]) => got.map((g) => `${g.qty} ${ITEMS[g.itemId]?.name ?? g.itemId}`).join(', ');

/** Arriving: what the walk's own press would have done there. Null if it is no longer there to have. */
export function arriveAt(game: Game, regionId: string, p: FootPlace): Reached | null {
  switch (p.kind) {
    case 'spot': {
      const got = game.gatherSpot(regionId, p.target as number);
      return got && { said: `You gather ${listed(got) || 'nothing worth keeping'}.` };
    }
    case 'cache': {
      const got = game.digCache(regionId, p.target as number);
      return got && { said: `You dig up a buried cache: ${listed(got)}.` };
    }
    case 'glint': {
      const got = game.pickGlint(regionId);
      return got ? { said: `You pick up what glints in the grass: ${ITEMS[got]?.name ?? got}. Use it from your Storage Ring.` } : null;
    }
    case 'wanderer': {
      const uid = game.meetWanderer(regionId);
      return uid === null ? null : { said: '', meeting: uid };
    }
    case 'landmark': {
      const def = LANDMARKS.find((l) => l.id === p.target)!;
      return game.reachLandmark(def.id) ? { said: `You reach ${def.name}.`, lore: def.lore } : null;
    }
    case 'hidden': {
      const def = HIDDEN_PLACES.find((h) => h.id === p.target)!;
      return game.reachHiddenPlace(def.id) ? { said: `You find ${def.name}.`, lore: def.lore } : null;
    }
    case 'secret': {
      const def = SECRETS.find((x) => x.id === p.target)!;
      if (!game.claimSecret(def.id)) return null;
      return { said: `${def.name}: ${def.spiritStones.toLocaleString()} spirit stones, ${listed(def.items)}.`, lore: def.found };
    }
  }
}

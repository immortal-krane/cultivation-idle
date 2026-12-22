import { DAO_LAW_BY_ID, LAW_CHARGES_MAX, lawLearnCost, lawUseCost, SPACE_LAW_SHARE, type DaoLawId } from '../../data/daoLaws';
import type { GameContext, GameState } from '../state';
import { wallClock } from '../clock';

/**
 * Dao Laws (data/daoLaws.ts): surplus insight, gathered in systems/dao.ts once nothing else can learn
 * it, spent here. Each spend is checked whole first (lawBlocker), then debited once.
 */

type LawState = NonNullable<GameState['legacy']['daoLaw']>;

export function lawState(state: GameState): LawState {
  return state.legacy.daoLaw ?? { surplus: 0, learned: [], worn: null, charges: {}, roads: [] };
}

function lawStateMut(state: GameState): LawState {
  return (state.legacy.daoLaw ??= { surplus: 0, learned: [], worn: null, charges: {}, roads: [] });
}

export function lawSurplus(state: GameState): number {
  return lawState(state).surplus;
}

export function lawLearned(state: GameState, id: DaoLawId): boolean {
  return lawState(state).learned.includes(id);
}

export function wornLaw(state: GameState): DaoLawId | null {
  return lawState(state).worn;
}

/** Deeds of a Law bought and waiting. They work only while that Law is worn. */
export function lawCharges(state: GameState, id: DaoLawId): number {
  return lawState(state).charges[id] ?? 0;
}

/** Deeds of a Law ready to work now: bought, and the Law worn. */
function readyCharges(state: GameState, id: DaoLawId): number {
  return wornLaw(state) === id ? lawCharges(state, id) : 0;
}

/** Why a Law cannot be learned now, or null. */
export function learnLawBlocker(state: GameState, id: DaoLawId): string | null {
  if (!Object.hasOwn(DAO_LAW_BY_ID, id)) return 'No such Law.';
  if (lawLearned(state, id)) return 'Already inscribed.';
  const cost = lawLearnCost(DAO_LAW_BY_ID[id]);
  if (lawSurplus(state) < cost) return `Needs ${Math.round(cost).toLocaleString()} surplus insight; you have ${Math.floor(lawSurplus(state)).toLocaleString()}.`;
  return null;
}

export function learnLaw(g: GameContext, id: DaoLawId): boolean {
  const s = g.state;
  if (learnLawBlocker(s, id)) return false;
  const law = lawStateMut(s);
  law.surplus -= lawLearnCost(DAO_LAW_BY_ID[id]);
  law.learned.push(id);
  // The first Law learned is worn at once: there is nothing to choose between yet.
  law.worn ??= id;
  g.log(`${DAO_LAW_BY_ID[id].icon} You inscribe the ${DAO_LAW_BY_ID[id].name}. It stays with you through every life to come.`, 'success');
  g.invalidate();
  return true;
}

/** Wear a learned Law. Its deeds bought before are kept; only the worn Law's work. */
export function wearLaw(g: GameContext, id: DaoLawId): boolean {
  const s = g.state;
  if (!lawLearned(s, id) || wornLaw(s) === id) return false;
  lawStateMut(s).worn = id;
  g.log(`${DAO_LAW_BY_ID[id].icon} You turn to the ${DAO_LAW_BY_ID[id].name}.`, 'info');
  g.invalidate();
  return true;
}

/** A ship out on a road sailed home before: the first, the one with the most of its voyage still ahead. */
function foldableShip(state: GameState, now: number) {
  const roads = new Set(lawState(state).roads);
  return (state.legacy.expeditions ?? [])
    .filter((e) => e.back > now && roads.has(roadKey(e.from, e.toRegion)))
    .sort((a, b) => b.back - a.back)[0];
}

export function roadKey(from: string, toRegion: string): string {
  return `${from}>${toRegion}`;
}

/** A ship came home: its road can be folded next time (systems/expeditions.ts). */
export function noteRoadSailed(state: GameState, from: string, toRegion: string): void {
  const key = roadKey(from, toRegion);
  const law = lawStateMut(state);
  if (!law.roads.includes(key)) law.roads.push(key);
}

/** What a deed of the worn Law would do now, before any surplus is spent. */
export interface LawDeedPreview {
  cost: number;
  /** Why it cannot be done now, or null. */
  blocker: string | null;
  /** What it will do, in a sentence. */
  does: string;
}

export function lawDeedPreview(state: GameState, now = wallClock()): LawDeedPreview | null {
  const id = wornLaw(state);
  if (!id) return null;
  const def = DAO_LAW_BY_ID[id];
  const cost = lawUseCost(def);
  const short = lawSurplus(state) < cost ? `Needs ${Math.round(cost).toLocaleString()} surplus insight; you have ${Math.floor(lawSurplus(state)).toLocaleString()}.` : null;
  if (id === 'space') {
    const ship = foldableShip(state, now);
    if (!ship) return { cost, blocker: 'No ship is out on a road your ships have sailed home from before.', does: def.says };
    const hours = ((ship.back - now) * SPACE_LAW_SHARE) / 3600_000;
    return { cost, blocker: short, does: `The ship to ${ship.toRegion} comes home ${hours.toFixed(1)} hours sooner.` };
  }
  const held = lawCharges(state, id);
  if (held >= LAW_CHARGES_MAX) return { cost, blocker: `${LAW_CHARGES_MAX} are waiting already; use them first.`, does: def.says };
  return { cost, blocker: short, does: `${def.says} ${held > 0 ? `(${held} waiting already.)` : ''}`.trim() };
}

/** Spend surplus on one deed of the worn Law, as previewed: debited once, done at once or held ready. */
export function useLaw(g: GameContext, now = wallClock()): boolean {
  const s = g.state;
  const id = wornLaw(s);
  const preview = lawDeedPreview(s, now);
  if (!id || !preview || preview.blocker) return false;
  const law = lawStateMut(s);
  law.surplus -= preview.cost;
  if (id === 'space') {
    const ship = foldableShip(s, now)!;
    ship.back = now + (ship.back - now) * (1 - SPACE_LAW_SHARE);
    g.log(`🌌 You fold the road. ${preview.does}`, 'success');
  } else {
    law.charges[id] = (law.charges[id] ?? 0) + 1;
    g.log(`${DAO_LAW_BY_ID[id].icon} ${DAO_LAW_BY_ID[id].deed}: ready.`, 'success');
  }
  g.invalidate();
  return true;
}

/** The Law of Wood, read at a harvest: whether this one bears double, spending its deed if so. */
export function takeWoodLaw(state: GameState): boolean {
  if (readyCharges(state, 'wood') <= 0) return false;
  lawStateMut(state).charges.wood! -= 1;
  return true;
}

/**
 * The Law of Fire, read as a batch's grade is set: a grade finer when one is there to reach (the top,
 * or the cap you set, stops it), spending its deed only then.
 */
export function fireLawLift(state: GameState, tier: number, highest: number): number {
  if (readyCharges(state, 'fire') <= 0 || tier >= highest) return tier;
  lawStateMut(state).charges.fire! -= 1;
  return tier + 1;
}

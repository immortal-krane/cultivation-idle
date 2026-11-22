import type { Modifier } from '../../data/types';
import { LAST_OPEN_REALM, REALMS } from '../../data/realms';
import { randInt } from '../rng';
import type { GameContext, GameState } from '../state';
import { JEALOUSY_REALM, raiseJealousy } from './jealousy';

// Breaking heaven's fetters (roadmap stage 52, Release 3; docs/STAGE-52-HEAVENS-PLAN.md). Before the
// breakthrough to Dao Ancestor, and before each realm beyond it, heaven lays nine fetters on you. You
// strike them apart one at a time, and each strike heats heaven's notice toward a hundred. Hiding cools
// it, but every fetter still on you tightens, so each later strike heats it more. Stand unfettered
// whenever you like and keep what you broke, a small lasting gain for each; reach a hundred and heaven's
// hand closes: you are bound again, every fetter of this realm lost, and shaken. It is optional, and
// "let it play itself" stops at a safe heat for a normal result.

/** The first realm whose breakthrough has fetters: Dao Ancestor. */
export const FETTERS_REALM = 17;
export const FETTER_COUNT = 9;
export const HEAT_MAX = 100;
/** A strike heats heaven's notice by this much, plus TIGHT_HEAT for every time you have hidden. */
export const STRIKE_HEAT: [number, number] = [8, 14];
export const TIGHT_HEAT = 3;
export const HIDE_COOL = 25;
/** Where "let it play itself" stops: a strike from here could not close heaven's hand. */
export const AUTO_STOP_HEAT = 55;
/** What each fetter broken gives, for the rest of this life. */
export const FETTER_GAIN: Modifier[] = [
  { key: 'cultivationPct', value: 0.5 },
  { key: 'insightPct', value: 0.5 },
];
/** Shaken, when heaven's hand closes. */
export const SHAKEN_PCT = -20;
export const SHAKEN_SEC = 3600;

export interface FetterState {
  broken: number;
  heat: number;
  tight: number;
  done: boolean;
}

/** The realm whose fetters you face now, or null: the breakthrough ahead, from Dao Ancestor on. */
export function fetterRealm(state: GameState): number | null {
  const target = state.player.realm + 1;
  if (target < FETTERS_REALM || target > LAST_OPEN_REALM || !REALMS[target]) return null;
  return target;
}

export function fetterState(state: GameState, realm: number): FetterState {
  return state.heaven?.fetters?.[realm] ?? { broken: 0, heat: 0, tight: 0, done: false };
}

function mutable(state: GameState, realm: number): FetterState {
  state.heaven.fetters ??= {};
  return (state.heaven.fetters[realm] ??= { broken: 0, heat: 0, tight: 0, done: false });
}

/** Why the fetters cannot be struck now, or null. */
export function fetterBlocker(state: GameState): string | null {
  const realm = fetterRealm(state);
  if (realm === null) return `Heaven lays its fetters from the breakthrough to ${REALMS[FETTERS_REALM].name}.`;
  const f = fetterState(state, realm);
  if (f.done) return 'Heaven’s fetters for this realm are settled.';
  if (f.broken >= FETTER_COUNT) return 'Every fetter is broken.';
  return null;
}

/** Strike one fetter apart. Returns false when it cannot be struck. */
export function strikeFetter(g: GameContext): boolean {
  const s = g.state;
  const realm = fetterRealm(s);
  if (realm === null || fetterBlocker(s)) return false;
  const f = mutable(s, realm);
  f.heat += randInt(s.rng, STRIKE_HEAT[0], STRIKE_HEAT[1]) + TIGHT_HEAT * f.tight;
  if (f.heat >= HEAT_MAX) {
    closeHand(g, realm, f);
    return true;
  }
  f.broken++;
  if (f.broken >= FETTER_COUNT) standUnfettered(g);
  return true;
}

/** Hide your strength a while: heaven's notice cools, and the fetters left tighten. */
export function hideFromHeaven(g: GameContext): boolean {
  const s = g.state;
  const realm = fetterRealm(s);
  if (realm === null || fetterBlocker(s)) return false;
  const f = mutable(s, realm);
  if (f.heat <= 0) return false;
  f.heat = Math.max(0, f.heat - HIDE_COOL);
  f.tight++;
  return true;
}

/** Stop here and keep what you broke. */
export function standUnfettered(g: GameContext): boolean {
  const s = g.state;
  const realm = fetterRealm(s);
  if (realm === null) return false;
  const f = mutable(s, realm);
  if (f.done) return false;
  f.done = true;
  g.log(
    f.broken
      ? `⛓️ You stand unfettered, ${f.broken} of heaven's ${FETTER_COUNT} fetters broken before ${REALMS[realm].name}. What you broke stays broken.`
      : `⛓️ You leave heaven's fetters on you, and go on as you are.`,
    f.broken ? 'success' : 'info',
  );
  g.invalidate();
  return true;
}

function closeHand(g: GameContext, realm: number, f: FetterState): void {
  const s = g.state;
  f.heat = HEAT_MAX;
  f.broken = 0;
  f.done = true;
  s.buffs = s.buffs.filter((b) => b.id !== 'heavensHand');
  s.buffs.push({ id: 'heavensHand', name: 'Shaken by Heaven’s Hand', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: SHAKEN_PCT }], remainingSec: SHAKEN_SEC });
  g.log(`⛓️ Heaven's hand closes. Every fetter before ${REALMS[realm].name} binds you again, and you are shaken.`, 'warning');
  if (s.player.realm >= JEALOUSY_REALM) raiseJealousy(g, 'you strained at its fetters');
  g.invalidate();
}

/** Let it play itself: strike while it is safe, then stand. */
export function autoFetters(g: GameContext): boolean {
  if (fetterBlocker(g.state)) return false;
  const realm = fetterRealm(g.state)!;
  for (let i = 0; i < FETTER_COUNT + 1; i++) {
    const f = fetterState(g.state, realm);
    if (f.done || f.heat + STRIKE_HEAT[1] + TIGHT_HEAT * f.tight >= HEAT_MAX || f.heat >= AUTO_STOP_HEAT) break;
    strikeFetter(g);
  }
  if (!fetterState(g.state, realm).done) standUnfettered(g);
  return true;
}

/** Every fetter broken and kept, this life: its lasting gain. */
export function fettersBroken(state: GameState): number {
  let n = 0;
  // Kept once you stand unfettered, or once you have gone past the realm they bound.
  for (const [realm, f] of Object.entries(state.heaven?.fetters ?? {})) if (f.done || Number(realm) <= state.player.realm) n += f.broken;
  return n;
}

export function fetterModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const n = fettersBroken(state);
  if (!n) return [];
  return [{ source: `Heaven's fetters broken (${n})`, modifiers: FETTER_GAIN.map((m) => ({ key: m.key, value: Math.round(m.value * n * 10) / 10 })) }];
}

import {
  BLOOD_KARMA,
  BLOOD_REALM_FALLOFF,
  BLOOD_RESTRAINT,
  BLOOD_SEC,
  BLOOD_TURBULENCE,
  FURY,
  FURY_SEC,
  LIT_SHARE,
  MEND_SEC,
  PEARL_MEASURES,
  PEARLS_MAX,
  RING_ORDER,
  RING_TURNS,
  RINGS,
  turnNeed,
  type BloodMode,
  type PearlUse,
  type RingId,
} from '../../data/karmaRings';
import type { MonsterDef } from '../../data/types';
import { alignmentOf } from '../../data/sects';
import type { Modifier } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';

// Rings of Karma and Blood Refining (data/karmaRings.ts, docs/KARMIC-PATH-PLAN.md).

export function karmaRings(state: GameState): { merit: number; sin: number } {
  return (state.legacy.karmaRings ??= { merit: 0, sin: 0 });
}

/** Turns a ring has reached, 0 to RING_TURNS, from the karma it has gathered. */
export function ringTurns(points: number): number {
  let n = 0;
  while (n < RING_TURNS && points >= turnNeed(n + 1)) n++;
  return n;
}

/** How far toward the next turn, 0 to 1 (1 at the last turn). */
export function ringProgress(points: number): number {
  const n = ringTurns(points);
  if (n >= RING_TURNS) return 1;
  const from = n === 0 ? 0 : turnNeed(n);
  return (points - from) / (turnNeed(n + 1) - from);
}

/** How much of a ring burns for the road you walk now: 1, 0.5 when neutral, or 0. */
export function ringLit(state: GameState, ring: RingId): number {
  const a = alignmentOf(state.player.karma);
  if (a === 'neutral') return LIT_SHARE.neutral;
  return (a === 'righteous') === (ring === 'merit') ? LIT_SHARE.walked : 0;
}

/** Turns lit, counting a half-lit ring's turns at half. */
export function turnsLit(state: GameState, ring: RingId): number {
  return ringTurns(karmaRings(state)[ring]) * ringLit(state, ring);
}

/**
 * Karma moved feeds the ring of its sign, whether or not karma itself could move further: a saint at
 * +100 doing good still forges merit. Called from addKarma. A turn reached is said.
 */
export function feedRings(g: GameContext, delta: number): void {
  if (!delta) return;
  const r = karmaRings(g.state);
  const ring: RingId = delta > 0 ? 'merit' : 'sin';
  const before = ringTurns(r[ring]);
  r[ring] += Math.abs(delta);
  const after = ringTurns(r[ring]);
  if (after > before) {
    const def = RINGS[ring];
    g.log(`☸️ The ${def.name} in your soul turns: ${after} of ${RING_TURNS}. It is kept in every life.`, 'realm');
    addStat(g.state, ring === 'merit' ? 'meritTurns' : 'sinTurns', after - before);
    g.invalidate();
  }
}

/** The rings' gifts, as a modifier source: only what burns. */
export function ringModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const sum = new Map<string, number>();
  for (const id of RING_ORDER) {
    const lit = turnsLit(state, id);
    if (!lit) continue;
    for (const m of RINGS[id].perTurn) sum.set(m.key, (sum.get(m.key) ?? 0) + m.value * lit);
  }
  if (!sum.size) return null;
  return { source: 'Rings of Karma', modifiers: [...sum].map(([key, value]) => ({ key, value: Math.round(value * 10) / 10 }) as Modifier) };
}

/** Heaven's bolts weaker by this share, from the Golden Ring of Merit. */
export function meritFavour(state: GameState): number {
  return turnsLit(state, 'merit') * RINGS.merit.heavenPerTurn;
}

/** Heaven's disfavour weaker by this share, from the Crimson Ring of Sin. */
export function sinHardening(state: GameState): number {
  return turnsLit(state, 'sin') * RINGS.sin.heavenPerTurn;
}

// ── Blood Refining ──────────────────────────────────────

export function bloodMode(state: GameState): BloodMode {
  return state.player.bloodRefining ?? 'off';
}

/** Why the blood cannot be refined now, or null. */
export function bloodBlocker(state: GameState): string | null {
  if (alignmentOf(state.player.karma) !== 'demonic') return 'Only a Demonic cultivator refines the blood of the slain (karma −30 or less).';
  return null;
}

export function setBloodMode(g: GameContext, mode: BloodMode): boolean {
  if (mode !== 'off' && bloodBlocker(g.state)) return false;
  g.state.player.bloodRefining = mode;
  g.invalidate();
  return true;
}

// ── Blood Pearls ────────────────────────────────────────

const FURY_ID = 'bloodPearl';

/** Pearls carried now. A save edited past the limit still carries three. */
export function bloodPearls(state: GameState): number {
  return Math.max(0, Math.min(PEARLS_MAX, Math.floor(state.player.bloodPearls ?? 0) || 0));
}

/** How far the next pearl has set, 0 to 1. Full hands set no more. */
export function pearlProgress(state: GameState): number {
  if (bloodPearls(state) >= PEARLS_MAX) return 0;
  return Math.max(0, Math.min(1, (state.player.bloodSet ?? 0) / PEARL_MEASURES || 0));
}

/** Blood refined sets toward a pearl, by the same measure that paid the qi. */
function setPearl(g: GameContext, measure: number): void {
  const p = g.state.player;
  const held = bloodPearls(g.state);
  if (held >= PEARLS_MAX) return;
  p.bloodSet = (p.bloodSet ?? 0) + measure;
  if (p.bloodSet < PEARL_MEASURES) return;
  p.bloodSet = 0;
  p.bloodPearls = held + 1;
  addStat(g.state, 'bloodPearlsMade');
  g.log(`🩸 The blood you have refined sets into a Blood Pearl (${held + 1} of ${PEARLS_MAX}). Spend it from the Karma tab, or on the Combat page.`, 'realm');
  g.invalidate();
}

/** The wound a pearl would close: the one with longest left. */
export function pearlWound(state: GameState): GameState['buffs'][number] | undefined {
  return state.buffs.filter((b) => b.kind === 'injury').sort((a, b) => b.remainingSec - a.remainingSec)[0];
}

/** Why a pearl cannot be spent so, or null. The pearls answer only a Demonic hand. */
export function pearlBlocker(state: GameState, use: PearlUse): string | null {
  if (alignmentOf(state.player.karma) !== 'demonic') return 'Only a Demonic cultivator can use a Blood Pearl (karma −30 or less).';
  if (bloodPearls(state) < 1) return 'You carry no Blood Pearl.';
  if (use === 'fury' && state.buffs.some((b) => b.id === FURY_ID)) return 'A pearl already burns in your blood.';
  if (use === 'mend' && !pearlWound(state)) return 'You have no injury to mend.';
  return null;
}

/** Spend a pearl: on a fight, or on your longest injury. */
export function spendPearl(g: GameContext, use: PearlUse): boolean {
  const s = g.state;
  if ((use !== 'fury' && use !== 'mend') || pearlBlocker(s, use)) return false;
  s.player.bloodPearls = bloodPearls(s) - 1;
  if (use === 'fury') {
    s.buffs.push({ id: FURY_ID, name: 'Blood Pearl', kind: 'technique', modifiers: [{ ...FURY }], remainingSec: FURY_SEC });
    g.log(`🩸 You swallow a Blood Pearl. Attack +${FURY.value}% for ${FURY_SEC / 60} minutes.`, 'success');
  } else {
    const wound = pearlWound(s)!;
    wound.remainingSec -= MEND_SEC;
    if (wound.remainingSec <= 0) s.buffs = s.buffs.filter((b) => b !== wound);
    g.log(wound.remainingSec <= 0 ? `🩸 A Blood Pearl closes your ${wound.name}.` : `🩸 A Blood Pearl takes ${MEND_SEC / 60} minutes off your ${wound.name}.`, 'success');
  }
  addStat(s, 'bloodPearlsSpent');
  g.invalidate();
  return true;
}

/** The share of a full measure a beast of this realm's blood gives you. */
export function bloodWorth(state: GameState, monsterRealm: number): number {
  const below = state.player.realm - monsterRealm;
  return below <= 0 ? 1 : Math.pow(BLOOD_REALM_FALLOFF, below);
}

/**
 * A kill, with the blood refined: qi worth BLOOD_SEC of meditation (never more than the time since the
 * last), turbulence and karma in proportion. Returns the qi given. The qi and karma functions are passed
 * in, so this file does not reach into cultivation's.
 */
export function refineBlood(
  g: GameContext,
  m: Pick<MonsterDef, 'realm' | 'name'>,
  qiPerSec: number,
  addQi: (qi: number) => void,
  addTurbulence: (amount: number) => void,
  addKarma: (delta: number, why: string) => void,
): number {
  const s = g.state;
  const mode = bloodMode(s);
  if (mode === 'off') return 0;
  if (bloodBlocker(s)) {
    s.player.bloodRefining = 'off';
    g.log('Your karma has climbed out of the demonic road: you stop refining the blood of the slain.', 'info');
    g.invalidate();
    return 0;
  }
  if (mode === 'restrained' && s.circulation.turbulence >= BLOOD_RESTRAINT) return 0;
  const now = s.time.worldSec;
  const since = Math.max(0, now - (s.player.bloodAt ?? 0));
  s.player.bloodAt = now;
  const measure = (Math.min(BLOOD_SEC, since) / BLOOD_SEC) * bloodWorth(s, m.realm);
  if (measure <= 0) return 0;
  const qi = qiPerSec * BLOOD_SEC * measure;
  addQi(qi);
  addStat(s, 'bloodRefined');
  setPearl(g, measure);
  addTurbulence(BLOOD_TURBULENCE * measure);
  // Gathered until a whole point can be written once in the karma log, not a line a kill.
  let owed = (s.player.bloodOwed ?? 0) + BLOOD_KARMA * measure;
  if (owed <= -1) {
    const whole = Math.ceil(owed);
    owed -= whole;
    addKarma(whole, 'Refined the blood of what you slew');
  }
  s.player.bloodOwed = owed;
  return qi;
}

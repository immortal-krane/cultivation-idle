import { ITEMS } from '../../data/items';
import type { DamageType, Modifier } from '../../data/types';
import { computeTotals } from '../modifiers';
import type { GameState } from '../state';
import { playerStats, type CombatStats } from '../stats';
import { setBonus, setCounts, setOf } from './equipSets';
import { isNatal } from './natal';

// What wearing a piece really does to you, from the same calculation combat uses: natal growth,
// tempering, refinement, attack speed and every layered bonus counted. Comparing only the numbers
// printed on two items could recommend the weaker build (review F10, 2026-11-12).

export interface FinalStatChange {
  id: string;
  label: string;
  before: number;
  after: number;
  /** Whether a higher number is better (attack interval is the one where it is not). */
  higherIsBetter: boolean;
  /** How to show the number. */
  kind: 'flat' | 'pct' | 'perSec';
}

const DEFENSE_NAMES: Record<DamageType, string> = { physical: 'Physical defence', qi: 'Qi defence', soul: 'Soul defence' };

type Row = Omit<FinalStatChange, 'before' | 'after'> & { value: number };

function rows(st: CombatStats): Row[] {
  return [
    { id: 'maxHp', label: 'Vitality', value: st.maxHp, higherIsBetter: true, kind: 'flat' },
    { id: 'attack', label: 'Attack', value: st.attack, higherIsBetter: true, kind: 'flat' },
    { id: 'speed', label: 'Attacks a second', value: 1 / st.attackIntervalSec, higherIsBetter: true, kind: 'perSec' },
    { id: 'accuracy', label: 'Accuracy', value: st.accuracy, higherIsBetter: true, kind: 'flat' },
    { id: 'evasion', label: 'Evasion', value: st.evasion, higherIsBetter: true, kind: 'flat' },
    ...(Object.keys(DEFENSE_NAMES) as DamageType[]).map((t) => ({ id: `def_${t}`, label: DEFENSE_NAMES[t], value: st.defense[t], higherIsBetter: true, kind: 'flat' as const })),
    { id: 'crit', label: 'Crit chance', value: st.critChance * 100, higherIsBetter: true, kind: 'pct' },
    { id: 'lifesteal', label: 'Lifesteal', value: st.lifesteal * 100, higherIsBetter: true, kind: 'pct' },
    { id: 'maxQi', label: 'Qi', value: st.maxQi, higherIsBetter: true, kind: 'flat' },
  ];
}

/** Your final combat numbers now, and with this piece worn in its slot instead; only those that change. */
export function finalStatChanges(state: GameState, itemId: string, wornNow?: StatRowsNow): FinalStatChange[] {
  const slot = ITEMS[itemId]?.equip?.slot;
  if (!slot || state.equipment[slot] === itemId) return [];
  const worn: GameState = { ...state, equipment: { ...state.equipment, [slot]: itemId } };
  const now = wornNow ?? statRowsNow(state);
  const then = rows(playerStats(worn, computeTotals(worn)));
  return now
    .map((r, i) => ({ id: r.id, label: r.label, higherIsBetter: r.higherIsBetter, kind: r.kind, before: r.value, after: then[i].value }))
    .filter((r) => Math.abs(r.after - r.before) > Math.max(1e-6, Math.abs(r.before) * 1e-4));
}

/** Whether this item is worn gear, so a before and after against what you wear means something. */
export function isGear(itemId: string): boolean {
  return !!ITEMS[itemId]?.equip;
}

/**
 * Your numbers as you stand, for trying many pieces on against them (finalStatChanges' third argument):
 * worked out once, not once a piece.
 */
export type StatRowsNow = ReturnType<typeof rows>;
export function statRowsNow(state: GameState): StatRowsNow {
  return rows(playerStats(state, computeTotals(state)));
}

/**
 * Whether wearing this piece would only raise your numbers: gear you may wear now, at least one number
 * better and none worse (the Storage Ring's "Better than what you wear" asks the same). Kit,
 * 2026-12-06: "show a mark next to items that can be made that represent an upgrade".
 */
export function isUpgrade(state: GameState, itemId: string, wornNow?: StatRowsNow): boolean {
  const eq = ITEMS[itemId]?.equip;
  if (!eq || state.player.realm < eq.realmReq) return false;
  const changes = finalStatChanges(state, itemId, wornNow);
  return changes.length > 0 && changes.every((c) => c.after > c.before === c.higherIsBetter);
}

// ── What a swap breaks (the Foundations audit, 8 Dec 2026) ──
// The ring said a set lost a piece but not what that cost, and never that the piece coming off was
// your natal treasure. This names the set bonus that stops and the bond that stops counting.

/** A set bonus that stops, or a natal treasure taken off, by wearing a piece (the Foundations audit, 8 Dec 2026). */
export interface SwapLoss {
  kind: 'set' | 'natal';
  /** The set's name, or the natal treasure's. */
  name: string;
  /** For a set: the pieces worn now, whose bonus is the one lost. */
  pieces?: number;
  /** For a set: the bonuses that stop. */
  lost: Modifier[];
}

/** The set bonuses and natal bonds wearing this piece would break (the Foundations audit, 8 Dec 2026). */
export function swapLosses(state: GameState, itemId: string): SwapLoss[] {
  const slot = ITEMS[itemId]?.equip?.slot;
  if (!slot) return [];
  const off = state.equipment[slot];
  if (!off || off === itemId) return [];
  const out: SwapLoss[] = [];
  const oldSet = setOf(off);
  if (oldSet && oldSet !== setOf(itemId)) {
    const now = setCounts(state.equipment).get(oldSet) ?? 0;
    const lost = setBonus(oldSet, now).slice(setBonus(oldSet, now - 1).length);
    if (lost.length > 0) out.push({ kind: 'set', name: oldSet.name, pieces: Math.min(now, 3), lost });
  }
  if (isNatal(state, off)) out.push({ kind: 'natal', name: ITEMS[off]?.name ?? off, lost: [] });
  return out;
}

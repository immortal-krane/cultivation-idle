import { bodyMight } from '../data/bodyRoad';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import type { DamageType, RealmDef } from '../data/types';
import type { GameState, ModifierTotals } from './state';
import { gradeName, realmGradePct, realmPerfectPct, realmPushPct } from './systems/peak';

export const UNARMED_SPEED_SEC = 2.6;
export const BASE_CRIT_CHANCE = 5;
export const CRIT_MULT = 1.5;
/**
 * Crit chance stops at 100%; what is over it goes into how hard a crit lands, each point a point
 * of crit damage (a player asked whether 120% was wasted: it was).
 *
 * Past CRIT_KNEE each point counts half (allhailgingging, 2026-12-04: 100% by Void Refining or Body
 * Integration for anyone who went looking, and then a crit is no event, only a flat ×1.5). The knee
 * stood at 60 and fights ran long (hentaiko, 2026-12-05); at 80 (the owner's call) 100% takes 120%
 * raw. What is past that still becomes crit damage, at the same half.
 */
export const CRIT_KNEE = 80;

/** Crit chance as it counts, from the raw sum: whole to CRIT_KNEE, half past it. Not capped. */
export function critCounted(raw: number): number {
  return raw <= CRIT_KNEE ? raw : CRIT_KNEE + (raw - CRIT_KNEE) / 2;
}

export const critMultOf = (s: { critMult?: number }) => s.critMult ?? CRIT_MULT;

export interface CombatStats {
  realm: number;
  maxHp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: Record<DamageType, number>;
  maxQi: number;
  qiRegen: number;
  hpRegen: number;
  attackIntervalSec: number;
  critChance: number;
  /** A crit's damage, ×: 1.5, and more once crit chance passes 100%. */
  critMult?: number;
  lifesteal: number;
  /** Body Might (data/bodyRoad.ts): already in `attack`, shown on its own. */
  might?: number;
}

export function stageMult(stage: number): number {
  return 1 + 0.1 * stage;
}

/**
 * The realm's base stats, raised by the grade of the breakthrough that brought you into it (roadmap
 * stage 59, systems/peak.ts): a Fine breakthrough +1%, Perfect +3%, Heavenly +5%.
 */
export function gradedBase(state: GameState): RealmDef['stats'] {
  const base = REALMS[state.player.realm].stats;
  const pct = realmGradePct(state);
  const pushed = realmPushPct(state);
  const perfect = realmPerfectPct(state);
  if (!pct && !pushed && !perfect) return base;
  const k = (1 + pct / 100) * (1 + pushed / 100) * (1 + perfect / 100);
  return { hp: base.hp * k, attack: base.attack * k, accuracy: base.accuracy * k, evasion: base.evasion * k, defense: base.defense * k, maxQi: base.maxQi * k };
}

export function playerStats(state: GameState, mods: ModifierTotals): CombatStats {
  const p = state.player;
  const base = gradedBase(state);
  const sm = stageMult(p.stage);
  const weapon = state.equipment.weapon ? ITEMS[state.equipment.weapon]?.equip : undefined;
  const speed = weapon?.attackSpeedSec ?? UNARMED_SPEED_SEC;
  // A flat bonus first, then a share of the whole: the share is what keeps a bonus worth having
  // realms after it was earned (the Daos' percentages, Zyrteq's ask for the Dao of Earth).
  const pct = (n: number) => 1 + n / 100;
  const maxQi = (base.maxQi * sm + mods.maxQiFlat) * pct(mods.maxQiPct);
  // Blood Burning (data/lifespan.ts) multiplies on its own, as Life Fire does for qi.
  const maxHp = Math.round((base.hp * sm + mods.maxHpFlat) * pct(mods.maxHpPct) * pct(Math.max(0, mods.maxHpMorePct)) * pct(Math.max(0, mods.foundationPct)));
  const physical = (base.defense * sm + mods.physiqueFlat) * pct(mods.physiquePct);
  // Body Might (the Body Road, from Bone Forging): added to Attack once, after every multiplier, so
  // nothing that reads Attack gets it twice.
  const might = bodyMight(state.bodyRoad?.realm ?? 0, p.activePath === 'quan', physical, maxHp, base);

  return {
    realm: p.realm,
    maxHp,
    attack: (base.attack * sm + mods.attackFlat) * (1 + mods.attackPct / 100) * pct(Math.max(0, mods.attackMorePct)) * pct(Math.max(0, mods.foundationPct)) + might,
    accuracy: (base.accuracy * sm + mods.accuracyFlat) * pct(mods.accuracyPct),
    evasion: (base.evasion * sm + mods.evasionFlat) * pct(mods.evasionPct),
    defense: {
      physical,
      qi: (base.defense * 0.6 * sm + mods.qiShieldFlat) * pct(mods.qiShieldPct),
      soul: (base.defense * 0.3 * sm + mods.soulDefenseFlat) * pct(mods.soulDefensePct),
    },
    maxQi,
    qiRegen: (1 + maxQi * 0.02 + mods.qiRegenFlat) * pct(mods.qiRegenPct),
    hpRegen: mods.hpRegenFlat + (maxHp * mods.hpRegenPct) / 100 / 60,
    attackIntervalSec: speed / (1 + mods.attackSpeedPct / 100),
    critChance: Math.min(100, critCounted(BASE_CRIT_CHANCE + mods.critChancePct)),
    critMult: CRIT_MULT + Math.max(0, critCounted(BASE_CRIT_CHANCE + mods.critChancePct) - 100) / 100,
    lifesteal: mods.lifestealPct,
    ...(might ? { might } : {}),
  };
}

export const BASE_TOXICITY_THRESHOLD = 40;

export function toxicityThreshold(mods: ModifierTotals): number {
  return BASE_TOXICITY_THRESHOLD + mods.toxicityThreshold;
}

/** Pill efficacy falls off once toxicity passes the threshold. */
export function pillEfficacy(toxicity: number, mods: ModifierTotals): number {
  const over = Math.max(0, toxicity - toxicityThreshold(mods));
  return Math.max(0.1, 1 - over / 100);
}

/** One line of a stat worked out in order: start from a number, then add, multiply or round it. */
export interface StatStep {
  label: string;
  op: 'start' | 'add' | 'mul' | 'round';
  /** The number added or multiplied by (the start value for 'start', 0 for 'round'). */
  amount: number;
  /** The running value once this step is done. */
  after: number;
  /** For a percentage step, what is inside it: the pile, then each layer that multiplies it. */
  sub?: { label: string; text: string }[];
}

export type StatKey = 'attack' | 'maxHp' | 'maxQi' | 'physicalDefense' | 'qiDefense' | 'soulDefense' | 'accuracy' | 'evasion';

export const STAT_LABELS: Record<StatKey, string> = {
  attack: 'Attack',
  maxHp: 'Max vitality',
  maxQi: 'Max qi',
  physicalDefense: 'Physical defence',
  qiDefense: 'Qi defence',
  soulDefense: 'Soul defence',
  accuracy: 'Accuracy',
  evasion: 'Evasion',
};

interface StatSpec {
  base: (b: ReturnType<typeof baseStats>) => number;
  baseLabel: string;
  flat: keyof ModifierTotals;
  pct: keyof ModifierTotals;
  more?: keyof ModifierTotals;
  /** The stat's own value in `playerStats`, so the last step lands on exactly that number. */
  round?: boolean;
}

const baseStats = (s: GameState) => REALMS[s.player.realm].stats;

const STAT_SPECS: Record<StatKey, StatSpec> = {
  attack: { base: (b) => b.attack, baseLabel: 'Realm base Attack', flat: 'attackFlat', pct: 'attackPct', more: 'attackMorePct' },
  maxHp: { base: (b) => b.hp, baseLabel: 'Realm base vitality', flat: 'maxHpFlat', pct: 'maxHpPct', more: 'maxHpMorePct', round: true },
  maxQi: { base: (b) => b.maxQi, baseLabel: 'Realm base qi', flat: 'maxQiFlat', pct: 'maxQiPct' },
  physicalDefense: { base: (b) => b.defense, baseLabel: 'Realm base defence', flat: 'physiqueFlat', pct: 'physiquePct' },
  qiDefense: { base: (b) => b.defense * 0.6, baseLabel: 'Realm base defence, qi share (60%)', flat: 'qiShieldFlat', pct: 'qiShieldPct' },
  soulDefense: { base: (b) => b.defense * 0.3, baseLabel: 'Realm base defence, soul share (30%)', flat: 'soulDefenseFlat', pct: 'soulDefensePct' },
  accuracy: { base: (b) => b.accuracy, baseLabel: 'Realm base accuracy', flat: 'accuracyFlat', pct: 'accuracyPct' },
  evasion: { base: (b) => b.evasion, baseLabel: 'Realm base evasion', flat: 'evasionFlat', pct: 'evasionPct' },
};

/** The value `playerStats` gives this stat, read off its result. */
export function statValue(stats: CombatStats, key: StatKey): number {
  switch (key) {
    case 'attack': return stats.attack;
    case 'maxHp': return stats.maxHp;
    case 'maxQi': return stats.maxQi;
    case 'physicalDefense': return stats.defense.physical;
    case 'qiDefense': return stats.defense.qi;
    case 'soulDefense': return stats.defense.soul;
    case 'accuracy': return stats.accuracy;
    case 'evasion': return stats.evasion;
  }
}

/**
 * A stat in the order `playerStats` works it out: realm base, times the stage's multiplier, plus
 * flat bonuses, times one percentage (the bonuses, each layer multiplying them), times any "more"
 * multiplier, plus Body Might for Attack, then rounding where the game rounds. It only reads the
 * same numbers `playerStats` reads: following the steps gives `statValue` exactly.
 */
export function statSteps(state: GameState, mods: ModifierTotals, key: StatKey, layerInfo?: (k: keyof ModifierTotals) => { pile: number; layers: { name: string; pct: number }[] }): StatStep[] {
  const spec = STAT_SPECS[key];
  const stats = playerStats(state, mods);
  const sm = stageMult(state.player.stage);
  const steps: StatStep[] = [];
  let v = spec.base(baseStats(state));
  steps.push({ label: spec.baseLabel, op: 'start', amount: v, after: v });
  const graded = realmGradePct(state);
  if (graded) {
    v *= 1 + graded / 100;
    steps.push({ label: `${gradeName(state.player.realmGrade)} breakthrough`, op: 'mul', amount: 1 + graded / 100, after: v });
  }
  const pushed = realmPushPct(state);
  if (pushed) {
    v *= 1 + pushed / 100;
    steps.push({ label: 'Pressed past the goal', op: 'mul', amount: 1 + pushed / 100, after: v });
  }
  const perfect = realmPerfectPct(state);
  if (perfect) {
    v *= 1 + perfect / 100;
    steps.push({ label: state.player.realmPerfect === 'tenth' ? 'The tenth level, reached' : 'Great Perfection, reached', op: 'mul', amount: 1 + perfect / 100, after: v });
  }
  v *= sm;
  steps.push({ label: `Stage ${state.player.stage + 1} multiplier`, op: 'mul', amount: sm, after: v });
  const flat = mods[spec.flat] as number;
  if (flat) {
    v += flat;
    steps.push({ label: 'Flat bonuses', op: 'add', amount: flat, after: v });
  }
  const pct = mods[spec.pct] as number;
  if (pct) {
    v *= 1 + pct / 100;
    const info = layerInfo?.(spec.pct);
    const sub = info && info.layers.length
      ? [
          { label: 'Bonuses', text: `${info.pile >= 0 ? '+' : ''}${+info.pile.toFixed(0)}%` },
          ...info.layers.map((l) => ({ label: `${l.name}, multiplies the bonuses`, text: `×${(1 + l.pct / 100).toFixed(2)}` })),
        ]
      : undefined;
    steps.push({ label: 'Percentage bonuses', op: 'mul', amount: 1 + pct / 100, after: v, ...(sub ? { sub } : {}) });
  }
  if (spec.more) {
    const more = Math.max(0, mods[spec.more] as number);
    if (more) {
      v *= 1 + more / 100;
      steps.push({ label: key === 'maxHp' ? 'Blood Burning' : 'Further multipliers', op: 'mul', amount: 1 + more / 100, after: v });
    }
  }
  // A many-rooted foundation multiplies Attack and vitality once more, apart from every other bonus.
  const deep = key === 'attack' || key === 'maxHp' ? Math.max(0, mods.foundationPct) : 0;
  if (deep) {
    v *= 1 + deep / 100;
    steps.push({ label: 'Deeper foundation', op: 'mul', amount: 1 + deep / 100, after: v });
  }
  if (key === 'attack' && stats.might) {
    v += stats.might;
    steps.push({ label: 'Body Might', op: 'add', amount: stats.might, after: v });
  }
  if (spec.round) {
    v = Math.round(v);
    steps.push({ label: 'Rounded', op: 'round', amount: 0, after: v });
  }
  return steps;
}

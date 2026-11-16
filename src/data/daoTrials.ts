import type { Modifier } from './types';

/**
 * The Dao trials (roadmap stage 35, release 2; the owner's choices of 2026-11-10): one for each kind
 * of test a Dao answers, control, survival, thrift and speed. Each is a lord of your own realm fought
 * under a rule. Passing one earns its title, worn like any other, and a small bonus that lasts through
 * every life after.
 */
export type DaoTrialId = 'stillness' | 'unbroken' | 'thrift' | 'swiftness';

export interface DaoTrialDef {
  id: DaoTrialId;
  name: string;
  /** The kind of Dao it tests. */
  kind: string;
  /** The rule, said to the player. */
  rule: string;
  /** What helps, said to the player. */
  hint: string;
  title: string;
  bonus: Modifier;
}

/** The realm the trials open at: Core Formation, the first with lords enough to choose from. */
export const DAO_TRIAL_REALM = 3;
/**
 * Stillness: the most of the blows it would strike in the time that it may land. Stuns, slows and
 * dodging all keep blows off you, so every path can come at it (a stun-only rule was out of reach for
 * the saber and poison paths until the immortal realms, measured 2026-11-12).
 */
export const STILLNESS_SHARE = 0.5;
/** Unbroken: how much harder the lord strikes. */
export const UNBROKEN_MULT = 2;
/** Swiftness: the time the lord must fall within. */
export const SWIFTNESS_SEC = 120;

export const DAO_TRIALS: DaoTrialDef[] = [
  {
    id: 'stillness',
    name: 'Trial of Stillness',
    kind: 'Control',
    rule: `Defeat a lord of your realm while it lands no more than ${Math.round(STILLNESS_SHARE * 100)}% of the blows it would strike in that time.`,
    hint: 'Stuns and binds, slowing it (the Dao of Ice), and evasion (the Dao of the Fan): every blow it misses or never strikes counts.',
    title: 'Stiller of Storms',
    bonus: { key: 'accuracyPct', value: 5 },
  },
  {
    id: 'unbroken',
    name: 'Trial of the Unbroken',
    kind: 'Survival',
    rule: `Defeat a lord of your realm that strikes ${UNBROKEN_MULT} times as hard.`,
    hint: 'Vitality, physique and qi shield, lifesteal, and healing on auto-heal.',
    title: 'Unbroken',
    bonus: { key: 'maxHpPct', value: 4 },
  },
  {
    id: 'thrift',
    name: 'Trial of Thrift',
    kind: 'Thrift',
    rule: 'Defeat a lord of your realm without a healing pill, spending no more qi than you hold when full.',
    hint: 'Cheap arts, mastered arts that cost less, qi regeneration, and plain blows.',
    title: 'Frugal Sage',
    bonus: { key: 'qiRegenPct', value: 6 },
  },
  {
    id: 'swiftness',
    name: 'Trial of Swiftness',
    kind: 'Speed',
    rule: `Defeat a lord of your realm within ${SWIFTNESS_SEC} seconds.`,
    hint: 'Burst arts, critical blows and attack speed (the Dao of the Whip).',
    title: 'Swift as Thought',
    bonus: { key: 'attackSpeedPct', value: 3 },
  },
];

export const DAO_TRIAL_BY_ID: Record<DaoTrialId, DaoTrialDef> = Object.fromEntries(DAO_TRIALS.map((t) => [t.id, t])) as Record<DaoTrialId, DaoTrialDef>;

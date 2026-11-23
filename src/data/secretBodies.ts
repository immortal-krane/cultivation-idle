import type { Modifier } from './types';

// Secret bodies (roadmap stage 54, Release 2; docs/STAGE-54-BODIES-DAOS-PLAN.md).
//
// Nobody is born with one by chance. Each is earned once, by a great deed counted across every life,
// and from then on any new life may be born with it in place of heaven's roll. They sit at the Heaven
// rank (data/physiqueRanks.ts), so the body's climb treats them as the innate bodies: past the Heaven
// rank, the body moves on. The deeds read the counts the game already keeps (engine/systems/secretBodies.ts).

export interface SecretBodyDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** The deed, as the page says it. */
  deed: string;
  modifiers: Modifier[];
  /** Heaven resents it: a step of the heavens' disfavour, as the Heaven-Speaking Body is. */
  heavenJealous?: boolean;
  /**
   * A body that asks to be kept (the Upright Jade Body): while `when` holds, it is fallen, and gives
   * these instead.
   */
  fallen?: { name: string; when: string; description: string; modifiers: Modifier[] };
}

/** The karma under which the Upright Jade Body falls. */
export const FALLEN_KARMA = 0;

export const SECRET_BODIES: SecretBodyDef[] = [
  {
    id: 'hundredBattleBody',
    name: 'Hundred-Battle Body',
    icon: '⚔️',
    description: 'A body that has fought so often it no longer flinches. Attack and vitality 15% higher, crits a little likelier.',
    deed: 'Slay 20,000 foes, across all your lives.',
    modifiers: [
      { key: 'attackPct', value: 15 },
      { key: 'maxHpPct', value: 15 },
      { key: 'critChancePct', value: 4 },
    ],
  },
  {
    id: 'thunderTemperedBody',
    name: 'Thunder-Tempered Body',
    icon: '🌩️',
    description: 'Struck so many times the lightning feels like an old friend. A quarter of tribulation lightning turned aside.',
    deed: 'Stand through 300 bolts of tribulation lightning, across all your lives.',
    modifiers: [
      { key: 'tribulationResistPct', value: 25 },
      { key: 'maxHpPct', value: 10 },
      { key: 'attackSpeedPct', value: 5 },
    ],
  },
  {
    id: 'artisansHands',
    name: 'Master Artisan’s Hands',
    icon: '🖐️',
    description: 'Hands that know the work before the mind does. Finer crafts, made faster.',
    deed: 'Make 100 crafts of the finest grade, across all your lives.',
    modifiers: [
      { key: 'craftQualityFlat', value: 8 },
      { key: 'skillSpeedPct', value: 10 },
      { key: 'skillXpPct', value: 10 },
    ],
  },
  {
    id: 'wheelWornSoul',
    name: 'Wheel-Worn Soul',
    icon: '☸️',
    description: 'Worn smooth by the wheel of rebirth, it remembers how the road goes. Insight 20% and cultivation 12% faster.',
    deed: 'Be reborn three times, with a life that reached Nascent Soul.',
    modifiers: [
      { key: 'insightPct', value: 20 },
      { key: 'cultivationPct', value: 12 },
      { key: 'soulDefenseFlat', value: 15 },
    ],
  },
  {
    id: 'championsFrame',
    name: 'Champion’s Frame',
    icon: '🏆',
    description: 'Built by the ring: quick, sure-footed and hard to hit.',
    deed: 'Win 10 tournaments, across all your lives.',
    modifiers: [
      { key: 'attackSpeedPct', value: 8 },
      { key: 'accuracyFlat', value: 40 },
      { key: 'evasionFlat', value: 40 },
    ],
  },
  {
    id: 'heavenDefyingBones',
    name: 'Heaven-Defying Bones',
    icon: '⛓️',
    description: 'Bones that have beaten heaven’s own hunters. Cultivation 15% faster, a harder blow, and storms that bite less. Heaven has not forgotten: it is a step of the heavens’ disfavour.',
    deed: 'Beat heaven’s hunters 5 times, across all your lives.',
    modifiers: [
      { key: 'cultivationPct', value: 15 },
      { key: 'attackPct', value: 10 },
      { key: 'tribulationResistPct', value: 15 },
    ],
    heavenJealous: true,
  },
  {
    id: 'uprightJadeBody',
    name: 'Upright Jade Body',
    icon: '🪷',
    description: 'A body as clear as the conscience that earned it. Vitality 20% higher, heart demons held off, insight 10% faster.',
    deed: 'Repel 20 invasions, and hold your karma at 80 or more while you do.',
    modifiers: [
      { key: 'maxHpPct', value: 20 },
      { key: 'heartDemonResist', value: 20 },
      { key: 'insightPct', value: 10 },
    ],
    fallen: {
      name: 'Fallen Jade Body',
      when: 'while your karma is below 0',
      description: 'Jade clouded by what you have done. Cultivation 10% slower and heart demons come easier, though it strikes harder. Clean your karma and it comes back.',
      modifiers: [
        { key: 'cultivationPct', value: -10 },
        { key: 'heartDemonResist', value: -15 },
        { key: 'attackPct', value: 10 },
      ],
    },
  },
  {
    id: 'wayfarersBody',
    name: 'Wayfarer’s Body',
    icon: '🧭',
    description: 'Legs that know the hidden roads. Better finds, more chances met on the road, and quick on its feet.',
    deed: 'Find 12 hidden places, across all your lives.',
    modifiers: [
      { key: 'lootChancePct', value: 15 },
      { key: 'opportunityChancePct', value: 15 },
      { key: 'evasionFlat', value: 30 },
    ],
  },
];

export const SECRET_BODY_BY_ID: Record<string, SecretBodyDef> = Object.fromEntries(SECRET_BODIES.map((b) => [b.id, b]));

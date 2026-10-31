import type { Modifier } from './types';

// The principles the world runs on, as an Origin Sovereign may rewrite them for themselves (the
// owner's plan of 2026-10-30; engine/systems/beyondOrigin.ts). Each is a trade: the world bends one
// way for you and gives a little the other. Two at a time, rewritten once a day.

export interface PrincipleDef {
  id: string;
  name: string;
  description: string;
  modifiers: Modifier[];
}

export const PRINCIPLE_SLOTS = 2;

const p = (id: string, name: string, description: string, ...modifiers: Modifier[]): PrincipleDef => ({ id, name, description, modifiers });

export const PRINCIPLES: PrincipleDef[] = [
  p('swiftQi', 'Qi runs swift', 'Qi hurries to you, and leaves the body a little thinner for the haste.', { key: 'cultivationPct', value: 30 }, { key: 'maxHpPct', value: -10 }),
  p('heavyBlows', 'Every blow weighs more', 'A blow lands as if the world leaned on it, and takes longer to lift.', { key: 'attackPct', value: 25 }, { key: 'attackSpeedPct', value: -10 }),
  p('generousEarth', 'The earth gives freely', 'Whatever is gathered comes up in handfuls, and qi is slower to come.', { key: 'gatherYieldPct', value: 30 }, { key: 'cultivationPct', value: -8 }),
  p('quickHands', 'Work goes quickly', 'Every craft goes faster, and teaches a little less on the way.', { key: 'skillSpeedPct', value: 25 }, { key: 'skillXpPct', value: -10 }),
  p('fortunesMaker', 'Fortune favours its maker', 'Luck runs your way, and understanding comes slower for leaning on it.', { key: 'luckFlat', value: 10 }, { key: 'lootChancePct', value: 15 }, { key: 'insightPct', value: -10 }),
  p('clearSight', 'Understanding comes easily', 'Everything is plain to see, and so the chances hidden in it are fewer.', { key: 'insightPct', value: 30 }, { key: 'opportunityChancePct', value: -10 }),
  p('enduringFlesh', 'Flesh endures', 'Bodies hold together under anything, and strike a little softer.', { key: 'maxHpPct', value: 25 }, { key: 'attackPct', value: -8 }),
  p('calmHeaven', 'Heaven keeps its temper', 'The storms are milder, and qi gathers a little slower under a quiet sky.', { key: 'tribulationResistPct', value: 20 }, { key: 'cultivationPct', value: -8 }),
];

export const PRINCIPLE_BY_ID: Record<string, PrincipleDef> = Object.fromEntries(PRINCIPLES.map((x) => [x.id, x]));

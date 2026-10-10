import { ELDER_BY_ID, ELDER_RANK, eldersOf, type ElderDef } from '../../data/sectElders';
import { REALMS } from '../../data/realms';
import { addStat, type GameContext, type GameState } from '../state';
import { effectiveLuck } from './luck';
import { cultivationAt, playerDuelStats, playerProgress, simulateDuel, statsAtProgress, type DuelResult, type DuelStats } from './rivals';
import { randInt, type RngState } from '../rng';

/**
 * The heads and elders of the six old sects (data/sectElders.ts). They stand a step ahead of you,
 * measured from your own progress the way the rivals are, between a floor and a ceiling: early on
 * a sect head is a realm above you; climb far enough and you pass them all.
 */

/** Where an elder stands now, in realms (2.5 = halfway through Foundation). */
export function elderProgress(state: GameState, e: ElderDef): number {
  const r = ELDER_RANK[e.role];
  const top = REALMS.filter((x) => !x.locked).length - 1 + 0.999;
  return Math.min(top, Math.max(r.floor, Math.min(r.ceiling, playerProgress(state) + r.ahead)));
}

export function elderCultivation(state: GameState, e: ElderDef): { realm: number; stage: number } {
  return cultivationAt(elderProgress(state, e));
}

export function elderStats(state: GameState, e: ElderDef): DuelStats {
  return statsAtProgress(elderProgress(state, e), e.talent, e.element, e.damageType, e.root);
}

/** A sparring bout against an elder: the duel's own rules, no lasting harm. */
export function duelElder(g: GameContext, elderId: string): DuelResult {
  const s = g.state;
  const result = simulateDuel(s.rng, playerDuelStats(g), elderStats(s, ELDER_BY_ID[elderId]), effectiveLuck(s, g.mods()));
  addStat(s, result.won ? 'duelsWon' : 'duelsLost');
  return result;
}

/** An elder (not the head) of a sect, picked by the dice: who leads a raid, who tests the finalists. */
export function anElderOf(rng: RngState, sectId: string): ElderDef | null {
  const list = eldersOf(sectId).filter((e) => e.role === 'elder');
  return list.length ? list[randInt(rng, 0, list.length - 1)] : null;
}

/** How they are named in a sentence: "Elder Qiu Lan"; a head by their name alone. */
export function elderName(e: ElderDef): string {
  return e.role === 'head' ? e.name : `Elder ${e.name}`;
}

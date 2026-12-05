import { OPPORTUNITY_BY_ID } from '../../data/opportunities';
import { RIVAL_BY_ID } from '../../data/rivals';
import type { GameContext, GameState } from '../state';
import { choiceCost, resolveOpportunity } from './opportunities';
import { asAutomaticAnswer } from './natures';
import { answerChallenge } from './stele';

// Standing answers (the roadmap's stage 52, release 4): a prompt that keeps coming back with the same
// choices can be answered once for good, and undone from the Character page. Only where nothing rare
// is at stake (the owner's choice, 2026-11-22): a Martial Stage challenge that is not life-and-death,
// and an encounter you have answered the same free way three times. Never a story choice, a
// breakthrough, natal binding, a disciple's request (it hands over items or settles a quarrel), or
// anything that spends.

/** How many times an encounter must be answered the same way before a standing answer is offered. */
export const STANDING_AFTER = 3;

/** The key a standing answer is kept under: `stele`, or `opp:<encounter>`. */
export const steleKey = 'stele';
export const oppKey = (id: string) => `opp:${id}`;

/** Whether a choice in an encounter may be answered standing: free, and chosen enough times. */
export function standingOffered(state: GameState, oppId: string, choiceId: string): boolean {
  const def = OPPORTUNITY_BY_ID[oppId];
  const choice = def?.choices.find((c) => c.id === choiceId);
  // What a past life carried is chosen each time it is offered.
  if (!choice || def.carried) return false;
  const cost = choiceCost(choice, 0);
  const free = cost.stones === 0 && cost.items.length === 0 && cost.hpPct === 0;
  return free && (state.opportunities.record[oppId]?.chose[choiceId] ?? 0) >= STANDING_AFTER;
}

export function setStanding(state: GameState, key: string, answer: string | null): void {
  const next = { ...state.standing };
  if (answer === null) delete next[key];
  else next[key] = answer;
  state.standing = next;
}

/** In words, for the Character page's list: what is answered, and how. */
export function standingLabel(key: string, answer: string): string {
  if (key === steleKey) return `Martial Stage challenges (not life-and-death): ${answer === 'accept' ? 'accept' : 'decline'}`;
  if (key.startsWith('opp:')) {
    const def = OPPORTUNITY_BY_ID[key.slice(4)];
    const choice = def?.choices.find((c) => c.id === answer);
    return `${def?.title ?? 'An encounter'}: ${choice?.label.replace(/\{[^}]+\}/g, '…') ?? answer}`;
  }
  return key;
}

/** Answer what is waiting with a standing answer, where there is one and nothing rare is at stake. */
export function applyStanding(g: GameContext): void {
  const s = g.state;
  const stele = s.standing[steleKey];
  const pending = s.stele.pending;
  if (stele && pending && pending.stake !== 'setback') {
    const name = RIVAL_BY_ID[pending.rivalId]?.name ?? 'A rival';
    g.log(`📜 Your standing answer to ${name}'s challenge: ${stele === 'accept' ? 'you accept' : 'you decline'}.`, 'info');
    asAutomaticAnswer(() => answerChallenge(g, stele === 'accept'));
  }
  for (const inst of [...s.opportunities.inbox]) {
    const answer = s.standing[oppKey(inst.id)];
    if (!answer || !standingOffered(s, inst.id, answer)) continue;
    if (resolveOpportunity(g, inst.uid, answer)) g.log(`Your standing answer to ${OPPORTUNITY_BY_ID[inst.id]?.title ?? 'an encounter'} is given.`, 'info');
  }
}

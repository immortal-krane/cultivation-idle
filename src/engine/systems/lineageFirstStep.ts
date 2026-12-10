/**
 * The first thing to do on Master & Disciples, said as one line (the Foundations audit, 8 Dec 2026):
 * the first action the player qualifies for now, and whether teaching is open or what it needs.
 * Reads only; the page's own buttons and the game's actions do the work.
 */
import { MASTERS, MAX_DISCIPLES, TAKE_DISCIPLE_REALM } from '../../data/lineage';
import { realmTitle } from '../../data/realms';
import type { GameState } from '../state';
import { canTakeDisciples, currentMaster, daysUntilGuidance, guidanceReady, masterBlocker, teachBlocker } from './lineage';

export type LineageStep =
  | { kind: 'takeMaster'; masterId: string; text: string }
  | { kind: 'guidance'; text: string }
  | { kind: 'takeDisciple'; uid: number; text: string }
  | { kind: 'teach'; uid: number; text: string }
  | { kind: 'wait'; text: string };

/** The one action the player can take first here now, or what to wait for. */
export function lineageFirstStep(state: GameState): LineageStep {
  const l = state.lineage;
  const master = currentMaster(state);
  if (master && guidanceReady(state)) {
    return { kind: 'guidance', text: `First: ask ${master.name} for guidance. You can now.` };
  }
  if (!master) {
    const open = MASTERS.find((m) => !masterBlocker(state, m.id));
    if (open) return { kind: 'takeMaster', masterId: open.id, text: `First: ask ${open.name} to take you in. You qualify now.` };
  }
  if (canTakeDisciples(state)) {
    const ready = l.disciples.find((d) => !teachBlocker(state, d.uid));
    if (ready) return { kind: 'teach', uid: ready.uid, text: `First: teach ${ready.name}. You can now.` };
    const knocking = l.candidates[0];
    if (knocking && l.disciples.length < MAX_DISCIPLES) {
      return { kind: 'takeDisciple', uid: knocking.uid, text: `First: take ${knocking.name} on as your disciple. You can now.` };
    }
  }
  if (master) return { kind: 'wait', text: `${master.name} has guidance for you again in ${daysUntilGuidance(state)} days.` };
  const later = MASTERS.filter((m) => !l.formerMasters.includes(m.id) && m.minRealm > state.player.realm).sort((a, b) => a.minRealm - b.minRealm)[0];
  if (later) return { kind: 'wait', text: `No master will take you yet: ${later.name} will, from ${realmTitle(later.minRealm)}.` };
  return { kind: 'wait', text: 'No master will take you now. Your own disciples are the road from here.' };
}

/** Whether teaching is open, and if not, what it needs. Null once you have a disciple. */
export function teachingOffer(state: GameState): string | null {
  if (state.lineage.disciples.length > 0) return null;
  if (!canTakeDisciples(state)) {
    return `Taking a disciple opens at ${realmTitle(TAKE_DISCIPLE_REALM)}. You are not there yet.`;
  }
  return state.lineage.candidates.length > 0
    ? `You can take a disciple now: ${state.lineage.candidates.length} waiting at your door, up to ${MAX_DISCIPLES} taken.`
    : `You can take a disciple now. Nobody is at your door today; new ones come every few weeks.`;
}

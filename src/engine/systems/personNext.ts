import { AFFINITY_STAGES, affinityStage, COMPANION_BY_ID, ETERNAL_VOW_LEVEL, HEART_LINKED_LEVEL, RIVAL_COURT_RELATION, SOUL_RESONANCE_LEVEL, VOW_AFFINITY } from '../../data/companions';
import { CLOSE_FRIEND_AFFINITY, FRIEND_AFFINITY, TRADE_EVERY_DAYS } from '../../data/friendship';
import { OUTING_REST_DAYS } from '../../data/companionAsks';
import { SWORN_AFFINITY, SWORN_MAX } from '../../data/circle';
import { ITEMS } from '../../data/items';
import { MONSTERS } from '../../data/combat';
import { DAY_REAL_SEC } from '../../data/time';
import type { GameState } from '../state';
import { askBlocker } from './companionAsks';
import { circle, comfortBlocker, isSworn, kinWord, loanLine, swearBlocker } from './circle';
import { affinity, bondLevel, isKnown } from './companions';
import { friendTier, tradeBlocker } from './friendship';
import { regionName } from './place';
import { rivalGone } from './rivals';

// One place per person (the Foundations audit, 8 Dec 2026): where you stand with them now, anything
// they are waiting on, and the next thing that opens between you. Read only; nothing here changes the
// game, and nothing is told that the Dao Companion page does not already show somewhere.

/** The next thing that opens with someone: its words, and how many in-game days away it is, if timed. */
export interface PersonStep {
  text: string;
  days?: number;
}

export interface PersonNextView {
  /** Where you stand: "Kindred Spirit (64), a close friend". */
  standing: string;
  /** What they are waiting on from you: a request, a loan, words of comfort. */
  waiting: string[];
  /** The next meaningful thing between you, or null when nothing more opens. */
  next: PersonStep | null;
}

const today = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

/** The Dao companion's bond perks, in the order they come (CompanionsPage's Bond perks). */
const BOND_STEPS = [
  { level: HEART_LINKED_LEVEL, name: 'Heart-Linked' },
  { level: SOUL_RESONANCE_LEVEL, name: 'Soul Resonance' },
  { level: ETERNAL_VOW_LEVEL, name: 'the Eternal Vow' },
];

/** The affinity rung above this one, by name: "Close at Affinity 40". */
function nextRung(aff: number): { min: number; name: string } | null {
  const above = AFFINITY_STAGES.filter((s) => s.min > aff && Number.isFinite(s.min));
  return above.length ? above[above.length - 1] : null;
}

function standingOf(state: GameState, id: string): string {
  const c = state.companions;
  const aff = Math.round(affinity(state, id));
  const base = `${affinityStage(aff).name} (${aff})`;
  if (c.partner === id) return `${base}, your Dao companion, bond level ${bondLevel(state)}`;
  if (c.exes.includes(id)) return `${base}, a broken vow`;
  if (isSworn(state, id)) return `${base}, sworn ${kinWord(state, id)}`;
  const tier = friendTier(state, id);
  if (tier === 'close') return `${base}, a close friend`;
  if (tier === 'friend') return `${base}, a friend`;
  return base;
}

function askWords(state: GameState, id: string): string | null {
  const a = state.companions.ask;
  if (!a || a.id !== id) return null;
  const what =
    a.kind === 'gift'
      ? `for ${a.qty} ${ITEMS[a.itemId!]?.name ?? a.itemId}`
      : a.kind === 'foe'
        ? `you to put down ${a.qty} ${MONSTERS[a.monsterId!]?.name ?? a.monsterId}`
        : `to meet you in ${regionName(a.regionId!)}`;
  const left = Math.max(0, a.untilDay - today(state));
  const blocked = askBlocker(state);
  return `Asks ${what}. ${blocked ?? 'You can answer it now.'} ${left === 0 ? 'Last day to answer.' : `${left} ${left === 1 ? 'day' : 'days'} left to answer.`}`;
}

function nextStep(state: GameState, id: string): PersonStep | null {
  const c = state.companions;
  const def = COMPANION_BY_ID[id];
  const aff = affinity(state, id);
  const now = Math.round(aff);

  if (c.exes.includes(id)) return null;

  if (c.partner === id) {
    if (c.outing) {
      const home = Math.max(0, c.outing.untilDay - today(state));
      return { text: `On the road together in ${regionName(c.outing.regionId)}, home in ${home} ${home === 1 ? 'day' : 'days'}.`, days: home };
    }
    const rest = c.outingDoneDay >= 0 ? today(state) - c.outingDoneDay : Infinity;
    if (rest >= OUTING_REST_DAYS) return { text: 'Next: an outing together is open now.' };
    const level = bondLevel(state);
    const perk = BOND_STEPS.find((p) => p.level > level);
    if (perk) return { text: `Next: ${perk.name} at bond level ${perk.level} (now ${level}).` };
    const wait = OUTING_REST_DAYS - rest;
    return { text: `Next: another outing in ${wait} ${wait === 1 ? 'day' : 'days'}.`, days: wait };
  }

  // A rival must warm before anything else opens (courtCheck).
  if (def.kind === 'rival') {
    if (rivalGone(state, id)) return null;
    const rel = Math.round(state.rivals[id]?.relation ?? 0);
    if (rel < RIVAL_COURT_RELATION) return { text: `Next: gifts and time together open at Relationship ${RIVAL_COURT_RELATION} (now ${rel}).` };
  }

  if (aff < FRIEND_AFFINITY) return { text: `Next: a friend who trades with you at Affinity ${FRIEND_AFFINITY} (now ${now}).` };
  if (aff < CLOSE_FRIEND_AFFINITY) return { text: `Next: a close friend who lends you their gift at Affinity ${CLOSE_FRIEND_AFFINITY} (now ${now}).` };

  // The Dao vow, where it could ever be sworn: no partner yet, and of a gender that would take you.
  const vowOpen = !c.partner && (!state.player.gender || def.gender !== state.player.gender);
  if (vowOpen && aff < VOW_AFFINITY) return { text: `Next: the Dao vow opens at Affinity ${VOW_AFFINITY} (now ${now}).` };
  if (vowOpen) return { text: 'Next: you may ask for the Dao vow.' };

  if (!isSworn(state, id) && circle(state).sworn.length < SWORN_MAX) {
    if (!swearBlocker(state, id)) return { text: `Next: you may swear yourselves ${kinWord(state, id)}.` };
    if (aff < SWORN_AFFINITY) return { text: `Next: sworn ${kinWord(state, id)} at Affinity ${SWORN_AFFINITY} (now ${now}).` };
  }

  // Nothing new opens: the weekly trade is what comes round again.
  const last = c.tradeDay[id];
  const days = last === undefined ? 0 : Math.ceil(last + TRADE_EVERY_DAYS - state.time.worldSec / DAY_REAL_SEC);
  if (days > 0) return { text: `Next: a trade again in ${days} ${days === 1 ? 'day' : 'days'}.`, days };
  if (!tradeBlocker(state, id)) return { text: 'Next: a trade is open now.' };
  const rung = nextRung(aff);
  return rung ? { text: `Next: ${rung.name} at Affinity ${rung.min} (now ${now}).` } : null;
}

/** Everything between you and one person, for their sheet and their card. Null for someone not met. */
export function personNext(state: GameState, id: string): PersonNextView | null {
  if (!COMPANION_BY_ID[id] || !isKnown(state, id)) return null;
  const waiting: string[] = [];
  const ask = askWords(state, id);
  if (ask) waiting.push(ask);
  const loan = loanLine(state, id);
  if (loan) waiting.push(loan);
  if (!comfortBlocker(state, id)) waiting.push('In mourning: a word of comfort from you would reach them.');
  return { standing: standingOf(state, id), waiting, next: nextStep(state, id) };
}

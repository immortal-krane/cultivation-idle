// The Foundations audit, 8 Dec 2026: the Body Road, the soul's trials and beast evolution and binding
// say what a choice changes before it is made. Stances say what switching does to the next trial,
// a bloodline says where it came from and who can carry it on, a soul trial says what a failed answer
// costs (never which answer is right), and evolving or binding a beast says which beast changes,
// whether it is for good, and what is lost.
import {
  CHILD_TRAIT_CHANCE,
  DAO_BODY_REALM,
  FOUNDED_ID,
  PLAIN_GUARD,
  PURITY_KEPT,
  STANCE_BY_ID,
  stanceInTrial,
  type StanceId,
} from '../../data/bodyRoad';
import { BEAST_BY_ID, BEAST_GIFT_BY_ID, BIND_XP_SHARE, EVOLUTIONS, EVOLVED_BONUS, EVOLVED_STRIKE, EVOLVE_CORES, evolveCore } from '../../data/beasts';
import { ITEMS } from '../../data/items';
import { RANKED_BY_ID } from '../../data/physiqueRanks';
import { CLARITY_FOR_TRIAL, PERSONAL_ANSWERS, PERSONAL_CLARITY, PILL_CLARITY, REMNANT_FROM, remnantId, SOUL_ANCHORS, SOUL_PILL, SOUL_TRIAL_TO, STILL_CLARITY_PER_SEC } from '../../data/soul';
import type { GameState } from '../state';
import { activeStance, bloodlineDef, bloodPurity, childPurity, nextRoadRealm, stanceLevel, stancesOpen, trialGifts } from './bodyRoad';
import { activeCompanions, beastLevel, beastName, beastPurity, findBeast, isEvolved } from './beasts';

const pct = (x: number) => `${Math.round(x * 100)}%`;

// ── Stances: what switching does to the next trial ─────────────────────────────────────────────

interface TrialStand {
  perfect: number;
  good: number;
  dodge: number;
  restore: number;
}

/** How you would stand through the next trial in this stance (null: none), as trialSetup reckons it. */
function standIn(state: GameState, id: StanceId | null): TrialStand | null {
  const kind = nextRoadRealm(state)?.trial?.kind;
  if (!kind) return null;
  const { gifts } = trialGifts(state);
  const st = id ? stanceInTrial(id, kind, stanceLevel(state, id), state.bodyRoad.realm >= DAO_BODY_REALM) : null;
  const guard = st?.guard ?? PLAIN_GUARD;
  const plus = gifts.guard ?? 0;
  return {
    perfect: Math.min(0.9, guard.perfect + plus),
    good: Math.min(0.8, guard.good + plus),
    dodge: (st?.dodge ?? 0) + (gifts.dodge ?? 0),
    restore: (st?.restore ?? 0) + (st?.restore ? (gifts.restore ?? 0) : 0),
  };
}

/**
 * What changing to this stance (null: standing down) does to the next body trial, against the stance
 * worn now. Null when stances are shut, no trial is ahead, or it is the stance worn.
 */
export function stanceSwitchLine(state: GameState, to: StanceId | null): string | null {
  if (!stancesOpen(state)) return null;
  const from = activeStance(state);
  if (from === to) return null;
  const now = standIn(state, from);
  const next = standIn(state, to);
  if (!now || !next) return null;
  const parts = [`a perfect guard turns ${pct(next.perfect)} (now ${pct(now.perfect)}), one in time ${pct(next.good)} (now ${pct(now.good)})`];
  if (next.dodge !== now.dodge) parts.push(`${pct(next.dodge)} of impacts slipped (now ${pct(now.dodge)})`);
  if (next.restore !== now.restore) parts.push(`a perfect guard gives back ${pct(next.restore)} of vitality (now ${pct(now.restore)})`);
  const what = to ? `Switching to ${STANCE_BY_ID[to].name}` : 'Standing down';
  return `${what}: in your next trial ${parts.join('; ')}.`;
}

// ── Bloodlines: where it came from, and who can carry it on ─────────────────────────────────────

/** Where the bloodline chosen this life came from, or null before one is chosen. */
export function bloodlineOrigin(state: GameState): string | null {
  const id = state.bodyRoad.bloodline;
  const b = bloodlineDef(state, id);
  if (!id || !b) return null;
  const lb = state.legacy.bodyRoad;
  if (id === FOUNDED_ID && lb?.founded) {
    return `Where it came from: you founded it, in the ${RANKED_BY_ID[lb.founded.body]?.name ?? 'body you had'}, its trait from your ${STANCE_BY_ID[lb.founded.stance].name} stance.`;
  }
  if (lb?.bornTrait === id) return `Where it came from: you were born carrying it, from a child of your clan in an earlier life, and chose it again at Blood Refining.`;
  if (lb?.bloodline === id) return `Where it came from: chosen at Blood Refining. A past life awakened it, so it wakes again for nothing.`;
  return `Where it came from: chosen at Blood Refining this life.`;
}

/** Who can carry the blood you carry on, with the numbers as they stand now. Empty without one. */
export function bloodlineHeirs(state: GameState): string[] {
  const id = state.bodyRoad.bloodline ?? state.legacy.bodyRoad?.bornTrait ?? null;
  const b = bloodlineDef(state, id);
  if (!id || !b) return [];
  const purity = bloodPurity(state);
  const best = Math.max(state.legacy.bodyRoad?.purity?.[id] ?? 0, purity);
  const out = [
    `A child born to you now: ${pct(CHILD_TRAIT_CHANCE)} chance to carry ${b.trait.name}, at purity ${childPurity(state)}.`,
    `Your next life, if a child of your founded clan carries it when this one ends: born with ${b.trait.name}.`,
    `Any later life that chooses it at Blood Refining: starts at purity ${Math.floor(best * PURITY_KEPT)}.`,
  ];
  if (state.bodyRoad.awakened && state.bodyRoad.bloodline === id) out.push('Awakened this life, so a later life that chooses it awakens it for nothing.');
  return out;
}

// ── The soul's trial: what a failed answer costs ────────────────────────────────────────────────

export interface SoulTrialStakes {
  /** The memory placed at Sea Opening, and what its own answer asks. The answer itself stays yours. */
  clue: string | null;
  /** What a failed answer costs, said before any is chosen. */
  fail: string;
  /** Which answers can fail at all. */
  which: string;
  /** The remnant the first answer binds, or that it is bound already. */
  remnant: string | null;
}

/** Seconds of Still Contemplation from no Clarity back to what a trial asks. */
export function soulRecoverSec(): number {
  return CLARITY_FOR_TRIAL / STILL_CLARITY_PER_SEC;
}

/**
 * The stakes of the next soul trial, or null when there is none ahead. `dur` writes a span of
 * seconds (the page passes ui/format.ts duration()).
 */
export function soulTrialStakes(state: GameState, dur: (sec: number) => string): SoulTrialStakes | null {
  const s = state.soul;
  const toRank = s.rank + 1;
  if (!SOUL_TRIAL_TO[toRank]) return null;
  const anchor = SOUL_ANCHORS.find((a) => a.id === s.anchor);
  const personal = anchor ? PERSONAL_ANSWERS[toRank]?.[anchor.id] : null;
  const pills = Math.ceil(CLARITY_FOR_TRIAL / PILL_CLARITY);
  const pillName = ITEMS[SOUL_PILL]?.name ?? 'Soul Nourishing Pill';
  let remnant: string | null = null;
  if (toRank >= REMNANT_FROM) {
    const name = ITEMS[remnantId(toRank)]?.name ?? 'remnant';
    remnant = s.remnant ? `The ${name} is bound already: a failure does not spend it again.` : `Your first answer binds the ${name}, pass or fail. It stays bound through every failure.`;
  }
  return {
    clue: anchor && personal ? `Your memory, ${anchor.name.toLowerCase()}, gives a fourth answer. It asks Clarity ${PERSONAL_CLARITY}.` : null,
    fail: `Fail and the trial ends there: Clarity falls from ${Math.floor(s.clarity)} to 0. Every stage is kept. No answer can be given until Clarity is back to ${CLARITY_FOR_TRIAL}: about ${dur(soulRecoverSec())} of Still Contemplation, or ${pills} ${pillName}${pills > 1 ? 's' : ''}.`,
    which: 'Only an answer left to Luck can fail. One that asks Dao Heart, karma or Clarity passes when you meet it, and cannot be chosen when you do not.',
    remnant,
  };
}

// ── Beasts: what evolving or binding changes ────────────────────────────────────────────────────

/** Where a beast stands: at your side (which place) or not. */
function whereBeast(state: GameState, uid: number): string {
  const side = activeCompanions(state).findIndex((b) => b.uid === uid);
  return side >= 0 ? `at your side, companion place ${side + 1}` : 'not at your side';
}

/** What evolving this beast changes, keeps and spends. Empty when it cannot evolve. */
export function evolveStakes(state: GameState, uid: number): string[] {
  const beast = findBeast(state, uid);
  const evo = beast ? EVOLUTIONS[beast.species] : undefined;
  if (!beast || !evo || isEvolved(beast)) return [];
  const species = BEAST_BY_ID[beast.species];
  return [
    `Changes: ${beastName(beast)} #${uid}, ${whereBeast(state, uid)}.`,
    `For good: it becomes the ${evo.name} and cannot go back.`,
    `Gains: ${pct(EVOLVED_BONUS - 1)} more of everything it gives, and it strikes ${pct(EVOLVED_STRIKE - 1)} harder.`,
    `Keeps: its place, level ${beastLevel(state, beast)}, purity ${Math.floor(beastPurity(beast))}, the spares bound into it${beast.gift ? `, its ${BEAST_GIFT_BY_ID[beast.gift]?.name ?? 'gift'}` : ''}${beast.nick ? ', and its name' : ''}. Nothing at your side is lost.`,
    `Spends: ${EVOLVE_CORES} ${ITEMS[evolveCore(species.tamingLevel)]?.name ?? 'cores'}.`,
  ];
}

/** What binding this spare into that beast loses and changes. Empty when either is gone. */
export function bindStakes(state: GameState, uid: number, intoUid: number): string[] {
  const spare = findBeast(state, uid);
  const into = findBeast(state, intoUid);
  if (!spare || !into) return [];
  const lost = [`level ${beastLevel(state, spare)}`, `purity ${Math.floor(beastPurity(spare))}`];
  if (spare.gift) lost.push(`its ${BEAST_GIFT_BY_ID[spare.gift]?.name ?? 'gift'}`);
  if (spare.cross) lost.push(`its ${BEAST_BY_ID[spare.cross]?.name ?? 'other'} blood`);
  if (isEvolved(spare)) lost.push('its evolved form');
  if (spare.nick) lost.push(`the name ${spare.nick}`);
  const out = [
    `Lost for good: ${beastName(spare)} #${uid}, with its ${lost.join(', ')}. Only ${pct(BIND_XP_SHARE)} of its experience passes on.`,
    `Changes: ${beastName(into)} #${intoUid}, ${whereBeast(state, intoUid)}. ${activeCompanions(state).some((b) => b.uid === intoUid) ? 'It stays in its place, stronger.' : 'Your companion places are not touched.'}`,
  ];
  if (state.raceLife.packmate === uid) out.push(`It is your packmate: the bond of ${state.raceLife.bond} goes with it.`);
  return out;
}

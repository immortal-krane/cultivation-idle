// What each carried perk does, said plainly, and where its first payoff lands (the Foundations audit,
// 8 Dec 2026): when it pays out, who or what receives it in the next life, when it is next ready, and
// whether it asks for a choice before the wheel. Read only: nothing here changes the game.
import { MOUNTAIN_SEC, TRUTH_POINTS, type CarryPerk } from '../../data/carry';
import { MARGIN_BATCHES } from '../../data/imprints';
import { LOST_RECIPES } from '../../data/roads';
import type { GameState } from '../state';
import { ownedCarryPerks, thisLifeLine } from './carry';
import { carries, spentThisLife } from './carryRecords';
import { discipleNextIn } from './carryVisits';

export interface CarryFacts {
  /** When it pays out. */
  trigger: string;
  /** Who or what receives it in the next life. */
  recipient: string;
  /** True when a choice is made before the wheel (where none is made, the latest is carried). */
  choose: boolean;
}

/** The facts of every carry perk (the Foundations audit, 8 Dec 2026). */
export const CARRY_FACTS: Record<CarryPerk, CarryFacts> = {
  wallRemembers: { trigger: 'When a breakthrough fails, the first time at each realm a life before reached.', recipient: 'Your Qi: what the failure took comes back.', choose: false },
  unfinishedVerse: { trigger: 'At each of your first three genuine insights in that Dao, once it wakes.', recipient: 'The Dao you inscribe.', choose: true },
  familiarOpponent: { trigger: 'The first time that boss’s habit would show.', recipient: 'You, against that boss.', choose: false },
  mastersMargin: { trigger: `Your first ${MARGIN_BATCHES} batches of that lost recipe.`, recipient: 'Each of those batches: it gives back its dearest ingredient.', choose: false },
  unpaidKindness: { trigger: 'Some way into the next life, a messenger comes to the Opportunities page.', recipient: 'You, from the one you helped.', choose: true },
  discipleRemembers: { trigger: 'When you visit them. The longer you wait, the more they have kept.', recipient: 'The disciple, at your abode or your old sect’s gate.', choose: false },
  ashesOfStorm: { trigger: 'When you fail a tribulation, once.', recipient: 'Your talismans: one warding talisman it burned comes back.', choose: false },
  sealedBreath: { trigger: 'When you leave a seclusion term early.', recipient: 'That term: held where it stopped, to take up later.', choose: false },
  mirrorAnswers: { trigger: 'After a heart demon trial, when you answer a demon.', recipient: 'That demon’s next trial: resolve, or an hour of doubled cultivation.', choose: false },
  scarsIntoScripture: { trigger: 'When poison, cold qi or a soul scar you have healed from before comes back, once.', recipient: 'You: it lasts half as long.', choose: false },
  offHand: { trigger: 'While you train that path as your second.', recipient: 'That path: it learns faster until half its old level.', choose: false },
  roadNotTaken: { trigger: 'In the realm where you let it pass.', recipient: 'That encounter: it comes once more.', choose: false },
  oneMoreBid: { trigger: 'When you lose a lot you bid on, once a life.', recipient: 'You: a second seller offers it at its opening price.', choose: false },
  bloodlineLedger: { trigger: 'When you pair the same two beasts again.', recipient: 'That pairing: its first egg comes at once.', choose: false },
  lastGoodSeed: { trigger: 'Once you can grow that crop.', recipient: 'Your fields: a seed for each.', choose: false },
  nameOnGate: { trigger: 'When you go to that sect’s gate, once.', recipient: 'You: it opens even if your karma would not.', choose: false },
  emptyChair: { trigger: 'When you read the letter in your abode.', recipient: 'That treasure’s trail: taken up again.', choose: false },
  twinReflections: { trigger: 'When the first of the two Daos wakes.', recipient: 'The other Dao: it wakes beside it.', choose: false },
  oneBreathTwoTruths: { trigger: 'At a realm’s gate, in a Dao trial.', recipient: `That Dao: +${TRUTH_POINTS} comprehension.`, choose: false },
  smithsOwnBones: { trigger: 'When you temper that body again.', recipient: 'That body: tempered faster, or its first failed trials forgiven.', choose: false },
  travelingAlmanac: { trigger: 'Every third gathering of the named material.', recipient: 'That material: the gathering gives it twice.', choose: false },
  incenseAcrossLifetimes: { trigger: 'When you go back, from the Legacy page, once.', recipient: 'The village or caravan you met: they remember you.', choose: false },
  firstMountain: { trigger: `Your first ${MOUNTAIN_SEC / 60} minutes of meditation.`, recipient: 'Your cultivation, up to the furthest stage a life before reached.', choose: false },
};

/** When a perk is next ready, if it waits on something (the Foundations audit, 8 Dec 2026). `inSec`: a time to count down. */
export function carryNextReady(state: GameState, perk: CarryPerk): { text: string; inSec?: number } | null {
  switch (perk) {
    case 'discipleRemembers': {
      const d = state.legacy.carry?.active.disciple;
      const next = discipleNextIn(state);
      return d && !d.used && next !== null && next > 0 ? { text: 'More to take up in', inSec: next } : null;
    }
    case 'travelingAlmanac':
      return state.legacy.carry?.active.almanac?.retargeted === state.player.realm ? { text: 'You can write another material at your next realm.' } : null;
    case 'oneMoreBid':
      return spentThisLife(state, perk) ? { text: 'Ready again in your next life.' } : null;
    case 'firstMountain':
      return thisLifeLine(state, perk)?.used ? { text: 'Ready again in your next life.' } : null;
    default:
      return null;
  }
}

/** The pages where a waiting perk's first payoff lands, by page key (App's pageKey). */
const PAGES_OF: Partial<Record<CarryPerk, (state: GameState) => string[]>> = {
  firstMountain: () => ['cultivation'],
  unfinishedVerse: () => ['dao'],
  twinReflections: () => ['dao'],
  unpaidKindness: () => ['opportunities'],
  roadNotTaken: () => ['opportunities'],
  familiarOpponent: () => ['combat'],
  offHand: () => ['combat'],
  mastersMargin: (s) => {
    const id = s.legacy.carry?.active.margin?.recipe;
    const skill = LOST_RECIPES.find((r) => r.id === id)?.skill;
    return skill ? [`skill:${skill}`] : [];
  },
  bloodlineLedger: () => ['skill:beastTaming'],
  lastGoodSeed: () => ['skill:farming'],
  nameOnGate: () => ['sect'],
  emptyChair: () => ['abode'],
  smithsOwnBones: () => ['physique'],
  travelingAlmanac: () => ['skill:herbGathering', 'skill:mining', 'skill:woodcutting', 'skill:fishing'],
  // Only while a term is held: otherwise it is an ability of this life, not something carried.
  sealedBreath: (s) => (s.legacy.carry?.active.breath ? ['seclusion'] : []),
};

/**
 * What a life before carried into this one and has not yet paid out, for the page it applies on
 * (the Foundations audit, 8 Dec 2026). Empty on the end-of-life screen.
 */
export function carriedHere(state: GameState, pageKey: string): { perk: CarryPerk; text: string }[] {
  if (state.legacy.ending || state.legacy.seasonal) return [];
  const out: { perk: CarryPerk; text: string }[] = [];
  for (const perk of ownedCarryPerks(state)) {
    if (!carries(state, perk) || !PAGES_OF[perk]?.(state).includes(pageKey)) continue;
    const now = thisLifeLine(state, perk);
    if (now && !now.used) out.push({ perk, text: now.text });
  }
  return out;
}

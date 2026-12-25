// What a place of the Steam world gives that makes somebody stronger (docs/world-plan/TWO-LANDS-PLAN.md, S1 and S10): a body
// lesson, a little insight, an art shown by somebody who knows it, a plain thing to keep, a little karma, a lesson in a profession,
// how a thing is made. And a bout that costs nobody anything.
//
// The website cannot earn these, so they are small, and the limits are kept here and not by whoever asks (owner, 2026-12-24):
// one body lesson on a real day wherever it is taken, one in each profession, insight and karma and things once ever at a place,
// and only arts of the two lowest realms. A Ranked Ascent cultivator gets none of it.
import { DAOS, daoInsightBar, type DaoId } from '../../data/daos';
import { TECHNIQUES } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { TEMPER_SESSION_SEC } from '../../data/physiques';
import { BLESSINGS, CRAFTS, isDeed, KARMA_GAIN_EVER, KARMA_GAIN_MOST, PIECE_BY_ID, type CraftId } from '../../data/steamCrafts';
import { SKILLS } from '../../data/skills';
import { realmTitle } from '../../data/realms';
import { scrollFor } from '../../data/techniqueSources';
import type { SkillId } from '../../data/types';
import { wallClock } from '../clock';
import type { GameContext, GameState } from '../state';
import { blessAt } from './blessing';
import { completeRoadStage, gainRoad, roadBlocker } from './bodyRoad';
import { contemplationRate, gainInsight } from './dao';
import { refusedBy } from './disciplines';
import { localDay } from './festivals';
import { addItem } from './inventory';
import { addKarma } from './karma';
import { hadBy, noteStamp, stepOf, takeStep } from './known';
import { WORK_PAY_MOST } from './knownGive';
import { effectiveLuck } from './luck';
import { progressPerSession } from './physique';
import { beginCraft, knowsRecipe, learnRecipe, notePiece, skillLesson } from './steamCraft';
import { isKey } from './world/state';
import { learnTopic } from './world/topic';
import { playerDuelStats, simulateDuel, type DuelResult, type DuelStats } from './rivals';

/** What is given when something is done at a place. */
export interface Gain {
  /** A tenth of a level of this Dao, but never more than an hour's contemplation, once ever at the place. */
  insight?: DaoId;
  /** The day's body lesson. */
  body?: true;
  /** An art, for whoever does not know it. */
  art?: string;
  /** A plain thing, once ever at the place. */
  item?: string;
  /** A little karma, for better or worse, once ever at the place. */
  karma?: number;
  /** The day's lesson in this profession. */
  skill?: SkillId;
  /** How a thing is made that nobody makes unshown (data/steamCrafts.ts, taught). */
  recipe?: string;
  /** A teacher takes them on in this craft. */
  craft?: CraftId;
  /** A piece of a craft that is done and not made. */
  piece?: string;
  /** A place's blessing, once on any day there. */
  blessing?: 'fishing';
  /** Something known from now on, by its id (data/steamWorks.ts, TopicDef). It opens words and doors elsewhere, and nothing else. */
  topic?: string;
}

/** A lesson is worth this much ordinary tempering, at their own pace and for no materials. */
export const LESSON_MIN = 10;
/** And a place's insight at most this much of their own contemplation: twenty-two places teach Water, and kept until late they would be days of it. */
export const INSIGHT_MOST_SEC = 3600;
/** Arts of a higher realm than this are not to be had from somebody at a place. */
export const SHOWN_REALM_MOST = 1;
const LESSON = 'body.lesson';

/** Beginners' scrolls worth more than a day's work that a place may leave all the same, once: the seven leaves about water, put together (docs/world-plan/TWO-LANDS-PLAN.md, 7). */
const SCROLLS = ['manual_flowing_river'];

/** Whether a gain may be given anywhere at all, for the tests of whoever writes one. */
export function fairGain(gain: Gain): boolean {
  const { insight, art, item, karma, skill, recipe, craft, piece, blessing, topic } = gain;
  if (insight && !Object.hasOwn(DAOS, insight)) return false;
  if (art && !(Object.hasOwn(TECHNIQUES, art) && (TECHNIQUES[art].realm ?? 0) <= SHOWN_REALM_MOST && scrollFor(art))) return false;
  if (item && !(Object.hasOwn(ITEMS, item) && !ITEMS[item].baseId && (ITEMS[item].sellPrice <= WORK_PAY_MOST || SCROLLS.includes(item)))) return false;
  if (karma !== undefined && !(Number.isInteger(karma) && karma !== 0 && Math.abs(karma) <= KARMA_GAIN_MOST)) return false;
  if (skill && !Object.hasOwn(SKILLS, skill)) return false;
  if (recipe && !(Object.hasOwn(PIECE_BY_ID, recipe) && PIECE_BY_ID[recipe].taught)) return false;
  if (craft && !Object.hasOwn(CRAFTS, craft)) return false;
  if (piece && !(Object.hasOwn(PIECE_BY_ID, piece) && isDeed(PIECE_BY_ID[piece]))) return false;
  if (blessing && blessing !== 'fishing') return false;
  if (topic !== undefined && !isKey(topic)) return false;
  return !!(insight || gain.body || art || item || karma || skill || recipe || craft || piece || blessing || topic);
}

export const hadLesson = (s: GameState): boolean => hadBy(s, LESSON, localDay(wallClock()));

/** Today's body lesson, and what is told of it. A day on which the body can take nothing in is not used up. */
function lesson(g: GameContext): string {
  const s = g.state;
  if (hadLesson(s)) return 'Your body has had its lesson today.';
  const shut = roadBlocker(s);
  if (shut) return `Your body learns nothing from it now. ${shut}.`;
  if (!noteStamp(s, LESSON, localDay(wallClock()))) return '';
  gainRoad(g, ((LESSON_MIN * 60) / TEMPER_SESSION_SEC) * progressPerSession(g));
  completeRoadStage(g);
  return 'It was the day’s body lesson. Your body road moves on a little.';
}

function shown(g: GameContext, id: string): string {
  const s = g.state;
  const art = TECHNIQUES[id];
  if (s.player.learnedTechniques.includes(id)) return '';
  if (s.player.realm < (art.realm ?? 0)) return `The art itself wants ${realmTitle(art.realm ?? 0)}.`;
  if (refusedBy(g, 'selfTaught')) return 'You know now how it is done. The art itself you have sworn to take from nobody.';
  s.player.learnedTechniques.push(id);
  s.codex.techniques[id] = 1;
  g.log(`You have learned ${art.name}.`, 'success');
  return `You have learned ${art.name}.`;
}

const KARMA = 'karma.given';
/** Karma for a deed at a place, as far as all such deeds together may still move it. */
function karmaFor(g: GameContext, by: number): string {
  const s = g.state;
  let moved = 0;
  while (moved < Math.abs(by) && stepOf(s, KARMA) < KARMA_GAIN_EVER && takeStep(s, KARMA, stepOf(s, KARMA) + 1)) moved++;
  if (!moved) return '';
  addKarma(g, Math.sign(by) * moved, 'Something you did on the road');
  return by > 0 ? 'Your karma is a little lighter for it.' : 'Your karma is a little heavier for it.';
}

/** Give what a place gives, and say what came of each. Empty when nothing did. */
export function gainAt(g: GameContext, place: string, gain: Gain): string[] {
  const s = g.state;
  if (s.legacy.seasonal || !fairGain(gain)) return [];
  const out: string[] = [];
  // Insight, karma and things: once ever at a place, whoever asks.
  if ((gain.insight || gain.item || gain.karma) && !stepOf(s, `${place}.given`) && takeStep(s, `${place}.given`, 1)) {
    if (gain.item) { addItem(s, gain.item, 1); g.log(`You are given ${ITEMS[gain.item].name}.`, 'loot'); out.push(`You are given ${ITEMS[gain.item].name}.`); }
    if (gain.insight) {
      gainInsight(g, gain.insight, Math.min(daoInsightBar(gain.insight, s.daos[gain.insight]?.level ?? 0) / 10, contemplationRate(g) * INSIGHT_MOST_SEC));
      out.push(`Your understanding of the ${DAOS[gain.insight].name} deepens.`);
    }
    if (gain.karma) out.push(karmaFor(g, gain.karma));
  }
  if (gain.craft && beginCraft(g, gain.craft)) out.push(`${CRAFTS[gain.craft].name}: somebody is showing you how.`);
  if (gain.recipe && !knowsRecipe(s, gain.recipe) && learnRecipe(g, gain.recipe)) out.push(`You know now how it is made: ${PIECE_BY_ID[gain.recipe].name}.`);
  if (gain.piece) out.push(...notePiece(g, gain.piece));
  if (gain.skill) out.push(skillLesson(g, gain.skill));
  if (gain.blessing && blessAt(g, place, gain.blessing)) out.push(BLESSINGS[gain.blessing].line);
  if (gain.topic && learnTopic(s, gain.topic)) out.push('You know something now that you did not know before.');
  if (gain.art) out.push(shown(g, gain.art));
  if (gain.body) out.push(lesson(g));
  g.invalidate();
  return out.filter(Boolean);
}

/**
 * Who they stand against: whoever is the stronger holds back to the other's measure, and `edge` is how good that one is at it (1
 * is their equal).
 */
export type Sparring = { edge: number };
export const EDGE: [number, number] = [0.5, 1.5];

const by = (d: DuelStats, k: number): DuelStats => ({ ...d, maxHp: d.maxHp * k, attack: d.attack * k, defense: { physical: d.defense.physical * k, qi: d.defense.qi * k, soul: d.defense.soul * k } });

/**
 * A bout among friends, blow by blow. Nobody is hurt, nothing is paid, and no record of duels counts it. `footing` is how well
 * they chose to meet this one: over 1 for the right way, under it for the wrong one.
 */
export function friendlyBout(g: GameContext, who: Sparring, footing = 1): DuelResult {
  const s = g.state;
  const me = playerDuelStats(g);
  const held = (n: number): number => Math.min(EDGE[1], Math.max(EDGE[0], n));
  return simulateDuel(s.rng, by(me, held(footing)), by(me, held(who.edge)), effectiveLuck(s, g.mods()), true);
}

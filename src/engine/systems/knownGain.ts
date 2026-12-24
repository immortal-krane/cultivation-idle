// What a place of the Steam world gives that makes somebody stronger (docs/world-plan/TWO-LANDS-PLAN.md, S1 and S10): a body
// lesson, a little insight, an art shown by somebody who knows it, a plain thing to keep. And a bout that costs nobody anything.
//
// The website cannot earn these, so they are small, and the limits are kept here and not by whoever asks (owner, 2026-12-24):
// one body lesson on a real day wherever it is taken, insight and things once ever at a place, and only arts of the two lowest
// realms. A Ranked Ascent cultivator gets none of it.
import { DAOS, daoInsightBar, type DaoId } from '../../data/daos';
import { TECHNIQUES } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { TEMPER_SESSION_SEC } from '../../data/physiques';
import { realmTitle } from '../../data/realms';
import { npcEdge } from '../../data/rivals';
import { scrollFor } from '../../data/techniqueSources';
import { wallClock } from '../clock';
import type { GameContext, GameState } from '../state';
import { completeRoadStage, gainRoad, roadBlocker } from './bodyRoad';
import { gainInsight } from './dao';
import { refusedBy } from './disciplines';
import { localDay } from './festivals';
import { addItem } from './inventory';
import { lastStamp, noteStamp, stepOf, takeStep } from './known';
import { WORK_PAY_MOST } from './knownGive';
import { effectiveLuck } from './luck';
import { progressPerSession } from './physique';
import { playerDuelStats, simulateDuel, statsAtProgress, type DuelResult, type DuelStats } from './rivals';

/** What is given when something is done at a place. */
export interface Gain {
  /** A tenth of a level of this Dao, once ever at the place. */
  insight?: DaoId;
  /** The day's body lesson. */
  body?: true;
  /** An art, for whoever does not know it. */
  art?: string;
  /** A plain thing, once ever at the place. */
  item?: string;
}

/** A lesson is worth this much ordinary tempering, at their own pace and for no materials. */
export const LESSON_MIN = 10;
/** Arts of a higher realm than this are not to be had from somebody at a place. */
export const SHOWN_REALM_MOST = 1;
const LESSON = 'body.lesson';

/** Whether a gain may be given anywhere at all, for the tests of whoever writes one. */
export function fairGain(gain: Gain): boolean {
  const { insight, art, item } = gain;
  if (insight && !Object.hasOwn(DAOS, insight)) return false;
  if (art && !(Object.hasOwn(TECHNIQUES, art) && (TECHNIQUES[art].realm ?? 0) <= SHOWN_REALM_MOST && scrollFor(art))) return false;
  if (item && !(Object.hasOwn(ITEMS, item) && !ITEMS[item].baseId && ITEMS[item].sellPrice <= WORK_PAY_MOST)) return false;
  return !!(insight || gain.body || art || item);
}

export const hadLesson = (s: GameState): boolean => lastStamp(s, LESSON) === localDay(wallClock());

/** Today's body lesson, and what is told of it. A day on which the body can take nothing in is not used up. */
function lesson(g: GameContext): string {
  const s = g.state;
  if (hadLesson(s)) return 'Your body has had its lesson today.';
  const shut = roadBlocker(s);
  if (shut) return `Your body learns nothing from it now. ${shut}.`;
  noteStamp(s, LESSON, localDay(wallClock()));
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

/** Give what a place gives, and say what came of each. Empty when nothing did. */
export function gainAt(g: GameContext, place: string, gain: Gain): string[] {
  const s = g.state;
  if (s.legacy.seasonal || !fairGain(gain)) return [];
  const out: string[] = [];
  // Insight and things: once ever at a place, whoever asks.
  if ((gain.insight || gain.item) && !stepOf(s, `${place}.given`) && takeStep(s, `${place}.given`, 1)) {
    if (gain.item) { addItem(s, gain.item, 1); g.log(`You are given ${ITEMS[gain.item].name}.`, 'loot'); out.push(`You are given ${ITEMS[gain.item].name}.`); }
    if (gain.insight) {
      gainInsight(g, gain.insight, daoInsightBar(gain.insight, s.daos[gain.insight]?.level ?? 0) / 10);
      out.push(`Your understanding of the ${DAOS[gain.insight].name} deepens.`);
    }
  }
  if (gain.art) out.push(shown(g, gain.art));
  if (gain.body) out.push(lesson(g));
  g.invalidate();
  return out.filter(Boolean);
}

/**
 * Who they stand against. `edge`: somebody who holds back to their measure, or to whose measure they hold back, and how good that
 * one is at it (1 is their equal). Or somebody at their own strength, who holds nothing back.
 */
export type Sparring = { edge: number } | { progress: number; talent: number };
export const EDGE: [number, number] = [0.5, 1.5];

const by = (d: DuelStats, k: number): DuelStats => ({ ...d, maxHp: d.maxHp * k, attack: d.attack * k, defense: { physical: d.defense.physical * k, qi: d.defense.qi * k, soul: d.defense.soul * k } });

/** Somebody trained as a sect trains its own, at their full strength. */
function whole({ progress, talent }: { progress: number; talent: number }): DuelStats {
  const d = statsAtProgress(progress, talent, null, 'physical', 'earth');
  return by(d, npcEdge(d.realm));
}

/**
 * A bout among friends, blow by blow. Nobody is hurt, nothing is paid, and no record of duels counts it. `footing` is how well
 * they chose to meet this one: over 1 for the right way, under it for the wrong one.
 */
export function friendlyBout(g: GameContext, who: Sparring, footing = 1): DuelResult {
  const s = g.state;
  const me = playerDuelStats(g);
  const held = (n: number): number => Math.min(EDGE[1], Math.max(EDGE[0], n));
  const them = 'edge' in who ? by(me, held(who.edge)) : whole(who);
  return simulateDuel(s.rng, by(me, held(footing)), them, effectiveLuck(s, g.mods()), true);
}

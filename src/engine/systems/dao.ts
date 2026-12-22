import { BREATH_LEVEL } from '../../data/imprints';
import { breathPair, insightDoubling } from './imprintDao';
import { genuine } from './imprints';
import { claimVerse, noteDaoEarned } from './carryRecords';
import { weatherInsightPct } from './weather';
import { tideInsightMult } from './heavensWill';
import { IMPRINT_INSIGHT_MULT, IMPRINT_RANK } from '../../data/soul';
import {
  CONTEMPLATION_BASE_PER_SEC,
  DAO_AUTO_MAX_LEVEL,
  DAO_BARRIER_LEVELS,
  DAO_BREAKTHROUGH_CHANCE,
  DAO_CONFUSION_SEC,
  DAO_FAIL_INSIGHT_LOSS,
  ALL_DAO_ORDER,
  DAO_LEVEL_NAMES,
  DAO_ORDER,
  DAO_CATEGORIES,
  daoInsightBar,
  daoLevelRealmReq,
  daoOpen,
  openDaos,
  daosIn,
  SAMSARA_PER_LIFE,
  insightToNext,
  GREAT_DAO_REALM,
  MASTERY_KEYS,
  masteryBonusPct,
  DAO_PERCENT_MAX,
  DAO_TENTH,
  daoEffectiveLevel,
  DAOS,
  EPIPHANY_BASE_CHANCE_PER_SEC,
  MAX_DAO_LEVEL,
  UNIQUE_BREAKTHROUGH_CHANCE,
  UNIQUE_DAO_BY_ID,
  UNIQUE_INSIGHT_MULT,
  UNIQUE_LEVEL_NAMES,
  UNIQUE_LEVEL_REALM_REQ,
  unityInPlaceOfOwn,
  type DaoId,
  type UniqueDaoDef,
} from '../../data/daos';
import { atUnity } from './daoAbilities';
import { daoStillWaking, daoWakeRealm, twinSooner } from './memory';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { BaseElement, Modifier } from '../../data/types';
import { chance, nextFloat, weightedPick } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { stepStamp } from '../stepMemo';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';

export function daoLevel(state: GameState, id: DaoId): number {
  return state.daos[id]?.level ?? 0;
}

export function highestDaoLevel(state: GameState): number {
  return Math.max(...ALL_DAO_ORDER.map((id) => daoLevel(state, id)));
}

/** The Dao the cultivator understands best, ties broken by comprehension within the level. */
export function highestDaoId(state: GameState): DaoId {
  return [...ALL_DAO_ORDER].filter((id) => daoOpen(state.player.realm, id)).sort((a, b) => daoLevel(state, b) - daoLevel(state, a) || state.daos[b].percent - state.daos[a].percent)[0];
}

/**
 * Your best Dao that can still take comprehension (below Unity), for an encounter to teach, with ties
 * broken by fortune rather than by list order. A Dao at Unity holds nothing more, so "your best Dao"
 * has to mean this one. With several Daos level (or every one at Unity) the first in the list, Fire,
 * took every hermit's lesson, rift and heart illusion (LaughtererOP, 2026-11-21).
 */
export function highestOpenDaoPick(state: GameState): DaoId {
  const openToRealm = ALL_DAO_ORDER.filter((id) => daoOpen(state.player.realm, id));
  const growing = openToRealm.filter((id) => daoLevel(state, id) < MAX_DAO_LEVEL);
  const pool = growing.length ? growing : openToRealm;
  if (!pool.length) return highestDaoId(state);
  const best = pool.reduce((a, b) => (daoLevel(state, b) > daoLevel(state, a) || (daoLevel(state, b) === daoLevel(state, a) && state.daos[b].percent > state.daos[a].percent) ? b : a));
  const tied = pool.filter((id) => daoLevel(state, id) === daoLevel(state, best) && state.daos[id].percent === state.daos[best].percent);
  return tied.length > 1 ? weightedPick(state.rng, tied, () => 1) : best;
}

/**
 * A Dao chosen by fortune, leaning toward the ones you know least. Opportunities that do not
 * belong to any one Dao used to feed your highest, so the Dao you led in (usually Lightning, the
 * one you study) took nearly every insight the world handed out and the rest stood still.
 */
export function fatedDaoId(state: GameState): DaoId {
  // Among the Daos you have begun (of eighty-two, fortune would otherwise scatter thin across ones
  // you have never looked at), or the first eight before any has begun.
  const begun = ALL_DAO_ORDER.filter((id) => daoOpen(state.player.realm, id) && daoLevel(state, id) < MAX_DAO_LEVEL && (daoLevel(state, id) > 0 || state.daos[id].percent > 0));
  const open = begun.length ? begun : DAO_ORDER.filter((id) => daoLevel(state, id) < MAX_DAO_LEVEL);
  if (!open.length) return highestDaoId(state);
  return weightedPick(state.rng, open, (id) => MAX_DAO_LEVEL + 1 - daoLevel(state, id));
}

export function daoForElement(element: BaseElement | null | undefined): DaoId | null {
  return element ? (ALL_DAO_ORDER.find((id) => DAOS[id].element === element) ?? null) : null;
}

/**
 * Insight from doing what Daos are about (the owner's design: each Dao fed by what it is about),
 * shared among those of them open to your realm; the closed ones get none, and nothing is lost to
 * them. `amount` is the whole, however many it is shared between.
 */
export function feedDaos(g: GameContext, ids: readonly DaoId[], amount: number): void {
  const open = ids.filter((id) => daoOpen(g.state.player.realm, id));
  for (const id of open) gainInsight(g, id, amount / open.length);
}

/** Level plus completed tenths, so progress inside a level is worth something immediately. */
export function daoPower(state: GameState, id: DaoId): number {
  const d = state.daos[id];
  if (!d) return 0;
  // A Dao still waking stands full, so that insight goes elsewhere. It pays only what has woken.
  return daoStillWaking(state, id) ? d.level : daoEffectiveLevel(d.level, d.percent);
}

/** What each Dao last gave, kept while its standing is the same: the totals are worked out hundreds of times an hour. */
const lastSources: Partial<Record<DaoId, { power: number; lent: boolean; level: number; tenth: number; source: { source: string; modifiers: Modifier[] } }>> = {};

export function daoModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  // One Breath, Two Truths: the two named Daos count as at least BREATH_LEVEL, open or not. A max, so
  // the real level takes over as it climbs past, and nothing is counted twice.
  const breath = breathPair(state);
  for (const id of ALL_DAO_ORDER) {
    const real = daoPower(state, id);
    const lent = breath.includes(id) && real < BREATH_LEVEL;
    const power = lent ? BREATH_LEVEL : real;
    if (power > 0) {
      const d = state.daos[id];
      const tenth = Math.floor(d.percent / 10);
      const kept = lastSources[id];
      if (kept && kept.power === power && kept.lent === lent && kept.level === d.level && kept.tenth === tenth) {
        out.push(kept.source);
        continue;
      }
      const label = lent
        ? `${DAOS[id].name} ${BREATH_LEVEL} (One Breath, Two Truths)`
        : d.percent >= DAO_TENTH ? `${DAOS[id].name} ${d.level} (${Math.floor(d.percent / 10) * 10}%)` : `${DAOS[id].name} ${d.level}`;
      const source = {
        source: label,
        modifiers: DAOS[id].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * power * 100) / 100 })),
      };
      lastSources[id] = { power, lent, level: d.level, tenth, source };
      out.push(source);
    }
  }
  return out;
}

/** How many Daos stand at Unity, your own not among them. */
export function unityDaoCount(state: GameState): number {
  return ALL_DAO_ORDER.filter((id) => daoLevel(state, id) >= MAX_DAO_LEVEL).length;
}

/** Whether a realm's ask for your own Dao at this level is met: by that Dao, or by enough at Unity. */
export function ownDaoGateMet(state: GameState, level: number): boolean {
  const u = state.uniqueDao;
  return (!!u.id && u.level >= level) || unityDaoCount(state) >= unityInPlaceOfOwn(level);
}

/**
 * The Dao levels your realm already allows and you have not reached: how many Daos can still climb
 * now, and how many levels in all. Daos decide a lord or a dungeon more than gear does (idle audit,
 * Phase 3 row 3: raising them turned the Earth Immortal lord from 0 wins in 5 to 5 in 5).
 */
export function daoLevelsOpen(state: GameState): { daos: number; levels: number } {
  let daos = 0;
  let levels = 0;
  for (const id of ALL_DAO_ORDER) {
    const d = state.daos[id];
    if (!d || !daoOpen(state.player.realm, id) || daoStillWaking(state, id)) continue;
    let n = 0;
    for (let l = d.level + 1; l <= MAX_DAO_LEVEL && daoLevelRealmReq(id, l) <= state.player.realm; l++) n++;
    if (n > 0) {
      daos++;
      levels += n;
    }
  }
  return { daos, levels };
}

/** Why this Dao cannot break through yet, or null when it can. */
export function daoRealmBlocker(state: GameState, id: DaoId): string | null {
  const d = state.daos[id];
  if (!d || d.level >= MAX_DAO_LEVEL) return null;
  // What a past life understood is not studied again: it wakes.
  if (daoStillWaking(state, id)) return `${DAO_LEVEL_NAMES[d.level + 1]} is yours from a past life, and wakes at ${realmTitle(daoWakeRealm(id, d.level + 1, twinSooner(state, id)))}.`;
  const need = daoLevelRealmReq(id, d.level + 1);
  if (state.player.realm >= need) return null;
  return `${DAO_LEVEL_NAMES[d.level + 1]} is not open to you until ${realmTitle(need)}.`;
}

export function isDaoAtBottleneck(state: GameState, id: DaoId): boolean {
  const d = state.daos[id];
  return d.level < MAX_DAO_LEVEL && d.percent >= DAO_PERCENT_MAX;
}

/**
 * Whether a breakthrough can be tried now: full at its bottleneck, its next level open to your realm,
 * and no Dao Confusion on it. A Dao full but waiting on your next realm is not ready, though it is
 * full: insight you cannot spend elsewhere fills every Dao that can still take it, so a cultivator
 * long at one realm saw dozens "ready" at once and none would break (Fĕ̈r).
 */
export function isDaoReady(state: GameState, id: DaoId): boolean {
  const d = state.daos[id];
  if (!isDaoAtBottleneck(state, id) || daoRealmBlocker(state, id) || d.confusionSec > 0) return false;
  // Ready means an attempt can really be made: a Dao Barrier takes a catalyst you hold, unless an
  // epiphany has assured it (the same rule as daoBreakthroughPreview; review F09).
  const barrier = DAO_BARRIER_LEVELS.includes(d.level + 1);
  return !barrier || d.epiphany || daoCatalysts(state, id).length > 0;
}

/**
 * Insight raises comprehension toward 100%. Callers still pass absolute insight; the conversion to
 * a percentage lives here so the rest of the game did not have to change.
 */
export function gainInsight(g: GameContext, id: DaoId, amount: number, copied = false): void {
  if (amount <= 0) return;
  const s = g.state;
  // The Dao Soul's imprint (the Soul Road): the Dao on the avatar learns faster.
  if (s.soul?.imprint === id && s.soul.rank >= IMPRINT_RANK) amount *= IMPRINT_INSIGHT_MULT;
  // Heaven's Will: a tide toward this Dao, or against it.
  amount *= tideInsightMult(s, id);
  const d = s.daos[id];
  // A Dao at Unity can hold no more: what it would have learned goes on into your own Dao, if you
  // have taken one this life (the unique Daos, below).
  if (d && d.level >= MAX_DAO_LEVEL) {
    // With no Dao of your own to carry it, or one already full, it goes to your best Dao that can
    // still learn, rather than nowhere.
    const u = s.uniqueDao;
    if (uniqueDaoDef(s) && u.level < MAX_DAO_LEVEL && u.percent < DAO_PERCENT_MAX) gainUniqueInsight(g, amount);
    // To whichever Dao can still learn, not merely the best below Unity, which in the immortal
    // realms is often full at a bottleneck its next realm has not yet opened (Max4's guidance went
    // nowhere while saying it had been given).
    else gainInsightSpilling(g, null, amount);
    return;
  }
  if (!d || !daoOpen(s.player.realm, id)) return;
  // Nothing to learn here yet: a past life already did. It goes where it can teach you something.
  if (daoStillWaking(s, id)) {
    gainInsightSpilling(g, null, amount);
    return;
  }
  // A genuine insight, not the trickle of contemplation (systems/imprints.ts): the Imprint nodes'
  // doublings read it, the larger alone, and a copied gain never sets another going.
  const real = !copied && genuine(amount, daoInsightBar(id, d.level));
  if (real) amount *= insightDoubling(g, id);
  const gained = amount * (1 + (g.mods().insightPct + weatherInsightPct(s)) / 100);
  const had = d.percent + (d.banked ?? 0);
  learn(g, id, gained);
  const earned = d.percent + (d.banked ?? 0) - had;
  if (earned <= 0) return;
  // Earned by your own work: what a verse for the next life is paid from (systems/carryRecords.ts).
  if (!copied) noteDaoEarned(s, id, earned);
  // The Unfinished Verse of the life before, given back over three genuine gains. Not counted as earned.
  const verse = real ? claimVerse(s, id) : 0;
  if (verse > 0) {
    addComprehension(s, id, verse);
    g.log(`🖋️ The unfinished verse of the ${DAOS[id].name} comes back to you: +${Math.round(verse * 10) / 10} comprehension.`, 'success');
    g.invalidate();
  }
}

/** Insight, already raised by your bonuses, into a Dao that can take it: the level first, then the bank. */
function learn(g: GameContext, id: DaoId, gained: number): void {
  const s = g.state;
  const d = s.daos[id];
  if (d.percent >= DAO_PERCENT_MAX) {
    bankInsight(s, id, gained);
    return;
  }

  const bar = daoInsightBar(id, d.level);
  const before = d.percent;
  d.percent = Math.min(DAO_PERCENT_MAX, d.percent + (gained / bar) * DAO_PERCENT_MAX);
  // What went past 100% goes to the bank for the next level, and counts there.
  const taken = ((d.percent - before) / DAO_PERCENT_MAX) * bar;
  addStat(s, 'insightGained', taken);
  if (gained > taken) bankInsight(s, id, gained - taken);

  // Every tenth is worth telling the player about, because every tenth pays.
  const crossed = Math.floor(d.percent / DAO_TENTH) > Math.floor(before / DAO_TENTH);
  if (d.percent >= DAO_PERCENT_MAX) {
    g.log(`Your comprehension of the ${DAOS[id].name} is complete at this level. Break through on the Dao page.`, 'info');
    g.invalidate();
  } else if (crossed) {
    g.log(`${DAOS[id].name}: ${Math.floor(d.percent / 10) * 10}% comprehended.`, 'success');
    g.invalidate();
  }
}

/**
 * A Dao full at its bottleneck keeps what it goes on learning for its next level, up to the whole of
 * that level (O_foR_LiL_olD: excess Dao experience should bank). It was lost, so a Dao waiting on a
 * realm or a breakthrough learned nothing from all the fighting done meanwhile.
 */
function bankInsight(state: GameState, id: DaoId, gained: number): void {
  const d = state.daos[id];
  if (d.level + 1 >= MAX_DAO_LEVEL) return;
  const bar = daoInsightBar(id, d.level + 1);
  const before = d.banked ?? 0;
  d.banked = Math.min(DAO_PERCENT_MAX, before + (gained / bar) * DAO_PERCENT_MAX);
  // Banked insight is insight gained: Seek the Dao counts it, as much as the bank took (review F47).
  addStat(state, 'insightGained', ((d.banked - before) / DAO_PERCENT_MAX) * bar);
}

/**
 * Add comprehension points (of 100 for the level) to a Dao without losing any: what fits fills this
 * level, and what would pass 100% waits in the bank for the next one, as other insight does.
 */
export function addComprehension(state: GameState, id: DaoId, points: number): void {
  const d = state.daos[id];
  if (!d || points <= 0) return;
  const room = Math.max(0, DAO_PERCENT_MAX - d.percent);
  const fit = Math.min(room, points);
  d.percent += fit;
  if (points > fit) bankInsight(state, id, ((points - fit) / DAO_PERCENT_MAX) * daoInsightBar(id, d.level + 1));
}

export function grantEpiphany(g: GameContext, id: DaoId): void {
  const d = g.state.daos[id];
  if (d.level >= MAX_DAO_LEVEL) return;
  d.epiphany = true;
  // An epiphany carries you at least halfway, and assures the breakthrough itself.
  d.percent = Math.max(d.percent, DAO_PERCENT_MAX * 0.5);
  addStat(g.state, 'epiphanies');
  g.log(`Epiphany! Your next breakthrough in the ${DAOS[id].name} is assured.`, 'success');
}

/**
 * Whether a Dao can take insight now: open to your realm, below Unity, not at its bottleneck, and not
 * still waking from a past life. A waking Dao hands its insight on (gainInsight); counted here as one
 * that can learn, the insight was handed back to it, and on until the stack ran out (WNGMN05, feeding
 * Gu in a later life, 2026-11-12).
 */
function canLearn(state: GameState, id: DaoId): boolean {
  const d = state.daos[id];
  return !!d && daoOpen(state.player.realm, id) && d.level < MAX_DAO_LEVEL && d.percent < DAO_PERCENT_MAX && !daoStillWaking(state, id);
}

/**
 * Insight into a Dao, and whatever it cannot hold carried on to your best Dao that can: past its
 * bottleneck, or into one already full, insight used to be lost outright. Seclusion paid its term's
 * insight to your best Dao, which was usually the one sitting full at its bottleneck, and a long
 * term could pay nothing at all.
 */
export function gainInsightSpilling(g: GameContext, id: DaoId | null, amount: number): number {
  const s = g.state;
  let left = amount;
  let target: DaoId | null = id && canLearn(s, id) ? id : null;
  for (let guard = 0; left > 0 && guard < ALL_DAO_ORDER.length; guard++) {
    target ??= bestToLearn(s);
    if (!target) break;
    const d = s.daos[target];
    // What this Dao can still hold, in insight before your bonuses.
    const room = ((DAO_PERCENT_MAX - d.percent) / DAO_PERCENT_MAX) * daoInsightBar(target, d.level) / (1 + g.mods().insightPct / 100);
    const give = Math.min(left, room);
    gainInsight(g, target, give);
    left -= give;
    target = null;
  }
  // What no Dao can hold, once there is truly nowhere left to learn it, gathers for a Dao Law.
  if (left > 0) gatherSurplus(g, left);
  return amount - left;
}

/**
 * Your best Dao that can still learn: the highest level, then the fullest, the first in the Dao order
 * on a tie. One pass, as a sort would pick it: this is asked on every kill and every step away.
 */
function bestToLearn(s: GameState): DaoId | null {
  const stamp = stepStamp();
  const { realm } = s.player;
  if (stamp >= 0 && noRoom.stamp === stamp && noRoom.daos === s.daos && noRoom.realm === realm) return null;
  let best: DaoId | null = null;
  for (const x of openDaos(realm)) {
    // What rules most of them out, first: canLearn asks the same and more.
    const d = s.daos[x];
    if (!d || d.percent >= DAO_PERCENT_MAX || d.level >= MAX_DAO_LEVEL || !canLearn(s, x)) continue;
    if (best === null || daoLevel(s, x) - daoLevel(s, best) > 0 || (daoLevel(s, x) === daoLevel(s, best) && s.daos[x].percent > s.daos[best].percent)) best = x;
  }
  if (best === null) noRoom = { stamp, daos: s.daos, realm };
  return best;
}

/** The stretch of steps in which no Dao had room to learn (bestToLearn): only a breakthrough, tried or made, gives one room again. */
let noRoom: { stamp: number; daos: GameState['daos'] | null; realm: number } = { stamp: -1, daos: null, realm: -1 };

/**
 * Whether insight that no Dao can take now is a genuine surplus: every Dao open to your realm stands
 * at Unity, and your own Dao (if you have one) can hold no more. A Dao still below Unity, full at its
 * bottleneck or waiting on a realm, will want it later, so that is not surplus (the progression
 * rework, data/daoLaws.ts).
 */
export function insightIsSurplus(state: GameState): boolean {
  if (ownDaoCanLearn(state)) return false;
  return allAtUnity(state);
}

/** The stretch of steps in which every open Dao was found at Unity (allAtUnity): none falls from it in one life. */
let unity: { stamp: number; daos: GameState['daos'] | null; realm: number } = { stamp: -1, daos: null, realm: -1 };

/** Whether some Dao is open to your realm, and every open one stands at Unity. Asked whenever insight finds no Dao. */
function allAtUnity(state: GameState): boolean {
  const stamp = stepStamp();
  const { realm } = state.player;
  if (stamp >= 0 && unity.stamp === stamp && unity.daos === state.daos && unity.realm === realm) return true;
  let any = false;
  for (const id of openDaos(realm)) {
    if (!state.daos[id]) continue;
    if (state.daos[id].level < MAX_DAO_LEVEL) return false;
    any = true;
  }
  if (any) unity = { stamp, daos: state.daos, realm };
  return any;
}

/** Surplus insight, raised by your insight bonuses as any insight is, kept for the Dao Laws. */
function gatherSurplus(g: GameContext, amount: number): void {
  const s = g.state;
  if (amount <= 0 || !insightIsSurplus(s)) return;
  const law = (s.legacy.daoLaw ??= { surplus: 0, learned: [], worn: null, charges: {}, roads: [] });
  law.surplus += amount * (1 + (g.mods().insightPct + weatherInsightPct(s)) / 100);
}

/** Whether a Dao can take insight now (canLearn), for a page that offers one to choose. */
export function daoCanLearn(state: GameState, id: DaoId): boolean {
  return canLearn(state, id);
}

/** Whether your own Dao can take what your other Daos cannot hold. */
function ownDaoCanLearn(state: GameState): boolean {
  const u = state.uniqueDao;
  return !!uniqueDaoDef(state) && u.level < MAX_DAO_LEVEL && u.percent < DAO_PERCENT_MAX;
}

/**
 * Where a lesson's insight would go if it were given now, without giving it: the same Daos, in the
 * same order and by the same sums as giveInsight (`first`, then your best Dao that can still learn,
 * spilling on, then your own Dao). So a page can say what a seclusion term will really pay before the
 * door is sealed: a term advertised its whole insight to a cultivator whose every Dao was at Unity,
 * and paid none of it (a review, 2026-11-28). `lands` is in insight before your bonuses, as the
 * amount is; `into` is the Daos it reaches, and `own` whether the rest goes into your own Dao.
 */
export function insightLanding(g: GameContext, amount: number, first: DaoId | null): { lands: number; into: DaoId[]; own: boolean } {
  const s = g.state;
  const bonus = 1 + g.mods().insightPct / 100;
  // Each Dao's comprehension as it would stand part-way through the giving.
  const filled = new Map<DaoId, number>();
  const at = (id: DaoId) => filled.get(id) ?? s.daos[id].percent;
  const open = (id: DaoId) => canLearn(s, id) && at(id) < DAO_PERCENT_MAX;
  const into: DaoId[] = [];
  let left = Math.max(0, amount);
  let target: DaoId | null = first && open(first) ? first : null;
  for (let guard = 0; left > 0 && guard < ALL_DAO_ORDER.length; guard++) {
    target ??= [...ALL_DAO_ORDER].filter(open).sort((a, b) => daoLevel(s, b) - daoLevel(s, a) || at(b) - at(a))[0] ?? null;
    if (!target) break;
    const bar = daoInsightBar(target, s.daos[target].level);
    const give = Math.min(left, (((DAO_PERCENT_MAX - at(target)) / DAO_PERCENT_MAX) * bar) / bonus);
    // What it comes to once given, as gainInsight works it out: the soul's imprint, heaven's tide, your bonuses.
    let gained = give;
    if (s.soul?.imprint === target && s.soul.rank >= IMPRINT_RANK) gained *= IMPRINT_INSIGHT_MULT;
    gained *= tideInsightMult(s, target) * bonus;
    filled.set(target, Math.min(DAO_PERCENT_MAX, at(target) + (gained / bar) * DAO_PERCENT_MAX));
    if (!into.includes(target)) into.push(target);
    left -= give;
    target = null;
  }
  const own = left > 0 && ownDaoCanLearn(s);
  return { lands: own ? Math.max(0, amount) : Math.max(0, amount) - left, into, own };
}

/**
 * The Dao you are working on, if any: the one you are contemplating, the one your seclusion is for,
 * or the first in your queue. A lesson's insight goes there first.
 */
export function focusDao(state: GameState): DaoId | null {
  if (state.action?.type === 'contemplate') return state.action.daoId;
  if (state.seclusion?.termId && state.seclusion.daoId) return state.seclusion.daoId;
  return state.daoQueue[0] ?? null;
}

/**
 * A lesson's insight given as giveInsight gives it, without saying where it went: for a caller that
 * does not say (a mastered profession's experience, on every kill). Returns what was taken in.
 */
export function giveInsightQuietly(g: GameContext, amount: number): number {
  const s = g.state;
  const given = gainInsightSpilling(g, focusDao(s), amount);
  const u = s.uniqueDao;
  if (given < amount && uniqueDaoDef(s) && u.level < MAX_DAO_LEVEL && u.percent < DAO_PERCENT_MAX) {
    gainUniqueInsight(g, amount - given);
    return amount;
  }
  return given;
}

/**
 * A lesson's insight, from a master, a spar or a companion: to the Dao you are working on, else your
 * best Dao that can still learn, spilling on to the next, then your own Dao. Returns what was taken
 * in, and where it went in words ("the Dao of Light, +1.0%"), so the chronicle can say; nothing when
 * every Dao is full at its bottleneck, so the caller can say so instead of claiming insight that
 * went nowhere. Max4 and Haru saw "+875 insight" and could not find it: it had gone, a percent at
 * a time, to a Dao they were not looking at.
 */
export function giveInsight(g: GameContext, amount: number): { taken: number; where: string } {
  const s = g.state;
  const before = Object.fromEntries(ALL_DAO_ORDER.map((id) => [id, s.daos[id] ? s.daos[id].level * DAO_PERCENT_MAX + s.daos[id].percent : 0]));
  const uniqueBefore = s.uniqueDao.level * DAO_PERCENT_MAX + s.uniqueDao.percent;
  const given = giveInsightQuietly(g, amount);
  const u = s.uniqueDao;
  const moved = (from: number, to: number) => `+${Math.max(0.1, to - from).toFixed(1)}%`;
  const parts = ALL_DAO_ORDER.filter((id) => s.daos[id] && s.daos[id].level * DAO_PERCENT_MAX + s.daos[id].percent > before[id]).map(
    (id) => `the ${DAOS[id].name}, ${moved(before[id], s.daos[id].level * DAO_PERCENT_MAX + s.daos[id].percent)}`,
  );
  const uniqueNow = u.level * DAO_PERCENT_MAX + u.percent;
  if (uniqueNow > uniqueBefore) parts.push(`your own Dao, ${moved(uniqueBefore, uniqueNow)}`);
  return { taken: given, where: parts.join('; ') };
}

export function daoCatalysts(state: GameState, id: DaoId): string[] {
  return Object.keys(state.bank).filter((itemId) => {
    const cat = ITEMS[itemId]?.daoCatalyst;
    return cat && (!cat.dao || cat.dao === id) && itemCount(state, itemId) > 0;
  });
}

export interface DaoBreakthroughPreview {
  targetLevel: number;
  chance: number;
  parts: { label: string; value: number }[];
  barrier: boolean;
  guaranteed: boolean;
  ready: boolean;
  reason: string | null;
}

export function daoBreakthroughPreview(g: GameContext, id: DaoId, catalystIds: string[]): DaoBreakthroughPreview {
  const s = g.state;
  const d = s.daos[id];
  const target = d.level + 1;
  const barrier = DAO_BARRIER_LEVELS.includes(target);
  const allowed = daoCatalysts(s, id);
  const chosen = [...new Set(catalystIds)].filter((c) => allowed.includes(c));

  const parts = [{ label: 'Base', value: DAO_BREAKTHROUGH_CHANCE[target] ?? 0 }];
  const luck = effectiveLuck(s, g.mods());
  parts.push({ label: `Luck (${Math.round(luck)})`, value: (luck - 50) * 0.002 });
  parts.push({ label: `Dao Heart (${Math.round(s.player.daoHeart)})`, value: (s.player.daoHeart - 50) * 0.002 });
  for (const c of chosen) parts.push({ label: ITEMS[c].name, value: ITEMS[c].daoCatalyst!.bonus });

  const raw = parts.reduce((sum, p) => sum + p.value, 0);
  const guaranteed = d.epiphany;
  let reason: string | null = null;
  const realmBlock = daoRealmBlocker(s, id);
  if (d.level >= MAX_DAO_LEVEL) reason = 'Fully comprehended';
  else if (!isDaoAtBottleneck(s, id)) reason = 'Comprehension is not yet complete at this level';
  else if (realmBlock) reason = realmBlock;
  else if (d.confusionSec > 0) reason = `Dao Confusion, ${Math.ceil(d.confusionSec)}s`;
  else if (barrier && !guaranteed && chosen.length === 0) reason = 'Dao Barrier: a catalyst is required';

  return {
    targetLevel: target,
    chance: guaranteed ? 1 : Math.max(0.01, Math.min(0.95, raw)),
    parts,
    barrier,
    guaranteed,
    ready: reason === null,
    reason,
  };
}

export function attemptDaoBreakthrough(g: GameContext, id: DaoId, catalystIds: string[]): boolean | null {
  const s = g.state;
  const preview = daoBreakthroughPreview(g, id, catalystIds);
  if (!preview.ready) return null;
  const d = s.daos[id];
  for (const c of new Set(catalystIds)) {
    if (daoCatalysts(s, id).includes(c)) removeItem(s, c, 1);
  }
  addStat(s, 'daoAttempts');

  if (preview.guaranteed || nextFloat(s.rng) < preview.chance) {
    d.level++;
    // What it learned while full is paid into the new level.
    d.percent = Math.min(DAO_PERCENT_MAX, d.banked ?? 0);
    d.banked = 0;
    d.epiphany = false;
    g.log(`You break through! The ${DAOS[id].name} reaches ${DAO_LEVEL_NAMES[d.level]} (${d.level}).`, 'realm');
    addStat(s, 'daoBreakthroughs');
    g.invalidate();
    return true;
  }
  // A failure costs comprehension, not the whole level.
  d.percent = Math.max(0, d.percent - DAO_PERCENT_MAX * DAO_FAIL_INSIGHT_LOSS);
  d.confusionSec = atUnity(s, 'oblivion') ? 0 : DAO_CONFUSION_SEC;
  calm.stamp = -1;
  noRoom.stamp = -1;
  g.log(`The ${DAOS[id].name} slips through your fingers. Dao Confusion clouds your mind.`, 'danger');
  return false;
}

/** Whether this Dao's next breakthrough may happen by itself: an early level, and no Dao Barrier. */
export function autoBreaks(state: GameState, id: DaoId): boolean {
  const target = state.daos[id].level + 1;
  return target <= DAO_AUTO_MAX_LEVEL && !DAO_BARRIER_LEVELS.includes(target);
}

/** Every early Dao at its bottleneck whose chance is good enough breaks through by itself. */
function autoBreakthroughs(g: GameContext): void {
  const s = g.state;
  for (const id of ALL_DAO_ORDER) {
    if (!isDaoReady(s, id) || !autoBreaks(s, id)) continue;
    if (daoBreakthroughPreview(g, id, []).chance >= s.daoAuto) attemptDaoBreakthrough(g, id, []);
  }
}

export function contemplationRate(g: GameContext): number {
  const s = g.state;
  return CONTEMPLATION_BASE_PER_SEC * (1 + s.player.realm) * (0.5 + effectiveLuck(s, g.mods()) / 100);
}

/**
 * Insight a second of contemplation actually lands, with the insight bonuses gainInsight adds on top
 * of contemplationRate. The Dao page showed the bare rate, so a +50% insight treasure looked like it
 * did nothing (hentaiko).
 */
export function contemplationGainPerSec(g: GameContext): number {
  return contemplationRate(g) * (1 + g.mods().insightPct / 100);
}

/** The stretch of catching up in which no Dao was found clouded, so none need be counted down (tickDaos). */
let calm: { stamp: number; daos: GameState['daos'] | null } = { stamp: -1, daos: null };

export function tickDaos(g: GameContext, dt: number): void {
  // Every Dao's confusion clears with time: this counted down only the first eight, and a new Dao
  // that failed a breakthrough stayed clouded for good (a player's Dao of Gu).
  const stamp = stepStamp();
  if (stamp < 0 || calm.stamp !== stamp || calm.daos !== g.state.daos) {
    let clouded = false;
    for (const id of ALL_DAO_ORDER) {
      const d = g.state.daos[id];
      if (d.confusionSec > 0) {
        d.confusionSec = Math.max(0, d.confusionSec - dt);
        clouded = true;
      }
    }
    if (!clouded) calm = { stamp, daos: g.state.daos };
  }
  const u = g.state.uniqueDao;
  if (u.confusionSec > 0) u.confusionSec = Math.max(0, u.confusionSec - dt);
  if (g.state.daoAuto > 0) autoBreakthroughs(g);
}

/** Why this Dao cannot be contemplated now, or null when it can: closed, full, or clouded. */
export function contemplateBlocker(state: GameState, id: DaoId): string | null {
  const d = state.daos[id];
  if (!d) return 'No such Dao.';
  const cat = DAO_CATEGORIES.find((c) => c.id === DAOS[id].category)!;
  if (!daoOpen(state.player.realm, id)) return `The ${cat.name} Daos open at ${realmTitle(cat.opensAt)}.`;
  if (d.level >= MAX_DAO_LEVEL) return 'Fully comprehended.';
  if (d.percent >= DAO_PERCENT_MAX) return 'At its bottleneck: break through first.';
  if (d.confusionSec > 0) return 'Clouded by Dao Confusion.';
  return null;
}

/** The first Dao in the queue that can be contemplated now, other than the one just left. */
export function nextInQueue(state: GameState, from: DaoId | null): DaoId | null {
  return (state.daoQueue ?? []).find((id) => id !== from && !contemplateBlocker(state, id)) ?? null;
}

/**
 * The Dao you were contemplating has filled to its bottleneck, or clouded after a failed attempt:
 * on to the first in the queue (`daoQueue`) that can still be contemplated, or back to meditation.
 * Contemplating on into a full or clouded Dao used to earn nothing until somebody noticed.
 */
function moveOn(g: GameContext, from: DaoId): void {
  const s = g.state;
  const next = nextInQueue(s, from);
  const why = s.daos[from].confusionSec > 0 ? 'is clouded' : 'is full at this level';
  if (next) {
    s.action = { type: 'contemplate', daoId: next };
    g.log(`The ${DAOS[from].name} ${why}. You turn to the ${DAOS[next].name}.`, 'info');
  } else {
    s.action = { type: 'meditate' };
    g.log(`The ${DAOS[from].name} ${why}. You return to meditation.`, 'info');
  }
  g.invalidate();
}

/** Seconds of contemplation, at the rate you have now, until this Dao reaches its bottleneck. */
export function timeToBottleneck(g: GameContext, id: DaoId): number | null {
  const d = g.state.daos[id];
  if (!d || d.level >= MAX_DAO_LEVEL || d.percent >= DAO_PERCENT_MAX) return null;
  const perSec = contemplationGainPerSec(g);
  if (perSec <= 0) return null;
  return (((DAO_PERCENT_MAX - d.percent) / DAO_PERCENT_MAX) * daoInsightBar(id, d.level)) / perSec;
}

/** How many Daos you have taken to Unity: the eight, the Great Daos, and your own. */
export function masteredDaos(state: GameState): number {
  const u = state.uniqueDao;
  return ALL_DAO_ORDER.filter((id) => daoLevel(state, id) >= MAX_DAO_LEVEL).length + (u.id && u.level >= MAX_DAO_LEVEL ? 1 : 0);
}

const IN_CATEGORY: Partial<Record<(typeof DAO_CATEGORIES)[number]['id'], DaoId[]>> = {};

/** The categories whose every Dao is at Unity. */
export function masteredCategories(state: GameState): typeof DAO_CATEGORIES {
  return DAO_CATEGORIES.filter((c) => (IN_CATEGORY[c.id] ??= daosIn(c.id)).every((id) => daoLevel(state, id) >= MAX_DAO_LEVEL));
}

/**
 * Dao Mastery's bonuses (data/daos.ts), from Earth Immortal: one for the Daos at Unity, and one for
 * each category mastered whole. None before then.
 */
export function masteryModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  if (state.player.realm < GREAT_DAO_REALM) return [];
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const n = masteredDaos(state);
  if (n > 0) out.push({ source: `Dao Mastery (${n} mastered)`, modifiers: MASTERY_KEYS.map((key) => ({ key, value: masteryBonusPct(n) })) });
  for (const c of masteredCategories(state)) out.push({ source: c.set.name, modifiers: c.set.modifiers });
  return out;
}

export function tickContemplation(g: GameContext, dt: number): void {
  const s = g.state;
  if (s.action?.type !== 'contemplate') return;
  const id = s.action.daoId;
  const d = s.daos[id];
  if (contemplateBlocker(s, id)) {
    moveOn(g, id);
    return;
  }
  // Samsara remembers every life you have lived, and comes the faster for them.
  const lives = id === 'samsara' ? 1 + SAMSARA_PER_LIFE * s.legacy.lives : 1;
  gainInsight(g, id, contemplationRate(g) * dt * lives);

  const luck = effectiveLuck(s, g.mods());
  if (!d.epiphany && chance(s.rng, EPIPHANY_BASE_CHANCE_PER_SEC * (luck / 50) * dt)) grantEpiphany(g, id);
}

// ── Unique Daos (data/daos.ts) ──────────────────────────────────────────────────────────────────

/** The unique Dao chosen this life, or null. */
export function uniqueDaoDef(state: GameState): UniqueDaoDef | null {
  return state.uniqueDao.id ? (UNIQUE_DAO_BY_ID[state.uniqueDao.id] ?? null) : null;
}

/** Why this unique Dao cannot be taken up, or null when it can. */
export function uniqueDaoBlocker(state: GameState, id: string): string | null {
  const def = UNIQUE_DAO_BY_ID[id];
  if (!def) return 'No such Dao.';
  if (state.uniqueDao.id) return 'You have taken your own Dao for this life.';
  const short = def.parents.filter((p) => daoLevel(state, p) < MAX_DAO_LEVEL);
  if (short.length) return `Needs ${short.map((p) => DAOS[p].name).join(' and ')} at ${DAO_LEVEL_NAMES[MAX_DAO_LEVEL]}.`;
  return null;
}

/** Take a unique Dao as your own, for the rest of this life. */
export function takeUniqueDao(g: GameContext, id: string): boolean {
  const s = g.state;
  if (uniqueDaoBlocker(s, id)) return false;
  s.uniqueDao = { id, level: 0, percent: 0, epiphany: false, confusionSec: 0 };
  g.log(`The ${DAOS[UNIQUE_DAO_BY_ID[id].parents[0]].name} and the ${DAOS[UNIQUE_DAO_BY_ID[id].parents[1]].name} become one in you: the ${UNIQUE_DAO_BY_ID[id].name}.`, 'realm');
  g.invalidate();
  return true;
}

/** Insight to fill the bar for the next unique level. */
export function uniqueInsightToNext(level: number): number {
  return insightToNext(level) * UNIQUE_INSIGHT_MULT;
}

export function uniqueDaoPower(state: GameState): number {
  const u = state.uniqueDao;
  return u.id ? daoEffectiveLevel(u.level, u.percent) : 0;
}

export function uniqueDaoModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const def = uniqueDaoDef(state);
  const power = uniqueDaoPower(state);
  if (!def || power <= 0) return null;
  return { source: `${def.name} ${state.uniqueDao.level}`, modifiers: def.perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * power * 100) / 100 })) };
}

/** Why the unique Dao cannot break through, or null when it can. */
export function uniqueRealmBlocker(state: GameState): string | null {
  const u = state.uniqueDao;
  if (!u.id || u.level >= MAX_DAO_LEVEL) return null;
  const need = UNIQUE_LEVEL_REALM_REQ[u.level + 1] ?? 0;
  return state.player.realm >= need ? null : `${UNIQUE_LEVEL_NAMES[u.level + 1]} is not open to you until ${realmTitle(need)}.`;
}

/** Insight into your own Dao. */
export function gainUniqueInsight(g: GameContext, amount: number): void {
  const u = g.state.uniqueDao;
  const def = uniqueDaoDef(g.state);
  if (!def || amount <= 0 || u.level >= MAX_DAO_LEVEL || u.percent >= DAO_PERCENT_MAX) return;
  // A genuine insight into your own Dao takes Dao Memory's doubling once every awake Dao is mastered.
  if (genuine(amount, uniqueInsightToNext(u.level))) amount *= insightDoubling(g, 'own');
  const gained = amount * (1 + g.mods().insightPct / 100);
  const before = u.percent;
  u.percent = Math.min(DAO_PERCENT_MAX, u.percent + (gained / uniqueInsightToNext(u.level)) * DAO_PERCENT_MAX);
  // Insight into your own Dao is insight gained too (Seek the Dao).
  addStat(g.state, 'insightGained', ((u.percent - before) / DAO_PERCENT_MAX) * uniqueInsightToNext(u.level));
  if (u.percent >= DAO_PERCENT_MAX) {
    g.log(`Your comprehension of the ${def.name} is complete at this level. Break through on the Dao page.`, 'info');
    g.invalidate();
  } else if (Math.floor(u.percent / DAO_TENTH) > Math.floor(before / DAO_TENTH)) {
    g.log(`${def.name}: ${Math.floor(u.percent / 10) * 10}% comprehended.`, 'success');
    g.invalidate();
  }
}

export function uniqueBreakthroughPreview(g: GameContext): { chance: number; ready: boolean; reason: string | null; target: number } {
  const s = g.state;
  const u = s.uniqueDao;
  const target = u.level + 1;
  const luck = effectiveLuck(s, g.mods());
  const raw = (UNIQUE_BREAKTHROUGH_CHANCE[target] ?? 0) + (luck - 50) * 0.002 + (s.player.daoHeart - 50) * 0.002;
  let reason: string | null = null;
  if (!u.id) reason = 'No Dao of your own yet';
  else if (u.level >= MAX_DAO_LEVEL) reason = 'Fully comprehended';
  else if (u.percent < DAO_PERCENT_MAX) reason = 'Comprehension is not yet complete at this level';
  else reason = uniqueRealmBlocker(s) ?? (u.confusionSec > 0 ? `Dao Confusion, ${Math.ceil(u.confusionSec)}s` : null);
  return { chance: u.epiphany ? 1 : Math.max(0.01, Math.min(0.95, raw)), ready: reason === null, reason, target };
}

export function attemptUniqueBreakthrough(g: GameContext): boolean | null {
  const s = g.state;
  const preview = uniqueBreakthroughPreview(g);
  const def = uniqueDaoDef(s);
  if (!preview.ready || !def) return null;
  const u = s.uniqueDao;
  addStat(s, 'daoAttempts');
  if (nextFloat(s.rng) < preview.chance) {
    u.level++;
    u.percent = 0;
    u.epiphany = false;
    g.log(`You break through! The ${def.name} reaches ${UNIQUE_LEVEL_NAMES[u.level]} (${u.level}).`, 'realm');
    g.invalidate();
    return true;
  }
  u.percent = Math.max(0, u.percent - DAO_PERCENT_MAX * DAO_FAIL_INSIGHT_LOSS);
  u.confusionSec = DAO_CONFUSION_SEC;
  g.log(`The ${def.name} slips through your fingers. Dao Confusion clouds your mind.`, 'danger');
  return false;
}

export function tickUniqueComprehension(g: GameContext, dt: number): void {
  const s = g.state;
  if (s.action?.type !== 'comprehendUnique') return;
  const u = s.uniqueDao;
  if (!u.id) return;
  // Full at its bottleneck, clouded, or complete: on to the next Dao chosen, or back to meditation,
  // rather than sitting on earning nothing (as with the eight, `moveOn`).
  if (u.confusionSec > 0 || u.level >= MAX_DAO_LEVEL || u.percent >= DAO_PERCENT_MAX) {
    const def = uniqueDaoDef(s)!;
    const why = u.confusionSec > 0 ? 'is clouded' : 'is full at this level';
    const next = nextInQueue(s, null);
    if (next) {
      s.action = { type: 'contemplate', daoId: next };
      g.log(`The ${def.name} ${why}. You turn to the ${DAOS[next].name}.`, 'info');
    } else {
      s.action = { type: 'meditate' };
      g.log(`The ${def.name} ${why}. You return to meditation.`, 'info');
    }
    g.invalidate();
    return;
  }
  gainUniqueInsight(g, contemplationRate(g) * dt);
  const luck = effectiveLuck(s, g.mods());
  if (!u.epiphany && u.percent < DAO_PERCENT_MAX && chance(s.rng, EPIPHANY_BASE_CHANCE_PER_SEC * (luck / 50) * dt)) {
    u.epiphany = true;
    u.percent = Math.max(u.percent, DAO_PERCENT_MAX * 0.5);
    g.log(`Epiphany! Your next breakthrough in the ${uniqueDaoDef(s)!.name} is assured.`, 'success');
  }
}

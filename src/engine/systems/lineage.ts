import { DAOS } from '../../data/daos';
import { ITEMS } from '../../data/items';
import {
  ABANDON_MASTER_DAO_HEART,
  ABANDON_MASTER_KARMA,
  CANDIDATE_REFRESH_DAYS,
  DISCIPLE_CANDIDATE_POOL,
  GUIDANCE_CALM,
  GUIDANCE_INSIGHT,
  GUIDANCE_INTERVAL_DAYS,
  lineageModifiers,
  MASTER_BY_ID,
  MASTERS,
  MAX_DISCIPLES,
  TAKE_DISCIPLE_REALM,
  TEACH_PERCENT_COST,
  TEACH_PERCENT_RETURN,
  TEACH_PROGRESS,
  type MasterDef,
} from '../../data/lineage';
import { DISCIPLE_GIVEN, DISCIPLE_SURNAMES, RECRUIT_GRADE_WEIGHTS } from '../../data/ownSect';
import { realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import type { Modifier, RootGrade } from '../../data/types';
import { chance, randInt, weightedPick } from '../rng';
import type { GameContext, GameState, PersonalDiscipleState } from '../state';
import { addItem } from './inventory';
import { gainInsight, highestDaoId, highestOpenDaoId } from './dao';
import { addKarma } from './karma';

// Master and Disciple. See docs/SPEC.md (M11) §3.

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

// ── Your master ──────────────────────────────────────────────────────

export function currentMaster(state: GameState): MasterDef | null {
  return state.lineage.masterId ? (MASTER_BY_ID[state.lineage.masterId] ?? null) : null;
}

/** Why this master will not take you, or null when they will. */
export function masterBlocker(state: GameState, masterId: string): string | null {
  const m = MASTER_BY_ID[masterId];
  if (!m) return 'No such person.';
  if (state.lineage.masterId) return 'You already have a master.';
  if (state.lineage.formerMasters.includes(masterId)) return 'You left once. They will not have you back.';
  if (state.player.realm > m.maxRealm) {
    return 'They will not take a student who has already come this far. A master is for the road up.';
  }
  if (state.player.realm < m.minRealm) {
    return `They would be teaching you to run before you can stand. Come back at ${realmTitle(m.minRealm)}.`;
  }
  return null;
}

export function takeMaster(ctx: GameContext, masterId: string): boolean {
  const s = ctx.state;
  if (masterBlocker(s, masterId)) return false;
  const m = MASTER_BY_ID[masterId];

  s.lineage.masterId = masterId;
  s.lineage.lastGuidanceDay = dayIndex(s) - GUIDANCE_INTERVAL_DAYS; // guidance available at once
  s.lineage.favourUsed = false;

  if (m.gift) {
    addItem(s, m.gift, 1);
    ctx.log(`${m.name} presses ${ITEMS[m.gift]?.name ?? 'a scroll'} into your hands.`, 'loot');
  }
  ctx.log(`🙇 You bow to ${m.name}. You have a master.`, 'realm');
  ctx.invalidate();
  return true;
}

export function guidanceReady(state: GameState): boolean {
  if (!state.lineage.masterId) return false;
  return dayIndex(state) - state.lineage.lastGuidanceDay >= GUIDANCE_INTERVAL_DAYS;
}

export function daysUntilGuidance(state: GameState): number {
  if (!state.lineage.masterId) return 0;
  return Math.max(0, GUIDANCE_INTERVAL_DAYS - (dayIndex(state) - state.lineage.lastGuidanceDay));
}

/** Ask for guidance. Worth most when you are stuck. */
export function askGuidance(ctx: GameContext): string | null {
  const s = ctx.state;
  const m = currentMaster(s);
  if (!m || !guidanceReady(s)) return null;

  s.lineage.lastGuidanceDay = dayIndex(s);
  const insight = Math.round(GUIDANCE_INSIGHT * Math.pow(2.1, s.player.realm));
  gainInsight(ctx, highestDaoId(s), insight);
  s.circulation.turbulence = Math.max(0, s.circulation.turbulence - GUIDANCE_CALM);
  s.lineage.guidanceCount++;

  ctx.log(`${m.name}: guidance received. +${insight.toLocaleString()} insight.`, 'success');
  ctx.invalidate();
  return `${m.guidance} (+${insight.toLocaleString()} insight, and your qi settles.)`;
}

export function callFavour(ctx: GameContext): string | null {
  const s = ctx.state;
  const m = currentMaster(s);
  if (!m || s.lineage.favourUsed) return null;
  s.lineage.favourUsed = true;
  s.lineage.favourArmed = true;
  ctx.log(`You call in ${m.name}'s favour: ${m.favour.name}.`, 'realm');
  ctx.invalidate();
  return m.favour.description;
}

export function leaveMaster(ctx: GameContext): void {
  const s = ctx.state;
  const m = currentMaster(s);
  if (!m) return;
  s.lineage.formerMasters.push(m.id);
  s.lineage.masterId = null;
  s.lineage.favourArmed = false;
  addKarma(ctx, ABANDON_MASTER_KARMA);
  s.player.daoHeart = Math.max(0, s.player.daoHeart + ABANDON_MASTER_DAO_HEART);
  ctx.log(`You leave ${m.name} without a word. It is remembered.`, 'warning');
  ctx.invalidate();
}

// ── Your disciples ───────────────────────────────────────────────────

export function canTakeDisciples(state: GameState): boolean {
  return state.player.realm >= TAKE_DISCIPLE_REALM;
}

function newCandidate(ctx: GameContext): PersonalDiscipleState {
  const s = ctx.state;
  const grade = weightedPick(s.rng, RECRUIT_GRADE_WEIGHTS, (e) => e.weight).grade as RootGrade;
  const surname = DISCIPLE_SURNAMES[randInt(s.rng, 0, DISCIPLE_SURNAMES.length - 1)];
  const given = DISCIPLE_GIVEN[randInt(s.rng, 0, DISCIPLE_GIVEN.length - 1)];
  return {
    uid: s.lineage.nextUid++,
    name: `${surname} ${given}`,
    gender: chance(s.rng, 0.5) ? 'male' : 'female',
    grade,
    realm: 0,
    progress: 0,
    taughtCount: 0,
    takenAt: 0,
  };
}

/** Candidates come to your door and are replaced if you leave them standing there. */
export function tickLineage(ctx: GameContext): void {
  const s = ctx.state;
  if (!canTakeDisciples(s)) return;
  const today = dayIndex(s);

  if (s.lineage.candidateDay < 0 || today - s.lineage.candidateDay >= CANDIDATE_REFRESH_DAYS) {
    s.lineage.candidateDay = today;
    s.lineage.candidates = Array.from({ length: DISCIPLE_CANDIDATE_POOL }, () => newCandidate(ctx));
    ctx.invalidate();
  }
}

export function takeDisciple(ctx: GameContext, uid: number): boolean {
  const s = ctx.state;
  if (s.lineage.disciples.length >= MAX_DISCIPLES) return false;
  const i = s.lineage.candidates.findIndex((c) => c.uid === uid);
  if (i < 0) return false;

  const d = s.lineage.candidates.splice(i, 1)[0];
  d.takenAt = s.lastUpdate;
  s.lineage.disciples.push(d);
  ctx.log(`🙏 ${d.name} kneels. You have a disciple.`, 'realm');
  ctx.invalidate();
  return true;
}

export function teachBlocker(state: GameState, uid: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (d.realm >= state.player.realm) return 'They have caught up with you. You have nothing left to teach.';
  const id = highestOpenDaoId(state);
  const best = state.daos[id];
  // Teaching spends your own comprehension. You give away certainty and get it back when it lands.
  // It is drawn from your best Dao below Unity: a Dao at Unity holds nothing to give away.
  if (!best || best.percent < TEACH_PERCENT_COST) {
    return `Needs ${TEACH_PERCENT_COST}% comprehension in the ${DAOS[id].name} to give away.`;
  }
  return null;
}

/**
 * Teach a disciple. It costs your own insight, and when they break through you get back more than
 * you spent, because explaining a thing is how you find out whether you understood it.
 */
export function teach(ctx: GameContext, uid: number): string | null {
  const s = ctx.state;
  if (teachBlocker(s, uid)) return null;
  const d = s.lineage.disciples.find((x) => x.uid === uid)!;

  const best = s.daos[highestOpenDaoId(s)];
  best.percent = Math.max(0, best.percent - TEACH_PERCENT_COST);
  d.taughtCount++;

  const talent = { pseudo: 0.6, mixed: 0.8, human: 1, earth: 1.4, variant: 1.8, heavenly: 2.4 }[d.grade];
  d.progress += TEACH_PROGRESS * talent;

  let text = `${d.name} works through it. Progress ${Math.round(d.progress * 100)}%.`;
  if (d.progress >= 1) {
    d.progress = 0;
    d.realm++;
    // You get back more than the lessons cost, which is the whole point of teaching.
    best.percent = Math.min(100, best.percent + TEACH_PERCENT_RETURN);
    text = `${d.name} breaks through. Teaching it clarified it for you as well: +${TEACH_PERCENT_RETURN}% comprehension.`;
    ctx.log(`🎓 Your disciple ${d.name} breaks through. +${TEACH_PERCENT_RETURN}% comprehension to you.`, 'realm');
  }
  ctx.invalidate();
  return text;
}

export function dismissDisciple(ctx: GameContext, uid: number): void {
  const s = ctx.state;
  const d = s.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return;
  s.lineage.disciples = s.lineage.disciples.filter((x) => x.uid !== uid);
  addKarma(ctx, -5);
  ctx.log(`You send ${d.name} away.`, 'warning');
  ctx.invalidate();
}

/** What master and disciples are worth to you, for collectSources. */
export function lineageSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const master = currentMaster(state);
  if (master) out.push({ source: `Student of ${master.name}`, modifiers: master.modifiers });

  const disciples = state.lineage.disciples;
  if (disciples.length) {
    const totalRealms = disciples.reduce((sum, d) => sum + d.realm, 0);
    out.push({ source: 'Your lineage', modifiers: lineageModifiers(totalRealms, disciples.length) });
  }
  return out;
}

export { MASTERS, MAX_DISCIPLES, TAKE_DISCIPLE_REALM };

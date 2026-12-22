import { birthLuckCap, holds } from './disciplines';
import { earnStones } from '../state';
import { discipleBreaksThrough, fineGrowth } from './breakthroughCircle';
import { abilityValue, atUnity } from './daoAbilities';
import { pupilsHeld } from './curse';
import { ALL_DAO_ORDER, DAO_PERCENT_MAX, daoOpen, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { favourAtOnce } from './favours';
import { markMaster } from './lifeMarks';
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
  TEACH_GAINS_A_DAY,
  TEACH_PERCENT_COST,
  TEACH_PERCENT_GAIN,
  TEACH_PERCENT_RETURN,
  TEACH_PROGRESS,
  TEACH_QI_SHARE,
  type MasterDef,
} from '../../data/lineage';
import { MONSTERS } from '../../data/combat';
import {
  AT_SIDE_TIER,
  CLOSENESS_PER_KILL,
  CLOSENESS_TEACH,
  CLOSENESS_TIME,
  DISCIPLE_BACKGROUND_BY_ID,
  DISCIPLE_BACKGROUNDS,
  DISCIPLE_TIERS,
  discipleAllyBase,
  GIFT_HOURS_CAP,
  GIFT_LINES,
  giftChancePerHour,
  MAX_CLOSENESS,
  TIME_TOGETHER,
  type DiscipleBackground,
  type DiscipleChoiceEffect,
} from '../../data/discipleStories';
import { DISCIPLE_GIVEN, DISCIPLE_SURNAMES, growthTalent, RECRUIT_GRADE_WEIGHTS } from '../../data/ownSect';
import { fillPronouns } from '../../data/pronouns';
import { realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import type { Modifier, RootGrade } from '../../data/types';
import { chance, randInt, weightedPick } from '../rng';
import { effectiveLuck, luckyRoll } from './luck';
import { localDateKey } from './time';
import { wallClock } from '../clock';
import type { GameContext, GameState, PersonalDiscipleState } from '../state';
import { addItem, removeItem } from './inventory';
import { GIFT_WARMTH, isNurturing, nurtureStep } from './nurture';
import { addComprehension, daoLevel, giveInsight, uniqueDaoDef } from './dao';
import { computeTotals } from '../modifiers';
import { playerStats } from '../stats';
import { addKarma } from './karma';
import { forget } from './sectLife';
import { amount } from '../numText';
import { witness } from './natures';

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
  markMaster(s, masterId);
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
  const gave = giveInsight(ctx, insight);
  const taken = Math.round(gave.taken);
  s.circulation.turbulence = Math.max(0, s.circulation.turbulence - GUIDANCE_CALM);
  s.lineage.guidanceCount++;

  if (taken <= 0) {
    ctx.log(`${m.name}: guidance received, but every Dao you hold is full at its bottleneck. Your qi settles.`, 'info');
    ctx.invalidate();
    return `${m.guidance} (Every Dao you hold is full at its bottleneck, so there is nowhere for the insight to go: break through on the Dao page. Your qi settles.)`;
  }
  ctx.log(`${m.name}: guidance received. +${amount(taken)} insight to ${gave.where}.`, 'success');
  ctx.invalidate();
  return `${m.guidance} (+${amount(taken)} insight to ${gave.where}, and your qi settles.)`;
}

export function callFavour(ctx: GameContext): string | null {
  const s = ctx.state;
  const m = currentMaster(s);
  if (!m || s.lineage.favourUsed) return null;
  s.lineage.favourUsed = true;
  s.lineage.favourArmed = true;
  ctx.log(`You call in ${m.name}'s favour: ${m.favour.name}.`, 'realm');
  // Some act at once (systems/favours.ts); the rest wait for what they name.
  const done = favourAtOnce(ctx, m.id);
  if (done) ctx.log(done, 'success');
  ctx.invalidate();
  return done ?? `${m.favour.description} It waits until then.`;
}

export function leaveMaster(ctx: GameContext): void {
  const s = ctx.state;
  const m = currentMaster(s);
  if (!m) return;
  s.lineage.formerMasters.push(m.id);
  s.lineage.masterId = null;
  s.lineage.favourArmed = false;
  s.lineage.ack = 0;
  s.lineage.favourPts = 0;
  s.lineage.task = null;
  addKarma(ctx, ABANDON_MASTER_KARMA, 'Left your master');
  witness(ctx, 'betray', `Left ${m.name}`);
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
    background: DISCIPLE_BACKGROUNDS[randInt(s.rng, 0, DISCIPLE_BACKGROUNDS.length - 1)].id,
    closeness: 0,
    read: 0,
    choice: null,
    timeDate: null,
  };
}

/**
 * A descendant of a disciple a past life taught comes to your door (roadmap stage 46): of that
 * family and that root. Null if you cannot take disciples yet.
 */
export function welcomeDescendant(ctx: GameContext, ancestor: string, grade: RootGrade): PersonalDiscipleState | null {
  const s = ctx.state;
  if (!canTakeDisciples(s)) return null;
  const c = newCandidate(ctx);
  const surname = ancestor.split(' ')[0];
  // A given name that is not the family name, nor the ancestor's own.
  const taken = new Set([surname, ...ancestor.split(' ').slice(1)]);
  const given = DISCIPLE_GIVEN.filter((n) => !taken.has(n));
  c.name = `${surname} ${given[randInt(s.rng, 0, given.length - 1)]}`;
  c.grade = grade;
  c.descendantOf = ancestor;
  s.lineage.candidates.unshift(c);
  ctx.invalidate();
  return c;
}

/** Candidates come to your door and are replaced if you leave them standing there. */
export function tickLineage(ctx: GameContext): void {
  const s = ctx.state;
  if (!canTakeDisciples(s)) return;
  const today = dayIndex(s);

  if (s.lineage.candidateDay < 0 || today - s.lineage.candidateDay >= CANDIDATE_REFRESH_DAYS) {
    s.lineage.candidateDay = today;
    // A descendant of a past life's disciple waits until taken (systems/lifeEchoes.ts).
    const kin = s.lineage.candidates.filter((c) => c.descendantOf);
    s.lineage.candidates = [...kin, ...Array.from({ length: Math.max(0, DISCIPLE_CANDIDATE_POOL - kin.length) }, () => newCandidate(ctx))];
    ctx.invalidate();
  }
  tickGifts(ctx);
}

/** The loyalty a sect disciple needs before you can take them as your own. */
export const PROMOTE_LOYALTY = 80;

/**
 * Why this disciple of your sect cannot become your own disciple now, or null (deviantMAC asked to
 * promote them). They must be loyal, at home, and you must have room and the realm to teach.
 */
export function promoteBlocker(state: GameState, uid: number): string | null {
  const d = state.ownSect.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (!canTakeDisciples(state)) return `You can take disciples of your own from ${realmTitle(TAKE_DISCIPLE_REALM)}.`;
  if (state.lineage.disciples.length >= MAX_DISCIPLES) return `You already have ${MAX_DISCIPLES} disciples of your own.`;
  if (d.away) return 'They are away from the sect.';
  if (d.loyalty < PROMOTE_LOYALTY) return `Needs loyalty ${PROMOTE_LOYALTY}. They are at ${Math.round(d.loyalty)}.`;
  return null;
}

/**
 * Take a disciple of your sect as your own. They keep their name, talent and realm, leave the
 * register, and start a little way into closeness: they already know you. The rest of the sect sees
 * loyalty rewarded.
 */
export function promoteDisciple(ctx: GameContext, uid: number): boolean {
  const s = ctx.state;
  if (promoteBlocker(s, uid)) return false;
  const d = s.ownSect.disciples.find((x) => x.uid === uid)!;
  s.ownSect.disciples = s.ownSect.disciples.filter((x) => x.uid !== uid);
  forget(s, uid);
  for (const other of s.ownSect.disciples) other.loyalty = Math.min(100, other.loyalty + 2);
  const own: PersonalDiscipleState = {
    uid: s.lineage.nextUid++,
    name: d.name,
    gender: d.gender,
    grade: d.grade,
    realm: Math.min(d.realm, Math.max(0, s.player.realm - 1)),
    progress: 0,
    taughtCount: 0,
    takenAt: s.lastUpdate,
    background: DISCIPLE_BACKGROUNDS[randInt(s.rng, 0, DISCIPLE_BACKGROUNDS.length - 1)].id,
    closeness: PROMOTED_CLOSENESS,
    read: 0,
    choice: null,
    timeDate: null,
  };
  s.lineage.disciples.push(own);
  ctx.log(`🙏 ${d.name} kneels before you, no longer only a disciple of the sect. You have a disciple of your own.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Where a promoted disciple starts on closeness: they have lived under your roof already. */
export const PROMOTED_CLOSENESS = 10;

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

/**
 * What a lesson is taught from. Teaching spends your own comprehension (you give away certainty and
 * get it back when it lands): from your best Dao below Unity, or else from your own Dao. A Dao at
 * Unity holds nothing to give away, so once every one is there (a player who had mastered them all
 * could teach no more) a lesson costs qi instead: you teach from what you are.
 */
type LessonSource = { kind: 'dao'; id: DaoId } | { kind: 'own' } | { kind: 'qi' };

function lessonSource(state: GameState): LessonSource {
  const ownOpen = !!uniqueDaoDef(state) && state.uniqueDao.level < MAX_DAO_LEVEL && state.uniqueDao.percent < DAO_PERCENT_MAX;
  // From the Daos you have begun and not yet mastered: of eighty-two, nearly all wait untouched, and
  // a lesson asked of one of those had nothing to give and stood in the way of your own Dao and qi.
  // A Dao full at its bottleneck is waiting on a breakthrough and holds nothing to give away: a lesson
  // drawn from it dropped it to 94% and lost what it had banked, so it is not a source.
  const begun = ALL_DAO_ORDER.filter(
    (id) =>
      daoOpen(state.player.realm, id) &&
      daoLevel(state, id) < MAX_DAO_LEVEL &&
      state.daos[id].percent < DAO_PERCENT_MAX &&
      (daoLevel(state, id) > 0 || state.daos[id].percent > 0),
  ).sort((a, b) => daoLevel(state, b) - daoLevel(state, a) || state.daos[b].percent - state.daos[a].percent);
  if (begun.length) {
    const id = begun[0];
    // Your own Dao only when the best of the rest has nothing to give and it has.
    const ownInstead = ownOpen && state.daos[id].percent < TEACH_PERCENT_COST && state.uniqueDao.percent >= TEACH_PERCENT_COST;
    return ownInstead ? { kind: 'own' } : { kind: 'dao', id };
  }
  return ownOpen ? { kind: 'own' } : { kind: 'qi' };
}

function maxQi(state: GameState): number {
  return playerStats(state, computeTotals(state)).maxQi;
}

/** Breakthroughs today that have already taught you more than you spent. */
function gainsToday(state: GameState): number {
  const g = state.lineage.lessonGains;
  return g?.day === localDateKey(wallClock()) ? g.n : 0;
}

/**
 * What you get when this disciple breaks through in a lesson: all their lessons spent and a little
 * more, or the return if that is greater; past the day's few, what was spent and no more.
 */
function lessonReturn(state: GameState, d: PersonalDiscipleState): number {
  if (gainsToday(state) >= TEACH_GAINS_A_DAY) return d.given ?? 0;
  return Math.max(TEACH_PERCENT_RETURN, (d.given ?? 0) + TEACH_PERCENT_GAIN);
}

/** What a lesson costs you and what their breakthrough gives back, for the line beside the Teach button. */
export function lessonCostLine(state: GameState): string {
  const from = lessonSource(state);
  const free = atUnity(state, 'wisdom');
  if (from.kind === 'qi') return free ? 'A lesson costs you nothing.' : 'A lesson spends half your qi.';
  const dao = from.kind === 'dao' ? `the ${DAOS[from.id].name}` : 'your own Dao';
  if (gainsToday(state) >= TEACH_GAINS_A_DAY) return `${free ? 'A lesson costs you nothing' : `Each lesson spends ${TEACH_PERCENT_COST}% comprehension in ${dao}`}. You have learned what teaching can show you today: until tomorrow, ${free ? 'a breakthrough gives you nothing more' : 'a breakthrough gives back what its lessons cost'}.`;
  return `${free ? 'A lesson costs you nothing' : `Each lesson spends ${TEACH_PERCENT_COST}% comprehension in ${dao}`}. When a lesson brings them through, ${free ? `you gain at least ${TEACH_PERCENT_RETURN}% in ${dao}` : `you get back all their lessons spent and ${TEACH_PERCENT_GAIN}% more, never less than ${TEACH_PERCENT_RETURN}%`}.`;
}

export function teachBlocker(state: GameState, uid: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (d.realm >= state.player.realm) return 'They have caught up with you. You have nothing left to teach.';
  const from = lessonSource(state);
  if (from.kind === 'dao' && state.daos[from.id].percent < TEACH_PERCENT_COST) {
    return `Needs ${TEACH_PERCENT_COST}% comprehension in the ${DAOS[from.id].name} to give away.`;
  }
  if (from.kind === 'own' && state.uniqueDao.percent < TEACH_PERCENT_COST) {
    return `Needs ${TEACH_PERCENT_COST}% comprehension in your own Dao to give away.`;
  }
  if (from.kind === 'qi' && state.player.qi < maxQi(state) * TEACH_QI_SHARE) {
    return `Every Dao you hold is at Unity: you teach from what you are now, and a lesson needs half your qi.`;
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

  const from = lessonSource(s);
  // What the lesson is drawn from, and what it gives back to when it lands.
  const held = from.kind === 'dao' ? s.daos[from.id] : from.kind === 'own' ? s.uniqueDao : null;
  // The Lesson Returned: what you give, you keep.
  if (!atUnity(s, 'wisdom')) {
    if (held) {
      held.percent = Math.max(0, held.percent - TEACH_PERCENT_COST);
      d.given = (d.given ?? 0) + TEACH_PERCENT_COST;
    } else s.player.qi = Math.max(0, s.player.qi - maxQi(s) * TEACH_QI_SHARE);
  }
  d.taughtCount++;

  d.progress += TEACH_PROGRESS * growthTalent(d.grade) * (1 + abilityValue(s, 'wisdom') / 100) * fineGrowth(d);

  gainCloseness(ctx, d, CLOSENESS_TEACH);
  let text = `${d.name} works through it. Progress ${Math.round(d.progress * 100)}%.`;
  if (d.progress >= 1) {
    // A breakthrough you prepared lands finer (roadmap stage 59, systems/breakthroughCircle.ts).
    discipleBreaksThrough(ctx, d);
    // You get back more than the lessons cost, which is the whole point of teaching.
    if (held) {
      const back = lessonReturn(s, d);
      if (back > (d.given ?? 0)) s.lineage.lessonGains = { day: localDateKey(wallClock()), n: gainsToday(s) + 1 };
      d.given = 0;
      // Past 100% it waits in the bank for the next level rather than vanishing.
      if (from.kind === 'dao') addComprehension(s, from.id, back);
      else held.percent = Math.min(DAO_PERCENT_MAX, held.percent + back);
      text = back > 0 ? `${d.name} breaks through. Teaching it clarified it for you as well: +${back}% comprehension.` : `${d.name} breaks through.`;
      ctx.log(`🎓 Your disciple ${d.name} breaks through.${back > 0 ? ` +${back}% comprehension to you.` : ''}`, 'realm');
    } else {
      text = `${d.name} breaks through. There is nothing left for it to teach you, only the pleasure of watching it land.`;
      ctx.log(`🎓 Your disciple ${d.name} breaks through.`, 'realm');
    }
  }
  ctx.invalidate();
  return text;
}

/** Why this disciple of your lineage cannot be given a gift now, or null. */
export function lineageGiftBlocker(state: GameState, uid: number, itemId: string, now: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (d.giftDate === localDateKey(now)) return 'They have had a gift from you today.';
  if (!isNurturing(itemId) || (state.bank[itemId] ?? 0) <= 0) return 'Choose something to give.';
  return null;
}

/** Give a disciple of your lineage a pill, a Dao catalyst or a scroll: closeness, and a step on their road up to your own realm. */
export function giveToLineageDisciple(ctx: GameContext, uid: number, itemId: string, now: number): boolean {
  const s = ctx.state;
  if (lineageGiftBlocker(s, uid, itemId, now)) return false;
  const d = s.lineage.disciples.find((x) => x.uid === uid)!;
  removeItem(s, itemId, 1);
  d.giftDate = localDateKey(now);
  gainCloseness(ctx, d, GIFT_WARMTH);
  if (d.realm < s.player.realm) {
    d.progress += nurtureStep(itemId, d.realm) * fineGrowth(d);
    if (d.progress >= 1) {
      discipleBreaksThrough(ctx, d);
      ctx.log(`🎓 Your disciple ${d.name} breaks through.`, 'realm');
    }
  }
  ctx.log(`You give ${d.name} ${ITEMS[itemId].name}.`, 'info');
  ctx.invalidate();
  return true;
}

export function dismissDisciple(ctx: GameContext, uid: number): void {
  const s = ctx.state;
  const d = s.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return;
  s.lineage.disciples = s.lineage.disciples.filter((x) => x.uid !== uid);
  if (s.lineage.atSide === uid) s.lineage.atSide = null;
  addKarma(ctx, -5, `Turned away your disciple ${d.name}`);
  witness(ctx, 'betray', `Turned away ${d.name}`);
  ctx.log(`You send ${d.name} away.`, 'warning');
  ctx.invalidate();
}

/** What master and disciples are worth to you, for collectSources. */
export function lineageSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const master = currentMaster(state);
  if (master) out.push({ source: `Student of ${master.name}`, modifiers: master.modifiers });

  const disciples = state.lineage.disciples;
  // Held away by a curse (systems/curse.ts, Stolen Pupil): the lineage gives nothing until they are home.
  if (disciples.length && !pupilsHeld(state)) {
    // An heir's progress counts half again: they carry your Dao, not just your lessons.
    const heir = DISCIPLE_TIERS.length - 1;
    const totalRealms = Math.round(disciples.reduce((sum, d) => sum + d.realm * (discipleTier(d) >= heir ? 1.5 : 1), 0));
    out.push({ source: 'Your lineage', modifiers: lineageModifiers(totalRealms, disciples.length) });
  }
  return out;
}

// ── Closeness ────────────────────────────────────────────────────────
// A player asked for disciples who fight beside you, bring you things, and have a story you learn
// as you grow close (data/discipleStories.ts).

/** The step of closeness a disciple has reached: an index into DISCIPLE_TIERS. */
export function discipleTier(d: PersonalDiscipleState): number {
  let tier = 0;
  for (let i = 0; i < DISCIPLE_TIERS.length; i++) if (d.closeness >= DISCIPLE_TIERS[i].min) tier = i;
  return tier;
}

export function discipleBackground(d: PersonalDiscipleState): DiscipleBackground {
  return DISCIPLE_BACKGROUND_BY_ID[d.background] ?? DISCIPLE_BACKGROUNDS[0];
}

/** A line about a disciple with their name, yours and their pronouns put in. */
export function fillDisciple(state: GameState, d: PersonalDiscipleState, text: string): string {
  return fillPronouns(text.replaceAll('{name}', d.name).replaceAll('{master}', state.player.name || 'you'), 'd', d.gender);
}

/** The chapter of their story waiting to be read (0 to 3), or null when there is none yet. */
export function chapterWaiting(d: PersonalDiscipleState): number | null {
  return d.read < Math.min(4, discipleTier(d)) ? d.read : null;
}

export function gainCloseness(ctx: GameContext, d: PersonalDiscipleState, amount: number): void {
  const before = discipleTier(d);
  d.closeness = Math.max(0, Math.min(MAX_CLOSENESS, d.closeness + amount));
  const after = discipleTier(d);
  if (after > before) {
    const tier = DISCIPLE_TIERS[after];
    ctx.log(`💞 ${d.name} is ${tier.name.toLowerCase()} now. ${tier.opens} ${d.name} has something to tell you.`, 'success');
    ctx.invalidate();
  }
}

/** Why you cannot spend time with them now, or null. Once a day, like time with a companion. */
export function timeBlocker(state: GameState, uid: number, now: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (d.timeDate === localDateKey(now)) return 'You spent today with them already. Tomorrow.';
  return null;
}

export function spendTimeWithDisciple(ctx: GameContext, uid: number, now: number): string | null {
  const s = ctx.state;
  if (timeBlocker(s, uid, now)) return null;
  const d = s.lineage.disciples.find((x) => x.uid === uid)!;
  d.timeDate = localDateKey(now);
  const [lo, hi] = CLOSENESS_TIME;
  const gain = Math.round(lo + (hi - lo) * luckyRoll(s.rng, effectiveLuck(s, ctx.mods())));
  const scene = fillDisciple(s, d, TIME_TOGETHER[randInt(s.rng, 0, TIME_TOGETHER.length - 1)]);
  gainCloseness(ctx, d, gain);
  ctx.log(`${scene} (+${gain} closeness with ${d.name})`, 'success');
  ctx.invalidate();
  return `${scene} (+${gain} closeness)`;
}

/** The disciple at your side, if they still can be. */
export function discipleAtSide(state: GameState): PersonalDiscipleState | null {
  const d = state.lineage.disciples.find((x) => x.uid === state.lineage.atSide);
  return d && discipleTier(d) >= AT_SIDE_TIER ? d : null;
}

export function atSideBlocker(state: GameState, uid: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (discipleTier(d) < AT_SIDE_TIER) return `Fights beside you once ${DISCIPLE_TIERS[AT_SIDE_TIER].name.toLowerCase()}.`;
  return null;
}

/** Bring a disciple into your fights, or send them back to their training (null). One at a time. */
export function setAtSide(ctx: GameContext, uid: number | null): boolean {
  const s = ctx.state;
  if (uid !== null && atSideBlocker(s, uid)) return false;
  s.lineage.atSide = uid;
  const d = uid === null ? null : s.lineage.disciples.find((x) => x.uid === uid);
  if (d) ctx.log(`⚔️ ${d.name} takes a place at your side.`, 'info');
  ctx.invalidate();
  return true;
}

/**
 * Fraction of your attack your disciple strikes for. Grows with closeness, and shrinks with the gap
 * between your realms: a disciple two realms behind you is a help, not a second you.
 */
export function discipleAllyPower(state: GameState): number {
  const d = discipleAtSide(state);
  if (!d || pupilsHeld(state)) return 0;
  const gap = Math.min(1, (d.realm + 1) / (state.player.realm + 1));
  return discipleAllyBase(discipleTier(d)) * gap;
}

export function onDiscipleKill(ctx: GameContext): void {
  const d = discipleAtSide(ctx.state);
  if (d) gainCloseness(ctx, d, CLOSENESS_PER_KILL);
}

/** Something from a hunt at their own realm: a common drop of a beast they could have faced. */
function bringGift(ctx: GameContext, d: PersonalDiscipleState): void {
  const s = ctx.state;
  const all = Object.values(MONSTERS).filter((m) => !m.boss && m.realm <= d.realm);
  if (!all.length) return;
  const top = Math.max(...all.map((m) => m.realm));
  const beasts = all.filter((m) => m.realm === top);
  const beast = beasts[randInt(s.rng, 0, beasts.length - 1)];
  // The ordinary drops: a disciple does not bring home the egg of a beast king.
  const loot = beast.loot.filter((l) => l.chance >= 0.05 && ITEMS[l.itemId]);
  if (!loot.length) return;
  const pick = weightedPick(s.rng, loot, (l) => l.chance);
  const qty = randInt(s.rng, pick.min, pick.max) * (discipleTier(d) >= 3 ? 2 : 1);
  addItem(s, pick.itemId, qty);
  const item = `${qty > 1 ? `${qty}× ` : ''}${ITEMS[pick.itemId].name}`;
  const line = GIFT_LINES[randInt(s.rng, 0, GIFT_LINES.length - 1)].replaceAll('{item}', item);
  ctx.log(`🎁 ${fillDisciple(s, d, line)}`, 'loot');
}

/** One roll per disciple for each real hour that has passed, at most GIFT_HOURS_CAP of them. */
function tickGifts(ctx: GameContext): void {
  const s = ctx.state;
  const now = s.lastUpdate;
  if (!s.lineage.giftCheckedAt) {
    s.lineage.giftCheckedAt = now;
    return;
  }
  const hours = Math.floor((now - s.lineage.giftCheckedAt) / 3_600_000);
  if (hours < 1) return;
  s.lineage.giftCheckedAt += hours * 3_600_000;
  const rolls = Math.min(hours, GIFT_HOURS_CAP);
  for (const d of s.lineage.disciples) {
    const p = giftChancePerHour(discipleTier(d));
    for (let i = 0; i < rolls; i++) if (p > 0 && chance(s.rng, p)) bringGift(ctx, d);
  }
  ctx.invalidate();
}

function applyChoice(ctx: GameContext, e: DiscipleChoiceEffect): void {
  const s = ctx.state;
  const p = s.player;
  if (e.karma) {
    addKarma(ctx, e.karma, 'A choice for a disciple');
    witness(ctx, e.karma > 0 ? 'kind' : 'cruel', 'A choice for a disciple');
  }
  if (e.luck && !holds(ctx.state, 'noStar')) p.luck = Math.max(0, Math.min(birthLuckCap(ctx.state), p.luck + e.luck));
  if (e.daoHeart) p.daoHeart = Math.max(0, Math.min(100, p.daoHeart + e.daoHeart));
  // Scaled by realm the way an opportunity's stones are.
  if (e.stones) earnStones(s, Math.round(e.stones * Math.pow(4, p.realm)), 'Master and disciples');
  if (e.rootPurity) for (const el of p.root.elements) el.purity = Math.max(1, Math.min(100, el.purity + e.rootPurity));
}

/**
 * Read the chapter waiting. The last one asks you to choose, and the choice is remembered. Returns
 * the text to show: the chapter, or what came of the choice.
 */
export function readChapter(ctx: GameContext, uid: number, choiceId?: string): string | null {
  const s = ctx.state;
  const d = s.lineage.disciples.find((x) => x.uid === uid);
  const chapter = d ? chapterWaiting(d) : null;
  if (!d || chapter === null) return null;
  const bg = discipleBackground(d);
  if (chapter === 3) {
    const c = bg.choices.find((x) => x.id === choiceId);
    if (!c) return null;
    applyChoice(ctx, c.effect);
    d.choice = c.id;
    d.read = 4;
    ctx.log(`📜 ${d.name}, “${bg.title}”: ${fillDisciple(s, d, c.label)}.`, 'realm');
    ctx.invalidate();
    return fillDisciple(s, d, c.result);
  }
  d.read = chapter + 1;
  ctx.invalidate();
  return fillDisciple(s, d, bg.chapters[chapter]);
}

export { MASTERS, MAX_DISCIPLES, TAKE_DISCIPLE_REALM };


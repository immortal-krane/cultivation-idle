import { stillWaters } from './imprints';
import { addSoulForce, advanceFront, atPeak, nurtureBlocker, sitForce } from './soul';
import { onSeclusionDone } from './namedRoots';
import { rehearsalServed } from './races';
import { abilityValue, atUnity, waitSpeed } from './daoAbilities';
import { coreTierOf } from '../../data/beastCores';
import { DAY_REAL_SEC, DAYS_PER_YEAR } from '../../data/time';
import { EARLY_EXIT_DAO_HEART, EARLY_EXIT_KEEP, MOMENTS, momentsFor, SECLUSION_BY_ID, SECLUSION_REALM_REQ, WALL_TERM, WALL_TERM_ID, wallDays, type MomentKind, type SeclusionFocus, type SeclusionTermDef, heartAfter } from '../../data/seclusion';
import { addKarma } from './karma';
import { feedDaos, gainInsightSpilling, giveInsight, insightLanding } from './dao';
import type { DaoId } from '../../data/daos';
import { addCultivatedQi, addStability, addTurbulence, lapSeconds, qiPerLap } from './circulation';
import { chance, randInt } from '../rng';
import { addItem } from './inventory';
import { ITEMS } from '../../data/items';
import { deathAge } from './legacy';
import type { EmergeReportState, GameContext, GameState } from '../state';
import { addStat } from '../state';
import { isTravelling } from './place';
import { witness } from './natures';
import { carries, carryOf } from './carryRecords';

// Closed-Door Seclusion. See docs/SPEC.md (M11) §1.

/** Said when you try to seal a door while between two places. */
const ON_THE_ROAD = 'You are on the road. Seal the door once you arrive.';

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function inSeclusion(state: GameState): boolean {
  return state.seclusion.termId !== null;
}

export function currentTerm(state: GameState): SeclusionTermDef | null {
  const id = state.seclusion.termId;
  if (!id) return null;
  // The wall's length was set when you sat down, by the karma you carried then.
  if (id === WALL_TERM_ID) return { ...WALL_TERM, days: state.seclusion.wall?.days ?? WALL_TERM.days };
  return SECLUSION_BY_ID[id] ?? null;
}

/** Facing the Wall, rather than an ordinary term. */
export function facingWall(state: GameState): boolean {
  return state.seclusion.termId === WALL_TERM_ID;
}

/** Why you cannot sit down before the wall, or null when you can. */
export function wallBlocker(state: GameState): string | null {
  if (state.player.karma === 0) return 'Heaven keeps no count against you. There is nothing to face.';
  if (inSeclusion(state)) return 'You are already sealed in.';
  if (isTravelling(state)) return ON_THE_ROAD;
  if (state.secretRealms.run) return 'You are inside a secret realm. Leave it first.';
  if (state.action && state.action.type !== 'meditate') return 'Finish what you are doing first.';
  return null;
}

/** Sit down before the wall. The term is a day for every five points of karma, either way. */
export function faceWall(ctx: GameContext): boolean {
  const s = ctx.state;
  if (wallBlocker(s)) return false;
  const days = wallDays(s.player.karma);
  s.seclusion = {
    termId: WALL_TERM_ID,
    startedDay: dayIndex(s),
    startedWorldSec: s.time.worldSec,
    startedAt: s.lastUpdate,
    missed: [],
    lastTickDay: dayIndex(s),
    wall: { days, karma: s.player.karma },
    focus: 'insight',
    daoId: null,
    repeat: s.seclusion.repeat ?? false,
    momentDays: [],
    moment: null,
  };
  // You meditate before the wall as behind any sealed door (enterSeclusion).
  s.action = { type: 'meditate' };
  ctx.log(`🧱 You seal the door and sit down before a bare wall. ${days} ${days === 1 ? 'day' : 'days'}, until heaven stops keeping count.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Days served and days owed, for the page and for the reward. */
export function seclusionProgress(state: GameState): { served: number; total: number; left: number; realSecLeft: number } {
  const term = currentTerm(state);
  if (!term) return { served: 0, total: 0, left: 0, realSecLeft: 0 };
  // Counted from the moment the door was sealed, not from the start of that day, so a term runs its
  // full length (review F32). A term sealed before this was kept counts from the start of its day.
  const startSec = state.seclusion.startedWorldSec ?? state.seclusion.startedDay * DAY_REAL_SEC;
  const speed = waitSpeed(state);
  // The River's Bank: a term runs faster, as every wait does.
  const exact = Math.max(0, ((state.time.worldSec - startSec) / DAY_REAL_SEC) * speed);
  const served = Math.min(term.days, Math.floor(exact + 1e-9));
  const left = Math.max(0, term.days - served);
  return { served, total: term.days, left, realSecLeft: Math.max(0, ((term.days - exact) / speed) * DAY_REAL_SEC) };
}

/** Real seconds a whole term takes: the River's Bank runs its days faster, so it ends sooner. */
export function termRealSeconds(state: GameState, term: SeclusionTermDef): number {
  return (term.days * DAY_REAL_SEC) / waitSpeed(state);
}

/** Why you cannot seal the door on this term, or null when you can. */
export function seclusionBlocker(state: GameState, ctx: GameContext, termId: string, focus: SeclusionFocus = 'insight'): string | null {
  const term = SECLUSION_BY_ID[termId];
  if (!term) return 'No such term.';
  if (inSeclusion(state)) return 'You are already sealed in.';
  if (state.player.realm < SECLUSION_REALM_REQ) {
    return 'A body that has not reached Qi Refining cannot be left alone that long.';
  }
  // The road is walked meditating, which the next check lets through: a door was sealed halfway
  // between two towns, while the road refused to be set out on from behind one (WhirlyKing, 2026-11-26).
  if (isTravelling(state)) return ON_THE_ROAD;
  if (state.secretRealms.run) return 'You are inside a secret realm. Leave it first.';
  if (state.action && state.action.type !== 'meditate') return 'Finish what you are doing first.';
  // Sealed in for the soul only helps a soul that can still be nurtured.
  if (focus === 'soul') {
    const soulBlock = nurtureBlocker(state);
    if (soulBlock) return soulBlock;
    // A full soul can still be sat with by hand for Clarity; behind a door it would gain nothing.
    if (atPeak(state)) return 'Your soul force is full. Nurture it by hand to restore Clarity.';
  }

  // The game refuses to let you sleepwalk into dying in the cave.
  // Age runs on the world clock, which a faster term spends less of.
  const years = term.days / 365 / waitSpeed(state);
  const remaining = deathAge(state, ctx.mods()) - state.player.ageYears;
  if (years >= remaining) {
    return `You would not live to open the door. You have about ${Math.floor(remaining)} years left.`;
  }
  if (years > remaining * 0.6) {
    return `That is most of the life you have left. You have about ${Math.floor(remaining)} years.`;
  }
  return null;
}

export function enterSeclusion(ctx: GameContext, termId: string, focus: SeclusionFocus = 'insight', daoId: DaoId | null = null): boolean {
  const s = ctx.state;
  if (seclusionBlocker(s, ctx, termId, focus)) return false;
  const term = SECLUSION_BY_ID[termId];
  // The term's moments, spread evenly through it (data/seclusion.ts).
  const n = momentsFor(term.days);
  const momentDays = Array.from({ length: n }, (_, i) => Math.max(1, Math.round((term.days * (i + 1)) / (n + 1))));

  s.seclusion = {
    termId,
    startedDay: dayIndex(s),
    startedWorldSec: s.time.worldSec,
    startedAt: s.lastUpdate,
    missed: [],
    lastTickDay: dayIndex(s),
    focus,
    daoId,
    repeat: s.seclusion.repeat ?? false,
    momentDays,
    moment: null,
  };
  // Sealed in to meditate: the term's multiplier works on the qi of every lap, and the laps settle a
  // new realm and steady a full level. It used to stop all action instead, so a sealed cultivator
  // had only the idle trickle, a tenth of meditation, which can neither settle nor steady anything
  // (a player in seclusion "can't cultivate").
  s.action = { type: 'meditate' };
  // Still Waters (Calm Qi): the first seclusion of a realm clears half the turbulence.
  stillWaters(ctx);
  const aim = focus === 'qi' ? 'for qi alone' : focus === 'heart' ? 'to settle your heart' : focus === 'soul' ? 'to nurture your soul' : 'in search of insight';
  ctx.log(`🚪 You seal the door ${aim}. ${term.name}, and nothing outside is your concern until it opens.`, 'realm');
  witness(ctx, 'withdraw', `Sealed the door for ${term.name}`);
  ctx.invalidate();
  return true;
}

// ── Sealed Breath (Imprint Tree): a term held where it stopped and taken up later, one at a time ──

/** The days a held term had served, and the term. Null: none held. */
export function heldBreath(state: GameState) {
  const b = state.legacy.carry?.active.breath;
  return b ? { term: SECLUSION_BY_ID[b.held.termId!], servedDays: b.servedDays, focus: b.held.focus } : null;
}

/** Why the term behind the door cannot be held now, or null. */
export function holdBlocker(state: GameState): string | null {
  if (!carries(state, 'sealedBreath')) return 'Engrave Sealed Breath on the Imprint Tree.';
  if (state.legacy.carry?.active.breath) return 'A term is already held. Take it up before holding another.';
  if (!inSeclusion(state)) return 'You are not sealed in.';
  if (facingWall(state)) return 'The wall is not left halfway.';
  if (state.seclusion.moment) return 'Answer what waits behind the door first.';
  return null;
}

/** Open the door with the term held: its days served, its moments and its focus wait as they are. */
export function holdBreath(ctx: GameContext): boolean {
  const s = ctx.state;
  if (holdBlocker(s)) return false;
  const startSec = s.seclusion.startedWorldSec ?? s.seclusion.startedDay * DAY_REAL_SEC;
  const servedDays = Math.max(0, ((s.time.worldSec - startSec) / DAY_REAL_SEC) * waitSpeed(s));
  const { pendingReport, ...held } = s.seclusion;
  carryOf(s).active.breath = { held: { ...held, missed: [...held.missed], momentDays: [...(held.momentDays ?? [])] }, servedDays };
  s.seclusion = { termId: null, startedDay: -1, startedAt: 0, missed: [], lastTickDay: -1, wall: null, focus: held.focus, daoId: held.daoId ?? null, repeat: held.repeat ?? false, momentDays: [], moment: null, pendingReport };
  s.action = null;
  ctx.log(`🫁 You seal your breath and open the door. ${SECLUSION_BY_ID[held.termId!].name} waits where you left it.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Why the held term cannot be taken up now, or null. */
export function resumeBlocker(state: GameState, ctx: GameContext): string | null {
  const held = heldBreath(state);
  if (!held) return 'No term is held.';
  if (inSeclusion(state)) return 'You are already sealed in.';
  if (isTravelling(state)) return ON_THE_ROAD;
  if (state.secretRealms.run) return 'You are inside a secret realm. Leave it first.';
  if (state.action && state.action.type !== 'meditate') return 'Finish what you are doing first.';
  const years = (held.term.days - held.servedDays) / DAYS_PER_YEAR / waitSpeed(state);
  const remaining = deathAge(state, ctx.mods()) - state.player.ageYears;
  if (years >= remaining) return `You would not live to open the door. You have about ${Math.floor(remaining)} years left.`;
  return null;
}

/** Take the held term up again, at the day it stopped. */
export function resumeBreath(ctx: GameContext): boolean {
  const s = ctx.state;
  const b = s.legacy.carry?.active.breath;
  if (!b || resumeBlocker(s, ctx)) return false;
  const startedWorldSec = s.time.worldSec - (b.servedDays * DAY_REAL_SEC) / waitSpeed(s);
  s.seclusion = { ...b.held, startedWorldSec, startedDay: Math.floor(startedWorldSec / DAY_REAL_SEC), startedAt: s.lastUpdate, lastTickDay: dayIndex(s), repeat: s.seclusion.repeat ?? false, pendingReport: s.seclusion.pendingReport ?? null };
  delete s.legacy.carry!.active.breath;
  s.action = { type: 'meditate' };
  ctx.log(`🫁 You seal the door again and let the breath go. ${SECLUSION_BY_ID[b.held.termId!].name}, from day ${Math.floor(b.servedDays)}.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Note something the player slept through, so emerging tells them what they missed. */
export function noteMissed(state: GameState, text: string): void {
  if (!inSeclusion(state)) return;
  const list = state.seclusion.missed;
  if (list.length >= 12) return;
  if (!list.includes(text)) list.push(text);
}

export type EmergeReport = EmergeReportState;

export function emerge(ctx: GameContext, force = false): EmergeReport | null {
  const s = ctx.state;
  const term = currentTerm(s);
  if (!term) return null;
  const { served, left } = seclusionProgress(s);
  const early = left > 0;
  if (early && !force) return null;

  // A term carried to its end pays in full. Breaking it early keeps a quarter, and costs the
  // certainty you had in yourself.
  // A Thousand Years keeps more of it.
  const exit = earlyExit(s);
  const share = early ? exit.keep * (served / term.days) : 1;
  const insight = Math.round(termInsight(term, s.seclusion.focus, s.player.realm) * share);

  // To the Dao chosen for the term, and on to your best Dao that can still learn whatever it cannot
  // hold (it used to go to your best Dao, usually full at its bottleneck, and was lost). The report
  // says what was taken in and where: it used to say the term's whole insight even when every Dao
  // was full and took none (review F33).
  const landed = insight > 0 ? giveInsight(ctx, insight) : { taken: 0, where: '' };
  // A moment still waiting when the door opens takes its default.
  if (s.seclusion.moment) answerMoment(ctx, MOMENTS[s.seclusion.moment.kind].fallback, true);
  if (landed.taken > 0) feedDaos(ctx, ['wisdom'], landed.taken * 0.25);
  if (early) {
    s.player.daoHeart = Math.max(0, s.player.daoHeart - exit.heartLoss);
    // Remembered, so a breakthrough's trial can quote it (systems/heartDemon.ts).
    addStat(s, 'seclusionsBroken');
  }
  // A term served to its end, for the deed a realm's peak may ask (systems/peak.ts).
  else {
    addStat(s, 'seclusionsServed');
    // A Dreamborn's rehearsed art comes out ready (roadmap stage 63).
    rehearsalServed(ctx);
  }

  const missed = [...s.seclusion.missed];
  const wall = facingWall(s) ? s.seclusion.wall : null;
  s.seclusion = { termId: null, startedDay: -1, startedAt: 0, missed: [], lastTickDay: -1, wall: null, focus: s.seclusion.focus, daoId: s.seclusion.daoId ?? null, repeat: s.seclusion.repeat ?? false, momentDays: [], moment: null };

  // The wall: the term served clears the ledger; turning away early clears the share you served.
  if (wall) {
    const before = s.player.karma;
    const target = early ? Math.round(wall.karma * (1 - served / term.days)) : 0;
    // Toward nothing, never past it, and never back the way you came if karma moved meanwhile.
    const after = Math.abs(target) < Math.abs(before) ? target : before;
    addKarma(ctx, after - before, 'Faced your deeds in seclusion');
    const text = early
      ? `You turn from the wall after ${served} of ${term.days} days. Heaven has let go of some of it, and you have broken a promise to yourself.`
      : `You turn from the wall after ${term.days} ${term.days === 1 ? 'day' : 'days'}. What you did is still done, but heaven has stopped keeping count.`;
    ctx.log(early ? '🧱 You turn from the wall early.' : '🧱 You turn from the wall. Your karma is clear.', early ? 'warning' : 'realm');
    ctx.invalidate();
    return { early, daysServed: served, daysOwed: left, insight: 0, missed, text, karmaBefore: before, karmaAfter: s.player.karma };
  }

  const heart = s.seclusion.focus === 'heart' ? ` Your Dao Heart stands at ${Math.round(s.player.daoHeart)}.` : '';
  // Sealed in for the soul pays soul force day by day, not insight at the end (Inirlan, 2026-11-21).
  const soulNote = s.seclusion.focus === 'soul' ? ' Your soul was nurtured a little each day behind the door; there is no insight at the end of it.' : '';
  // Said as it happened: a cultivator with the Dao of Stone at Unity loses no certainty (a review, 2026-11-28).
  const certainty = exit.heartLoss > 0;
  const text = early
    ? `You break the seal after ${served} of ${term.days} days. ${
        s.seclusion.focus === 'insight'
          ? `The insight you were owed is mostly gone${certainty ? ', and so is some of your certainty' : ''}.`
          : certainty
            ? 'Some of your certainty goes with it.'
            : 'Your certainty holds.'
      }${heart}`
    : `The door opens. ${term.days} days, and the world has moved without you.${heart}${soulNote}`;
  ctx.log(early ? '🚪 You break seclusion early.' : '🚪 You emerge from seclusion.', early ? 'warning' : 'realm');
  ctx.invalidate();
  const taken = Math.round(landed.taken);
  return {
    early,
    daysServed: served,
    daysOwed: left,
    insight: taken,
    ...(taken < insight ? { insightOffered: insight } : {}),
    ...(landed.where ? { insightWhere: landed.where } : {}),
    terms: 1,
    missed,
    text,
  };
}

/** A term's report added to one not yet read: repeated terms ended while you were away all count. */
function addReports(a: EmergeReport, b: EmergeReport): EmergeReport {
  const offered = (a.insightOffered ?? a.insight) + (b.insightOffered ?? b.insight);
  const insight = a.insight + b.insight;
  return {
    ...b,
    terms: (a.terms ?? 1) + (b.terms ?? 1),
    daysServed: a.daysServed + b.daysServed,
    insight,
    ...(insight < offered ? { insightOffered: offered } : { insightOffered: undefined }),
    insightWhere: [a.insightWhere, b.insightWhere].filter(Boolean).join('; ') || undefined,
    missed: [...a.missed, ...b.missed],
    text: `${(a.terms ?? 1) + (b.terms ?? 1)} terms served back to back. ${b.text}`,
  };
}

/**
 * Runs from the main tick. Seclusion calms the qi a little each day, and ends itself the moment
 * the term is served, so a player who was away still comes out on time.
 */
export function tickSeclusion(ctx: GameContext): void {
  const s = ctx.state;
  const term = currentTerm(s);
  if (!term) return;
  // Behind the door you meditate: a save sealed in before that was so, or stopped by hand, resumes.
  if (s.action?.type !== 'meditate') s.action = { type: 'meditate' };

  const today = dayIndex(s);
  const days = Math.max(0, today - s.seclusion.lastTickDay);
  if (days > 0) {
    s.seclusion.lastTickDay = today;
    s.circulation.turbulence = Math.max(0, s.circulation.turbulence - term.calmPerDay * days);
    // Sealed in to settle the heart: it comes a little nearer whole each day (data/seclusion.ts).
    if (s.seclusion.focus === 'heart' && !facingWall(s)) s.player.daoHeart = Math.min(100, heartAfter(s.player.daoHeart, days));
    // Sealed in for the soul: it sits behind the door at the term's pace (systems/soul.ts), Deep while
    // Essence above your reserve lasts, Still after. A soul never sensed before is sensed there.
    if (s.seclusion.focus === 'soul' && !facingWall(s) && s.soul.rank === 0 && !nurtureBlocker(s)) {
      s.soul.rank = 1;
      s.soul.stage = 0;
      ctx.log('👁️ Behind the sealed door, under your pulse, a second one: Soul Sensing.', 'realm');
      ctx.invalidate();
    }
    if (s.seclusion.focus === 'soul' && !facingWall(s) && s.soul.rank > 0) {
      addSoulForce(ctx, sitForce(ctx, DAY_REAL_SEC * days) * term.cultivationMult);
      // A front realm's peak goes on by itself, as it does sitting by hand; else the door stalls there.
      advanceFront(ctx);
    }
  }

  // Moments behind the door: one comes when its day arrives; unanswered by the next, it passes.
  const { served, left } = seclusionProgress(s);
  if (!facingWall(s)) {
    if (s.seclusion.moment && served >= s.seclusion.moment.expiresDay) answerMoment(ctx, MOMENTS[s.seclusion.moment.kind].fallback, true);
    const due = s.seclusion.momentDays ?? [];
    if (!s.seclusion.moment && due.length && served >= due[0]) {
      due.shift();
      const kinds = Object.keys(MOMENTS) as MomentKind[];
      const kind = kinds[randInt(s.rng, 0, kinds.length - 1)];
      s.seclusion.moment = { kind, expiresDay: due[0] ?? term.days };
      ctx.log(`🕯️ Behind the door: ${MOMENTS[kind].title.toLowerCase()}. Answer it on the Seclusion page.`, 'info');
      ctx.invalidate();
    }
  }

  if (left <= 0) {
    const termId = s.seclusion.termId!;
    const focus = s.seclusion.focus;
    const daoId = s.seclusion.daoId ?? null;
    const wall = facingWall(s);
    const unread = s.seclusion.pendingReport ?? null;
    const report = emerge(ctx);
    // A term carried to its end: the Mountain Marrow Root's deed (systems/namedRoots.ts).
    if (report && !report.early) onSeclusionDone(ctx);
    // A report not yet read is added to, not written over (review F34).
    if (report) s.seclusion.pendingReport = unread && unread.karmaBefore === undefined && report.karmaBefore === undefined ? addReports(unread, report) : report;
    // Sealed again at once, for a cultivator away for long stretches, if they asked for it.
    if (report && !report.early && !wall && s.seclusion.repeat && !seclusionBlocker(s, ctx, termId, focus)) {
      const pending = s.seclusion.pendingReport;
      if (enterSeclusion(ctx, termId, focus, daoId)) s.seclusion.pendingReport = pending;
    }
  }
}

/** Answer the moment behind the door (data/seclusion.ts); `away` when it passed unanswered and took its default. */
export function answerMoment(ctx: GameContext, choice: string, away = false): void {
  const s = ctx.state;
  const m = s.seclusion.moment;
  const term = currentTerm(s);
  if (!m || !term) return;
  const def = MOMENTS[m.kind];
  if (!def.choices.some((c) => c.id === choice)) return;
  s.seclusion.moment = null;
  const insight = termInsight(term, 'insight', s.player.realm);
  const say = (text: string, kind: 'info' | 'success' | 'warning' = 'info') => ctx.log(`🕯️ ${away ? '(While you were away) ' : ''}${text}`, kind);
  switch (choice) {
    case 'follow':
      gainInsightSpilling(ctx, s.seclusion.daoId ?? null, insight * 0.05);
      say('You follow the vision down the road, and come back knowing a little more.', 'success');
      break;
    case 'pass':
      s.player.daoHeart = Math.min(100, s.player.daoHeart + 2);
      say('You let the vision go by. Not every road is yours, and knowing it steadies you.');
      break;
    case 'face': {
      const steady = chance(s.rng, Math.max(0.2, Math.min(0.9, s.player.daoHeart / 100)));
      if (steady) {
        s.player.daoHeart = Math.min(100, s.player.daoHeart + 5);
        gainInsightSpilling(ctx, s.seclusion.daoId ?? null, insight * 0.03);
        say('You answer the voice in its own words, and it has nothing left to say.', 'success');
      } else {
        s.player.daoHeart = Math.max(0, s.player.daoHeart - 4);
        addTurbulence(ctx, 25);
        say('The voice knows you better than you know yourself, tonight. Your qi churns.', 'warning');
      }
      break;
    }
    case 'ignore':
      say('You keep breathing until the voice runs out of breath.');
      break;
    case 'open': {
      const tier = coreTierOf(s.player.realm);
      addItem(s, `beast_core_${tier}`, 2);
      say(`Nobody is there when the door opens, only two ${ITEMS[`beast_core_${tier}`].name}s on the step.`, 'success');
      break;
    }
    case 'silent':
      s.circulation.turbulence = Math.max(0, s.circulation.turbulence - 15);
      s.player.daoHeart = Math.min(100, s.player.daoHeart + 1);
      say('You wait the knocking out. The silence after it is deeper than before.');
      break;
    case 'draw':
      // Ten minutes of meditation's qi, the term's multiplier already in it.
      addCultivatedQi(ctx, (qiPerLap(ctx) / lapSeconds(s)) * 600);
      say('You drink the tide down to the last of it.', 'success');
      break;
    case 'steady':
      addStability(ctx, 20);
      say('You let the tide lift you and set you down a little firmer than before.');
      break;
  }
  ctx.invalidate();
}

/** Seal the same term again when one ends, or not. */
export function setSeclusionRepeat(ctx: GameContext, repeat: boolean): void {
  ctx.state.seclusion.repeat = repeat;
}

/**
 * What a term would give at your realm and rate now: the qi of its meditation (before any level
 * fills: a full base takes no more), its insight, and where the Dao Heart would stand.
 */
export function seclusionOutlook(ctx: GameContext, term: SeclusionTermDef, focus: SeclusionFocus): { qi: number; insight: number; heart: number } {
  const s = ctx.state;
  const perSec = qiPerLap(ctx) / lapSeconds(s);
  // The rate as it stands includes the multiplier only while sealed: count it once either way.
  const now = seclusionMultiplier(s);
  const qi = (perSec / now) * termMultiplier(term, focus) * termRealSeconds(s, term);
  return { qi, insight: termInsight(term, focus, s.player.realm), heart: focus === 'heart' ? heartAfter(s.player.daoHeart, term.days) : s.player.daoHeart };
}

/**
 * What breaking the seal early keeps and costs, by the abilities awake now: a quarter of the insight
 * served and some Dao Heart, unless the Dao of Stone says otherwise (A Thousand Years keeps more, and
 * at Unity costs no Dao Heart). The page's warnings and `emerge` both read it, so they cannot differ:
 * the warning promised a loss of 8 to a cultivator who lost none (a review, 2026-11-28).
 */
export function earlyExit(state: GameState): { keep: number; heartLoss: number } {
  return {
    keep: Math.min(1, EARLY_EXIT_KEEP * (1 + abilityValue(state, 'stone') / 100)),
    heartLoss: atUnity(state, 'stone') ? 0 : EARLY_EXIT_DAO_HEART,
  };
}

/**
 * Of a term's insight, how much your Daos can take as they stand, and which: the Dao chosen for the
 * term first (else the first in your queue, as `focusDao` has it behind the door), then on as
 * `giveInsight` pays. Nothing for a term not sealed for insight.
 */
export function termInsightLanding(ctx: GameContext, term: SeclusionTermDef, focus: SeclusionFocus, daoId: DaoId | null): { offered: number; lands: number; into: DaoId[]; own: boolean } {
  const s = ctx.state;
  const offered = termInsight(term, focus, s.player.realm);
  if (offered <= 0) return { offered: 0, lands: 0, into: [], own: false };
  return { offered, ...insightLanding(ctx, offered, daoId ?? s.daoQueue[0] ?? null) };
}

/** The cultivation multiplier a term grants for what it is for. */
export function termMultiplier(term: SeclusionTermDef, focus: SeclusionFocus): number {
  return focus === 'qi' ? term.qiMult : focus === 'heart' || focus === 'soul' ? 1 : term.cultivationMult;
}

/** The insight a term served in full grants, at this realm: none, sealed in for qi alone. */
export function termInsight(term: SeclusionTermDef, focus: SeclusionFocus, realm: number): number {
  return focus !== 'insight' ? 0 : Math.round(term.insight * Math.pow(2.2, realm));
}

/** The cultivation multiplier seclusion is currently granting. */
export function seclusionMultiplier(state: GameState): number {
  const term = currentTerm(state);
  return term ? termMultiplier(term, state.seclusion.focus) : 1;
}

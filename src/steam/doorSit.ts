// Closed-door seclusion and the meridians: the terms and what each is for, the moments behind the door and the report at
// the end, facing the wall; the gates, the acupoints, the route and the pace; an insight held, and the familiar pill. The
// website's Seclusion and Meridians pages (ui/pages/SeclusionPage.tsx, FacingWall.tsx, MeridiansPage.tsx) with what of the
// Cultivation page they send you to, as pages. Every rule, reward and refusal is the engine's (engine/systems/seclusion.ts,
// circulation.ts, gates.ts, enlightenment.ts), and every press is that page's button.
//
// A press that cannot be taken back names what it was offered for (the term under way, the try, the insight), so one
// pressed on a page already old does nothing.
import { ACUPOINT_COST_ESCALATION, ACUPOINTS, ASSAULT_DIVERT, BREACH_FAIL_PRESSURE_KEPT, BREACH_MAX_CHANCE, HEAVENLY_GATES, IMMORTAL_GATES, MINOR_BENEFITS, PACES, REFINE_MAX, REFINE_REALMS, ROUTES, TURBULENCE_WARNING, type MajorAcupointDef, type PaceId, type RouteDef } from '../data/cycles';
import { ALL_DAO_ORDER, DAOS, type DaoId } from '../data/daos';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { REALMS, realmStageName, realmTitle } from '../data/realms';
import { MOMENTS, SECLUSION_BY_ID, SECLUSION_TERMS, WALL_KARMA_PER_DAY, wallDays, type SeclusionFocus, type SeclusionTermDef } from '../data/seclusion';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import type { SkillId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { EmergeReportState, GameState } from '../engine/state';
import { beforeSeclusion } from '../engine/systems/beforeYouGo';
import { acupointCost, availableRoutes, canForceAdvance, firstBlockedIndex, lapSeconds, qiPerLap, routeDef } from '../engine/systems/circulation';
import { tearDownBlocker } from '../engine/systems/cultivation';
import { insightLanding } from '../engine/systems/dao';
import { waitSpeed } from '../engine/systems/daoAbilities';
import { craftCapBlocker, daosToEnlighten, ENLIGHTEN_CAP_STEP, ENLIGHTEN_DAO_SHARE, heldInsight, qiSpendText } from '../engine/systems/enlightenment';
import { assaultSwitchLoss, BREACH_PER_TRY, BREACH_TRY_CAP, breachChance, breachPills, breachReady, gateCost, gateDef, gateRequirements, holdsBreachPill, isGateOpen, keptPressure, refineBlocker, refineCost, refinedRank } from '../engine/systems/gates';
import { AVATAR_REALM, avatarBlocker, avatarChoices, SHADOW_SPEED } from '../engine/systems/immortal';
import { familiarFamily, meridianOptions } from '../engine/systems/imprintLife';
import { impNow } from '../engine/systems/imprints';
import {
  currentTerm, earlyExit, facingWall, heldBreath, holdBlocker, inSeclusion, resumeBlocker, seclusionBlocker, seclusionOutlook, seclusionProgress, termInsightLanding, termMultiplier, termRealSeconds, wallBlocker,
} from '../engine/systems/seclusion';
import { forecastForce, soulOpen } from '../engine/systems/soul';
import { isUnlocked } from '../engine/systems/tutorial';
import { about, describeLayered, describeModifier, duration, pct } from '../ui/format';
import { chancePct } from '../ui/oddsText';
import { daoChoices, daosWaiting, FOCUS, heartCost, landingWhere } from '../ui/seclusionWords';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TITLE = 'Seclusion and meridians';
const MINOR = Object.keys(MINOR_BENEFITS);
const back = (to = 'home', label = 'Back'): Button => button(to, label);
const some = (n: number, one: string, many = `${one}s`): string => `${amount(n)} ${n === 1 ? one : many}`;
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** A page's number out of a button's id. */
const whole = (t: string | undefined): number => (/^\d{1,4}$/.test(t ?? '') ? Number(t) : 0);
/** The page they asked for of a long list, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

export function sitHome(g: Game): Page {
  const s = g.state;
  // The website shows the report over every page until it is read, and so does this one.
  if (s.seclusion.pendingReport) return reportPage(g, s.seclusion.pendingReport);
  if (inSeclusion(s)) return sealedPage(g);
  if (!isUnlocked(s, 'meridians')) return { title: TITLE, sub: '', text: [], notes: [`${UNLOCK_BY_KEY.meridians.requirement} before you feel your meridians.`], buttons: [] };
  const held = heldBreath(s);
  const shut = !isUnlocked(s, 'seclusion');
  const karma = Math.round(s.player.karma);
  return {
    ...channels(g),
    title: TITLE,
    notes: [...channels(g).notes, ...(shut ? [`${UNLOCK_BY_KEY.seclusion.requirement} before you can seal a door on yourself.`] : [])],
    buttons: [
      ...insightButton(s),
      ...(shut ? [] : [
        ...(held ? [button('resume', 'Take up the term you hold', `${held.term.name}, ${some(Math.floor(held.servedDays), 'day')} of ${amount(held.term.days)} served`)] : []),
        button('door', 'Seal the door', 'Give a stretch of time to cultivation alone'),
        ...(karma ? [button('wall', 'Face the wall', `Your karma is ${signed(karma)}. Sit until it is 0`)] : []),
      ]),
      ...channels(g).buttons,
    ],
  };
}

export function sitPress(g: Game, id: string): Came {
  const s = g.state;
  const [verb, a = '', b = '', c = ''] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  const report = s.seclusion.pendingReport;
  if (report) {
    // Unread, and it would be lost with the next door: nothing else until it is read. One that has grown since is shown again.
    if ((verb === 'read' || verb === 'stop') && a === reportKey(report)) {
      if (verb === 'stop') g.setSeclusionRepeat(false);
      g.dismissSeclusionReport();
    }
    return show(sitHome(g));
  }
  if (!inSeclusion(s) && !isUnlocked(s, 'meridians')) return show(sitHome(g));
  return (inSeclusion(s) ? behindPress(g, verb, a, b, show, pressed) : isUnlocked(s, 'seclusion') ? doorPress(g, verb, a, b, c, show, pressed) : null) ?? channelPress(g, verb, a, b, c, show, pressed) ?? show(sitHome(g));
}

type Show = (page: Page, toast?: string) => Came;
type Pressed = (press: () => void, page: () => Page) => Came;

// ---- Before the door is sealed

const signed = (n: number): string => `${n > 0 ? '+' : ''}${n}`;
/** Days behind a door, with the time they take of the player's own. */
const daysOf = (days: number, sec: number): string => `${some(days, 'day')} (${about(sec)} of real time)`;
const termSpan = (s: GameState, term: SeclusionTermDef): string => daysOf(term.days, termRealSeconds(s, term));
/** A day here is the engine's own, not the longer one they walk through. */
const dayNote = (s: GameState): string => `A day behind the door is ${about(DAY_REAL_SEC / waitSpeed(s))} of real time, shorter than a day of the world you walk in. It passes while you are away too.`;
const focusOf = (s: GameState, t: string): SeclusionFocus | null => (Object.hasOwn(FOCUS, t) && (t !== 'soul' || soulOpen(s)) ? (t as SeclusionFocus) : null);
/** The Dao a term is for, out of a button's id: one that can take insight now, or none chosen. */
const daoOf = (s: GameState, t: string): DaoId | null => daoChoices(s).find((d) => d === t) ?? null;
const AIM: Record<SeclusionFocus, string> = { insight: 'seeking insight', qi: 'cultivating qi alone', heart: 'settling your heart', soul: 'nurturing your soul' };

function doorPress(g: Game, verb: string, a: string, b: string, c: string, show: Show, pressed: Pressed): Came | null {
  const s = g.state;
  if (verb === 'door') return show(doorPage(g));
  if (verb === 'terms' || verb === 'daos' || verb === 'repeat') {
    const focus = focusOf(s, a);
    if (!focus) return show(doorPage(g));
    if (verb === 'daos') return show(daosPage(g, whole(b)));
    if (verb === 'repeat') g.setSeclusionRepeat(c === 'on');
    return show(termsPage(g, focus, daoOf(s, b)));
  }
  if (verb === 'term' || verb === 'seal') {
    const term = Object.hasOwn(SECLUSION_BY_ID, a) ? SECLUSION_BY_ID[a] : null;
    const focus = focusOf(s, b);
    if (!term || !focus) return show(doorPage(g));
    const dao = focus === 'insight' ? daoOf(s, c) : null;
    if (verb === 'term') return show(termPage(g, term, focus, dao));
    return pressed(() => g.beginSeclusion(term.id, focus, dao), () => (inSeclusion(s) ? sitHome(g) : termPage(g, term, focus, dao)));
  }
  // The website shows the wall only to karma that rounds to something.
  if ((verb === 'wall' || verb === 'faceWall') && Math.round(s.player.karma)) return verb === 'wall' ? show(wallPage(g)) : pressed(() => g.faceWall(), () => sitHome(g));
  if (verb === 'resume' && heldBreath(s)) return show(resumePage(g));
  if (verb === 'resumed') return pressed(() => g.resumeBreath(), () => sitHome(g));
  return null;
}

function doorPage(g: Game): Page {
  const s = g.state;
  const exit = earlyExit(s);
  return {
    title: 'Seal the door', sub: 'What is the term for?', text: ['Seal the cave and commit to a stretch of time. Your cultivation runs faster than anywhere else. Nothing outside will wait for you.'],
    notes: [
      'Behind a sealed door you cannot gather, forge, fight, temper or contemplate. A perilous sect mission can run out of time, the auction house opens and closes, and rivals advance.',
      s.player.realm < AVATAR_REALM ? `A shadow of you can gather outside the door, at ${pct(SHADOW_SPEED)} of your pace, until it opens.` : 'Your avatar keeps working outside.',
      `Break the seal early and you keep ${pct(exit.keep)} of the insight you had earned, and ${heartCost(exit.heartLoss)}.`,
    ],
    buttons: [...(Object.keys(FOCUS) as SeclusionFocus[]).filter((f) => focusOf(s, f)).map((f) => button(`terms:${f}:${f === 'insight' ? (daoOf(s, s.seclusion.daoId ?? '') ?? 'any') : 'any'}`, FOCUS[f].name, FOCUS[f].description)), back()],
  };
}

/** What a term pays when it is served, beside its cultivation. */
function pays(g: Game, term: SeclusionTermDef, focus: SeclusionFocus, dao: DaoId | null): string {
  const s = g.state;
  if (focus === 'qi') return 'No insight';
  if (focus === 'heart') return `Dao Heart from ${Math.round(s.player.daoHeart)} to ${Math.round(seclusionOutlook(g, term, focus).heart)}`;
  if (focus === 'soul') return `About ${amount(forecastForce(s, termRealSeconds(s, term)) * term.cultivationMult)} soul force, a little each day`;
  const landing = termInsightLanding(g, term, focus, dao);
  return landing.lands <= 0 ? `None of its ${amount(landing.offered)} insight: no Dao can take it` : landing.lands >= landing.offered - 0.5 ? `${amount(landing.offered)} insight at the end` : `${amount(landing.lands)} of ${amount(landing.offered)} insight at the end: all your Daos can hold`;
}

function termsPage(g: Game, focus: SeclusionFocus, dao: DaoId | null): Page {
  const s = g.state;
  const why = SECLUSION_TERMS.map((t) => seclusionBlocker(s, g, t.id, focus));
  // What stops every term is said once.
  const all = why.every((w) => w && w === why[0]) ? why[0] : null;
  const nowhere = focus === 'insight' && termInsightLanding(g, SECLUSION_TERMS[0], 'insight', dao).lands <= 0;
  const waiting = nowhere ? daosWaiting(s) : 0;
  const repeat = s.seclusion.repeat ?? false;
  return {
    title: FOCUS[focus].name, sub: 'For how long?', text: [],
    notes: [
      dayNote(s),
      ...(all ? [all] : []),
      ...(nowhere ? [`No Dao of yours can take insight now: ${waiting > 0 ? `${waiting} ${waiting === 1 ? 'waits' : 'wait'} at a bottleneck, and the rest are at Unity` : 'every one is at Unity'}. A term sealed for insight would pay none of it, and a term for qi alone cultivates faster.`] : []),
    ],
    buttons: [
      ...SECLUSION_TERMS.map((t, i) => button(`term:${t.id}:${focus}:${dao ?? 'any'}`, `${t.name}, ${some(t.days, 'day')}`, (!all && why[i]) || `${capital(about(termRealSeconds(s, t)))} of real time. Cultivation ×${termMultiplier(t, focus)}. ${pays(g, t, focus, dao)}`)),
      ...(focus === 'insight' && daoChoices(s).length ? [button('daos:insight:0', `Its insight goes to ${dao ? `the ${DAOS[dao].name}` : 'your best Dao that can still learn'}`, 'Choose another. What it cannot hold spills on to your next')] : []),
      button(`repeat:${focus}:${dao ?? 'any'}:${repeat ? 'off' : 'on'}`, repeat ? 'Do not seal the same term again' : 'Seal the same term again when it ends', repeat ? 'Now a term begins again as it ends' : ''),
      back('door'),
    ],
  };
}

function daosPage(g: Game, n: number): Page {
  const s = g.state;
  const { rows, more } = turn(daoChoices(s), n, (p) => `daos:insight:${p}`);
  return {
    title: 'Where the insight goes', sub: '', text: ['Whatever this Dao cannot hold spills on to your next.'], notes: [],
    buttons: [button('terms:insight:any', 'Your best Dao that can still learn'), ...rows.map((d) => button(`terms:insight:${d}`, DAOS[d].name, `Level ${s.daos[d].level}, ${Math.floor(s.daos[d].percent)}%`)), ...more, back('door')],
  };
}

function termPage(g: Game, term: SeclusionTermDef, focus: SeclusionFocus, dao: DaoId | null): Page {
  const s = g.state;
  const why = seclusionBlocker(s, g, term.id, focus);
  const landing = termInsightLanding(g, term, focus, dao);
  const exit = earlyExit(s);
  return {
    title: term.name, sub: `${termSpan(s, term)}, ${AIM[focus]}`, text: [term.description, 'You will meditate and do nothing else until the door opens, and the world will move without you.'],
    notes: [
      `Cultivation ×${termMultiplier(term, focus)}: about ${amount(seclusionOutlook(g, term, focus).qi)} qi at your rate now. ${term.calmPerDay} turbulence settles each day.`,
      `${pays(g, term, focus, dao)}.${landing.lands > 0 ? ` Into ${landingWhere(landing)}.` : ''}`,
      focus === 'insight' ? `Break it early and you keep ${pct(exit.keep)} of the insight for the days served, and ${heartCost(exit.heartLoss)}.` : `Break it early and you ${heartCost(exit.heartLoss)}.`,
      ...(why ? [] : beforeSeclusion(g, term.id, Date.now()).map((l) => plain(`${l.text} Going now: ${l.cost}.`))),
    ],
    buttons: [button(`seal:${term.id}:${focus}:${dao ?? 'any'}`, 'Seal the door', why ?? '', !why), back(`terms:${focus}:${dao ?? 'any'}`, 'Not now')],
  };
}

function wallPage(g: Game): Page {
  const s = g.state;
  const karma = Math.round(s.player.karma);
  const why = wallBlocker(s);
  return {
    title: 'Face the wall', sub: daysOf(wallDays(s.player.karma), (wallDays(s.player.karma) * DAY_REAL_SEC) / waitSpeed(s)),
    text: [`Your karma stands at ${signed(karma)}. Sit before a bare wall and do nothing else, a day for every ${WALL_KARMA_PER_DAY} points, and it returns to 0.`],
    notes: ['It is a sealed door like any other: no gathering, fighting or tempering until it opens.', `Turn away early and only the share you served is cleared, and you ${heartCost(earlyExit(s).heartLoss)}.`],
    buttons: [button('faceWall', 'Face the wall', why ?? '', !why), back('home', 'Not now')],
  };
}

function resumePage(g: Game): Page {
  const s = g.state;
  const held = heldBreath(s)!;
  const why = resumeBlocker(s, g);
  const left = held.term.days - held.servedDays;
  return {
    title: 'A held term', sub: held.term.name, text: [`${some(Math.floor(held.servedDays), 'day')} of ${amount(held.term.days)} served. It waits where you left it.`],
    notes: [`The rest takes ${about((left * DAY_REAL_SEC) / waitSpeed(s))} of real time, ${AIM[held.focus]}.`],
    buttons: [button('resumed', 'Take it up again', why ?? '', !why), back('home', 'Not now')],
  };
}

// ---- Behind the door

/** Which term is under way: a second door sealed since is another. */
const sealKey = (s: GameState): string => String(Math.floor(s.seclusion.startedWorldSec ?? s.seclusion.startedDay));

function behindPress(g: Game, verb: string, a: string, b: string, show: Show, pressed: Pressed): Came | null {
  const s = g.state;
  const m = s.seclusion.moment;
  if (verb === 'moment' && m) return show(momentPage(g));
  if (verb === 'answer') return m && a === `${m.kind}.${m.expiresDay}` ? pressed(() => g.answerMoment(b), () => (s.seclusion.moment ? momentPage(g) : sitHome(g))) : show(sitHome(g));
  if (verb === 'channels') return show({ ...channels(g), buttons: [...channels(g).buttons, back()] });
  if (verb === 'missed') return show(missedPage(s));
  if (verb === 'again') {
    if (!facingWall(s)) g.setSeclusionRepeat(a === 'on');
    return show(sitHome(g));
  }
  if (verb === 'leave') return show(leavePage(g));
  if (verb === 'broke') {
    if (a !== sealKey(s)) return show(sitHome(g));
    let told = null as EmergeReportState | null;
    const toast = chronicled(g, () => (told = g.breakSeclusion()));
    return show(told ? { ...telling(told), buttons: [back('home', 'Step outside')] } : sitHome(g), toast);
  }
  if (verb === 'hold') return show(holdPage(g));
  if (verb === 'held') return a === sealKey(s) ? pressed(() => g.holdBreath(), () => sitHome(g)) : show(sitHome(g));
  if (s.player.realm < AVATAR_REALM) {
    if (verb === 'shadow') return show(Object.hasOwn(SKILLS, a) ? workPage(g, a as SkillId, whole(b)) : shadowPage(g));
    if (verb === 'work' || verb === 'rest') {
      const to = verb === 'rest' ? null : a;
      const known = to === null || avatarChoices(s).some((x) => x.id === to);
      // The same work again would begin its first piece anew.
      if (!known || s.immortal.avatar.actionId === to) return show(shadowPage(g));
      return pressed(() => g.setAvatarWork(to), () => shadowPage(g));
    }
  }
  return null;
}

function sealedPage(g: Game): Page {
  const s = g.state;
  const term = currentTerm(s)!;
  const { served, total, realSecLeft } = seclusionProgress(s);
  const wall = facingWall(s) ? s.seclusion.wall : null;
  const { focus } = s.seclusion;
  const landing = termInsightLanding(g, term, wall ? 'qi' : focus, s.seclusion.daoId ?? null);
  const m = s.seclusion.moment;
  const missed = s.seclusion.missed.length;
  const repeat = s.seclusion.repeat ?? false;
  const shadow = s.immortal.avatar.actionId;
  return {
    title: wall ? 'Facing the wall' : 'The door is sealed', sub: wall ? `You sat down with ${signed(Math.round(wall.karma))} karma. When the door opens it will be 0` : `${term.name}, ${AIM[focus]}`,
    text: [`${amount(served)} of ${some(total, 'day')} served. The door opens in ${duration(realSecLeft)} of real time.`],
    notes: [
      `Cultivation ×${wall ? termMultiplier(term, 'qi') : termMultiplier(term, focus)}. Turbulence ${Math.round(s.circulation.turbulence)}.${!wall && focus === 'heart' ? ` Dao Heart ${Math.round(s.player.daoHeart)}.` : ''}`,
      ...(!wall && focus === 'insight' ? [`When the door opens: ${landing.lands <= 0 ? `none of its ${amount(landing.offered)} insight, as no Dao can take it` : `${amount(landing.lands)} of ${amount(landing.offered)} insight, into ${landingWhere(landing)}`}. It comes all at once, not day by day.`] : []),
      'Nothing else can be done until the term is served, or until you break the seal yourself.',
    ],
    buttons: [
      ...(m ? [button('moment', MOMENTS[m.kind].title, 'Something happens behind the door. It waits for your answer')] : []),
      ...insightButton(s),
      ...(s.player.realm < AVATAR_REALM ? [button('shadow', 'Your shadow outside', shadow && Object.hasOwn(SKILL_ACTIONS, shadow) ? `At work: ${SKILL_ACTIONS[shadow].name}` : 'It can gather until the door opens')] : []),
      button('channels', 'Your meridians'),
      ...(missed ? [button('missed', `What you are missing (${missed})`)] : []),
      ...(wall ? [] : [button(`again:${repeat ? 'off' : 'on'}`, repeat ? 'Stop after this term' : 'Seal the same term again when it ends', repeat ? 'Now it would begin again as it ends' : '')]),
      ...(holdBlocker(s)?.startsWith('Engrave') ? [] : [button('hold', 'Hold the term (Sealed Breath)', holdBlocker(s) ?? 'Open the door and take the term up again later', !holdBlocker(s))]),
      button('leave', wall ? 'Turn from the wall early' : 'Break seclusion early'),
    ],
  };
}

function momentPage(g: Game): Page {
  const s = g.state;
  const m = s.seclusion.moment!;
  const def = MOMENTS[m.kind];
  const left = Math.max(0, m.expiresDay - seclusionProgress(s).served);
  const nowhere = insightLanding(g, 1, s.seclusion.daoId ?? null).into.length === 0;
  return {
    title: def.title, sub: '', text: [def.text],
    notes: [`Unanswered within ${daysOf(left, (left * DAY_REAL_SEC) / waitSpeed(s))}, you ${def.choices.find((c) => c.id === def.fallback)!.label.toLowerCase()}.`],
    buttons: [...def.choices.map((c) => button(`answer:${m.kind}.${m.expiresDay}:${c.id}`, c.label, c.id === 'follow' && nowhere ? 'No Dao of yours can take insight now' : c.hint)), back('home', 'Not yet')],
  };
}

const lines = (all: string[]): string[] => [...all.slice(0, LONG).map(plain), ...(all.length > LONG ? [`And ${all.length - LONG} more.`] : [])];
const missedPage = (s: GameState): Page => ({ title: 'What you are missing', sub: '', text: lines(s.seclusion.missed), notes: s.seclusion.missed.length ? [] : ['Nothing yet.'], buttons: [back()] });

function leavePage(g: Game): Page {
  const s = g.state;
  const { served, total } = seclusionProgress(s);
  const exit = earlyExit(s);
  const wall = facingWall(s);
  const landing = termInsightLanding(g, currentTerm(s)!, wall ? 'qi' : s.seclusion.focus, s.seclusion.daoId ?? null);
  // What breaking it now would really leave: the share kept of the days served, and of that what can land.
  const kept = insightLanding(g, Math.round(landing.offered * exit.keep * (total > 0 ? served / total : 0)), s.seclusion.daoId ?? s.daoQueue[0] ?? null).lands;
  const cost = heartCost(exit.heartLoss);
  return {
    title: wall ? 'Turn from the wall' : 'Break the seal', sub: `After ${amount(served)} of ${some(total, 'day')}`,
    text: [wall ? `Only that share of your karma is cleared, and you ${cost}.` : s.seclusion.focus !== 'insight' ? `You ${cost}.` : `You keep ${pct(exit.keep)} of the insight for the days served, about ${amount(kept)} of ${amount(landing.offered)}, and ${cost}.`],
    notes: [], buttons: [back('home', 'Stay behind the door'), button(`broke:${sealKey(s)}`, wall ? 'Turn away' : 'Break the seal')],
  };
}

function holdPage(g: Game): Page {
  const s = g.state;
  const why = holdBlocker(s);
  return {
    title: 'Hold the term', sub: currentTerm(s)!.name, text: ['Hold your breath and open the door. The days served and what waits behind it stay as they are, and you can take the term up again later.'], notes: [],
    buttons: [button(`held:${sealKey(s)}`, 'Hold the term', why ?? '', !why), back('home', 'Stay behind the door')],
  };
}

function shadowPage(g: Game): Page {
  const s = g.state;
  const now = s.immortal.avatar.actionId;
  const works = avatarChoices(s);
  const skills = [...new Set(works.map((w) => w.skill))];
  return {
    title: 'Your shadow', sub: now && Object.hasOwn(SKILL_ACTIONS, now) ? `At work: ${SKILL_ACTIONS[now].name}` : 'Resting within you',
    text: [`Sealed in, you can leave a thin shadow of yourself outside the door. It works one gathering profession at ${pct(SHADOW_SPEED)} of your pace until the door opens, and rests within you after. What it gathers is plain, and what it learns is yours.`],
    notes: [`At ${REALMS[AVATAR_REALM].name} it becomes a true avatar, twice as quick, that works whatever you are doing.`],
    buttons: [...skills.map((k) => button(`shadow:${k}:0`, SKILLS[k].name)), ...(now ? [button('rest', 'Call it back into you')] : []), back()],
  };
}

function workPage(g: Game, skill: SkillId, n: number): Page {
  const s = g.state;
  const works = avatarChoices(s).filter((w) => w.skill === skill);
  if (!works.length) return shadowPage(g);
  const { rows, more } = turn(works, n, (p) => `shadow:${skill}:${p}`);
  return {
    title: SKILLS[skill].name, sub: 'For your shadow', text: [], notes: [],
    buttons: [...rows.map((w) => {
      const why = w.id === s.immortal.avatar.actionId ? 'It is at this now' : avatarBlocker(s, w.id);
      return button(`work:${w.id}`, plain(w.name), why ?? '', !why);
    }), ...more, back('shadow')],
  };
}

// ---- The report

const reportKey = (r: EmergeReportState): string => `${r.terms ?? 1}.${r.daysServed}`;
/** What a term came to, in words and numbers. */
function telling(r: EmergeReportState): Page {
  const where = r.insightWhere?.split('; ') ?? [];
  return {
    title: r.karmaBefore !== undefined ? 'You turn from the wall' : 'The door opens', sub: `${(r.terms ?? 1) > 1 ? `${r.terms} terms, ` : ''}${some(r.daysServed, 'day')} served`, text: [plain(r.text)],
    notes: [
      ...(r.karmaBefore !== undefined ? [`Karma from ${signed(Math.round(r.karmaBefore))} to ${signed(Math.round(r.karmaAfter ?? 0))}.`] : [`Insight taken in: ${amount(r.insight)}.${where.length ? ` It went to ${where.slice(0, 3).join('; ')}${where.length > 3 ? `; and ${where.length - 3} more` : ''}.` : ''}`]),
      ...(r.insightOffered !== undefined ? [`It offered ${amount(r.insightOffered)}, but ${r.insight > 0 ? 'only this much' : 'none of it'} could be taken in: your Daos that can learn are full at their bottlenecks. Break through, or reach a realm that opens them, before the next term.`] : []),
      ...(r.missed.length ? ['While you were sealed in:', ...lines(r.missed)] : []),
    ],
    buttons: [],
  };
}

/** A term served to its end. With the same term sealed again behind it, the door is shut already. */
function reportPage(g: Game, r: EmergeReportState): Page {
  const again = inSeclusion(g.state) ? currentTerm(g.state) : null;
  const page = telling(r);
  if (!again) return { ...page, buttons: [button(`read:${reportKey(r)}`, 'Step outside')] };
  return {
    ...page, title: r.karmaBefore !== undefined ? page.title : 'A term ends', notes: [...page.notes, `You are sealed in again: ${again.name}.`],
    buttons: [button(`read:${reportKey(r)}`, 'Stay sealed in'), ...(g.state.seclusion.repeat ? [button(`stop:${reportKey(r)}`, 'Stop after this term')] : [])],
  };
}

// ---- The meridians

/** The meridians' own first page: also the lower half of the whole page when no door is sealed. */
function channels(g: Game): Page {
  const s = g.state;
  const c = s.circulation;
  const gates = gatesOf(s);
  const next = s.gates.assault?.target ?? gates.find((x) => !isGateOpen(s, x.id))?.id;
  const def = next ? gateDef(next) : undefined;
  const route = routeDef(c.route);
  const blocked = firstBlockedIndex(s);
  const pills = meridianOptions(s);
  const flaws = c.flaws > 0 || canForceAdvance(s);
  return {
    title: 'Your meridians', sub: `${MINOR.filter((p) => c.opened.includes(p)).length} of ${MINOR.length} acupoints open`, text: [],
    notes: [
      ...(c.turbulence >= TURBULENCE_WARNING ? [`Your qi is turbulent, at ${Math.round(c.turbulence)}. Slow your pace or it will deviate at 100.`] : []),
      blocked < 0 ? `Every acupoint on the ${route.name} is open.` : `Next on the ${route.name}: ${ACUPOINTS[route.points[blocked]].name}, ${opening(s, route.points[blocked])}. Until it opens, half of every lap opens it and less reaches your base.`,
    ],
    buttons: [
      ...(def ? [button(`gate:${def.id}`, `${s.gates.assault ? 'The gate under assault' : 'Your next gate'}: ${def.name}`, gateStands(s, def))] : []),
      button('gates:0', `The Heavenly Gates (${gates.filter((x) => isGateOpen(s, x.id)).length} of ${gates.length} open)`),
      button('points', 'Your acupoints'),
      button('way', 'Route and pace', `${route.name}, ${PACES[c.pace].name.toLowerCase()}`),
      ...(flaws ? [button('base', 'Your foundation', c.flaws ? some(c.flaws, 'flaw') : 'You could force your way to the next stage')] : []),
      ...(pills.length || impNow(s).meridians ? [button('familiar:0', 'Your familiar pill', familiarName(s))] : []),
    ],
  };
}

function channelPress(g: Game, verb: string, a: string, b: string, c: string, show: Show, pressed: Pressed): Came | null {
  const s = g.state;
  if (verb === 'gates') return show(gatesPage(g, whole(a)));
  if (verb === 'gate' || verb === 'begin' || verb === 'breach' || verb === 'try' || verb === 'quit' || verb === 'quitted') {
    const def = gatesOf(s).find((x) => x.id === a);
    if (!def) return show(gatesPage(g, 0));
    const under = s.gates.assault?.target === def.id;
    if (verb === 'begin' && !under) return assaultSwitchLoss(s, def.id) && b !== 'sure' ? show(turnPage(s, def)) : pressed(() => g.startAssault(def.id), () => gatePage(g, def));
    if (under && verb === 'breach') return show(breachPage(g, def, ticked(s, b), whole(c)));
    if (under && verb === 'try' && whole(b) === tries(s, def.id) && breachReady(s)) return pressed(() => g.attemptBreach(ticked(s, c)), () => gatePage(g, def));
    if (under && verb === 'quit') return show(quitPage(s, def));
    if (under && verb === 'quitted') g.cancelAssault();
    return show(gatePage(g, def));
  }
  if (verb === 'points') return show(a === 'shut' || a === 'open' ? pointList(g, a, whole(b)) : pointsPage(g));
  if (verb === 'least') {
    if (s.player.realm < REFINE_REALMS[0]) return show(pointsPage(g));
    return pressed(() => g.setRefineLowest(a === 'on'), () => pointsPage(g));
  }
  if (verb === 'point' || verb === 'refine' || verb === 'unrefine') {
    if (!MINOR.includes(a)) return show(pointsPage(g));
    if (verb === 'refine' && s.gates.refining?.point !== a && !refineBlocker(s, a)) return pressed(() => g.startRefine(a), () => pointPage(g, a));
    if (verb === 'unrefine' && s.gates.refining?.point === a) g.cancelRefine();
    return show(pointPage(g, a));
  }
  if (verb === 'way') return show(wayPage(g));
  if (verb === 'pace') {
    // The engine takes any word a record of its own answers to: only the three are let through.
    if (Object.hasOwn(PACES, a) && s.circulation.pace !== a) g.setPace(a as PaceId);
    return show(wayPage(g));
  }
  if (verb === 'routes') return show(routesPage(g));
  if (verb === 'route') {
    // Chosen again, a route would begin its lap anew.
    if (s.circulation.route !== a && availableRoutes(s).some((r) => r.id === a)) g.setRoute(a);
    return show(MINOR.includes(b) ? pointPage(g, b) : wayPage(g));
  }
  if (verb === 'base') return show(basePage(g));
  if (verb === 'force' && canForceAdvance(s)) return show(forcePage(s));
  if (verb === 'tear' && !tearDownBlocker(s)) return show(tearPage(s));
  if (verb === 'forced') return a === stageKey(s) && canForceAdvance(s) ? pressed(() => g.forceAdvance(), () => sitHome(g)) : show(basePage(g));
  if (verb === 'torn') return a === stageKey(s) && !tearDownBlocker(s) ? pressed(() => g.tearDownPath(), () => basePage(g)) : show(basePage(g));
  if (verb === 'familiar') return show(familiarPage(g, whole(a)));
  if (verb === 'pill') return a !== familiarFamily(s) && meridianOptions(s).includes(a) ? pressed(() => g.chooseMeridians(a), () => familiarPage(g, 0)) : show(familiarPage(g, 0));
  if (heldInsight(s, Date.now())) return insightPress(g, verb, a, b, c, show, pressed);
  return null;
}

// ---- The gates

/** The eight, and past them the Immortal Gates once the last of the eight is in reach. */
const gatesOf = (s: GameState): MajorAcupointDef[] => (s.player.realm >= 4 ? [...HEAVENLY_GATES, ...IMMORTAL_GATES] : HEAVENLY_GATES);
const tries = (s: GameState, id: string): number => s.gates.failed?.[id] ?? 0;
const mods = (all: { key: string; value: number }[], times = 1): string => all.map((m) => describeModifier(m.key, m.value * times)).join(', ');
const gateGives = (def: MajorAcupointDef): string => (def.layer ? def.modifiers.map((m) => describeLayered(m.key, m.value)).join('; ') : mods(def.modifiers));
function gateStands(s: GameState, def: MajorAcupointDef): string {
  if (isGateOpen(s, def.id)) return 'Open';
  if (s.gates.assault?.target === def.id) return `Pressure ${amount(s.gates.assault.pressure)} of ${amount(gateCost(def))}${breachReady(s) ? '. You can try to breach it' : ''}`;
  const short = gateRequirements(s, def).filter((r) => !r.met);
  return short.length ? `Locked until: ${short[0].label}${short.length > 1 ? `, and ${short.length - 1} more` : ''}` : 'Sealed, and within your reach';
}

function gatesPage(g: Game, n: number): Page {
  const s = g.state;
  const all = gatesOf(s);
  const { rows, more } = turn([...all.filter((x) => s.gates.assault?.target === x.id), ...all.filter((x) => s.gates.assault?.target !== x.id && !isGateOpen(s, x.id)), ...all.filter((x) => isGateOpen(s, x.id))], n, (p) => `gates:${p}`);
  return {
    title: 'The Heavenly Gates', sub: `${all.filter((x) => isGateOpen(s, x.id)).length} of ${all.length} open`, text: ['A gate must be breached, and talent weighs heavily on the odds.'],
    notes: all === HEAVENLY_GATES ? ['More gates wait past the eight, for those who open them all.'] : [],
    buttons: [...rows.map((x) => button(`gate:${x.id}`, x.name, gateStands(s, x))), ...more, back()],
  };
}

function gatePage(g: Game, def: MajorAcupointDef): Page {
  const s = g.state;
  const open = isGateOpen(s, def.id);
  const reqs = gateRequirements(s, def);
  const short = reqs.filter((r) => !r.met);
  const a = s.gates.assault?.target === def.id ? s.gates.assault : null;
  const cost = gateCost(def);
  const odds = open || short.length ? null : breachChance(g, def, []);
  // Pressure a second of meditation builds: the gate's share of each lap's qi.
  const perSec = (qiPerLap(g) * ASSAULT_DIVERT) / lapSeconds(s);
  return {
    title: def.name, sub: open ? 'Open' : a ? 'Under assault' : short.length ? 'Locked' : 'Sealed', text: [def.meaning],
    notes: [
      `${open ? 'It gives you' : 'Open, it gives'} ${gateGives(def)}.`,
      ...(short.length ? [`Still to meet: ${short.map((r) => r.label).join('; ')}.`] : []),
      ...(short.length && reqs.length > short.length ? [`Met: ${reqs.filter((r) => r.met).map((r) => r.label).join('; ')}.`] : []),
      ...(odds ? [`${a ? `Pressure ${amount(a.pressure)} of ${amount(cost)}` : `It asks for ${amount(cost)} qi of pressure`}. The breach would succeed ${chancePct(odds.chance)} of the time now.`] : []),
      ...(a && a.pressure < cost ? [`Meditate to build pressure: ${pct(ASSAULT_DIVERT)} of every lap’s qi flows into the gate${perSec > 0 ? `, full in about ${duration((cost - a.pressure) / perSec)}` : ''}.`] : []),
    ],
    buttons: [
      ...(!open && !short.length && !a ? [button(`begin:${def.id}`, 'Begin the assault', 'Part of your qi goes into the gate as you meditate')] : []),
      ...(a ? [button(`breach:${def.id}::0`, 'Try to breach it', breachReady(s) ? 'See the odds, and choose your pills' : 'The pressure is not full yet'), button(`quit:${def.id}`, 'Abandon the assault')] : []),
      button('gates:0', 'All the gates'), back(),
    ],
  };
}

function turnPage(s: GameState, def: MajorAcupointDef): Page {
  const lost = assaultSwitchLoss(s, def.id)!;
  return { title: 'Turn to another gate', sub: def.name, text: [`Begin the assault on the ${def.name}? The ${lost.gate} loses its ${amount(lost.pressure)} pressure.`], notes: [], buttons: [back(`gate:${def.id}`, 'Not now'), button(`begin:${def.id}:sure`, 'Begin the assault')] };
}
const quitPage = (s: GameState, def: MajorAcupointDef): Page => ({ title: 'Abandon the assault', sub: def.name, text: [`The ${amount(s.gates.assault!.pressure)} pressure built against it is lost.`], notes: [], buttons: [back(`gate:${def.id}`, 'Go on with it'), button(`quitted:${def.id}`, 'Abandon it')] });

/** The gate pills ticked, out of a button's id: those they still hold. */
const ticked = (s: GameState, t: string): string[] => [...new Set(t.split('+'))].filter((id) => Object.hasOwn(ITEMS, id) && holdsBreachPill(s, id));

/** The breach before it is tried: the odds, what failing costs, and the pills to take for it. */
function breachPage(g: Game, def: MajorAcupointDef, chosen: string[], n: number): Page {
  const s = g.state;
  const it = breachChance(g, def, chosen);
  const { rows, more } = turn(breachPills(s).sort((x, y) => ITEMS[y].pill!.breachBonus! - ITEMS[x].pill!.breachBonus!), n, (p) => `breach:${def.id}:${chosen.join('+')}:${p}`);
  const row = (id: string): Button => {
    const others = chosen.filter((x) => x !== id);
    const on = others.length < chosen.length;
    const adds = breachChance(g, def, [...others, id]).chance - breachChance(g, def, others).chance;
    return button(`breach:${def.id}:${(on ? others : [...chosen, id]).join('+')}:${n}`, `${on ? 'Put back' : 'Take'} ${itemName(id)} (you hold ${amount(s.bank[id])})`, adds > 0 ? `+${pct(adds, 1)} to the breach` : 'It would add nothing');
  };
  const ready = breachReady(s);
  return {
    title: `Breach the ${def.name}`, sub: `${chancePct(it.chance)} to succeed`, text: [`Failure keeps ${pct(BREACH_FAIL_PRESSURE_KEPT)} of the pressure, tears your meridians and spikes turbulence, and steadies the next try at this gate: +${pct(BREACH_PER_TRY)} a try, up to +${pct(BREACH_TRY_CAP)}.`],
    notes: [
      `${it.parts.map((p) => `${p.label}: ${p.value >= 0 ? '+' : ''}${pct(p.value, 1)}`).join('. ')}.`,
      ...(it.capped ? [`Your odds come to ${pct(it.raw)}, but ${pct(BREACH_MAX_CHANCE)} is as high as any gate allows. A pill past that is kept.`] : []),
      ...(chosen.length ? [`You would take: ${chosen.map(itemName).join(', ')}. ${chosen.length === 1 ? 'It is' : 'They are'} spent either way.`] : []),
    ],
    buttons: [button(`try:${def.id}:${tries(s, def.id)}:${chosen.join('+')}`, 'Attempt the breach', ready ? '' : 'The pressure is not full yet', ready), ...rows.map(row), ...more, back(`gate:${def.id}`, 'Not now')],
  };
}

// ---- The acupoints

const opening = (s: GameState, id: string): string => `${amount(s.circulation.openingProgress[id] ?? 0)} of ${amount(acupointCost(s, id))} qi`;
const pointsOf = (s: GameState, open: boolean): string[] => {
  const route = routeDef(s.circulation.route).points;
  const all = MINOR.filter((p) => s.circulation.opened.includes(p) === open);
  // The sealed ones of the route they circulate first, in the order it reaches them.
  return open ? all : [...route.filter((p) => all.includes(p)), ...all.filter((p) => !route.includes(p))];
};
/** What reaches a sealed acupoint: their own route, another they know, or the first that will. */
function reaches(s: GameState, id: string): { mine: boolean; have?: RouteDef; later?: RouteDef } {
  if (routeDef(s.circulation.route).points.includes(id)) return { mine: true };
  const have = availableRoutes(s).find((r) => r.points.includes(id));
  return { mine: false, have, later: have ? undefined : ROUTES.filter((r) => r.points.includes(id)).sort((x, y) => x.realmReq - y.realmReq)[0] };
}
function routeWords(s: GameState, id: string): string {
  const r = reaches(s, id);
  return r.mine ? 'On the route you circulate' : r.have ? `On the ${r.have.name}` : r.later ? `On the ${r.later.name}, from ${realmTitle(r.later.realmReq)}` : '';
}

function pointsPage(g: Game): Page {
  const s = g.state;
  const shut = pointsOf(s, false);
  const open = pointsOf(s, true);
  const refines = s.player.realm >= REFINE_REALMS[0];
  const now = s.gates.refining;
  const least = !!s.gates.refineLowest;
  return {
    title: 'Your acupoints', sub: `${open.length} of ${MINOR.length} open`, text: ['Acupoints open on the route you circulate, one after another, as you meditate.'],
    notes: [`Each one opened adds ${pct(ACUPOINT_COST_ESCALATION)} of the base qi cost to the next.`, ...(now ? [`You are refining ${ACUPOINTS[now.point].name}: ${amount(now.pressure)} of ${amount(refineCost(s, now.point))}.`] : [])],
    buttons: [
      ...(shut.length ? [button('points:shut:0', `Still sealed (${shut.length})`)] : []),
      ...(open.length ? [button('points:open:0', `Opened (${open.length})`, refines ? 'They can be refined further' : '')] : []),
      ...(refines ? [button(`least:${least ? 'off' : 'on'}`, least ? 'Stay with the acupoint you choose' : 'Refine the least refined first', least ? 'Now the refining moves to the least refined after each rank' : 'It moves on after each rank')] : []),
      button('routes', 'Circulate another route'), back(),
    ],
  };
}

function pointList(g: Game, which: 'shut' | 'open', n: number): Page {
  const s = g.state;
  const open = which === 'open';
  const { rows, more } = turn(pointsOf(s, open), n, (p) => `points:${which}:${p}`);
  const refines = s.player.realm >= REFINE_REALMS[0];
  return {
    title: open ? 'Opened acupoints' : 'Sealed acupoints', sub: '', text: [], notes: [],
    buttons: [...rows.map((id) => button(`point:${id}`, ACUPOINTS[id].name, open ? `${refines ? `Refined ${refinedRank(s, id)} of ${REFINE_MAX}. ` : ''}${mods(MINOR_BENEFITS[id], 1 + refinedRank(s, id))}` : `${opening(s, id)}. ${routeWords(s, id)}`)), ...more, back('points')],
  };
}

function pointPage(g: Game, id: string): Page {
  const s = g.state;
  const open = s.circulation.opened.includes(id);
  const rank = refinedRank(s, id);
  const gives = mods(MINOR_BENEFITS[id], 1 + rank);
  const { have } = reaches(s, id);
  const now = s.gates.refining?.point === id ? s.gates.refining : null;
  const refines = open && s.player.realm >= REFINE_REALMS[0];
  const why = refineBlocker(s, id);
  const kept = keptPressure(s, id);
  return {
    title: ACUPOINTS[id].name, sub: open ? 'Open' : 'Sealed', text: [ACUPOINTS[id].meaning],
    notes: [
      `${open ? 'It gives you' : 'Open, it gives'} ${gives}.`,
      ...(open ? [] : [`${opening(s, id)} so far. ${routeWords(s, id)}.`]),
      ...(refines ? [`Refined ${rank} of ${REFINE_MAX}.${now ? ` The next rank: ${amount(now.pressure)} of ${amount(refineCost(s, id))}.${s.gates.assault ? ' It waits while a gate is under assault.' : ''}` : why ? '' : ` The next rank asks ${amount(refineCost(s, id))} qi of pressure, and never fails.${kept > 0 ? ` ${amount(kept)} is already put in.` : ''}`}`] : []),
    ],
    buttons: [
      ...(!open && have ? [button(`route:${have.id}:${id}`, `Circulate the ${have.name}`, 'It passes through here')] : []),
      ...(now ? [button(`unrefine:${id}`, 'Stop refining', 'What you put in stays here')] : refines && rank < REFINE_MAX ? [button(`refine:${id}`, `${kept > 0 ? 'Go on refining' : 'Refine'} to rank ${rank + 1}`, why ?? '', !why)] : []),
      back(`points:${open ? 'open' : 'shut'}:0`, open ? 'Opened acupoints' : 'Sealed acupoints'), back(),
    ],
  };
}

// ---- The route and the pace

const yields = (r: RouteDef): string => `Qi ×${r.yield}, stability ×${r.stability}, turbulence ×${r.turbulence}${r.purity ? ', and cleaner qi' : ''}`;

function wayPage(g: Game): Page {
  const s = g.state;
  const c = s.circulation;
  const route = routeDef(c.route);
  return {
    title: 'Route and pace', sub: `${route.name}, ${PACES[c.pace].name.toLowerCase()}`, text: [route.description],
    notes: [`${yields(route)}.`, `A lap takes ${lapSeconds(s).toFixed(1)} s and brings ${amount(qiPerLap(g))} qi. Turbulence is at ${Math.round(c.turbulence)}: at 100 your qi deviates.`],
    buttons: [
      button('routes', 'Another route'),
      ...(Object.keys(PACES) as PaceId[]).map((id) => {
        const p = PACES[id];
        const on = c.pace === id;
        return button(`pace:${id}`, `${p.name} pace${on ? ', the one you keep' : ''}`, `${p.description} Qi ×${p.speed}, stability ×${p.stability}, turbulence ×${p.turbulence}`, !on);
      }),
      back(),
    ],
  };
}

function routesPage(g: Game): Page {
  const s = g.state;
  const next = ROUTES.find((r) => r.realmReq > s.player.realm);
  return {
    title: 'The routes you know', sub: '', text: [], notes: ['Changing route begins the lap anew, and nothing else is lost.', ...(next ? [`Next: the ${next.name}, from ${realmTitle(next.realmReq)}.`] : [])],
    buttons: [...availableRoutes(s).map((r) => {
      const on = r.id === s.circulation.route;
      const shut = r.points.filter((p) => !s.circulation.opened.includes(p)).length;
      return button(`route:${r.id}`, `${r.name}${on ? ', the one you circulate' : ''}`, `${yields(r)}. ${shut ? `${some(shut, 'acupoint')} still sealed on it` : 'Every acupoint on it is open'}`, !on);
    }), back('way')],
  };
}

// ---- The foundation: a stage forced, or the path torn down

const stageKey = (s: GameState): string => `${s.player.realm}.${s.player.stage}`;

function basePage(g: Game): Page {
  const s = g.state;
  const force = canForceAdvance(s);
  const flaws = s.circulation.flaws;
  return {
    title: 'Your foundation', sub: flaws ? some(flaws, 'flaw') : 'Without a flaw', text: [], notes: [...(flaws && tearDownBlocker(s) ? [`${tearDownBlocker(s)}.`] : [])],
    buttons: [...(force ? [button('force', 'Force your way to the next stage', 'At the cost of a flaw')] : []), ...(tearDownBlocker(s) ? [] : [button('tear', 'Tear your path down and rebuild', 'Every flaw goes. Once a life')]), back()],
  };
}
const forcePage = (s: GameState): Page => ({
  title: 'Force your way forward', sub: realmStageName(s.player.realm, s.player.stage), text: ['Advance now on an unsteady base, at the cost of a permanent flaw for this realm.'],
  notes: [`Your base is ${Math.floor(s.circulation.stability)}% steady. Wait until it is whole and you advance without a flaw.`], buttons: [back('home', 'Wait'), button(`forced:${stageKey(s)}`, 'Force it, for one more flaw')],
});
const tearPage = (s: GameState): Page => ({
  title: 'Tear your path down', sub: realmStageName(s.player.realm, s.player.stage), text: [`Back to the first stage of ${realmTitle(s.player.realm)}. Every flaw goes, and so does this realm’s cultivation. Once a life.`],
  notes: [], buttons: [back('base', 'Keep it as it is'), button(`torn:${stageKey(s)}`, 'Tear it down')],
});

// ---- The familiar pill (Seasoned Meridians)

const familiarName = (s: GameState): string => {
  const id = familiarFamily(s);
  return id && Object.hasOwn(ITEMS, id) ? itemName(id) : 'The first pill you take becomes it';
};

function familiarPage(g: Game, n: number): Page {
  const s = g.state;
  const now = familiarFamily(s);
  const m = impNow(s).meridians;
  const all = meridianOptions(s);
  const { rows, more } = turn(all, n, (p) => `familiar:${p}`);
  return {
    title: 'Your familiar pill', sub: familiarName(s), text: ['The first dose of your familiar pill in each realm leaves no toxicity.'],
    notes: [...(m ? [`Its first dose in this realm ${m.realms.includes(s.player.realm) ? 'is taken' : 'still waits'}.`] : [])],
    buttons: [...rows.map((id) => button(`pill:${id}`, itemName(id), id === now ? 'The one you have' : '', id !== now)), ...more, back()],
  };
}

// ---- An insight held

function insightButton(s: GameState): Button[] {
  const held = heldInsight(s, Date.now());
  return held ? [button('insight', 'Spend the insight you hold', `It fades in ${duration((held.until - Date.now()) / 1000)}`)] : [];
}
const crafts = (s: GameState): SkillId[] => (Object.keys(SKILLS) as SkillId[]).filter((k) => !craftCapBlocker(s, k));

function insightPress(g: Game, verb: string, a: string, b: string, c: string, show: Show, pressed: Pressed): Came | null {
  const s = g.state;
  if (verb === 'insight') return show(insightPage(g));
  if (verb === 'learn') return show(learnPage(g, whole(a)));
  if (verb === 'craft') return show(craftPage(g, whole(a)));
  const on = verb === 'spend' ? spendOf(s, a, b) : verb === 'spent' ? spendOf(s, b, c) : null;
  if (!on) return verb === 'spend' || verb === 'spent' ? show(insightPage(g)) : null;
  if (verb === 'spend') return show(spendPage(s, a, b, on.words));
  if (Number(a) !== heldInsight(s, Date.now())!.until) return show(insightPage(g));
  return pressed(() => g.spendInsight(on.to), () => sitHome(g));
}

/** What a held insight would be spent on, out of a button's id, or null when it cannot be now. */
function spendOf(s: GameState, what: string, id: string): { to: { qi: true } | { dao: DaoId } | { craft: SkillId }; words: string } | null {
  const qi = qiSpendText(s);
  if (what === 'qi') return qi ? { to: { qi: true }, words: `Into your qi: ${qi}.` } : null;
  const dao = what === 'dao' ? daosToEnlighten(s).find((d) => d === id) : undefined;
  if (dao) return { to: { dao }, words: `Into the ${DAOS[dao].name}: ${pct(ENLIGHTEN_DAO_SHARE)} of a level.` };
  const craft = what === 'craft' ? crafts(s).find((k) => k === id) : undefined;
  return craft ? { to: { craft }, words: `Raise the ceiling of ${SKILLS[craft].name} by ${ENLIGHTEN_CAP_STEP} levels, for this life.` } : null;
}

function insightPage(g: Game): Page {
  const s = g.state;
  const held = heldInsight(s, Date.now())!;
  const qi = qiSpendText(s);
  return {
    title: 'An insight held', sub: `Fades in ${duration((held.until - Date.now()) / 1000)}`, text: [plain(held.why)], notes: ['One insight at a time. It keeps while you are away, and fades at its hour unspent.'],
    buttons: [
      button('spend:qi:', 'Into your qi', qi ? capital(qi) : 'Nothing is left to fill at this peak', !!qi),
      ...(daosToEnlighten(s).length ? [button('learn:0', 'Into a Dao', `${pct(ENLIGHTEN_DAO_SHARE)} of a level`)] : []),
      ...(crafts(s).length ? [button('craft:0', 'Into a craft', `Its ceiling ${ENLIGHTEN_CAP_STEP} levels higher, this life`)] : []),
      back(),
    ],
  };
}

function learnPage(g: Game, n: number): Page {
  const s = g.state;
  const can = new Set<DaoId>(daosToEnlighten(s));
  const begun = (d: DaoId) => s.daos[d].level > 0 || s.daos[d].percent > 0;
  // The ones they have begun first, as where a term's insight goes.
  const all = ALL_DAO_ORDER.filter((d) => can.has(d)).sort((x, y) => Number(begun(y)) - Number(begun(x)));
  const { rows, more } = turn(all, n, (p) => `learn:${p}`);
  return { title: 'Into which Dao?', sub: '', text: [], notes: [], buttons: [...rows.map((d) => button(`spend:dao:${d}`, DAOS[d].name, `Level ${s.daos[d].level}, ${Math.floor(s.daos[d].percent)}%`)), ...more, back('insight')] };
}

function craftPage(g: Game, n: number): Page {
  const { rows, more } = turn(crafts(g.state), n, (p) => `craft:${p}`);
  return { title: 'Into which craft?', sub: '', text: [], notes: [], buttons: [...rows.map((k) => button(`spend:craft:${k}`, SKILLS[k].name)), ...more, back('insight')] };
}

const spendPage = (s: GameState, what: string, id: string, words: string): Page => ({
  title: 'Spend the insight', sub: '', text: [words], notes: ['It is gone once spent.'], buttons: [button(`spent:${heldInsight(s, Date.now())!.until}:${what}:${id}`, 'Spend it'), back('insight', 'Keep it')],
});

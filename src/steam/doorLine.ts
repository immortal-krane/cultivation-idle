// Their master and the disciples they teach by hand: finding a master, guidance, spars, tasks, the one favour, the trial and
// leaving; then who waits at the door, lessons, afternoons, gifts, duties, the Gathering, each disciple's own story, and the
// two ways a disciple goes. The website's Master & Disciples page (ui/pages/LineagePage.tsx), as pages. Every rule, cost and
// reason is the engine's (engine/systems/lineage.ts, masterBond.ts, discipleGathering.ts, breakthroughCircle.ts, quietRealms.ts).
//
// A button's id is what it does and whom it is about, parted by colons, an item last. A switch names which way it goes, and
// what is done once names what it was offered for (the master, the task, the chapter), so an old press does nothing.
import { DISCIPLE_TIERS } from '../data/discipleStories';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { ABANDON_MASTER_DAO_HEART, ABANDON_MASTER_KARMA, CANDIDATE_REFRESH_DAYS, MASTER_ACK_FOR_TRIAL, MASTER_BY_ID, MASTER_FAVOUR_FOR_TRIAL, MASTERS, MAX_DISCIPLES, type MasterDef } from '../data/lineage';
import { GRADUATE_MIN_REALM } from '../data/ownSect';
import { REALMS, realmTitle } from '../data/realms';
import { ROOT_GRADES } from '../data/roots';
import { DAY_REAL_SEC } from '../data/time';
import type { Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState, PersonalDiscipleState } from '../engine/state';
import { FINE_GROWTH, fineGrowth, prepareBlocker, prepareCost } from '../engine/systems/breakthroughCircle';
import { GATHERING_BOUTS, gatheringBlocker, gatheringChance, type GatheringResult } from '../engine/systems/discipleGathering';
import { atSideBlocker, canTakeDisciples, chapterWaiting, currentMaster, daysUntilGuidance, discipleBackground, discipleTier, fillDisciple, guidanceReady, lessonCostLine, lineageGiftBlocker, masterBlocker, teachBlocker, timeBlocker } from '../engine/systems/lineage';
import { lineageFirstStep, teachingOffer } from '../engine/systems/lineageFirstStep';
import { masterOdds, masterStats, partingLessonSources, sparBlocker, taskBlocker, trialBlocker } from '../engine/systems/masterBond';
import { discipleKey, isHeld } from '../engine/systems/natures';
import { nurtureItems } from '../engine/systems/nurture';
import { graduateBlocker } from '../engine/systems/ownSect';
import { powerAgainst } from '../engine/systems/power';
import { removalHoldsUp } from '../engine/systems/queueProjection';
import { DUTY_REALM, dutyBlocker, dutyName, GATHER_HAULS, WARD_SHARE } from '../engine/systems/quietRealms';
import { playerDuelStats } from '../engine/systems/rivals';
import { isUnlocked } from '../engine/systems/tutorial';
import { describeModifier, duration, pct } from '../ui/format';
import { chancePct } from '../ui/oddsText';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const open = (s: GameState): boolean => isUnlocked(s, 'lineage');
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
/** In-game days, and how long that is at play. */
const days = (n: number): string => `${count(n, 'day')} (about ${duration(n * DAY_REAL_SEC)} of play)`;
const gives = (mods: Modifier[]): string => `${mods.map((m) => describeModifier(m.key, m.value)).join(', ')}.`;
/** A number out of a button's id. */
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : 0);
const isDuty = (t: string): t is 'ward' | 'gather' => t === 'ward' || t === 'gather';
/** One of their own disciples, or undefined: an id is text from outside. */
const pupil = (s: GameState, id: string | undefined): PersonalDiscipleState | undefined => (canTakeDisciples(s) && whole(id) ? s.lineage.disciples.find((d) => d.uid === whole(id)) : undefined);

/** The page they asked for, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; at: number; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * LONG, (at + 1) * LONG), at, more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

/** Masters who would take them now, the next one up the road, and those who will not have them (again). */
const willing = (s: GameState): MasterDef[] => MASTERS.filter((m) => !masterBlocker(s, m.id));
const ahead = (s: GameState): MasterDef | undefined => MASTERS.filter((m) => m.minRealm > s.player.realm && !s.lineage.formerMasters.includes(m.id)).sort((a, b) => a.minRealm - b.minRealm)[0];
const past = (s: GameState): MasterDef[] => MASTERS.filter((m) => s.lineage.formerMasters.includes(m.id) || s.player.realm > m.maxRealm);

export function lineHome(g: Game): Page {
  const s = g.state;
  const page: Page = { title: 'Masters and disciples', sub: '', text: [], notes: [], buttons: [] };
  if (!open(s)) {
    page.notes.push(`${UNLOCK_BY_KEY.lineage.requirement} before you look for a master.`);
    return page;
  }
  const master = currentMaster(s);
  // The first thing to do here, until they have both had a master and taken a disciple.
  if (!((master || s.lineage.formerMasters.length) && s.lineage.disciples.length)) {
    const step = lineageFirstStep(s);
    const teaching = step.kind === 'takeDisciple' ? null : teachingOffer(s);
    page.text.push(step.text);
    if (teaching) page.notes.push(teaching);
  }
  const will = willing(s).length;
  const masterRow = master
    ? button('master', `Your master: ${master.name}`, guidanceReady(s) ? 'They have time for you' : s.lineage.task && !taskBlocker(s) ? 'Their task is done: tell them' : `Guidance again in ${count(daysUntilGuidance(s), 'day')}`)
    : button('masters', will || ahead(s) ? 'Find a master' : 'The masters', will ? `${will} would take you now` : 'Nobody would take you now');
  const pupils = canTakeDisciples(s)
    ? [
        ...s.lineage.disciples.map((d) => button(`pupil:${d.uid}`, d.name, inShort(s, d))),
        button('door', 'At your door', `${s.lineage.candidates.length ? count(s.lineage.candidates.length, 'hopeful') : 'Nobody today'}. You have ${s.lineage.disciples.length} of ${MAX_DISCIPLES} disciples`),
        ...(s.lineage.disciples.length ? [button('gathering', 'The Gathering of Young Talents', gatheringBlocker(s) ?? 'You can send them now')] : []),
      ]
    : [];
  // Past every master, their own disciples come first.
  page.buttons.push(...(!master && !will && !ahead(s) ? [...pupils, masterRow] : [masterRow, ...pupils]), ...(s.lineage.lessons.length ? [button('lessons', 'Parting lessons', 'What your past masters left you')] : []));
  return page;
}

function inShort(s: GameState, d: PersonalDiscipleState): string {
  const waits = chapterWaiting(d) !== null ? 'Has something to tell you' : teachBlocker(s, d.uid) ? '' : 'Ready for a lesson';
  return [REALMS[d.realm]?.name ?? '', DISCIPLE_TIERS[discipleTier(d)].name, waits].filter(Boolean).join('. ');
}

export function linePress(g: Game, id: string): Came {
  const s = g.state;
  const show = (page: Page, toast = ''): Came => came({ toast: plain(toast), page });
  if (!open(s)) return show(lineHome(g));
  const [verb, a = '', b = '', ...rest] = id.split(':');
  const master = currentMaster(s);
  const theirs = !!master && master.id === a;

  if (verb === 'masters') return show(mastersPage(g));
  if (verb === 'past') return show(pastPage(g, whole(a)));
  if (verb === 'who' && Object.hasOwn(MASTER_BY_ID, a)) return show(whoPage(g, MASTER_BY_ID[a]));
  if ((verb === 'bow' || verb === 'kneel') && Object.hasOwn(MASTER_BY_ID, a)) {
    if (masterBlocker(s, a)) return show(master ? masterPage(g) : whoPage(g, MASTER_BY_ID[a]));
    if (verb === 'bow') return show(bowPage(MASTER_BY_ID[a]));
    const toast = chronicled(g, () => g.takeMaster(a));
    return show(masterPage(g), toast);
  }
  if (verb === 'lessons') return show(lessonsPage(g));

  if (master) {
    if (verb === 'master') return show(masterPage(g));
    if (verb === 'guidance') {
      const said = g.askGuidance();
      return show(masterPage(g), said ?? '');
    }
    if (verb === 'spar') {
      const said = g.sparWithMaster()?.text;
      return show(masterPage(g), said ?? '');
    }
    if (verb === 'task') return show(taskPage(g, master));
    if (verb === 'report') {
      const said = s.lineage.task && whole(a) === s.lineage.task.untilDay ? g.reportMasterTask() : null;
      return show(said ? masterPage(g) : taskPage(g, master), said ?? '');
    }
    if (verb === 'favour') return show(favourPage(g, master));
    if (verb === 'callIn') {
      const said = theirs ? g.callMasterFavour() : null;
      return show(masterPage(g), said ?? '');
    }
    if (verb === 'trial') return show(trialPage(g, master));
    if (verb === 'face') {
      const said = theirs ? g.takeMasterTrial()?.text : null;
      return show(said ? (currentMaster(s) ? trialPage(g, master) : lineHome(g)) : trialPage(g, master), said ?? '');
    }
    if (verb === 'leave') return show(leavePage(master));
    if (verb === 'goodbye' && theirs) {
      const toast = chronicled(g, () => g.leaveMaster());
      return show(lineHome(g), toast);
    }
  }

  // The engine would take in a disciple at any realm; the website's page is what waits for theirs.
  if (!canTakeDisciples(s)) return show(lineHome(g));
  if (verb === 'door') return show(doorPage(g));
  if (verb === 'take') {
    const toast = chronicled(g, () => g.takeDisciple(whole(a)));
    return show(doorPage(g), toast);
  }
  if (verb === 'gathering') return show(gatheringPage(g));
  if (verb === 'send') {
    const results = g.sendToGathering();
    return show(results ? resultsPage(g, results) : gatheringPage(g));
  }

  const d = pupil(s, a);
  if (!d) return show(lineHome(g));
  const uid = d.uid;
  const one = (toast: string | null = ''): Came => show(pupilPage(g, d), toast ?? '');
  if (verb === 'teach') return one(g.teachDisciple(uid));
  if (verb === 'time') return one(g.spendTimeWithDisciple(uid));
  if (verb === 'prepare') return one(chronicled(g, () => g.prepareDisciple(uid)));
  if (verb === 'side') {
    const on = b === 'on';
    if (on === (s.lineage.atSide === uid) || atSideBlocker(s, uid)) return one();
    return one(chronicled(g, () => g.setDiscipleAtSide(on ? uid : null)) || (on ? '' : `${d.name} goes back to their training.`));
  }
  if (verb === 'gifts') return show(giftsPage(g, d, whole(b)));
  if (verb === 'offer') return show(offerPage(g, d, rest.join(':'), whole(b)));
  if (verb === 'hand') {
    const item = [b, ...rest].join(':');
    // The website's list holds back what they locked in their ring; the engine's own check does not ask.
    if (!nurtureItems(s).includes(item) || lineageGiftBlocker(s, uid, item, Date.now())) return show(giftsPage(g, d, 0));
    return one(chronicled(g, () => g.giveToLineageDisciple(uid, item)));
  }
  if (verb === 'duties') return show(dutiesPage(g, d));
  if (verb === 'duty' && isDuty(b)) {
    const on = rest[0] === 'on';
    const has = dutyOf(s, uid) === b;
    if (s.player.realm < DUTY_REALM || on === has || (on && dutyBlocker(s, uid, b))) return show(dutiesPage(g, d));
    const toast = chronicled(g, () => g.setLineageDuty(on ? uid : null, b));
    return show(dutiesPage(g, d), toast || (on ? '' : `${d.name} is free of that duty.`));
  }
  if (verb === 'tell') return show(tellPage(g, d));
  if (verb === 'heard') {
    // The chapter it was offered for: a second press does not skip the next one.
    if (chapterWaiting(d) === whole(b) && whole(b) < 3) g.readDiscipleChapter(uid);
    return one();
  }
  if (verb === 'choose') {
    const result = chapterWaiting(d) === 3 && discipleBackground(d).choices.some((c) => c.id === b) ? g.readDiscipleChapter(uid, b) : null;
    if (!result) return show(tellPage(g, d));
    return show({ title: `${d.name}: ${discipleBackground(d).title}`, sub: '', text: [plain(result)], notes: [], buttons: [button(`pupil:${uid}`, 'Continue')] });
  }
  if (verb === 'story') return show(storyPage(g, d, whole(b)));
  if (verb === 'more') return show(morePage(g, d));
  if (verb === 'hold') {
    const on = b === 'on';
    if (on !== isHeld(s, discipleKey(uid))) g.holdBack(discipleKey(uid), on);
    return show(morePage(g, d));
  }
  if (verb === 'graduate') return show(graduatePage(g, d));
  if (verb === 'join') {
    const toast = chronicled(g, () => g.graduateDisciple(uid));
    return show(pupil(s, a) ? morePage(g, d) : lineHome(g), toast);
  }
  if (verb === 'away') return show(awayPage(d));
  if (verb === 'dismiss') {
    const toast = chronicled(g, () => g.dismissDisciple(uid));
    return show(lineHome(g), toast);
  }
  return one();
}

// ---- Finding a master

function mastersPage(g: Game): Page {
  const s = g.state;
  if (currentMaster(s)) return masterPage(g);
  const next = ahead(s);
  const gone = past(s).length;
  return {
    title: 'The masters', sub: 'You may have only one', text: ['A master gives you a shortcut you did not earn and a debt you did.'],
    notes: willing(s).length || next ? [] : ['No master will take you now. Your own disciples are the road from here.'],
    buttons: [
      ...willing(s).slice(0, LONG).map((m) => button(`who:${m.id}`, m.name, capital(m.title))),
      ...(next ? [button(`who:${next.id}`, next.name, `From ${realmTitle(next.minRealm)}`)] : []),
      ...(gone ? [button('past:0', `Those who will not take you now (${gone})`)] : []),
      button('home', 'Back'),
    ],
  };
}

function pastPage(g: Game, n: number): Page {
  const s = g.state;
  const { rows, more } = turn(past(s), n, (p) => `past:${p}`);
  return { title: 'Those who will not take you now', sub: '', text: [], notes: [], buttons: [...rows.map((m) => button(`who:${m.id}`, m.name, s.lineage.formerMasters.includes(m.id) ? 'You were their student' : 'You have come too far for them')), ...more, button('masters', 'Back')] };
}

const favourLine = (m: MasterDef): string => `Their one favour: ${m.favour.name}. ${m.favour.effect}`;

function whoPage(g: Game, m: MasterDef): Page {
  const s = g.state;
  if (currentMaster(s)?.id === m.id) return masterPage(g);
  const why = masterBlocker(s, m.id);
  return {
    title: m.name, sub: capital(m.title), text: [m.description],
    notes: [`Their student has: ${gives(m.modifiers)}`, ...(m.gift ? [`Gives you ${ITEMS[m.gift] ? itemName(m.gift) : 'a scroll'} on the first day.`] : []), favourLine(m), ...(why ? [why] : [])],
    buttons: [...(why ? [] : [button(`bow:${m.id}`, 'Ask to be taken in')]), button('masters', 'Back')],
  };
}

const leavingCosts = `${-ABANDON_MASTER_KARMA} karma and ${-ABANDON_MASTER_DAO_HEART} Dao Heart`;

const bowPage = (m: MasterDef): Page => ({
  title: `Bow to ${m.name}?`, sub: '', text: [`You may have only one master, and leaving them later costs ${leavingCosts}.`],
  notes: [], buttons: [button(`who:${m.id}`, 'Not yet'), button(`kneel:${m.id}`, 'Bow')],
});

// ---- Their master

const toward = (s: GameState): string => `Acknowledged ${Math.min(s.lineage.ack, MASTER_ACK_FOR_TRIAL)} of ${MASTER_ACK_FOR_TRIAL} times, ${Math.min(s.lineage.favourPts, MASTER_FAVOUR_FOR_TRIAL)} of ${MASTER_FAVOUR_FOR_TRIAL} tasks done.`;

function masterPage(g: Game): Page {
  const s = g.state;
  const m = currentMaster(s);
  if (!m) return mastersPage(g);
  const ready = guidanceReady(s);
  const sparWhy = sparBlocker(s);
  const task = s.lineage.task;
  return {
    title: m.name, sub: capital(m.title), text: [m.description], notes: [`You have: ${gives(m.modifiers)}`, toward(s)],
    buttons: [
      button('guidance', 'Ask for guidance', ready ? 'They have time for you' : `Not yet: ${days(daysUntilGuidance(s))}`, ready),
      button('spar', `Spar with ${m.name}`, sparWhy ?? `Once a day. Your chance to win: ${chancePct(masterOdds(g))}. Lose, and they show you why`, !sparWhy),
      button('task', 'Their task', task ? (taskBlocker(s) ?? 'Done. Tell them') : 'Nothing set'),
      button('favour', 'The favour', s.lineage.favourUsed ? (s.lineage.favourArmed ? 'Called in, and waiting to be spent' : 'Already spent') : m.favour.name),
      button('trial', 'The trial', trialBlocker(s) ?? 'You may face it now'),
      button('leave', 'Leave your master'),
      button('home', 'Back'),
    ],
  };
}

function taskPage(g: Game, m: MasterDef): Page {
  const s = g.state;
  const task = s.lineage.task;
  const back = button('master', 'Back');
  if (!task) return { title: 'Their task', sub: m.name, text: ['Nothing set. Your master sets a task a few times a month.'], notes: [], buttons: [back] };
  const why = taskBlocker(s);
  return {
    title: 'Their task', sub: m.name, text: [plain(task.text)],
    notes: [...(why ? [why] : []), `${days(Math.max(0, task.untilDay - Math.floor(s.time.worldSec / DAY_REAL_SEC)))} left.`, 'Done, it earns their favour, and guidance is ready again at once.'],
    buttons: [button(`report:${task.untilDay}`, 'Report it done', '', !why), back],
  };
}

function favourPage(g: Game, m: MasterDef): Page {
  const l = g.state.lineage;
  return {
    title: m.favour.name, sub: `A favour of ${m.name}`, text: [m.favour.description, m.favour.effect],
    notes: [l.favourUsed ? (l.favourArmed ? 'Called in, and waiting to be spent.' : 'Already spent.') : 'You may do this once with each master.'],
    buttons: [button('master', 'Back'), ...(l.favourUsed ? [] : [button(`callIn:${m.id}`, 'Call it in')])],
  };
}

function trialPage(g: Game, m: MasterDef): Page {
  const why = trialBlocker(g.state);
  const power = powerAgainst(playerDuelStats(g), masterStats(m, true));
  return {
    title: 'The trial', sub: m.name,
    text: [`Acknowledged ${MASTER_ACK_FOR_TRIAL} times and ${MASTER_FAVOUR_FOR_TRIAL} tasks done, they will fight you without holding back. Win, and you leave with their blessing: no karma lost, half of what they gave you kept, and free to bow to a master for the road above.`],
    notes: [toward(g.state), why ?? `Your power ${amount(power.mine)} against ${amount(power.theirs)}. Your chance to win: ${chancePct(masterOdds(g, true))}.`],
    buttons: [button('master', 'Back'), button(`face:${m.id}`, 'Face the trial', '', !why)],
  };
}

const leavePage = (m: MasterDef): Page => ({
  title: `Leave ${m.name}?`, sub: '', text: [`They will not take you back, and you lose ${leavingCosts}.`],
  notes: ['What they gave you goes too, with any task, any favour still waiting and your steps toward their trial.'],
  buttons: [button('master', 'Stay'), button(`goodbye:${m.id}`, 'Leave')],
});

function lessonsPage(g: Game): Page {
  const all = partingLessonSources(g.state);
  if (!all.length) return lineHome(g);
  return { title: 'Parting lessons', sub: '', text: ['Half of what each master you graduated from gave you, kept for this life.'], notes: all.map((x) => `${x.source}: ${gives(x.modifiers)}`), buttons: [button('home', 'Back')] };
}

// ---- Those at the door

function doorPage(g: Game): Page {
  const s = g.state;
  const full = s.lineage.disciples.length >= MAX_DISCIPLES;
  return {
    title: 'At your door', sub: `You have ${s.lineage.disciples.length} of ${MAX_DISCIPLES} disciples`, text: s.lineage.candidates.length ? [] : ['Nobody today.'],
    notes: [`Whoever you do not take leaves, and others come every ${CANDIDATE_REFRESH_DAYS} days.`, ...(full ? [`You have ${MAX_DISCIPLES} disciples, the most you can teach.`] : [])],
    buttons: [...s.lineage.candidates.slice(0, LONG).map((c) => button(`take:${c.uid}`, `Take ${c.name} on`, ROOT_GRADES[c.grade].name, !full)), button('home', 'Back')],
  };
}

function gatheringPage(g: Game): Page {
  const s = g.state;
  if (!s.lineage.disciples.length) return lineHome(g);
  const why = gatheringBlocker(s);
  return {
    title: 'The Gathering of Young Talents', sub: 'Once a month',
    text: [`The six old sects send their most promising disciples to test each other, and a master may send theirs. Each of yours fights up to ${GATHERING_BOUTS} young talents of their own realm, stopping at the first loss. Every win moves their cultivation on and brings them closer to you. Win all three, and the elders send you spirit stones.`],
    notes: [...s.lineage.disciples.map((d) => `${d.name}: ${isHeld(s, discipleKey(d.uid)) ? 'held back, stays home' : `${chancePct(gatheringChance(d))} a bout`}.`), ...(why ? [why] : [])],
    buttons: [button('send', 'Send them', '', !why), button('home', 'Back')],
  };
}

function resultsPage(g: Game, results: GatheringResult[]): Page {
  const name = (uid: number): string => g.state.lineage.disciples.find((d) => d.uid === uid)?.name ?? 'Your disciple';
  return {
    title: 'The Gathering of Young Talents', sub: '', text: results.map((r) => `${name(r.uid)}: ${r.bouts.map((b) => `${b.won ? 'beat' : 'lost to'} a disciple of the ${b.sect}`).join(', then ')}.${r.stones > 0 ? ` ${stones(r.stones)} in gifts.` : ''}`),
    notes: [], buttons: [button('home', 'Back')],
  };
}

// ---- A disciple

/** The standing duty one of them has now. */
const dutyOf = (s: GameState, uid: number): 'ward' | 'gather' | null => (s.player.duty?.uid === uid ? s.player.duty.kind : null);

function pupilPage(g: Game, d: PersonalDiscipleState): Page {
  const s = g.state;
  const tier = discipleTier(d);
  const next = DISCIPLE_TIERS[tier + 1];
  const teachWhy = teachBlocker(s, d.uid);
  const timeWhy = timeBlocker(s, d.uid, Date.now());
  const sideWhy = atSideBlocker(s, d.uid);
  const atSide = s.lineage.atSide === d.uid && !sideWhy;
  const duty = dutyOf(s, d.uid);
  const prepareWhy = prepareBlocker(s, d.uid);
  return {
    title: d.name, sub: `${REALMS[d.realm]?.name ?? ''}. ${ROOT_GRADES[d.grade].name}`, text: [],
    notes: [
      `${pct(Math.min(0.99, d.progress), 0)} toward ${REALMS[d.realm + 1]?.name ?? 'the next step'}. ${count(d.taughtCount, 'lesson')} given.${d.prepared ? ' Their next breakthrough is prepared.' : ''}`,
      `${DISCIPLE_TIERS[tier].name}, closeness ${Math.floor(d.closeness)} of 100.${next ? ` At ${next.min}, ${next.name.toLowerCase()}: ${next.opens}` : ''}`,
      teachWhy ?? lessonCostLine(s),
      ...((d.fine ?? 0) > 0 ? [`Prepared ${count(d.fine ?? 0, 'time')}: growing ${Math.round((fineGrowth(d) - 1) * 100)}% faster.`] : []),
    ],
    buttons: [
      ...(chapterWaiting(d) !== null ? [button(`tell:${d.uid}`, `${d.name} has something to tell you`)] : []),
      button(`teach:${d.uid}`, `Teach ${d.name}`, '', !teachWhy),
      button(`time:${d.uid}`, 'Spend the afternoon together', timeWhy ?? '', !timeWhy),
      ...(nurtureItems(s).length ? [button(`gifts:${d.uid}:0`, 'Give them something', d.giftDate && lineageGiftBlocker(s, d.uid, nurtureItems(s)[0], Date.now()) ? 'They have had a gift from you today' : 'Once a day')] : []),
      ...(!d.prepared && d.realm < s.player.realm ? [button(`prepare:${d.uid}`, `Prepare their breakthrough for ${stones(prepareCost(d))}`, prepareWhy ?? `It lands finer: closer to you, and ${Math.round(FINE_GROWTH * 100)}% quicker to grow after`, !prepareWhy)] : []),
      ...(sideWhy ? [] : [button(`side:${d.uid}:${atSide ? 'off' : 'on'}`, atSide ? 'Send back from your side' : 'Bring to your fights', atSide ? 'At your side now' : '')]),
      ...(s.player.realm >= DUTY_REALM ? [button(`duties:${d.uid}`, 'A standing duty', duty ? dutyName(duty) : '')] : []),
      button(`more:${d.uid}`, `More about ${d.name}`),
      button('home', 'Back'),
    ],
  };
}

function giftsPage(g: Game, d: PersonalDiscipleState, n: number): Page {
  const s = g.state;
  const all = nurtureItems(s);
  if (!all.length) return pupilPage(g, d);
  const { rows, at, more } = turn(all, n, (p) => `gifts:${d.uid}:${p}`);
  const why = lineageGiftBlocker(s, d.uid, rows[0], Date.now());
  return {
    title: `Something for ${d.name}`, sub: '', text: [], notes: [why ?? 'A pill, a Dao catalyst or a scroll, once a day. It helps them on, and they will remember it.'],
    buttons: [...rows.map((id) => button(`offer:${d.uid}:${at}:${id}`, `${itemName(id)} (${amount(s.bank[id])})`)), ...more, button(`pupil:${d.uid}`, 'Back')],
  };
}

function offerPage(g: Game, d: PersonalDiscipleState, item: string, n: number): Page {
  const s = g.state;
  if (!nurtureItems(s).includes(item)) return giftsPage(g, d, n);
  const why = lineageGiftBlocker(s, d.uid, item, Date.now());
  return {
    title: `Give ${d.name} ${itemName(item)}?`, sub: '', text: [plain(ITEMS[item].description)],
    notes: [why ?? `You have ${amount(s.bank[item])}. One is given, and gone.`, ...(!why && removalHoldsUp(s, item, 1) ? ['Your queue is counting on this one: give it and a queued craft waits.'] : [])],
    buttons: [button(`gifts:${d.uid}:${n}`, 'Keep it'), button(`hand:${d.uid}:${item}`, 'Give it', '', !why)],
  };
}

function dutiesPage(g: Game, d: PersonalDiscipleState): Page {
  const s = g.state;
  if (s.player.realm < DUTY_REALM) return pupilPage(g, d);
  const mine = dutyOf(s, d.uid);
  const other = s.player.duty && !mine ? s.lineage.disciples.find((x) => x.uid === s.player.duty?.uid) : undefined;
  const row = (kind: 'ward' | 'gather'): Button => {
    const on = mine === kind;
    const why = dutyBlocker(s, d.uid, kind);
    const does = kind === 'ward' ? `Your sect’s gate holds ${pct(WARD_SHARE)} harder` : `${GATHER_HAULS} hauls of the finest herbs you could gather here, each day`;
    return button(`duty:${d.uid}:${kind}:${on ? 'off' : 'on'}`, on ? `Stop: ${dutyName(kind).toLowerCase()}` : dutyName(kind), why ?? does, on || !why);
  };
  return {
    title: `A duty for ${d.name}`, sub: 'One disciple can take a standing duty', text: [],
    notes: other && s.player.duty ? [`${other.name} has one now: ${dutyName(s.player.duty.kind).toLowerCase()}. It would pass to ${d.name}.`] : [],
    buttons: [row('ward'), row('gather'), button(`pupil:${d.uid}`, 'Back')],
  };
}

// ---- Their story

/** The chapter waiting. The last one asks them to choose, and the choice is remembered. */
function tellPage(g: Game, d: PersonalDiscipleState): Page {
  const s = g.state;
  const chapter = chapterWaiting(d);
  if (chapter === null) return pupilPage(g, d);
  const bg = discipleBackground(d);
  return {
    title: `${d.name}: ${bg.title}`, sub: `Chapter ${chapter + 1} of ${bg.chapters.length}`, text: [fillDisciple(s, d, bg.chapters[chapter])], notes: [],
    buttons: chapter === 3 ? [...bg.choices.map((c) => button(`choose:${d.uid}:${c.id}`, fillDisciple(s, d, c.label))), button(`pupil:${d.uid}`, 'Think on it first')] : [button(`heard:${d.uid}:${chapter}`, 'Continue')],
  };
}

/** What they have told already, a chapter at a time. */
function storyPage(g: Game, d: PersonalDiscipleState, n: number): Page {
  const s = g.state;
  if (!d.read) return morePage(g, d);
  const bg = discipleBackground(d);
  const at = Math.min(n, d.read - 1);
  const chosen = at === 3 ? bg.choices.find((c) => c.id === d.choice)?.result : undefined;
  return {
    title: bg.title, sub: `${d.name}, chapter ${at + 1} of ${bg.chapters.length}`, text: [bg.chapters[at], ...(chosen ? [chosen] : [])].map((t) => fillDisciple(s, d, t)), notes: [],
    buttons: [...(at + 1 < d.read ? [button(`story:${d.uid}:${at + 1}`, 'The next chapter')] : []), button(`more:${d.uid}`, 'Back')],
  };
}

function morePage(g: Game, d: PersonalDiscipleState): Page {
  const s = g.state;
  const held = isHeld(s, discipleKey(d.uid));
  // Once it means something: they have broken through under you, or there is a sect for them to join.
  const sect = s.ownSect.founded || d.realm >= GRADUATE_MIN_REALM;
  const why = sect ? graduateBlocker(s, d.uid) : null;
  return {
    title: d.name, sub: '', text: [], notes: held ? ['Held back from orders to all your disciples, such as the Gathering.'] : [],
    buttons: [
      ...(d.read ? [button(`story:${d.uid}:0`, `Their story: ${discipleBackground(d).title}`, `${d.read} of ${discipleBackground(d).chapters.length} chapters told`)] : []),
      button(`hold:${d.uid}:${held ? 'off' : 'on'}`, held ? 'Stop holding them back' : 'Hold them back', 'From orders to all your disciples'),
      ...(sect ? [button(`graduate:${d.uid}`, s.ownSect.founded ? `Send to ${s.ownSect.name}` : 'Send to a sect of your own', why ?? '', !why)] : []),
      button(`away:${d.uid}`, 'Send away'),
      button(`pupil:${d.uid}`, 'Back'),
    ],
  };
}

function graduatePage(g: Game, d: PersonalDiscipleState): Page {
  const s = g.state;
  if (graduateBlocker(s, d.uid)) return morePage(g, d);
  return {
    title: `Send ${d.name} to ${s.ownSect.name}?`, sub: '', text: ['They join it as one of its disciples, loyal and as far along as you taught them, and their place at your side opens for someone new.'],
    notes: [], buttons: [button(`more:${d.uid}`, 'Keep them here'), button(`join:${d.uid}`, 'Send them to the sect')],
  };
}

const awayPage = (d: PersonalDiscipleState): Page => ({
  title: `Send ${d.name} away?`, sub: '', text: ['They will not come back. All you taught them goes with them.'],
  notes: ['It costs you karma, and those who know you hear of it as a bond broken.'], buttons: [button(`more:${d.uid}`, 'Keep them'), button(`dismiss:${d.uid}`, 'Send them away')],
});

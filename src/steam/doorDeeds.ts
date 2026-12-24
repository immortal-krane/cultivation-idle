// What they have begun: what they are doing now, what comes next, and whatever waits for them or was asked of them. The
// website's Overview (ui/pages/OverviewPage.tsx), its queue (ui/ActivityQueue.tsx), Opportunities, the Almanac's daily tasks
// and Achievements, as pages. The first page holds only what is begun or waiting; the rest is a press deeper. What counts,
// what is paid and what can start are the engine's, and every press is one of those pages' buttons.
//
// A thing that is finished elsewhere (at an elder, at a guard) says where, and is not finished here. A button's id is what it
// does and what it is about, parted by colons. A place in the queue moves under a page left open, so a job's button also
// carries how long the queue was and which job stood there: "out:<place>:<jobs in the queue>:<the job>".
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS, COUNTS_LABEL, type AchievementDef } from '../data/achievements';
import { MONSTERS } from '../data/combat';
import { DAILY_TASKS } from '../data/daily';
import { DUNGEON_BY_ID } from '../data/dungeons';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { OPPORTUNITY_BY_ID, OPPORTUNITY_EXPIRE_MS, type Choice } from '../data/opportunities';
import { SETTLEMENT_BY_ID } from '../data/settlements';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState, MissionState, OpportunityInstance, QueueJob } from '../engine/state';
import { achievementProgress } from '../engine/systems/achievements';
import { IDLE_ACTIVITIES, idleBlocker, jobEstimate, jobName, jobProgress, queuePaused, queueRoom, queueRunning, queueWaiting } from '../engine/systems/activityQueue';
import { goalMaker, heldAfterQueue, queueShortages } from '../engine/systems/batchPlan';
import { usableSources } from '../engine/systems/codex';
import { meditationRate } from '../engine/systems/cultivation';
import { nextGoal, type Goal } from '../engine/systems/goals';
import { heirloomOffer } from '../engine/systems/lifeEchoes';
import { travelDaysLeft } from '../engine/systems/map';
import { maskShut } from '../engine/systems/maskFace';
import { deedOfKarma, deedOutlookLine } from '../engine/systems/natures';
import { canAfford, choiceCost, describeCheck, fillText } from '../engine/systems/opportunities';
import { echoOrigin } from '../engine/systems/pastLifeDeeds';
import { isTravelling, regionName } from '../engine/systems/place';
import { goalHave } from '../engine/systems/presets';
import { queueOutlook } from '../engine/systems/queueOutlook';
import { heroBlocker, renown } from '../engine/systems/renown';
import { currentTerm, inSeclusion, seclusionProgress } from '../engine/systems/seclusion';
import { awaitingAcceptance, currentSect, missionLocked, missionProgress } from '../engine/systems/sect';
import { dailyRewardText, dailyTaskProgress } from '../engine/systems/time';
import { isUnlocked } from '../engine/systems/tutorial';
import { deliverBlocker, requestProgress, requestsHeld, rumourDaysLeft, rumoursHeld, rumourText } from '../engine/systems/wilds';
import { worthDoing } from '../engine/systems/worthDoing';
import { activityLabel, attention } from '../ui/attention';
import { about, duration, fmt, fmtInt } from '../ui/format';
import { missionLabel } from '../ui/missionWords';
import { chancePct } from '../ui/oddsText';
import { keepsakes } from './doorTask';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

/** Jobs to a page of the queue: the presses that stop, rest and carry on stand under them. */
const JOBS = 6;
const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
/** Days of the world, with the time they take: a day is four minutes long. */
const days = (n: number): string => `${n === 1 ? 'a day' : `${n} days`} of the world (${about(n * DAY_REAL_SEC)})`;
const lower = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1);
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const many = (n: number, one: string, more: string): string => `${n} ${n === 1 ? one : more}`;
const back = button('home', 'Back');

export function deedsHome(g: Game): Page {
  const s = g.state;
  const page: Page = { title: 'What you have begun', sub: '', text: [], notes: [], buttons: [] };
  if (!isUnlocked(s, 'overview')) {
    page.notes.push(`${UNLOCK_BY_KEY.overview.requirement} before you can look back over what you have begun.`);
    return page;
  }
  const goal = nextGoal(g);
  const waits = waiting(g);
  const letters = inbox(s).length;
  const asked = requestsHeld(s).length + (renown(s).hero ? 1 : 0);
  const rumours = rumoursHeld(s);
  const missions = board(s);
  const done = missions.filter((m) => missionProgress(s, m).done).length;
  const tasks = s.daily.tasks.filter((t) => !t.claimed).length;
  const claims = claimable(s);
  page.text.push(doingNow(g), ahead(goal));
  page.buttons.push(
    ...(s.action ? [] : [button('sit', 'Sit down and meditate')]),
    ...(waits.length ? [button('waits', `Waiting for you (${waits.length})`, waits[0].text)] : []),
    ...(letters ? [button('letters', `Opportunities (${letters})`, 'They wait for your answer, and fade')] : []),
    ...(asked ? [button('asked', `What you were asked to do (${asked})`, askedShort(s))] : []),
    ...(rumours.length ? [button('rumours', `Rumours you follow (${rumours.length})`, [...new Set(rumours.map((r) => regionName(r.regionId)))].join(', '))] : []),
    ...(missions.length ? [button('missions', `Your sect’s missions (${missions.length})`, done ? `${done} done, to be claimed from an elder` : 'None is done yet')] : []),
    ...(tasks ? [button('daily', 'Today’s tasks', claims ? `${claims} done, to be claimed` : `${tasks} still to do`)] : []),
    button('queue:0', 'What you do, and what comes after', s.activityQueue.length ? queueShort(s) : 'Nothing is queued'),
    button('next', 'Where to go next', s.goals.length ? many(s.goals.length, 'goal set', 'goals set') : ''),
    ...(isUnlocked(s, 'achievements') ? [button('marks', 'Deeds the heavens remember')] : []),
    ...(keepsakes(g).length ? [button('kept:0', `What you have kept (${keepsakes(g).length})`)] : []),
  );
  return page;
}

/** Keepsakes of what they did out in the world (tasks/types.ts, `keep`), a page at a time. */
function keptPage(g: Game, from: number): Page {
  const all = keepsakes(g);
  const start = from < all.length ? from - (from % LONG) : 0;
  return {
    title: 'What you have kept', sub: '', text: all.slice(start, start + LONG).map((k) => `${capital(k.name)}. ${k.from}.`), notes: [],
    buttons: [...(start + LONG < all.length ? [button(`kept:${start + LONG}`, 'More')] : []), ...(start ? [button(`kept:${start - LONG}`, 'Those before')] : []), back],
  };
}

export function deedsPress(g: Game, id: string): Came {
  const s = g.state;
  const [verb, ...rest] = id.split(':');
  const what = rest.join(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  if (!isUnlocked(s, 'overview')) return show(deedsHome(g));
  switch (verb) {
    case 'sit': return s.action ? show(deedsHome(g)) : pressed(() => g.meditate(), () => deedsHome(g));
    case 'waits': return show(waitsPage(g));
    case 'letters': return show(lettersPage(g));
    case 'asked': return show(askedPage(g));
    case 'rumours': return show(rumoursPage(g));
    case 'missions': return show(missionsPage(g));
    case 'daily': return show(dailyPage(g));
    case 'claim': {
      const got = g.claimAllDaily();
      return show(dailyPage(g), got ? plain(got) : '');
    }
    case 'next': return show(nextPage(g));
    case 'marks': return show(marksPage(g));
    case 'kept': return show(keptPage(g, whole(rest[0])));
    case 'kind': return show(kindPage(g, rest[0] ?? '', whole(rest[1])));
    case 'queue': return show(queuePage(g, whole(what)));
    case 'stop': return s.action ? pressed(() => g.stopAction(), () => queuePage(g, 0)) : show(queuePage(g, 0));
    case 'pause': return queueRunning(s) || queueWaiting(s) ? pressed(() => g.meditate(), () => queuePage(g, 0)) : show(queuePage(g, 0));
    case 'run': return queuePaused(s) ? pressed(() => g.runQueue(), () => queuePage(g, 0)) : show(queuePage(g, 0));
    case 'rest': return show(restPage(g));
    case 'idle': {
      const pick = restsOpen(s).find((a) => a.id === what);
      if (pick) g.setIdleActivity(pick.id);
      return show(pick ? queuePage(g, 0) : restPage(g));
    }
    case 'mission': return show(missionPage(g, whole(what)));
    case 'enqueue': return enqueue(g, whole(rest[0]), rest[1] ?? '');
    case 'forget': return show(forgetPage(g, whole(what)) ?? rumoursPage(g));
    case 'lose':
      if (rumoursHeld(s).some((r) => String(r.id) === what)) g.dropRumour(Number(what));
      return show(rumoursPage(g));
    case 'goal': return show(goalPage(g, what) ?? nextPage(g));
    case 'untrack': {
      const at = s.goals.findIndex((x) => x.itemId === what);
      if (at >= 0) g.removeGoal(at);
      return show(nextPage(g));
    }
    case 'letter': case 'pass': case 'let': case 'choose': return letterPress(g, verb, rest);
    case 'job': case 'first': case 'sooner': case 'later': case 'ask': case 'out': return jobPress(g, verb, what);
  }
  return show(deedsHome(g));
}

/** A whole number out of a button's id. Anything else is nought. */
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : 0);
/** The part of a list on this page, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string, long = LONG): { rows: T[]; at: number; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / long) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * long, (at + 1) * long), at, more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

// ---- What they do now, and what waits

/** The next step, and how long it takes. A life near its end is said as the engine says it: a warning, not a step. */
const ahead = (goal: Goal): string => (goal.kind === 'lifespan' ? plain(goal.text) : `Next: ${plain(goal.text)}${goal.etaSec ? `, ${about(goal.etaSec)}` : ''}.`);

function doingNow(g: Game): string {
  const s = g.state;
  const said = [`${plain(activityLabel(s))}${s.action?.type === 'meditate' ? `, ${fmt(meditationRate(s, g.mods()).perSec, 2)} qi a second` : ''}.`];
  if (inSeclusion(s)) said.push(`You are sealed in: ${currentTerm(s)?.name ?? 'seclusion'}. The door opens in ${duration(seclusionProgress(s).realSecLeft)}.`);
  if (isTravelling(s) && s.map.travellingTo) said.push(`You are on the road to ${regionName(s.map.travellingTo)}, ${days(travelDaysLeft(s))} still to walk.`);
  return said.join(' ');
}

/** What waits on a page they already have, worst lost first, as the Overview ranks it, and where on Steam it is seen to. */
function waiting(g: Game): { text: string; where: string }[] {
  const s = g.state;
  const { wants } = attention(g, wallClock());
  const out: { text: string; where: string }[] = [];
  const add = (on: boolean, page: string, text: string, where: string) => {
    if (on && isUnlocked(s, page)) out.push({ text, where });
  };
  add(s.invasion.active !== null && s.action?.type !== 'invasion', 'combat', 'A town is besieged, and nobody holds its gate', 'Ask a guard of any town what threatens it.');
  add(wants.martial, 'martial', 'A challenge or a bout waits on the martial stage', 'It is among your own pages, under the martial stage.');
  add(wants.companions, 'companions', 'Someone you know has asked something of you', 'It is among your own pages, under those who walk with you.');
  add(wants.lineage, 'lineage', 'Your master or a disciple has something for you', 'It is among your own pages, under masters and disciples.');
  add(wants.eggs, 'skill:beastTaming', 'An egg waits, and an incubator stands empty', 'It is set to hatch at your beast yard.');
  add(wants.meridians, 'meridians', 'A Heavenly Gate is ready to be breached', 'It is among your own pages, under seclusion and meridians.');
  return out;
}
function waitsPage(g: Game): Page {
  const all = waiting(g);
  return { title: 'Waiting for you', sub: '', text: all.length ? all.map((w) => `${w.text}. ${w.where}`) : ['Nothing is waiting for you now.'], notes: [], buttons: [back] };
}

// ---- Opportunities, waiting for an answer

const inbox = (s: GameState): OpportunityInstance[] =>
  isUnlocked(s, 'opportunities') ? s.opportunities.inbox.filter((o) => OPPORTUNITY_BY_ID[o.id]).sort((a, b) => a.foundAt - b.foundAt).slice(0, LONG) : [];
const fades = (o: OpportunityInstance): string =>
  OPPORTUNITY_BY_ID[o.id].carried ? 'It waits for you' : `Fades in ${duration((o.foundAt + OPPORTUNITY_EXPIRE_MS - wallClock()) / 1000)}`;

function lettersPage(g: Game): Page {
  const all = inbox(g.state);
  return {
    title: 'Opportunities', sub: '', text: all.length ? [] : ['None is waiting. They find you while you meditate, temper, gather or fight.'], notes: [],
    buttons: [...all.map((o) => button(`letter:${o.uid}`, plain(fillText(o, OPPORTUNITY_BY_ID[o.id].title)), fades(o))), back],
  };
}

function letterPress(g: Game, verb: string, [uid = '', ...rest]: string[]): Came {
  const inst = inbox(g.state).find((o) => String(o.uid) === uid);
  if (!inst) return came({ page: lettersPage(g) });
  if (verb === 'pass') return came({ page: passPage(inst) });
  if (verb === 'let') {
    g.dismissOpportunity(inst.uid);
    return came({ page: lettersPage(g) });
  }
  if (verb === 'choose') {
    const r = g.resolveOpportunity(inst.uid, rest.join(':'));
    if (r) return came({ toast: [`<b>${plain(r.title)}</b>`, plain(r.text), ...(r.gained.length ? [r.gained.map(plain).join(', ')] : [])].join('\n'), page: lettersPage(g) });
  }
  return came({ page: letterPage(g, inst) });
}

function letterPage(g: Game, inst: OpportunityInstance): Page {
  const s = g.state;
  const def = OPPORTUNITY_BY_ID[inst.id];
  const echo = inst.echo === undefined ? undefined : s.legacy.echoes.find((e) => e.uid === inst.echo);
  const heirloom = def.echo === 'heirloom' && echo && !echo.met ? heirloomOffer(s, echo) : null;
  return {
    title: plain(fillText(inst, def.title)), sub: fades(inst), text: [plain(fillText(inst, def.text))],
    notes: [...(echo ? [echoOrigin(s, echo)] : []), ...(heirloom ? [`It comes back as ${itemName(heirloom.itemId)}. Leave it, and it rests for good.`] : [])],
    // The engine takes the first answer of a name, so a second of the same name would only say one thing and do another.
    buttons: [...def.choices.filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i).map((c) => choiceButton(g, inst, c)), button(`pass:${inst.uid}`, 'Let it pass'), button('letters', 'Back')],
  };
}

/** One answer: what it costs, what it is tried against and the odds, who would mind it, and why not. */
function choiceButton(g: Game, inst: OpportunityInstance, c: Choice): Button {
  const cost = choiceCost(c, inst.realm);
  const afford = canAfford(g, c, inst.realm);
  const check = c.check ? describeCheck(g, c.check, inst) : null;
  const deed = deedOfKarma(c.success?.karma);
  const heard = deed ? deedOutlookLine(g.state, deed) : null;
  const paid = [...(cost.stones ? [stones(cost.stones)] : []), ...cost.items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`), ...(cost.hpPct ? [`${Math.round(cost.hpPct * 100)}% vitality`] : [])];
  const under = [
    ...(paid.length ? [`Cost: ${paid.join(', ')}.`] : []),
    check ? `${check.label}${check.odds !== null ? `, ${chancePct(check.odds)} to succeed` : ''}${check.met === false ? ', not met (will fail)' : ''}.` : 'No risk.',
    ...(heard ? [heard] : []), ...(afford.ok ? [] : [afford.reason ?? '']),
  ];
  return button(`choose:${inst.uid}:${c.id}`, plain(fillText(inst, c.label)), plain(under.join(' ')), afford.ok);
}

const passPage = (inst: OpportunityInstance): Page => ({
  title: 'Let it pass', sub: plain(fillText(inst, OPPORTUNITY_BY_ID[inst.id].title)), text: ['You gain nothing from it, and it may not come again.'], notes: [],
  buttons: [button(`letter:${inst.uid}`, 'Not yet'), button(`let:${inst.uid}`, 'Let it pass')],
});

// ---- What towns asked, and what the teahouses said

const askedShort = (s: GameState): string => {
  const ready = requestsHeld(s).filter((r) => requestProgress(s, r) >= r.qty).length + (renown(s).hero && !heroBlocker(s) ? 1 : 0);
  return ready ? `${ready} ready to be handed in` : 'Still to do';
};
function askedPage(g: Game): Page {
  const s = g.state;
  const h = renown(s).hero;
  const held = requestsHeld(s).map((r) => {
    const town = SETTLEMENT_BY_ID[r.townId]?.name ?? 'the town';
    // A cull and a grudge are paid the moment the last one falls, wherever they stand; a delivery is put in a guard's hands.
    const where = r.kind === 'deliver' ? `Bring it to a guard in ${town}.${deliverBlocker(s, r) ? '' : ' You can hand it over now.'}` : `Hunt them in ${regionName(r.regionId)}. The pay comes when the last one falls.`;
    return `${plain(r.text)} ${requestProgress(s, r)} of ${r.qty} ${r.kind === 'deliver' ? (ITEMS[r.target]?.name ?? '') : (MONSTERS[r.target]?.name ?? '')}, for ${stones(r.pay)}. ${where}`;
  });
  const hero = h ? [`${regionName(h.regionId)} asked a hero to put down ${h.qty} ${MONSTERS[h.monsterId]?.name ?? ''}. ${heroBlocker(s) ?? 'It is done.'} Hand it in to a guard, who asks after your name.`] : [];
  return { title: 'What you were asked to do', sub: '', text: held.length || h ? [...held, ...hero] : ['Nobody waits on you now.'], notes: held.length ? ['A guard’s board is also where a request is given up.'] : [], buttons: [back] };
}

function rumoursPage(g: Game): Page {
  const s = g.state;
  const all = rumoursHeld(s).slice(0, LONG);
  return {
    title: 'Rumours you follow', sub: '',
    text: all.length ? all.map((r) => `${plain(rumourText(r))} Go to ${regionName(r.regionId)} and see. It goes stale in ${days(rumourDaysLeft(s, r))}.`) : ['You follow none. Listen to the talk in a teahouse.'],
    notes: [], buttons: [...all.map((r) => button(`forget:${r.id}`, `Let go of the one about ${regionName(r.regionId)}`)), back],
  };
}
function forgetPage(g: Game, id: number): Page | null {
  const r = rumoursHeld(g.state).find((x) => x.id === id);
  if (!r) return null;
  return { title: 'Let a rumour go', sub: regionName(r.regionId), text: [plain(rumourText(r)), 'You will not find out if it was true.'], notes: [], buttons: [button('rumours', 'Keep it'), button(`lose:${r.id}`, 'Let it go')] };
}

// ---- Their sect's missions: seen and queued here, claimed from an elder

/** The missions under way: not one still waiting to be taken on, and none while a mask belongs to no sect. */
const board = (s: GameState): MissionState[] => (currentSect(s) && isUnlocked(s, 'sect') && !maskShut(s, 'sect') ? s.sect.missions.filter((m) => !awaitingAcceptance(m)) : []);
const missionAt = (s: GameState, m: MissionState): string => {
  const at = missionProgress(s, m);
  return at.done ? 'Done' : `${amount(at.value)} of ${amount(m.qty)}`;
};
function elders(s: GameState): string {
  const sect = currentSect(s)!;
  const land = Object.keys(REGION_MAP_BY_ID).find((r) => REGION_MAP_BY_ID[r].heldBy === sect.id);
  return `an elder of the ${sect.name}${land ? ` in ${regionName(land)}` : ''}`;
}

function missionsPage(g: Game): Page {
  const s = g.state;
  const all = board(s).slice(0, LONG);
  return {
    title: 'Your sect’s missions', sub: currentSect(s)?.name ?? '', text: all.length ? [`They are claimed from ${elders(s)}.`] : ['You have none under way.'], notes: [],
    buttons: [...all.map((m) => button(`mission:${m.uid}`, missionLabel(m), missionAt(s, m))), back],
  };
}

/** What the queue would do for a mission, as the Sects page says it, or empty when it can do nothing for it. */
function missionWork(g: Game, uid: number): string {
  const job = g.missionJob(uid);
  if (!job) return '';
  if (job.kind === 'fight') return many(job.qty, 'kill', 'kills');
  if (job.kind === 'dungeon') return `${many(job.qty, 'run', 'runs')} of the ${DUNGEON_BY_ID[job.dungeonId]?.name ?? 'dungeon'}`;
  return `work to make ${job.make} ${ITEMS[SKILL_ACTIONS[job.actionId].outputs[0].itemId].name}`;
}

function missionPage(g: Game, uid: number): Page {
  const s = g.state;
  const m = board(s).find((x) => x.uid === uid);
  if (!m) return missionsPage(g);
  const done = missionProgress(s, m).done;
  const work = missionWork(g, uid);
  const locked = missionLocked(s, m);
  const full = queueRoom(s) <= 0;
  return {
    title: missionLabel(m), sub: missionAt(s, m), text: [done ? `It is done. Claim it from ${elders(s)}.` : `When it is done, claim it from ${elders(s)}.`],
    notes: [`It pays ${fmtInt(m.contribution)} contribution and ${stones(m.stones)}.`, ...(m.perilous && m.deadline ? [`A perilous mission: ${duration((m.deadline - wallClock()) / 1000)} left to do it.`] : []), ...(locked ? [locked] : [])],
    buttons: [...(work ? [button(`enqueue:${uid}:${s.activityQueue.length}`, 'Put it on your queue', full ? 'The queue is full' : capital(work), !full)] : []), button('missions', 'Back')],
  };
}

/** `jobs`: how long the queue was when the button was drawn, so that one press queues it once. */
function enqueue(g: Game, uid: number, jobs: string): Came {
  const s = g.state;
  const work = board(s).some((m) => m.uid === uid) ? missionWork(g, uid) : '';
  if (!work || queueRoom(s) <= 0 || String(s.activityQueue.length) !== jobs) return came({ page: missionPage(g, uid) });
  const toast = g.queueMission(uid) ? `Queued ${work}.` : 'That did not fit in the queue.';
  return came({ toast, page: missionPage(g, uid) });
}

// ---- The day's tasks

const claimable = (s: GameState): number => s.daily.tasks.filter((t, i) => !t.claimed && dailyTaskProgress(s, i).done).length;
function dailyPage(g: Game): Page {
  const s = g.state;
  const n = claimable(s);
  return {
    title: 'Today’s tasks', sub: '',
    text: s.daily.tasks.map((t, i) => {
      const def = DAILY_TASKS.find((d) => d.id === t.id)!;
      const at = dailyTaskProgress(s, i);
      return `${def.name}: ${def.description(at.target)} ${t.claimed ? 'Claimed.' : at.done ? 'Done.' : `${amount(at.value)} so far.`}`;
    }),
    notes: [`Each pays ${plain(dailyRewardText(s, 1)).replace(/×/g, '')}. What is done and not claimed is paid as the day turns.`],
    buttons: [...(n ? [button('claim', n === 1 ? 'Claim the one that is done' : `Claim the ${n} that are done`)] : []), back],
  };
}

// ---- Where to go next, and the goals they set

function nextPage(g: Game): Page {
  const s = g.state;
  const goal = nextGoal(g);
  const mission = worthDoing(g, wallClock()).find((w) => w.missionUid !== undefined && board(s).some((m) => m.uid === w.missionUid));
  return {
    title: 'Where to go next', sub: '', text: [ahead(goal)],
    notes: goal.then ? [`${goal.then.name} opens next: ${lower(goal.then.requirement)}.`] : [],
    buttons: [
      ...(mission ? [button(`mission:${mission.missionUid}`, 'A sect mission your queue could do')] : []),
      ...s.goals.slice(0, LONG).map((x) => button(`goal:${x.itemId}`, `${amount(x.qty)} ${itemName(x.itemId)}`, goalHave(s, x.itemId) >= x.qty ? 'Reached' : `You hold ${amount(goalHave(s, x.itemId))}`)),
      back,
    ],
  };
}

function goalPage(g: Game, itemId: string): Page | null {
  const s = g.state;
  const goal = s.goals.find((x) => x.itemId === itemId);
  if (!goal) return null;
  const have = goalHave(s, itemId);
  const left = goal.qty - have;
  const maker = left > 0 ? goalMaker(s, itemId, left) : null;
  const from = usableSources(s, itemId).filter((x) => x.ok).slice(0, 3).map((x) => plain(x.text));
  const how = left <= 0 ? 'You have reached it.' : maker && heldAfterQueue(s, itemId) >= goal.qty ? 'The queue makes the rest.' : maker ? `You can make the last ${amount(left)}: ${SKILL_ACTIONS[maker.id].name}, by ${SKILLS[maker.skill].name}.` : '';
  return {
    title: itemName(itemId), sub: `${amount(have)} of ${amount(goal.qty)}`, text: how ? [how] : [], notes: left > 0 && from.length ? [`Found: ${from.join('; ')}.`] : [],
    buttons: [button(`untrack:${itemId}`, 'Stop counting this goal', 'You keep what you hold'), button('next', 'Back')],
  };
}

// ---- The queue

/** Which job a button was about: its kind, its subject and how many. */
function tag(j: QueueJob): string {
  if (j.kind === 'craft') return `craft.${j.actionId}.${j.qty}`;
  if (j.kind === 'fight') return `fight.${j.monsterId}.${j.qty}`;
  if (j.kind === 'dungeon') return `dungeon.${j.dungeonId}.${j.qty}${j.chaos ? '.chaos' : ''}`;
  return `timed.${j.activity}.${j.daoId ?? ''}.${j.sec}`;
}
const jobId = (s: GameState, i: number): string => `${i}:${s.activityQueue.length}:${tag(s.activityQueue[i])}`;
/** The job a button was about if it still stands where it stood, or null: the queue has moved on since the page was drawn. */
function jobAt(s: GameState, id: string): number | null {
  const i = whole(id.split(':')[0]);
  return i < s.activityQueue.length && jobId(s, i) === id ? i : null;
}

const queueShort = (s: GameState): string =>
  queueRunning(s) ? `${jobName(s.activityQueue[0])} is under way${s.activityQueue.length > 1 ? `, then ${s.activityQueue.length - 1} more` : ''}`
    : queueWaiting(s) ? `${many(s.activityQueue.length, 'job', 'jobs')}, and none can start now` : `Paused: ${many(s.activityQueue.length, 'job', 'jobs')}`;

/** How long the queue runs and what ends it, in the website's words (ui/ActivityQueue.tsx, Outlook). */
function outlook(g: Game): string {
  const o = queueOutlook(g);
  if (!o) return 'Nothing is queued.';
  const { stop } = o;
  const soon = !!stop.sec && stop.sec > 0;
  const at = about(stop.sec ?? 0);
  if (stop.kind === 'done') return `It is done ${soon ? `in ${at}` : 'now'}, then: ${lower(o.after)}.`;
  if (stop.kind === 'runsOut') return soon ? `It runs for ${at}, then ${stop.text}.` : `${capital(stop.text)} now.`;
  if (stop.kind === 'open' || !o.paused) return `${soon ? `In ${at}: ` : ''}${stop.text}.`;
  return 'It is paused. Nothing in it runs until you carry on with it.';
}

/** What they may do when nothing is queued: each as its page opens, as the website offers them. */
const restsOpen = (s: GameState) => IDLE_ACTIVITIES.filter((a) => a.id === 'meditate' || isUnlocked(s, a.id === 'nurtureSoul' ? 'soul' : 'physique'));
const restName = (s: GameState): string => (IDLE_ACTIVITIES.find((a) => a.id === (s.idleActivity ?? 'meditate')) ?? IDLE_ACTIVITIES[0]).name;

function queuePage(g: Game, n: number): Page {
  const s = g.state;
  const q = s.activityQueue;
  const { rows, at, more } = turn(q, n, (p) => `queue:${p}`, JOBS);
  const running = queueRunning(s);
  return {
    title: 'What you do, and what comes after', sub: q.length ? many(q.length, 'job queued', 'jobs queued') : '', text: [doingNow(g), outlook(g)],
    notes: !q.length && board(s).some((m) => missionWork(g, m.uid)) ? ['A sect mission can be put on the queue, from its own page.'] : [],
    buttons: [
      ...rows.map((j, i) => {
        const place = at * JOBS + i;
        return button(`job:${jobId(s, place)}`, `${place + 1}. ${jobName(j)}`, `${place === 0 && running ? 'Under way. ' : ''}${jobProgress(j)}${j.waiting ? `. Waits: ${j.waiting}` : ''}`);
      }),
      ...more,
      ...(queuePaused(s) ? [button('run', 'Carry on with the queue', 'What you are doing now stops', !inSeclusion(s) && !isTravelling(s))] : []),
      ...(running || queueWaiting(s) ? [button('pause', 'Pause the queue, and meditate')] : []),
      ...(s.action ? [button('stop', 'Stop what you are doing', 'You sit idle until you begin something')] : [button('sit', 'Sit down and meditate')]),
      ...(restsOpen(s).length > 1 ? [button('rest', 'When nothing is queued', restName(s))] : []),
      back,
    ],
  };
}

function restPage(g: Game): Page {
  const s = g.state;
  const now = s.idleActivity ?? 'meditate';
  return {
    title: 'When nothing is queued', sub: `Now: ${restName(s)}`, text: ['What you turn to when the queue is done, or while all of it waits.'], notes: [],
    buttons: [...restsOpen(s).map((a) => button(`idle:${a.id}`, a.name, a.id === now ? 'You do this now' : (idleBlocker(g, a.id) ?? ''), a.id !== now)), button('queue:0', 'Back')],
  };
}

function jobPage(g: Game, i: number): Page {
  const s = g.state;
  const j = s.activityQueue[i];
  const id = jobId(s, i);
  const last = s.activityQueue.length - 1;
  const { sec } = jobEstimate(g, j);
  const short = queueShortages(s)[i] ?? [];
  const running = queueRunning(s);
  const aside = running ? 'What is under way waits its turn' : '';
  return {
    title: jobName(j), sub: `${i + 1} of ${s.activityQueue.length}`, text: [`${capital(jobProgress(j))}.${sec ? ` It takes ${about(sec)} more.` : ''}`],
    notes: [...(j.waiting ? [`It waits: ${j.waiting}.`] : []), ...(short.length ? [`It runs short of ${short.map((x) => `${amount(x.qty)} ${ITEMS[x.itemId]?.name ?? x.itemId}`).join(' and ')}.`] : [])],
    buttons: [
      ...(i > 1 ? [button(`first:${id}`, 'Do it first', aside)] : []),
      ...(i > 0 ? [button(`sooner:${id}`, 'Do it sooner', i === 1 ? aside : '')] : []),
      ...(i < last ? [button(`later:${id}`, 'Do it later', i === 0 && running ? 'It waits its turn, and keeps what it has done' : '')] : []),
      button(`ask:${id}`, 'Take it off the queue'),
      button('queue:0', 'Back'),
    ],
  };
}

function jobPress(g: Game, verb: string, id: string): Came {
  const s = g.state;
  const i = jobAt(s, id);
  if (i === null) return came({ page: queuePage(g, 0) });
  const j = s.activityQueue[i];
  if (verb === 'ask') {
    return came({
      page: {
        title: 'Take it off the queue', sub: jobName(j), text: ['What it has made or won stays yours. The job itself is gone, and its count with it.'], notes: [`${capital(jobProgress(j))}.`],
        buttons: [button(`job:${id}`, 'Keep it'), button(`out:${id}`, 'Take it off')],
      },
    });
  }
  const to = verb === 'first' ? 0 : verb === 'sooner' ? i - 1 : verb === 'later' ? i + 1 : null;
  if (to !== null || verb === 'out') {
    const toast = chronicled(g, () => (to === null ? g.unqueue(i) : g.moveQueued(i, to)));
    return came({ toast: toast || (to === null ? `${jobName(j)} is off the queue.` : ''), page: queuePage(g, Math.floor((to ?? 0) / JOBS)) });
  }
  return came({ page: jobPage(g, i) });
}

// ---- Achievements: the engine grants each the moment it is earned, so there is nothing to claim

const share = (s: GameState, a: AchievementDef): string => {
  const at = achievementProgress(s, a);
  return `${at.target > 1 ? `${fmtInt(at.value)} of ${fmtInt(at.target)}` : 'Not yet'}${a.counts ? `, ${COUNTS_LABEL[a.counts]}` : ''}`;
};
const rowOf = (s: GameState, a: AchievementDef): string => `${a.name}: ${plain(a.description)} ${s.legacy.achievements[a.id] ? 'Earned.' : `${share(s, a)}. ${fmt(a.imprints)} Dao Imprints.`}`;

function marksPage(g: Game): Page {
  const s = g.state;
  if (!isUnlocked(s, 'achievements')) return deedsHome(g);
  const earned = ACHIEVEMENTS.filter((a) => s.legacy.achievements[a.id]);
  // The three they are nearest, by the share done (ui/pages/AchievementsPage.tsx).
  const near = ACHIEVEMENTS.filter((a) => !s.legacy.achievements[a.id])
    .map((a) => ({ a, at: achievementProgress(s, a) }))
    .filter(({ at }) => at.target > 0 && at.value > 0 && at.value < at.target)
    .sort((x, y) => y.at.value / y.at.target - x.at.value / x.at.target)
    .slice(0, 3);
  return {
    title: 'Deeds the heavens remember', sub: `${earned.length} of ${ACHIEVEMENTS.length} earned`, text: ['Each gives Dao Imprints once, as it is earned, and stays yours through every rebirth.'],
    notes: near.map(({ a }) => `Near: ${rowOf(s, a)}`),
    buttons: [
      ...ACHIEVEMENT_CATEGORIES.map((c) => {
        const all = ACHIEVEMENTS.filter((a) => a.category === c.id);
        return button(`kind:${c.id}:0`, c.name, `${all.filter((a) => s.legacy.achievements[a.id]).length} of ${all.length}`);
      }),
      back,
    ],
  };
}

function kindPage(g: Game, kind: string, n: number): Page {
  const s = g.state;
  const c = ACHIEVEMENT_CATEGORIES.find((x) => x.id === kind);
  if (!c || !isUnlocked(s, 'achievements')) return marksPage(g);
  // What is still to earn first: the list is read for what to do, not for what is done.
  const all = ACHIEVEMENTS.filter((a) => a.category === c.id).sort((a, b) => Number(!!s.legacy.achievements[a.id]) - Number(!!s.legacy.achievements[b.id]));
  const { rows, more } = turn(all, n, (p) => `kind:${c.id}:${p}`);
  return { title: c.name, sub: `${all.filter((a) => s.legacy.achievements[a.id]).length} of ${all.length} earned`, text: rows.map((a) => rowOf(s, a)), notes: [], buttons: [...more, button('marks', 'Back')] };
}

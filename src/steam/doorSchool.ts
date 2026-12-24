// A school's pages: its people one by one, the board of names, the shelf, the posts, the rack, and what the head of it does with
// whoever stays. The rules are schools/run.ts and the engine's; the words are the school's own (schools/types.ts).
//
// An id is "<school>.<who or what>", and "@<hour>" after it as a task's has: "willowStaffHall.posts@6.5". Besides its people a
// school has four things that are asked by name: board, shelf, posts, rack.
//
// A button's id is what it does and what it is about, parted by colons. A task's own buttons follow a ">" (doorTask.ts).
import { TECHNIQUES } from '../data/combat';
import { ITEMS } from '../data/items';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { bathBlocker, nextRoadRealm } from '../engine/systems/bodyRoad';
import { holds } from '../engine/systems/disciplines';
import { itemCount } from '../engine/systems/inventory';
import { choiceAt, hasRead, stepOf } from '../engine/systems/known';
import { hadLesson } from '../engine/systems/knownGain';
import { playerProgress } from '../engine/systems/rivals';
import { taskButtons, taskIn, taskUnder } from './doorTask';
import { button, came, chronicled, LONG, refused, type Button, type Came, type Near, type Page } from './page';
import { SCHOOL_BY_ID } from './schools/list';
import {
  allGrown, at, belongs, bookId, booksRead, bring, bringShut, dayAt, dayBout, dayOpen, foughtToday, grownOf, has, heard, howItWent, LESSONS, lessonShut, lessonsGiven, meet, nextRank, noteBout,
  passed, personOf, pupilOf, raise, rankOf, STANDING, standing, teach, today, undone, wantWords, wayOn, WAYS, type Bout,
} from './schools/run';
import type { Fighter, Pupil, School, SchoolPerson, Want, Way } from './schools/types';
import { TASK_BY_ID } from './tasks/list';
import { isDone } from './tasks/run';

const THINGS = { board: 'Read the board of names', shelf: 'Look along the shelf', posts: 'Stand at the posts', rack: 'Look at the staff rack' };
type Thing = keyof typeof THINGS;
const isThing = (x: string): x is Thing => Object.hasOwn(THINGS, x);
const quoted = (t: string): string => `“${t}”`;
const back = (label = 'Back'): Button => button('home', label);
const isWay = (w: string): w is Way => (WAYS as string[]).includes(w);
const whole = (t: string): number => (/^\d{1,3}$/.test(t) ? Number(t) : -1);

interface At { h: School; what: string; hour: string; p: SchoolPerson | undefined }
function find(id: string): At | null {
  const [name, hour = ''] = id.split('@');
  const cut = name.indexOf('.');
  const h = SCHOOL_BY_ID.get(name.slice(0, cut));
  const what = name.slice(cut + 1);
  const p = h && personOf(h, what);
  return h && (p || isThing(what)) ? { h, what, hour, p } : null;
}

export function schoolNear(g: Game, id: string): Near {
  const a = find(id);
  if (!a) return { line: '', under: '', key: false, done: false };
  const s = g.state;
  const away = refused(s, a.h.land);
  if (!a.p) return { line: THINGS[a.what as Thing], under: away, key: true, done: false };
  const n = standing(s, a.h, a.p);
  return { line: n ? `Speak with ${a.p.name}` : 'Speak with the stranger', under: away || (n ? STANDING[n] : ''), key: true, done: false };
}

export function schoolHome(g: Game, id: string): Came {
  const a = find(id);
  if (!a) return came({});
  const s = g.state;
  const away = refused(s, a.h.land);
  if (a.p) {
    if (away) return came({ says: quoted(a.p.lines[standing(s, a.h, a.p)]) });
    // The page first: the day somebody is met, they greet a stranger.
    const page = home(g, a);
    g.rememberPerson(at(a.h, a.p.id));
    return came({ page });
  }
  return came(away ? { says: away } : { page: home(g, a) });
}
const home = (g: Game, a: At): Page =>
  (a.p ? personPage(g, a.h, a.p) : a.what === 'board' ? boardPage(g, a.h) : a.what === 'shelf' ? shelfPage(g, a.h, 0) : a.what === 'posts' ? postsPage(g, a.h) : rackPage(g, a.h));

export function schoolPress(g: Game, id: string, pressed: string): Came {
  const a = find(id);
  if (!a) return came({});
  const s = g.state;
  const { h, p } = a;
  const why = refused(s, h.land);
  if (why) return came({ toast: why });
  const [verb, x = '', y = ''] = pressed.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (verb === 'task') return offers(s, a).includes(taskIn(pressed)) ? taskUnder(g, a.hour, pressed, back(p ? `Back to ${p.name}` : 'Back')) : show(home(g, a));
  if (a.what === 'shelf' && verb === 'shelf') return show(shelfPage(g, h, whole(x)));
  if (a.what === 'shelf' && verb === 'book') return show(bookPage(g, h, whole(x)));
  if (a.what === 'rack' && verb === 'take') return show(rackPage(g, h), rackShut(s, h) ? rackShut(s, h) : g.gainAt(rackName(s, h), { item: h.rack.item }).join('\n'));
  if (!p) return show(home(g, a));
  if (verb === 'bout') return show(boutPage(g, h, p));
  if (verb === 'fight' && isWay(x)) return fight(g, h, p, x);
  if (verb === 'soak' && p.bath) return show(personPage(g, h, p), bathBlocker(s) ?? chronicled(g, () => g.takeBath()));
  const pupil = pupilOf(h, p.id);
  if (pupil && verb === 'teach') return show(teachPage(g, h, p, pupil));
  if (pupil && verb === 'lesson') return lesson(g, h, p, pupil, x);
  if (p.id !== h.head || !belongs(s, h)) return show(personPage(g, h, p));
  if (verb === 'rank') return show(rankPage(g, h));
  if (verb === 'up') { const r = raise(g, h); return show(r ? { title: r.name, sub: h.name, text: [r.passed], notes: ['Your name is on the board.'], buttons: [button('rank', 'Ask what comes next'), back()] } : rankPage(g, h)); }
  if (verb === 'exam') return show(examPage(g, h));
  if (verb === 'examFight' && isWay(x)) return exam(g, h, x);
  if (verb === 'story') return show(storyPage(g, h, x ? whole(x) : -1));
  if (verb === 'again') return show(personPage(g, h, p), showAgain(g, h, x));
  if (verb === 'whole') return show(wholePage(g, h));
  if (verb === 'wholeFight' && isWay(x)) return wholeFight(g, h, x);
  if (verb === 'turned') return turned(g, h, x);
  if (verb === 'day') return show(dayPage(g, h));
  if (verb === 'dayFight' && isWay(x)) return dayFight(g, h, x, whole(y));
  if (verb === 'bring') return broughtPage(g, h, x);
  return show(personPage(g, h, p));
}

// ---- Somebody

/** What they would have done now: a task shows once what it waits for is done, so that nobody reads a list of shut doors. */
function offers(s: GameState, a: At): string[] {
  const all = a.p ? [...(a.p.offers ?? []), ...(a.p.id === a.h.head ? examTask(s, a.h) : [])] : a.what === 'posts' ? a.h.posts : [];
  return all.filter((id) => { const t = TASK_BY_ID.get(id); return !!t && (t.when?.done ?? []).every((b) => { const before = TASK_BY_ID.get(b); return before ? isDone(s, before) : stepOf(s, b) > 0; }); });
}
function examTask(s: GameState, h: School): string[] {
  const r = nextRank(s, h);
  return r && 'task' in r.exam && belongs(s, h) && !undone(s, h, r.wants).length && !passed(s, h, rankOf(s, h)) ? [r.exam.task] : [];
}

function personPage(g: Game, h: School, p: SchoolPerson): Page {
  const s = g.state;
  const n = standing(s, h, p);
  // A stranger is not told to speak with whoever they are speaking with.
  const more = n < p.standing.length ? undone(s, h, p.standing[n]).filter((w) => n > 0 || !('met' in w)) : [];
  const mine = p.id === h.head && belongs(s, h);
  const pupil = pupilOf(h, p.id);
  return {
    title: n ? p.name : 'A stranger', sub: n ? `${p.who} ${STANDING[n]}.` : p.who, text: [quoted(p.lines[n])],
    notes: [
      ...(more.length ? [`To be ${n + 1 === STANDING.length - 1 ? 'one of them' : STANDING[n + 1].toLowerCase()} here: ${more.map((w) => lower(wantWords(h, w))).join(', ')}.`] : []),
      ...(pupil && allGrown(s, h, pupil) ? [pupil.grown] : []),
    ],
    buttons: [
      ...taskButtons(g, offers(s, { h, p, what: p.id, hour: '' })),
      ...(mine ? headButtons(g, h) : []),
      ...(p.bout && belongs(s, h) ? [button('bout', 'Ask for a bout', foughtToday(s, h, p.id) ? 'You have stood against each other today' : '')] : []),
      ...(pupil && rankOf(s, h) === h.ranks.length && !allGrown(s, h, pupil) ? [button('teach', 'Give a lesson', lessonShut(s, h, pupil))] : []),
      ...(p.bath && nextRoadRealm(s)?.bath ? [button('soak', 'Take a medicinal bath', bathBlocker(s) ?? `Uses 1 ${ITEMS[nextRoadRealm(s)!.bath!].name}`, !bathBlocker(s))] : []),
    ],
  };
}
const lower = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1);

function headButtons(g: Game, h: School): Button[] {
  const s = g.state;
  const r = nextRank(s, h);
  const ready = r && !undone(s, h, r.wants).length;
  const lost = h.arts.filter((x) => isDone(s, TASK_BY_ID.get(x.task)!) && !s.player.learnedTechniques.includes(x.art) && s.player.realm >= (TECHNIQUES[x.art].realm ?? 0) && !holds(s, 'selfTaught'));
  const day = dayAt(s, h).fought < h.day.others.length || h.pupils.some((p) => !bringShut(s, h, p));
  return [
    ...(r ? [button('rank', `Ask about the next rank: ${r.name}`, ready ? (passed(s, h, rankOf(s, h)) ? 'He has something to write' : 'He is ready when you are') : '')] : []),
    ...(h.story.parts[heard(s, h)] || heard(s, h) ? [button('story', h.story.ask, h.story.parts[heard(s, h)] && !undone(s, h, h.story.parts[heard(s, h)].wants).length ? 'He might say more' : '')] : []),
    ...lost.map((x) => button(`again:${x.art}`, `Be shown ${TECHNIQUES[x.art].name} again`)),
    ...(rankOf(s, h) >= h.day.rank ? [button('day', `Ask about ${h.day.name}`, day ? '' : 'It is over for this year')] : []),
    ...(rankOf(s, h) === h.ranks.length && s.player.realm >= h.whole.realm ? [button('whole', 'Ask him to hold nothing back', foughtToday(s, h, 'whole') ? 'Not twice in a day' : '')] : []),
    ...(turnedOpen(s, h) ? [button('turned', h.turned.ask)] : []),
  ];
}

function showAgain(g: Game, h: School, art: string): string {
  const x = h.arts.find((a) => a.art === art);
  return x && isDone(g.state, TASK_BY_ID.get(x.task)!) ? g.gainAt(x.task, { art }).join('\n') : '';
}

// ---- Ranks

function rankPage(g: Game, h: School): Page {
  const s = g.state;
  const n = rankOf(s, h);
  const r = nextRank(s, h);
  if (!r) return boardPage(g, h);
  const left = undone(s, h, r.wants);
  const line = (w: Want) => `${has(s, h, w) ? 'Done' : 'Still to do'}: ${lower(wantWords(h, w))}.`;
  const p = passed(s, h, n);
  return {
    title: r.name, sub: n ? `You are written as ${h.ranks[n - 1].name}` : 'You are not on the board yet', text: [r.tells], notes: r.wants.map(line),
    buttons: [
      ...(left.length ? [] : p ? [button('up', 'Hear what he says')] : 'task' in r.exam ? taskButtons(g, [r.exam.task]) : [button('exam', 'Stand the examination', foughtToday(s, h, 'exam') ? 'Not twice in a day' : '')]),
      back(),
    ],
  };
}
/** The rank that a bout would earn now, or nothing. */
function examBout(s: GameState, h: School): SchoolPerson | undefined {
  const r = nextRank(s, h);
  return r && 'bout' in r.exam && !undone(s, h, r.wants).length && !passed(s, h, rankOf(s, h)) ? personOf(h, r.exam.bout) : undefined;
}
function examPage(g: Game, h: School): Page {
  const p = examBout(g.state, h);
  if (!p?.bout) return rankPage(g, h);
  return stand(g.state, h, `Before the whole hall: ${p.name}`, p.bout, p.id, 'examFight', foughtToday(g.state, h, 'exam'));
}
function exam(g: Game, h: School, way: Way): Came {
  const s = g.state;
  const p = examBout(s, h);
  if (!p?.bout || foughtToday(s, h, 'exam')) return came({ page: examPage(g, h) });
  const b = meet(g, p.bout, openOf(s, h, p.bout, p.id), way);
  noteBout(g, h, 'exam', b.r.won);
  if (b.r.won) g.rememberStep(at(h, `exam${rankOf(s, h) + 1}`), 1);
  return came({ page: { ...over(p.name, p.bout, b), buttons: [b.r.won ? button('up', 'Hear what he says') : button('rank', 'Back to the board')] } });
}

function boardPage(g: Game, h: School): Page {
  const s = g.state;
  const mine = rankOf(s, h);
  const first = stepOf(s, at(h, 'first'));
  const him = choiceAt(s, at(h, 'turned'));
  const rows = h.ranks.map((r, i) => {
    const names = [...(h.board[i] ?? []), ...h.pupils.filter((p) => grownOf(s, h, p.id) === i).map((p) => personOf(h, p.id)!.name), ...(mine === i + 1 ? [s.player.name] : [])];
    return `${r.name}: ${names.join(', ') || 'nobody'}.`;
  });
  return {
    title: 'The board of names', sub: h.name, text: rows.reverse(),
    notes: [...(first ? [`${s.player.name} stood first among the villages${first > 1 ? ` in ${first} years` : ''}.`] : []), ...(him ? [h.turned.board] : [])],
    buttons: [],
  };
}

// ---- Bouts

const openOf = (s: GameState, h: School, f: Fighter, who: string): Way => f.open ?? wayOn(h, who, today(s));
const tellOf = (s: GameState, h: School, f: Fighter, who: string): string => (f.open && f.tell) || h.stands[openOf(s, h, f, who)];
const NOBODY_HURT = 'Whoever is the stronger holds back to the other’s measure, and it ends before anybody is hurt.';

/** Before a bout: how the other one stands, and the three ways to meet it. */
function stand(s: GameState, h: School, title: string, f: Fighter, who: string, verb: string, shut: boolean, foot = NOBODY_HURT): Page {
  return {
    title, sub: h.name, text: [tellOf(s, h, f, who)], notes: [shut ? 'You have stood against each other today. Think about it, and come back tomorrow.' : foot],
    buttons: [...(shut ? [] : WAYS.map((w) => button(`${verb}:${w}`, h.ways[w]))), back()],
  };
}
/** After it: how it went, and what they say of it. */
const over = (title: string, f: Fighter, b: Bout): Page =>
  ({ title, sub: b.r.won ? 'You won' : 'You lost', text: [b.r.won ? f.won : b.right ? f.lost : f.wrong, howItWent(b)], notes: [], buttons: [back()] });

function boutPage(g: Game, h: School, p: SchoolPerson): Page {
  return p.bout && belongs(g.state, h) ? stand(g.state, h, `A bout with ${p.name}`, p.bout, p.id, 'fight', foughtToday(g.state, h, p.id)) : personPage(g, h, p);
}
function fight(g: Game, h: School, p: SchoolPerson, way: Way): Came {
  const s = g.state;
  if (!p.bout || !belongs(s, h) || foughtToday(s, h, p.id)) return came({ page: boutPage(g, h, p) });
  const b = meet(g, p.bout, openOf(s, h, p.bout, p.id), way);
  noteBout(g, h, p.id, b.r.won);
  return came({ page: over(`A bout with ${p.name}`, p.bout, b) });
}

const wholeOpen = (s: GameState, h: School): boolean => rankOf(s, h) === h.ranks.length && s.player.realm >= h.whole.realm;
function wholePage(g: Game, h: School): Page {
  const s = g.state;
  if (!wholeOpen(s, h)) return personPage(g, h, personOf(h, h.head)!);
  const page = stand(s, h, 'Nothing held back', h.whole, 'whole', 'wholeFight', foughtToday(s, h, 'whole'), 'He holds nothing back. The further you have come, the more evenly you stand. It still ends before anybody is hurt.');
  return { ...page, text: [h.whole.asks, ...page.text] };
}
function wholeFight(g: Game, h: School, way: Way): Came {
  const s = g.state;
  if (!wholeOpen(s, h) || foughtToday(s, h, 'whole')) return came({ page: wholePage(g, h) });
  const b = meet(g, { edge: h.whole.edge - h.whole.falls * (playerProgress(s) - h.whole.realm) }, openOf(s, h, h.whole, 'whole'), way);
  noteBout(g, h, 'whole', b.r.won);
  return came({ page: over('Nothing held back', h.whole, b) });
}

const turnedOpen = (s: GameState, h: School): boolean => s.player.realm >= h.turned.realm && stepOf(s, at(h, 'beat.whole')) > 0 && !choiceAt(s, at(h, 'turned'));
function turned(g: Game, h: School, chosen: string): Came {
  if (!turnedOpen(g.state, h)) return came({ page: personPage(g, h, personOf(h, h.head)!) });
  const o = h.turned.options.find((x) => x.id === chosen);
  if (!o) return came({ page: { title: h.turned.ask, sub: h.name, text: [h.turned.asks], notes: [], buttons: [...h.turned.options.map((x) => button(`turned:${x.id}`, x.label)), back()] } });
  g.rememberChoice(at(h, 'turned'), o.id);
  return came({ page: { title: h.turned.ask, sub: h.name, text: [o.says], notes: [h.turned.board], buttons: [back()] } });
}

// ---- The day of the villages

function dayPage(g: Game, h: School, told: string[] = [], notes: string[] = []): Page {
  const s = g.state;
  const title = h.day.name.charAt(0).toUpperCase() + h.day.name.slice(1);
  if (rankOf(s, h) < h.day.rank) return personPage(g, h, personOf(h, h.head)!);
  const { fought, won } = dayAt(s, h);
  const next = h.day.others[fought];
  const pupils = rankOf(s, h) === h.ranks.length ? h.pupils.filter((p) => !allGrown(s, h, p)).map((p) => button(`bring:${p.id}`, `Bring ${personOf(h, p.id)!.name}`, bringShut(s, h, p), !bringShut(s, h, p))) : [];
  return {
    title, sub: h.name,
    text: [...told, ...(next ? [...(fought || told.length ? [] : [h.day.asks]), `${next.from} sends ${next.who}. ${h.stands[dayOpen(s, h, fought)]}`] : told.length ? [] : [h.day.won[won]])],
    notes: [...notes, next ? `${fought} of ${h.day.others.length} bouts stood, ${won} won.` : `You won ${won} of ${h.day.others.length} this year.`],
    buttons: [...(next ? WAYS.map((w) => button(`dayFight:${w}:${fought}`, h.ways[w])) : []), ...pupils, back()],
  };
}
/** The bout is in the button, so that the same press sent twice stands once. */
function dayFight(g: Game, h: School, way: Way, n: number): Came {
  const s = g.state;
  if (rankOf(s, h) < h.day.rank || n !== dayAt(s, h).fought) return came({ page: dayPage(g, h) });
  const r = dayBout(g, h, way);
  if (!r) return came({ page: dayPage(g, h) });
  const words = `${r.b.r.won ? 'You won.' : r.b.right ? 'You lost, though you met it the right way.' : `You lost. ${h.stands[r.open]} You should have chosen: ${lower(h.ways[r.open])}.`} ${howItWent(r.b)}`;
  return came({ page: dayPage(g, h, r.ended ? [words, h.day.won[dayAt(s, h).won]] : [words]) });
}
function broughtPage(g: Game, h: School, id: string): Came {
  const p = pupilOf(h, id);
  const r = p && rankOf(g.state, h) === h.ranks.length ? bring(g, h, p) : null;
  if (!p || !r) return came({ page: dayPage(g, h) });
  return came({ page: { title: personOf(h, id)!.name, sub: r.won ? 'Won' : 'Lost', text: [r.words, ...(allGrown(g.state, h, p) ? [p.grown] : [])], notes: [], buttons: [button('day', 'Back to the ring'), back()] } });
}

// ---- Pupils

function teachPage(g: Game, h: School, p: SchoolPerson, pupil: Pupil): Page {
  const s = g.state;
  const shut = lessonShut(s, h, pupil);
  if (allGrown(s, h, pupil) || rankOf(s, h) < h.ranks.length) return personPage(g, h, p);
  return {
    title: `A lesson for ${p.name}`, sub: `${lessonsGiven(s, h, p.id)} of ${LESSONS} lessons this year`, text: [pupil.grows[grownOf(s, h, p.id)].sign], notes: shut ? [shut] : ['What should they practise?'],
    buttons: [...(shut ? [] : h.practices.map((x) => button(`lesson:${x.id}:${lessonsGiven(s, h, p.id)}`, x.label))), back()],
  };
}
function lesson(g: Game, h: School, p: SchoolPerson, pupil: Pupil, practice: string): Came {
  const x = h.practices.find((q) => q.id === practice);
  if (!x || !teach(g, h, pupil, practice)) return came({ page: teachPage(g, h, p, pupil) });
  return came({ page: { title: `A lesson for ${p.name}`, sub: x.label, text: [x.does[p.id]], notes: [`${lessonsGiven(g.state, h, p.id)} of ${LESSONS} lessons this year.`], buttons: [back()] } });
}

// ---- What he tells of himself

function storyPage(g: Game, h: School, n: number): Page {
  const s = g.state;
  const next = h.story.parts[heard(s, h)];
  // Asked for the next of it, he tells it when he has reason to.
  if (n < 0 && next && !undone(s, h, next.wants).length) g.rememberStep(at(h, 'story'), heard(s, h) + 1);
  const told = heard(s, h);
  const i = n >= 0 ? Math.min(n, told - 1) : told - 1;
  const left = h.story.parts[told] ? undone(s, h, h.story.parts[told].wants) : [];
  const head = personOf(h, h.head)!.name;
  return {
    title: h.story.ask, sub: h.name, text: i >= 0 ? h.story.parts[i].text : ['He looks at the yard, and says that it wants sweeping.'],
    notes: h.story.parts[told] && i === told - 1 ? [left.length ? `There is more, and he is not ready to say it. ${wantWords(h, left[0])}.` : 'There is more, if you ask again.'] : [],
    buttons: [...(i > 0 ? [button(`story:${i - 1}`, 'What he said before it')] : []), ...(i >= 0 && i < told - 1 ? [button(`story:${i + 1}`, 'What he said after it')] : []), back(`Back to ${head}`)],
  };
}

// ---- The shelf, the posts and the rack

function shelfPage(g: Game, h: School, n: number): Page {
  const s = g.state;
  const read = booksRead(s, h);
  const last = Math.ceil(h.shelf.length / LONG) - 1;
  const p = Math.min(Math.max(0, n), last);
  const books = h.shelf.map((b, i) => button(`book:${i}`, b.title, i < read ? 'Read' : i === read ? '' : 'Under the one before it', i <= read)).slice(p * LONG, (p + 1) * LONG);
  return {
    title: 'The shelf', sub: h.name, text: [`${h.shelf.length} thin books in a pile, because the shelf is not deep. You take them from the top.`], notes: [read === h.shelf.length ? 'You have read them all.' : `${read} of ${h.shelf.length} read.`],
    buttons: [...books, ...(last ? [button(`shelf:${p === last ? 0 : p + 1}`, p === last ? 'Back to the top of the pile' : 'Further down the pile')] : [])],
  };
}
function bookPage(g: Game, h: School, i: number): Page {
  const s = g.state;
  const b = h.shelf[i];
  if (!b || i > booksRead(s, h)) return shelfPage(g, h, 0);
  if (!hasRead(s, bookId(h, i))) g.rememberBook(bookId(h, i));
  return { title: b.title, sub: `Book ${i + 1} of ${h.shelf.length}`, text: b.text, notes: [], buttons: [...(h.shelf[i + 1] ? [button(`book:${i + 1}`, `Next: ${h.shelf[i + 1].title}`)] : []), button(`shelf:${Math.floor(i / LONG)}`, 'Put it back')] };
}

function postsPage(g: Game, h: School): Page {
  const s = g.state;
  const open = offers(s, { h, p: undefined, what: 'posts', hour: '' });
  return {
    title: 'The posts', sub: h.name, text: [open.length ? 'Eight posts in a ring, worn to the height of whoever stood there last.' : 'Eight posts in a ring. “Not yet,” says somebody behind you, kindly.'],
    notes: open.length ? [hadLesson(s) ? 'Your body has had its lesson today. Practice is still practice.' : 'The first practice of the day is the day’s body lesson.'] : [`First: ${TASK_BY_ID.get(h.join)?.title ?? ''}.`],
    buttons: taskButtons(g, open),
  };
}

/** One of the hall's own in a life, for whoever has none left. */
const rackName = (s: GameState, h: School): string => at(h, `rack${s.legacy.lives}`);
function rackShut(s: GameState, h: School): string {
  if (!belongs(s, h)) return `First: ${TASK_BY_ID.get(h.join)?.title ?? ''}.`;
  if (itemCount(s, h.rack.item) > 0) return 'You have yours.';
  return stepOf(s, `${rackName(s, h)}.given`) ? 'You have had a second one. The hedge needs a rest.' : '';
}
function rackPage(g: Game, h: School): Page {
  const shut = rackShut(g.state, h);
  return { title: 'The staff rack', sub: h.name, text: [h.rack.asks], notes: shut ? [shut] : [], buttons: shut ? [] : [button('take', 'Take another')] };
}

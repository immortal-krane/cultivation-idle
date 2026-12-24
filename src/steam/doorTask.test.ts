// Something to do at a place of the Steam world (doorTask.ts, tasks/): taken up, reported from the world by its marks, spoilt,
// too slow, done, and kept by the save. Through the engine's real way in.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MONSTERS } from '../data/combat';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { WALK_DAY_SEC } from '../data/time';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { Game } from '../engine/game';
import { ORDERS } from './lore/orders';
import { LAMP_PEOPLE } from './lore/lamp';
import * as steam from './engine';
import type { Came, Near } from './page';
import { LORE_TASKS, TASK_BY_ID, TASKS } from './tasks/list';
import { faults, rightToday, type Hand } from './tasks/run';
import type { Guess, Task } from './tasks/types';

const state = () => JSON.parse(steam.stateJson()) as GameState;
const speak = (id: string) => JSON.parse(steam.speak('task', id)) as Came;
const answer = (id: string, b: string) => JSON.parse(steam.answer('task', id, b)) as Came;
const near = (id: string) => JSON.parse(steam.beside('task', id)) as Near;
const hand = () => (steam.inHand() ? (JSON.parse(steam.inHand()) as Hand) : null);
const did = (id: string, ...marks: string[]) => marks.map((m) => answer(id, `did:${m}`).toast);

let now = 0;
function reopen(s: GameState) {
  s.lastUpdate = now;
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
function open(land: string, bank: Record<string, number> = {}, change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.map.regionId = land;
  s.player.realm = Math.max(s.player.realm, REGION_MAP_BY_ID[land].realmReq ?? 0);
  s.bank = { ...bank };
  change(s);
  reopen(s);
}
function nextDay() { const s = state(); s.time.worldSec += WALK_DAY_SEC; reopen(s); }
const later = (sec: number) => { now += sec * 1000; vi.setSystemTime(now); };
/** Tasks that no lore has yet, to try every kind of part. */
const TRIAL: Task[] = [
  { id: 'trial.locks', title: 'Three sluices', land: 'willowmere', asks: ['Open them in turn.'], end: 'The water goes down.', parts: [{ is: 'solve', turns: ['a', 'b', 'c'].map((id) => ({ id, label: id })), right: ['b', 'a', 'b', 'c'], wrong: 'They fall shut.' }] },
  { id: 'trial.guess', title: 'Which one', land: 'willowmere', asks: ['Which is it?'], parts: [{ is: 'guess', among: ['a', 'b', 'c', 'd'].map((id) => ({ id, label: id })), tries: 2, wrong: 'No.' }] },
  { id: 'trial.side', title: 'A side', land: 'willowmere', asks: ['Whose is the water?'], parts: [{ is: 'choose', options: [{ id: 'his', label: 'His', says: 'He nods.' }, { id: 'hers', label: 'Hers', says: 'She nods.' }] }, { is: 'marks', nextDay: true, says: 'See how it went.', marks: [{ id: 'field' }] }], end: 'It rains on both.' },
  { id: 'trial.run', title: 'The stakes', land: 'willowmere', again: true, asks: ['Cross them.'], parts: [{ is: 'marks', marks: [{ id: 'one' }, { id: 'two' }, { id: 'three' }], inOrder: true, within: 30 }] },
  { id: 'trial.gated', title: 'Later', land: 'willowmere', asks: ['Not yet.'], when: { realm: 5, done: ['trial.side'] }, parts: [{ is: 'marks', marks: [{ id: 'x' }] }] },
  { id: 'trial.still', title: 'The window', land: 'willowmere', again: true, asks: ['It moves.'], when: { unless: { chose: 'trial.side', as: 'hers', says: 'It is still now.' } }, parts: [{ is: 'marks', marks: [{ id: 'x' }] }] },
  { id: 'trial.daily', title: 'The mule', land: 'willowmere', again: true, asks: ['A mule is lost.'], end: 'Two men come out of the snow.', later: { asks: ['The mule again.'], ends: ['It was behind the inn.', 'It was in the inn.'] }, parts: [{ is: 'marks', marks: [{ id: 'mule' }] }] },
  { id: 'trial.twice', title: 'Two rounds', land: 'willowmere', again: true, asks: ['Go round twice.'], pay: { stones: 2 }, parts: [{ is: 'marks', marks: [{ id: 'one' }] }, { is: 'marks', says: 'Once more.', marks: [{ id: 'two' }] }] },
  { id: 'trial.third', title: 'The third evening', land: 'willowmere', asks: ['Every third day.'], when: { every: { days: 3, on: 1 } }, parts: [{ is: 'marks', marks: [{ id: 'x' }] }] },
];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  now = Date.UTC(2026, 11, 24, 12);
  vi.setSystemTime(now);
  for (const t of TRIAL) TASK_BY_ID.set(t.id, t);
});
afterEach(() => { for (const t of TRIAL) TASK_BY_ID.delete(t.id); vi.useRealTimers(); });

describe('marks out in the world', () => {
  it('a load is taken up, dropped, taken up again and brought to the farms, and pays nothing', () => {
    open('kunlun');
    const id = 'order.ox.load';
    const was = state();
    expect(did(id, 'load', 'farms')).toEqual(['', '']); // not taken up yet
    expect(hand()).toBeNull();
    const taken = answer(id, 'begin');
    expect([taken.page, taken.toast]).toEqual([null, 'Carry a load up to the high farms without setting it down.']);
    expect(hand()).toMatchObject({ id, left: ['load'], did: 0, of: 2, holding: 'load', seconds: -1 });
    expect(did(id, 'farms', 'load')).toEqual(['', '1 of 2']);
    expect(answer(id, 'did:down').toast).toContain('set it down');
    expect(hand()).toMatchObject({ left: ['load'], did: 0 });
    expect(did(id, 'load', 'farms')).toEqual(['1 of 2', 'It is done.']);
    const is = state();
    expect([is.known.steps[id], is.known.doing]).toEqual([1, null]);
    expect([is.spiritStones, is.bank, is.skills, is.player.realm, is.player.karma]).toEqual([was.spiritStones, was.bank, was.skills, was.player.realm, was.player.karma]);
    // Again only on another day, and written down once.
    expect(answer(id, 'begin').toast).toContain('tomorrow');
    nextDay();
    answer(id, 'begin');
    expect(did(id, 'load', 'farms')).toEqual(['1 of 2', 'It is done.']);
    expect(state().known.steps[id]).toBe(1);
  });

  it('says which words can spoil the part in hand, and at which hours its marks count', () => {
    open('willowmere');
    const t: Task = { id: 'trial.watch', title: 'A watch', land: 'willowmere', asks: ['Watch.'], parts: [{ is: 'marks', marks: [{ id: 'dusk', hours: [18, 20] }, { id: 'late', hours: [22, 2] }, { id: 'any' }], spoilt: { slept: 'You slept.', left: 'You went.' } }, { is: 'choose', options: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] }] };
    TASK_BY_ID.set(t.id, t);
    answer(`${t.id}@12`, 'begin');
    expect(hand()).toMatchObject({ spoils: ['slept', 'left'], opens: { dusk: [18, 20], late: [22, 2] } });
    did(`${t.id}@19`, 'dusk', 'any'); did(`${t.id}@23`, 'late');
    expect(hand()).toMatchObject({ left: [], spoils: [], opens: {} });
    TASK_BY_ID.delete(t.id);
  });

  it('a delivery takes what it asks for when it arrives, and waits at the door when that is missing', () => {
    open('willowmere', { spirit_rice: 1 });
    const t: Task = { id: 'willowmere:trial.sack', title: 'A sack of rice', land: 'willowmere', again: true, order: { wants: [{ itemId: 'spirit_rice', qty: 2 }] }, asks: ['Take it to the mill.'], parts: [{ is: 'marks', holding: 'sack', marks: [{ id: 'mill' }] }], end: 'The miller weighs it twice.' };
    TASK_BY_ID.set(t.id, t);
    const id = `${t.id}@12`;
    expect(near(id).under).not.toBe('');
    const s = state(); s.bank.spirit_rice = 5; reopen(s);
    expect(speak(id).page!.notes[0]).toMatch(/^You bring 2 Spirit Rice of your own\. It pays \d+ spirit stones? when it arrives\.$/);
    answer(id, 'begin');
    const less = state(); less.bank.spirit_rice = 1; reopen(less);
    expect(did(id, 'mill')[0]).not.toBe('');
    expect(hand()?.id).toBe(t.id);
    const more = state(); more.bank.spirit_rice = 3; reopen(more);
    const had = state().spiritStones;
    did(id, 'mill');
    expect(hand()).toBeNull();
    expect(state().bank.spirit_rice).toBe(1);
    expect(state().spiritStones).toBeGreaterThan(had);
    TASK_BY_ID.delete(t.id);
  });

  it('what makes a boat theirs does so at its end', () => {
    open('willowmere');
    const t: Task = { id: 'trial.hull', title: 'A hull', land: 'willowmere', owns: 'boat', asks: ['Push.'], parts: [{ is: 'marks', marks: [{ id: 'launch' }] }] };
    TASK_BY_ID.set(t.id, t);
    answer(`${t.id}@12`, 'begin');
    expect(state().kept.boat.own).toBe(false);
    did(`${t.id}@12`, 'launch');
    expect(state().kept.boat.own).toBe(true);
    TASK_BY_ID.delete(t.id);
  });

  it('what is in hand is kept by the save, and one thing is in hand at a time', () => {
    open('kunlun');
    answer('order.ox.load', 'begin');
    did('order.ox.load', 'load');
    const raw = upgradeRaw(JSON.parse(JSON.stringify(state())) as Record<string, unknown>) as unknown as GameState;
    reopen(raw);
    expect(hand()).toMatchObject({ id: 'order.ox.load', left: ['farms'], did: 1 });
    const other = speak('order.ox.stone').page!;
    expect(other.notes.join()).toContain('Carry a load to the high farms');
    answer('order.ox.stone', 'begin');
    expect(hand()).toMatchObject({ id: 'order.ox.stone', did: 0 });
    expect(did('order.ox.load', 'farms')).toEqual(['']);
    answer('order.ox.stone', 'down');
    expect([hand(), state().known.steps]).toEqual([null, {}]);
  });

  it('a night is sat through from its evening to its morning, at the hours of the walk', () => {
    open('willowmere');
    const at = (h: number) => `order.reed.night@${h}`;
    for (const id of ['order.reed.night', at(12), at(NaN), 'order.reed.night@x']) expect(answer(id, 'begin').toast, id).toContain('20:00');
    answer(at(21), 'begin');
    expect(answer(at(21.5), 'did:sit').toast).toBe('1 of 2');
    expect(answer(at(3), 'did:morning').toast).toContain('05:00');
    expect(answer(at(4), 'did:left').toast).toContain('left');
    answer(at(22), 'did:sit');
    expect(answer(at(6), 'did:morning').toast).toBe('It is done.');
  });

  it('a cup takes its time, and rows can be hoed in any order', () => {
    open('cloudpiercer');
    answer('order.cloud.cup', 'begin');
    expect(did('order.cloud.cup', 'sit', 'empty')).toEqual(['1 of 2', 'Not yet.']);
    later(61);
    expect(did('order.cloud.cup', 'empty')).toEqual(['It is done.']);
    open('willowmere');
    answer('order.barley.field@9', 'begin');
    expect(did('order.barley.field@9', 'row4', 'row4', 'row1', 'row6', 'row2', 'row3')).toEqual(['1 of 6', '', '2 of 6', '3 of 6', '4 of 6', '5 of 6']);
    expect(hand()!.left).toEqual(['row5']);
    expect(did('order.barley.field@9', 'row5')).toEqual(['It is done.']);
  });

  it('a course runs from its first mark, and one too slow begins again', () => {
    open('willowmere');
    answer('trial.run', 'begin');
    later(100);
    expect(hand()!.seconds).toBe(-1);
    did('trial.run', 'one');
    later(20);
    expect(hand()!.seconds).toBe(10);
    did('trial.run', 'two');
    expect(hand()!.seconds).toBe(10);
    later(11);
    expect(hand()).toMatchObject({ did: 0, left: ['one'] });
    expect(did('trial.run', 'three')).toEqual(['Too slow. Begin again.']);
    expect(did('trial.run', 'one', 'two', 'three').at(-1)).toBe('It is done.');
  });

  it('a storm, a day of the count, a realm and an earlier task are waited for', () => {
    open('cloudpiercer');
    const skies = Array.from({ length: 24 }, (_, h) => ({ h, kind: (JSON.parse(steam.sky('cloudpiercer', h)) as { kind: string }).kind }));
    for (const { h, kind } of skies) expect(near(`order.kite.reel@${h}`).under === '', `${h} ${kind}`).toBe(kind === 'storm');
    open('willowmere');
    const why = () => near('trial.third').under;
    const seen = [why()]; for (let i = 0; i < 2; i++) { nextDay(); seen.push(why()); }
    expect(seen.filter((x) => x === '')).toHaveLength(1);
    expect(near('trial.gated').under).toContain('wants');
    const s = state(); s.player.realm = 5; reopen(s);
    expect(near('trial.gated').under).toBe('First: A side.');
    s.known.steps['trial.side'] = 1; reopen(s); // begun is not done
    expect(near('trial.gated').under).toBe('First: A side.');
    s.known.steps['trial.side'] = 2; reopen(s);
    expect(near('trial.gated').under).toBe('');
  });
});

describe('what is done on the page', () => {
  it('sluices open in their order, and a wrong one starts them over', () => {
    open('willowmere');
    answer('trial.locks', 'begin');
    for (const x of ['b', 'a']) answer('trial.locks', `turn:${x}`);
    expect(speak('trial.locks').page!.notes).toEqual(['2 of 4 right so far.']);
    for (const bad of ['turn:z', 'turn:', 'turn', 'guess:a', 'choose:a', 'give:1:0', 'did:a']) answer('trial.locks', bad);
    expect(state().known.doing!.marks).toEqual(['b', 'a']);
    expect(answer('trial.locks', 'turn:c').toast).toBe('They fall shut.');
    for (const x of ['b', 'a', 'b']) answer('trial.locks', `turn:${x}`);
    expect(answer('trial.locks', 'turn:c').page!.text).toEqual(['The water goes down.']);
    expect(answer('trial.locks', 'begin').page!.buttons).toEqual([]);
  });

  it('a guess has its tries, and another answer on another day', () => {
    open('willowmere');
    const t = TASK_BY_ID.get('trial.guess')!;
    const right = () => rightToday(state(), t, t.parts[0] as Guess);
    const wrong = ['a', 'b', 'c', 'd'].filter((x) => x !== right());
    answer(t.id, 'begin');
    const one = answer(t.id, `guess:${wrong[0]}`);
    expect([one.toast, one.page!.notes, one.page!.buttons.find((b) => b.id === `guess:${wrong[0]}`)!.can]).toEqual(['No.', ['One try left today.'], false]);
    answer(t.id, `guess:${wrong[0]}`); // the same again costs nothing
    answer(t.id, `guess:${wrong[1]}`);
    expect([hand(), answer(t.id, 'begin').toast, state().known.steps]).toEqual([null, 'You have had your tries today. Come back tomorrow.', {}]);
    const days = new Set([right()]);
    for (let i = 0; i < 12; i++) { nextDay(); days.add(right()); }
    expect(days.size).toBeGreaterThan(1);
    answer(t.id, 'begin');
    expect(answer(t.id, `guess:${right()}`).page!.text).toEqual(['It is done.']);
  });

  it('a guess put down and taken up again has no more tries than before', () => {
    open('willowmere');
    const t = TASK_BY_ID.get('trial.guess')!;
    const right = rightToday(state(), t, t.parts[0] as Guess);
    const [first, second] = ['a', 'b', 'c', 'd'].filter((x) => x !== right);
    answer(t.id, 'begin');
    answer(t.id, `guess:${first}`);
    answer(t.id, 'down');
    const page = answer(t.id, 'begin').page!;
    expect([page.notes, page.buttons.find((b) => b.id === `guess:${first}`)!.can]).toEqual([['One try left today.'], false]);
    // Nor when something else was taken up in between, or the game closed.
    answer('trial.run', 'begin');
    reopen(state());
    answer(t.id, 'begin');
    answer(t.id, `guess:${second}`);
    expect([hand(), answer(t.id, 'begin').toast]).toEqual([null, 'You have had your tries today. Come back tomorrow.']);
    nextDay();
    expect(answer(t.id, 'begin').page!.notes).toEqual(['2 tries left today.']);
  });

  it('daily work of two parts, put down half way, can be taken up again that day, and pays once', () => {
    open('willowmere');
    const id = 'trial.twice', stones = state().spiritStones;
    answer(id, 'begin');
    did(id, 'one', 'two');
    expect(state().spiritStones).toBe(stones + 2);
    expect(answer(id, 'begin').toast).toContain('tomorrow');
    nextDay();
    answer(id, 'begin');
    did(id, 'one');
    // What was done of it a second time is not written down anywhere, and the button does not say that it is.
    expect(speak(id).page!.buttons.find((b) => b.id === 'down')!.under).toBe('');
    answer(id, 'down');
    answer(id, 'begin');
    did(id, 'one', 'two');
    expect(state().spiritStones).toBe(stones + 4);
    expect(answer(id, 'begin').toast).toContain('tomorrow');
  });

  it('an answer elsewhere can end what was done every day', () => {
    const at = (as: string) => { open('willowmere', {}, (s) => { s.known.steps['trial.side'] = 2; s.known.chose['trial.side.0'] = as; }); return speak('trial.still').page!; };
    expect([at('his').buttons.length, at('hers').buttons, at('hers').notes]).toEqual([1, [], ['It is still now.']]);
  });

  it('what is done again is asked and ended in other words, by the day', () => {
    const id = 'trial.daily';
    open('willowmere');
    const day = () => { const asked = speak(id).page!.text; answer(id, 'begin'); return [asked, did(id, 'mule')]; };
    expect(day()).toEqual([['A mule is lost.'], ['Two men come out of the snow.']]);
    const seen: unknown[] = [];
    for (let i = 0; i < 2; i++) { nextDay(); seen.push(day()); }
    expect(seen).toHaveLength(2);
    expect(seen.map((x) => (x as string[][])[0])).toEqual([['The mule again.'], ['The mule again.']]);
    expect(seen.map((x) => (x as string[][])[1][0]).sort()).toEqual(['It was behind the inn.', 'It was in the inn.']);
  });

  it('a side is taken once and for good, and seen again the day after', () => {
    open('willowmere');
    const id = 'trial.side';
    answer(id, 'begin');
    expect(answer(id, 'choose:theirs').page!.buttons.map((b) => b.id)).toEqual(['choose:his', 'choose:hers', 'down']);
    const c = answer(id, 'choose:hers');
    expect(c.toast, 'what came of it is said, not only what is next').toBe('She nods.');
    expect([c.page!.notes, state().known.chose, state().known.steps[id]]).toEqual([['That is enough for today. Come back tomorrow.'], { 'trial.side.0': 'hers' }, 1]);
    answer(id, 'choose:his'); answer(id, 'begin');
    expect([hand(), state().known.chose]).toEqual([null, { 'trial.side.0': 'hers' }]);
    nextDay();
    expect(answer(id, 'begin').toast).toBe('See how it went.');
    expect(did(id, 'field')).toEqual(['It rains on both.']);
    const s = state();
    const g = new Game(s, 'door-task-test');
    expect(JSON.parse(JSON.stringify(g.state.known.chose))).toEqual({ 'trial.side.0': 'hers' });
    g.dispose();
  });
});

describe('the rice at the last lamp', () => {
  it('is carried at night without a word, set down once, and walked back from', () => {
    open('soulValley', { steamed_spirit_rice: 2 });
    const id = 'lamp.errand.lastlamp@23';
    expect(answer('lamp.errand.lastlamp@20', 'begin').toast).toContain('22:00');
    answer(id, 'begin');
    did(id, 'gate');
    expect(answer(id, 'did:spoke').toast).toContain('You spoke');
    expect(did(id, 'gate', 'lastLamp')).toEqual(['1 of 2', 'Set it down.']);
    expect(state().bank.steamed_spirit_rice).toBe(2);
    const page = speak(id).page!;
    expect(page.buttons[0]).toMatchObject({ id: 'give:2:0', can: true });
    answer(id, 'give:2:0'); answer(id, 'give:2:0'); answer(id, 'give:3:0');
    expect(state().bank.steamed_spirit_rice).toBe(1);
    expect(answer(id, 'did:lastLamp').toast).toBe('1 of 2');
    expect(answer(id, 'did:gate').toast).toContain('stays lit behind you');
    expect(state().known.steps['lamp.errand.lastlamp']).toBe(3);
  });
});

describe('the tasks as they are written', () => {
  it('none has a fault, nor have those of this test', () => {
    for (const t of TASKS) expect(faults(t, TASKS)).toEqual([]);
    for (const t of TRIAL) expect(faults(t, TRIAL)).toEqual([]);
    const bad: Task = { id: 'x y', title: '', land: '', asks: [], again: true, parts: [{ is: 'choose', nextDay: true, options: [] }] };
    expect(faults(bad, []).length).toBeGreaterThan(5);
  });

  it('every land and item is real, and every one is offered by somebody of its own land', () => {
    const offers = [...ORDERS, ...LAMP_PEOPLE].flatMap((p) => (p.offers ?? []).map((id) => ({ id, land: p.land })));
    expect(offers.map((o) => o.id).sort()).toEqual(LORE_TASKS.map((t) => t.id).sort()); // Willow Staff Hall's: doorSchool.test.ts
    for (const o of offers) expect(TASK_BY_ID.get(o.id)!.land, o.id).toBe(o.land);
    for (const t of TASKS) for (const p of t.parts) if (p.is === 'give') for (const x of p.gives.flat()) expect(ITEMS[x.itemId], x.itemId).toBeDefined();
    expect(Object.values(MONSTERS).some((m) => m.name.includes('Serpent'))).toBe(true);
  });

  it('what is asked and how it ends are the owner’s words', () => {
    const plainly = (x: string) => x.replace(/ \(`\w+`\)/g, '').replace(/[*]/g, '').replace(/\s+/g, ' ').toLowerCase();
    const raw = readFileSync('docs/world-plan/LORE-TO-READ.md', 'utf8').replace(/\r\n/g, '\n');
    const all = new Map([...raw.matchAll(/^## ((?:lamp|order)\.[\w.]+)\n([\s\S]*?)^Owner: (.*)$/gm)].map((m) => [m[1], m[2]]));
    for (const t of LORE_TASKS) {
      const at = t.id === 'lamp.bell.evening' ? 'lamp.errand.clapper' : t.id.startsWith('order.') ? t.id.split('.').slice(0, 2).join('.') : t.id;
      for (const x of [...t.asks, ...(t.end ? [t.end] : [])]) expect(plainly(all.get(at) ?? ''), t.id).toContain(plainly(x).replace(/\.$/, ''));
    }
  });

  it('is taken up from the page of whoever offers it, with the hour told', () => {
    open('willowmere');
    const lore = (id: string, b: string) => JSON.parse(steam.answer('lore', id, b)) as Came;
    const p = (JSON.parse(steam.speak('lore', 'order.reed@21')) as Came).page!;
    expect(p.buttons.map((b) => b.id)).toContain('task:order.reed.night');
    const page = lore('order.reed@21', 'task:order.reed.night').page!;
    expect(page.buttons.map((b) => b.id)).toEqual(['task:order.reed.night>begin', 'home']);
    expect(lore('order.reed', 'task:order.reed.night').page!.notes[0]).toContain('20:00');
    expect(lore('order.reed@21', 'task:order.ox.load>begin').page!.title).toBe('Fu Caiping');
    expect(lore('order.reed@21', 'task:order.reed.night>begin').page).toBeNull();
    expect(hand()!.id).toBe('order.reed.night');
  });

  it('nobody made up is answered', () => {
    open('willowmere');
    for (const id of ['', '@', 'constructor', '__proto__', 'order.ox', 'order.ox.load@@']) for (const b of ['begin', 'did:gate', 'down', 'give:1:0', '']) answer(id === 'order.ox.load@@' ? 'nobody' : id, b);
    expect(state().known).toEqual({ read: [], people: {}, steps: {}, chose: {}, doing: null });
    const s = state(); s.known.doing = { id: 'gone.task', part: 0, marks: [], since: 0 }; reopen(s);
    expect([hand(), state().known.doing]).toEqual([null, null]);
  });
});

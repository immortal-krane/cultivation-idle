// A game at a board of the world, through the engine's real way in, as the Steam client presses it: sit down, move, wait for them,
// get up, come back another day, win and lose, and what is left of it in the save.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BOARD_REGARD, BOARDS_A_DAY, GOOD_GAME } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { repairWorld, worldAfterRebirth } from '../../../engine/systems/world/state';
import * as steam from '../../engine';
import { EVENT_BY_ID } from '../../living/run';
import type { Came } from '../../page';
import { YARD, YARD_ID } from '../../spots/invented';
import { MORE } from '../../spots/more/mirageSands';
import { SPOT_BY_ID } from '../../spots/run';
import { nextDay, open, reopen, setClock, state } from '../../tasks/playing';
import { addDefs } from '../defs';
import { legal, parse, play, read, replay, START, write } from './rules';
import { WITHOUT, type Def } from './run';
import { decideNow } from './think';

/** The board of the Cool Cellar, set up in the yard: Peng is its keeper there. */
const def = JSON.parse(JSON.stringify(MORE.flatMap((m) => m.boards ?? [])[0]).replaceAll('mirageSands:coolCellar', YARD_ID).replaceAll('"person":"peng"', '"person":"keeper"').replaceAll('"person":"dong",', '')) as Def;
const ID = `${YARD_ID}.keeper`, seat = (who: string) => state().kept.world.boards[`${def.id}.${who}`];
const press = (id: string, hour = 12) => JSON.parse(steam.answer('spot', `${ID}@${hour}`, id)) as Came;
const go = (id: string, hour = 12) => press(`work:0>${id}`, hour);
const labels = (c: Came) => c.page!.buttons.map((b) => b.label);
const change = (f: (s: ReturnType<typeof state>) => void) => { const s = state(); f(s); reopen(s); };
/** The client asks again and again while they think. */
function wait(c: Came): Came { for (let i = 0; c.page?.board?.think; i++) { expect(i, 'thinks for ever').toBeLessThan(40); c = go(c.page.board.think); } return c; }
/** Somebody plays for us who is much better than a camel driver. */
function best(c: Came, who: string): Came {
  const [hand, , , moves] = seat(who).now.split(':'), p = replay(WITHOUT[hand as 'even'], moves)!;
  return wait(go(c.page!.board!.press + write(decideNow(p, { depth: 3, nodes: 20000 }, 'us').move)));
}
let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] }); setClock();
  const yard = structuredClone(YARD);
  Object.assign(yard.people[0], { works: [{ is: 'board', board: def.id }], offers: [], serves: [], goods: undefined, asks: [], hours: undefined });
  SPOT_BY_ID.set(YARD_ID, yard); undo = addDefs({ boards: [def] }); open('redDust');
});
afterEach(() => { undo(); SPOT_BY_ID.delete(YARD_ID); EVENT_BY_ID.delete('chessDay'); vi.useRealTimers(); });

describe('a game at the board', () => {
  it('shows who plays there, how it is played, and that the gentleman waits for two others to be beaten', () => {
    expect(labels(press('work:0'))).toEqual(['Sit down with somebody', 'Look at a game somebody has left', 'Ask how it is played', 'Back to Old Invented Wen']);
    const who = go('people').page!;
    expect(who.buttons).toHaveLength(8); expect(who.buttons.find((b) => b.id.endsWith('with:gentleman'))!.can).toBe(false);
    expect(go('with:gentleman').page!.board).toBeUndefined(); expect(go('sit:gentleman:even').page!.board).toBeUndefined();
    let c = go('how:0'); for (let i = 1; i < 4; i++) c = go(`how:${i}`);
    expect(labels(c)).toEqual(['The one before', 'Back to the boards', 'Back to Old Invented Wen']);
    change((s) => { for (const p of ['driver', 'girl']) s.kept.world.boards[`${def.id}.${p}`] = { won: 1, even: 0, lost: 0, drawn: 0, fine: 0, pleased: 0, day: 0, today: 0, now: '' }; });
    expect(go('sit:gentleman:even').page!.board!.turn).toBe('you');
  });
  it('gives the client every legal move, takes one of them once, and answers when they have thought', () => {
    let c = go('sit:driver:even'); const b = c.page!.board!;
    expect(b).toMatchObject({ you: 'red', turn: 'you', last: '', check: false, over: '', moves: 0, think: '' });
    expect(b.at).toHaveLength(90); expect(b.at.startsWith('RNBAKABNR')).toBe(true); expect(b.legal).toHaveLength(44);
    expect(go(`${b.press}h2h9`).page!.board!.moves).toBe(1);
    const mine = go(`${b.press}h2h9`); // pressed twice: it is not made twice, and theirs is still to come
    expect(mine.page!.board).toMatchObject({ turn: 'them', moves: 1, last: 'h2h9', legal: [], took: 'n' });
    for (const no of ['move:driver:1:a0a1', 'move:driver:1:b0c2', 'draw:driver:1', 'move:driver:1:zz']) expect(go(no).page!.board!.moves, no).toBe(1);
    c = wait(mine); expect(c.page!.board).toMatchObject({ turn: 'you', moves: 2 });
    for (const no of ['e0e5', 'a0a9', 'i9i8', '']) expect(go(`${c.page!.board!.press}${no}`).page!.board!.moves, no).toBe(2);
    expect(go('think:driver:2').page!.board!.moves).toBe(2);
  });
  it('stands as it was left, over the days and after the game was closed, and the same thought comes out again', () => {
    let c = go('sit:nun:cannon'); expect(c.page!.board).toMatchObject({ you: 'black', turn: 'them' }); expect(c.page!.board!.at[19]).toBe('.');
    const half = state(); c = wait(c); const first = c.page!.board!.last, now = seat('nun').now;
    reopen(half); expect(wait(go('play:nun')).page!.board!.last).toBe(first);
    expect(seat('nun').now).toBe(now); expect(now).toMatch(/^cannon:b:\d+:[a-i]\d[a-i]\d$/);
    c = best(go('play:nun'), 'nun'); const at = c.page!.board!.at;
    nextDay(3); expect(labels(go('with:nun'))[0]).toBe('Go on with it');
    expect(go('sit:nun:even').toast).toBe('There is a game standing already.');
    expect(go('play:nun').page!.board).toMatchObject({ at, moves: 3, turn: 'you' });
    expect(JSON.stringify(seat('nun')).length).toBeLessThan(200);
  });
  it('is won and written down, with a name for whoever wins with nothing given', () => {
    let c = go('sit:driver:even'); while (!c.page!.board!.over) c = best(c, 'driver');
    expect(c.page!.board!.over).toBe('won'); expect(c.page!.sub).toBe('You have won');
    expect(seat('driver')).toMatchObject({ won: 1, even: 1, lost: 0, now: '' }); expect(go('home').page!.sub).toBe(def.names[0].name);
    expect(go('sit:driver:even').page!.board!.you).toBe('black');
  }, 60000);
  it('pleases them when it was a good one, once on a day and so many times in all, and not when it was thrown away', () => {
    const bond = () => state().kept.world.bonds[ID]?.p ?? 0;
    const give = () => { const c = go('play:peng').page!.board!; go(`lay:peng:${c.moves}`); return go(`resign:peng:${c.moves}`); };
    go('sit:peng:even'); expect(give().page!.sub).toBe('You have lost'); expect(bond()).toBe(0); expect(seat('peng').lost).toBe(1);
    // A long game that nobody has won: horses out and back, and a soldier now and then.
    let moves = ''; const p = replay(START, '')!;
    while (p.moves.length < GOOD_GAME * 2) { const m = legal(p.board).map(write).find((x) => !p.stood.some((_, i) => i > p.stood.length - 6 && write(p.moves[i - 1] ?? 0) === x) && p.board.at[Number(x[3]) * 9 + x.charCodeAt(2) - 97] === 0)!; play(p, read(m)); moves += m; }
    const long = () => change((s) => { s.kept.world.boards[`${def.id}.peng`].now = `even:r:7:${moves}`; });
    for (let day = 0; day < BOARD_REGARD + 2; day++) {
      long(); expect(give().page!.board!.over).toBe('lost'); expect(bond()).toBe(Math.min(BOARD_REGARD, day + 1));
      long(); give(); expect(bond()).toBe(Math.min(BOARD_REGARD, day + 1)); nextDay();
    }
  });
  it('is begun only so many times on a day, and not at all in a Ranked Ascent', () => {
    for (let i = 0; i < BOARDS_A_DAY; i++) { const who = i % 2 ? 'girl' : 'peng'; expect(go(`sit:${who}:even`).page!.board, `${i}`).toBeDefined(); const n = wait(go(`play:${who}`)).page!.board!.moves; go(`resign:${who}:${n}`); }
    expect(go('sit:driver:even').toast).toMatch(/^That is enough for one day/); nextDay(); expect(go('sit:driver:even').page!.board).toBeDefined();
    change((s) => { s.legacy.seasonal = true; }); expect(go('play:driver').page?.board).toBeUndefined(); expect(press('work:0').page?.buttons.find((b) => b.id === 'work:0')?.can).toBe(false);
  });
  it('is played on a day of its own against her who plays them all, and one’s place is by how long one lasts', () => {
    expect(go('sit:day:horse').toast).toBe('It is not today.');
    EVENT_BY_ID.set('chessDay', { id: 'chessDay', place: YARD_ID, name: 'Chess at noon', on: { every: 7, day: 3 } } as never);
    change((s) => { s.time.worldSec = WALK_DAY_SEC * 703 + 60; });
    let c = wait(go('sit:day:horse')); expect(c.page!.board!.at[1]).toBe('.'); for (let i = 0; i < 3 && !c.page!.board!.over; i++) c = best(c, 'day');
    c = go(`resign:day:${c.page!.board!.moves}`); expect(c.page!.sub).toBe('You came sixth.'); expect(c.page!.notes[0]).toContain('you, 3');
    expect(go('sit:day:horse').toast).toBe('You have had your board today.'); expect(seat('day')).toMatchObject({ fine: 6, lost: 1 });
  });
});

it('a game left standing is seen through by the right move, and keeps nothing of what was tried', () => {
  let c = go('study:race'); expect(c.page!.board).toMatchObject({ turn: 'you', press: 'try:race:' });
  expect(go('try:race:g0e2').page!.sub).toBe('Not this way'); c = go('try:race:c7d7'); expect(c.page!.sub).toBe('Seen through');
  expect(go('studies').page!.buttons[0].under).toBe('Seen through'); expect(state().kept.world.boards).toEqual({});
  c = wait(go('try:screen:b4e4')); expect(c.page!.board!.turn).toBe('you'); expect(c.page!.board!.moves).toBe(2);
  for (const no of ['try:race:zzzz', 'try:race:c7c', 'wait:race:', 'study:none']) expect(go(no).page, no).toBeTruthy();
});

it('a save from outside, and a new life, keep the score and no game that cannot be', () => {
  const now = (x: unknown) => repairWorld({ boards: { [`${def.id}.peng`]: { won: 2, now: x } } }, 0).boards[`${def.id}.peng`];
  expect(now('even:r:5:h2e2')).toEqual({ won: 2, even: 0, lost: 0, drawn: 0, fine: 0, pleased: 0, day: 0, today: 0, now: 'even:r:5:h2e2' });
  for (const no of [7, 'even:r:5:h2e', 'even:x:5:', 'x'.repeat(3000), null]) expect(now(no).now).toBe('');
  change((s) => { s.kept.world.boards[`${def.id}.peng`] = now('even:r:5:a0a9'); });
  expect(go('play:peng').page!.board).toBeUndefined(); expect(go('sit:peng:even').page!.board!.moves).toBeLessThan(2);
  const s = state(); s.kept.world.boards[`${def.id}.peng`].fine = 4;
  expect(worldAfterRebirth(s.kept.world).boards[`${def.id}.peng`]).toMatchObject({ won: 2, fine: 0, now: '' });
  expect(repairWorld({}, 0).boards).toEqual({}); expect(parse(START)).not.toBeNull();
});

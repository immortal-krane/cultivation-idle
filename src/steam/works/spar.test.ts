import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../../engine/state';
import { WALK_DAY_SEC } from '../../data/time';
import * as steam from '../engine';
import type { Came } from '../page';
import { YARD, YARD_ID, YARD_TASKS } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import type { Work } from '../spots/types';
import { TASK_BY_ID } from '../tasks/list';
import { open, reopen, setClock, state } from '../tasks/playing';
import { SPARS_A_DAY, type LadderDef } from '../../data/steamWorks';
import { addDefs } from './defs';

const ID = `${YARD_ID}.keeper@12`;
const speak = () => JSON.parse(steam.speak('spot', ID)) as Came;
const answer = (button: string) => JSON.parse(steam.answer('spot', ID, button)) as Came;
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${c.page?.buttons.map((x) => x.label).join(' | ')}`); return b; };
const press = (c: Came, label: string) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id); };
const change = (does: (s: GameState) => void) => { const s = state(); does(s); reopen(s); };
/** The invented keeper with this work, and nothing else to press. */
function lay(...works: Work[]): void {
  const x = structuredClone(YARD);
  Object.assign(x.people[0], { works, offers: [], serves: [], goods: undefined, asks: [] });
  SPOT_BY_ID.set(x.id, x);
}

const RING: LadderDef = {
  id: `${YARD_ID}.ring`, place: YARD_ID, name: 'The rope ring', says: 'Sand, a rope, and people with time.', top: 'Again? My knees say no.',
  rungs: Array.from({ length: 7 }, (_, i) => ({ name: `Wrestler ${i + 1}`, who: 'Wrestles.', edge: 0.5, tell: 'He leans on his front foot.', right: 'patience' as const, wins: 'He sits down.', loses: 'You sit down.' })),
};
const fought = () => { const l = state().kept.world.rungs[RING.id]; return l ? l.won + l.lost : 0; };
/** Beaten so many of them, by the save. */
const beaten = (rung: number, today = 0) => change((s) => { s.kept.world.rungs[RING.id] = { rung, won: rung, lost: 0, day: Math.floor(s.time.worldSec / WALK_DAY_SEC), today }; });
let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t);
  undo = addDefs({ ladders: [RING] });
  lay({ is: 'spar', ladder: RING.id });
  open('redDust');
});
afterEach(() => {
  undo();
  for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
  SPOT_BY_ID.delete(YARD_ID);
  vi.useRealTimers();
});

describe('a ladder of opponents', () => {
  it('shows how the next one stands, takes one of four ways, and tells how it went', () => {
    const c = press(press(speak(), 'Ask for a bout'), 'Wrestler 1');
    expect(c.page).toMatchObject({ title: 'Wrestler 1', sub: 'Wrestles.', text: ['He leans on his front foot.'] });
    expect(c.page!.buttons).toHaveLength(6);
    const id = find(c, 'Wait for their mistake').id, over = answer(id);
    expect(['You won', 'You lost']).toContain(over.page!.sub);
    expect(over.page!.notes[0]).toMatch(/^You landed \d+ of \d+/);
    expect(over.page!.notes).toContain('You have four more bouts in you today.');
    expect(fought()).toBe(1);
    // The page of the first bout again: it is over.
    expect(answer(id).page!.text).toEqual(['He leans on his front foot.']);
    expect(fought()).toBe(1);
  });

  it('says after a loss whether the way was the wrong one, without naming the right one', () => {
    const wall: LadderDef = { ...RING, rungs: RING.rungs.map((r) => ({ ...r, edge: 1.5 })) };
    const back = addDefs({ ladders: [wall] });
    try {
      let lost: Came | undefined;
      for (let i = 0; i < 20 && !lost; i++) { const c = answer(`work:0>way:0:force:${fought()}`); if (c.page!.sub === 'You lost') lost = c; else beaten(0); }
      expect(lost, 'a wall is lost to').toBeDefined();
      expect(lost!.page!.text).toEqual(['You sit down.', 'You went in with force, and that was what they hoped for. How they stood had said so.']);
      expect(JSON.stringify(lost)).not.toMatch(/patien/i);
    } finally { back(); }
  });

  it('nobody further up can be stood against, and after five bouts it is enough', () => {
    expect(answer('work:0>face:1').page!.title).toBe('The rope ring');
    expect(answer('work:0>way:1:patience:0').page!.title).toBe('The rope ring');
    expect(fought()).toBe(0);
    beaten(1, SPARS_A_DAY);
    const c = answer('work:0>face:1');
    expect(find(c, 'Wait for their mistake').can).toBe(false);
    expect(answer('work:0>way:1:patience:1').toast).toContain('enough for one day');
    expect(fought()).toBe(1);
  });

  it('those beaten are there for practice, in parts, and whoever is at the top says so', () => {
    beaten(7);
    let c = press(speak(), 'Ask for a bout');
    expect(c.page).toMatchObject({ sub: '7 won, 0 lost', text: ['Again? My knees say no.'] });
    c = press(c, 'Practise with');
    expect(c.page!.buttons.length).toBeLessThanOrEqual(8);
    c = press(press(c, 'More'), 'Wrestler 7');
    expect(c.page!.notes[0]).toContain('This is practice');
    press(c, 'Wait for their mistake');
    expect(fought()).toBe(8);
    expect(state().kept.world.rungs[RING.id].rung).toBe(7);
  });

  it('is shut in a ranked season', () => {
    change((s) => { s.legacy.seasonal = true; });
    const b = speak().page?.buttons.find((x) => x.label === 'Ask for a bout');
    expect(b).toMatchObject({ can: false });
    answer('work:0>way:0:patience:0');
    expect(fought()).toBe(0);
  });

  it('is fought by hand against somebody with a body for it: the page says whom and how, and only what came of it is written down', () => {
    const undoSeen = addDefs({ ladders: [{ ...RING, id: `${YARD_ID}.seen`, rungs: RING.rungs.map((r) => ({ ...r, look: 'discipleMale' as const })) }] });
    try {
      lay({ is: 'spar', ladder: `${YARD_ID}.seen` });
      const of = () => { const l = state().kept.world.rungs[`${YARD_ID}.seen`]; return l ? [l.won, l.lost, l.rung, l.today] : [0, 0, 0, 0]; };
      const ask = () => find(press(press(speak(), 'Ask for a bout'), 'Wrestler 1'), 'Wait for their mistake').id;
      const id = ask(), c = answer(id);
      expect(c.bout).toMatchObject({ look: 'discipleMale', name: 'Wrestler 1' });
      expect(c.bout!.you).toBeLessThan(c.bout!.them); // the right way against a weaker one
      expect(c.page).toBeNull();
      expect(of()).toEqual([0, 0, 0, 0]);
      expect(answer(`${id}:lost`).page!.sub).toBe('You lost');
      expect(of()).toEqual([0, 1, 0, 1]);
      answer(`${id}:won`); // the same bout is not told twice
      expect(of()).toEqual([0, 1, 0, 1]);
      expect(answer(`${ask()}:won`).page!.sub).toBe('You won');
      expect(of()).toEqual([1, 1, 1, 2]);
    } finally { undoSeen(); }
  });
  it('takes no word of a win for a bout on a page', () => {
    const id = find(press(press(speak(), 'Ask for a bout'), 'Wrestler 1'), 'Wait for their mistake').id;
    const c = answer(`${id}:won`);
    expect(c.bout).toBeUndefined();
    expect(c.page!.notes.join(' ')).not.toBe('');
    expect(fought()).toBe(1);
  });
});

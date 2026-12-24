import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../../engine/state';
import * as steam from '../engine';
import type { Came } from '../page';
import { YARD, YARD_ID, YARD_TASKS } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import type { Work } from '../spots/types';
import { TASK_BY_ID } from '../tasks/list';
import { open, reopen, setClock, state } from '../tasks/playing';
import type { LadderDef } from '../../data/steamWorks';
import type { Task } from '../tasks/types';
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

const marks = { is: 'marks' as const, inOrder: true as const, marks: [{ id: 'one' }, { id: 'two' }, { id: 'three' }] };
const run = (id: string, title: string, course: Task['course']): Task => ({ id: `${YARD_ID}.${id}`, title, land: 'redDust', again: true, asks: ['Run.'], parts: [marks], end: 'Done.', course });
const RUNS: Task[] = [
  run('fence', 'Along the fence', { by: 'time', tiers: [{ name: 'Steady', within: 120 }, { name: 'Quick', within: 40 }] }),
  run('posts', 'Over the posts', { by: 'marks', tiers: [{ name: 'Wet', marks: 2 }, { name: 'Dry', marks: 3 }] }),
  run('roof', 'Across the roof', { by: 'time', tiers: [{ name: 'Quiet', within: 60 }] }),
  run('wall', 'Round the wall', { by: 'time', tiers: [{ name: 'Whole', within: 60 }] }),
];
const RING: LadderDef = { id: `${YARD_ID}.ring`, place: YARD_ID, name: 'The rope ring', says: 'Sand.', top: 'Again?', rungs: ['Ox', 'Reed'].map((name) => ({ name, who: 'Wrestles.', edge: 1, tell: 'He leans.', right: 'force', wins: 'Yes.', loses: 'No.' })) };
let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t);
  undo = addDefs({ ladders: [RING] }); for (const t of RUNS) TASK_BY_ID.set(t.id, t);
  lay({ is: 'records', courses: RUNS.map((t) => t.id) });
  open('redDust');
});
afterEach(() => {
  undo(); for (const t of RUNS) TASK_BY_ID.delete(t.id);
  for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
  SPOT_BY_ID.delete(YARD_ID);
  vi.useRealTimers();
});

describe('the board of a place', () => {
  it('has their own best, the next tier and what it wants, and the ladder that stands there', () => {
    change((s) => {
      s.kept.world.courses[RUNS[0].id] = { best: 52.3, runs: 3, tier: 1 };
      s.kept.world.courses[RUNS[1].id] = { best: 3, runs: 1, tier: 2 };
      s.kept.world.rungs[RING.id] = { rung: 1, won: 2, lost: 4, day: 0, today: 0 };
    });
    const c = press(speak(), 'Read the board');
    expect(c.page!.text).toEqual([
      'Along the fence: 52.3 seconds, Steady. Run 3 times. Next is Quick, within 40 seconds.',
      'Over the posts: 3 of 3, Dry. Run once. Nothing stands above that.',
      'Across the roof: you are not on the board yet. First is Quiet, within 60 seconds.',
      'Round the wall: you are not on the board yet. First is Whole, within 60 seconds.',
    ]);
    const more = press(c, 'More');
    expect(more.page!.text).toEqual(['The rope ring: 2 won, 4 lost. Beaten so far: 1 of 2. Next in line is Reed.']);
    expect(press(more, 'Back to the first').page!.text).toEqual(c.page!.text);
  });

  it('is not there when it would be empty, and has a time over a minute in words', () => {
    undo();
    undo = () => {};
    lay({ is: 'records', courses: [`${YARD_ID}.none`] });
    expect(speak().page!.buttons).toEqual([]);
    lay({ is: 'records', courses: [RUNS[0].id] });
    expect(press(speak(), 'Read the board').page!.text).toEqual(['Along the fence: you are not on the board yet. First is Steady, within 2 minutes.']);
  });
});

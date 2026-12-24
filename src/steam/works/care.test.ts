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
import type { BeastDef } from '../../data/steamWorks';
import { addDefs } from './defs';

const ID = `${YARD_ID}.keeper@12`;
const speak = () => JSON.parse(steam.speak('spot', ID)) as Came;
const answer = (button: string) => JSON.parse(steam.answer('spot', ID, button)) as Came;
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${c.page?.buttons.map((x) => x.label).join(' | ')}`); return b; };
const press = (c: Came, label: string) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id); };
const change = (does: (s: GameState) => void) => { const s = state(); does(s); reopen(s); };
const nextDay = () => change((s) => { s.time.worldSec += WALK_DAY_SEC; });
/** The invented keeper with this work, and nothing else to press. */
function lay(...works: Work[]): void {
  const x = structuredClone(YARD);
  Object.assign(x.people[0], { works, offers: [], serves: [], goods: undefined, asks: [] });
  SPOT_BY_ID.set(x.id, x);
}

const GOOSE: BeastDef = {
  id: `${YARD_ID}.goose`, place: YARD_ID, name: 'The grey goose', kind: 'goose', eats: ['spirit_grass', 'spirit_rice'], likes: 'spirit_rice',
  says: [{ of: 0, says: 'It hisses.' }, { of: 1, says: 'It walks behind you.' }], does: { feed: 'It eats out of your hand.', sit: 'You both look at the water.' },
  gives: [{ of: 1, gain: { item: 'spirit_grass' } }],
};
let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t);
  undo = addDefs({ beasts: [GOOSE] });
  lay({ is: 'care', beast: GOOSE.id });
  open('redDust');
});
afterEach(() => {
  undo();
  for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
  SPOT_BY_ID.delete(YARD_ID);
  vi.useRealTimers();
});

describe('a kept animal', () => {
  it('is fed out of the hand and changes as it comes to know them', () => {
    change((s) => { s.bank = { spirit_rice: 2 }; });
    let c = press(speak(), 'The grey goose');
    expect(c.page).toMatchObject({ title: 'The grey goose', sub: 'Goose. Stranger.', text: ['It hisses.'] });
    expect(c.page!.buttons.map((b) => b.label)).not.toContain('Brush it');
    expect(find(c, 'Feed it Spirit Grass').can).toBe(false);
    const id = find(c, 'Feed it Spirit Rice').id;
    c = answer(id);
    expect(c.page!.text).toEqual(['It eats out of your hand.', 'It walks behind you.']);
    expect(c.page!.notes).toContain('That is what it likes best.');
    expect(c.page!.notes).toContain('You are an acquaintance to it now.');
    expect(c.page!.notes.join()).toContain('You are given Spirit Grass');
    expect(answer(id).toast).toBe('It has eaten today.');
    expect(state().bank).toMatchObject({ spirit_rice: 1, spirit_grass: 1 });
    c = press(answer('work:0'), 'Sit down beside it');
    expect(c.page!.notes).toContain('It has had enough of you for today, and means nothing by it.');
    expect(answer('work:0>groom').toast).toBe('It does not care for that.');
    nextDay();
    expect(find(speak(), 'The grey goose').under).toBe('Acquaintance');
    expect(find(answer('work:0'), 'Sit down beside it').can).toBe(true);
  });
});

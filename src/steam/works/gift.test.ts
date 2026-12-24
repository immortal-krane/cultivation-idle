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
import { GIFTS_MOST } from '../../engine/systems/world/bond';
import { FOR_GIFTS } from './bonds';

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

const GIFT: Work = { is: 'gift', likes: ['spirit_rice', 'spirit_grass'], says: 'He puts it behind the counter at once.' };
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t);
  lay(GIFT);
  open('redDust');
});
afterEach(() => {
  for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
  SPOT_BY_ID.delete(YARD_ID);
  vi.useRealTimers();
});

describe('something for somebody', () => {
  it('shows how close they are, what would bring them closer, and which of what they like is in the ring', () => {
    change((s) => { s.bank = { spirit_grass: 3 }; });
    const c = press(speak(), 'Give them something');
    expect(c.page!.title).toBe('Something for Old Invented Wen');
    expect(c.page!.sub).toBe('Acquaintance');
    expect(c.page!.notes[0]).toBe('To be a friend takes only a little more: a few words on another day or something they like.');
    expect(find(c, 'Spirit Rice')).toMatchObject({ can: false, under: 'You have none' });
    expect(find(c, 'Spirit Grass')).toMatchObject({ can: true, under: 'You have 3' });
  });

  it('is taken once a day, with their own words, and an old page takes nothing', () => {
    change((s) => { s.bank = { spirit_grass: 3, spirit_rice: 3 }; });
    const c = press(speak(), 'Give them something'), id = find(c, 'Spirit Rice').id;
    const after = answer(id);
    expect(after.page!.text).toEqual(['He puts it behind the counter at once.']);
    expect(after.page!.notes).toContain('There is nothing they like better.');
    expect(after.page!.notes).toContain('You are a friend to them now.');
    expect(state().bank.spirit_rice).toBe(2);
    expect(answer(id).toast).toContain('something from you today');
    expect(answer('work:0>give:spirit_stone_low').page).not.toBeNull();
    expect(state().bank).toMatchObject({ spirit_rice: 2, spirit_grass: 3 });
    nextDay();
    answer(id);
    expect(state().bank.spirit_rice).toBe(1);
  });

  it('is worth as much as the count of a bond has it, and says when it is enough', () => {
    expect(GIFTS_MOST).toBe(FOR_GIFTS);
    change((s) => { s.bank = { spirit_grass: 3 }; s.kept.world.bonds[`${YARD_ID}.keeper`] = { p: 12, day: 0, today: 0 }; });
    const c = press(speak(), 'Give them something');
    expect(find(c, 'Spirit Grass').can).toBe(false);
    expect(c.page!.notes.join(' ')).toContain('enough presents');
    expect(c.page!.notes[0]).not.toContain('something they like');
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../../engine/state';
import * as steam from '../engine';
import type { Came } from '../page';
import { YARD, YARD_ID, YARD_TASKS } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import type { Work } from '../spots/types';
import { TASK_BY_ID } from '../tasks/list';
import { open, reopen, setClock, state } from '../tasks/playing';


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


beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t);
  lay({ is: 'bench', craft: 'alchemy' });
  open('redDust');
});
afterEach(() => {
  for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
  SPOT_BY_ID.delete(YARD_ID);
  vi.useRealTimers();
});

describe('a bench of a profession', () => {
  it('is refused while the craft is not learned, and opens its page once it is', () => {
    change((s) => { s.tutorial.announced = []; s.player.realm = 0; });
    expect(find(speak(), 'Work at alchemy')).toMatchObject({ can: false, under: 'You have not learned this craft yet.' });
    const no = answer('work:0');
    expect([no.toast, no.bench]).toEqual(['You have not learned this craft yet.', undefined]);
    change((s) => { s.tutorial.announced.push('skill:alchemy'); });
    expect(press(speak(), 'Work at alchemy')).toMatchObject({ bench: 'alchemy', page: null });
  });
});

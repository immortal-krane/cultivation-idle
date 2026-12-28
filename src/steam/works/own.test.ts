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
  lay({ is: 'own', page: 'beast' });
  open('redDust');
});
afterEach(() => {
  for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
  SPOT_BY_ID.delete(YARD_ID);
  vi.useRealTimers();
});

describe('one of their own pages, at a place', () => {
  it('does not show before they have such a page, and cannot be pressed by its number either', () => {
    change((s) => { s.tutorial.announced = []; s.player.realm = 0; });
    expect(speak().page?.buttons.some((b) => b.label === 'See to a beast of your own') ?? false).toBe(false);
    expect(answer('work:0').page?.title).not.toBe('Your beasts');
  });
  it('is the very page they have elsewhere, its own buttons work there, and it leads back to whoever keeps it', () => {
    change((s) => {
      s.tutorial.announced.push('abode', 'skill:beastTaming');
      s.beasts.owned = [{ uid: 1, species: 'jadeRabbit', xp: 0, bornAt: 0 }] as unknown as GameState['beasts']['owned'];
      s.beasts.companions = [1, null, null];
      s.abode.rooms.beastPen = 3;
    });
    const c = press(speak(), 'See to a beast of your own'), self = JSON.parse(steam.speak('self', 'beast')) as Came;
    expect([c.page!.title, c.page!.text]).toEqual([self.page!.title, self.page!.text]);
    expect(c.page!.buttons.map((b) => b.label)).toEqual(expect.arrayContaining(self.page!.buttons.map((b) => b.label)));
    const one = self.page!.buttons.find((b) => b.can)!;
    expect(press(c, one.label).page!.title).toBe((JSON.parse(steam.answer('self', 'beast', one.id)) as Came).page!.title);
    expect(press(c, 'Back').page!.title).toBe(speak().page!.title);
  });
});

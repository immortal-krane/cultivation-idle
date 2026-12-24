// A bed of earth, by an invented keeper through the engine's way in, as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CROP_BY_ID } from '../../data/farming';
import { WALK_DAY_SEC } from '../../data/time';
import type { GameState } from '../../engine/state';
import * as steam from '../engine';
import type { Came, Page } from '../page';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import type { Work } from '../spots/types';
import { open, reopen, setClock, state } from '../tasks/playing';

const KEEPER = `${YARD_ID}.keeper@12`;
const speak = () => JSON.parse(steam.speak('spot', KEEPER)) as Came;
const answer = (button: string) => { const c = JSON.parse(steam.answer('spot', KEEPER, button)) as Came; fits(c); return c; };
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${c.page?.buttons.map((x) => x.label).join(' | ')}`); return b; };
const press = (c: Came, label: string) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id); };
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
/** What the client can draw: eight buttons, four paragraphs, words that fit, and nothing that is no word. */
function fits(c: Came): void {
  expect(c.toast.length).toBeLessThanOrEqual(329);
  const p: Page | null = c.page;
  if (!p) return;
  expect(p.buttons.length, p.title).toBeLessThanOrEqual(8);
  expect(p.text.length, p.title).toBeLessThanOrEqual(4);
  for (const b of p.buttons) expect(b.label.length, b.label).toBeLessThanOrEqual(42);
  expect(JSON.stringify([c.toast, p])).not.toMatch(/undefined|NaN|Infinity|—|\p{Extended_Pictographic}/u);
}
function lay(...works: Work[]): void {
  const x = structuredClone(YARD);
  Object.assign(x.people[0], { works, offers: [], serves: [], goods: undefined, asks: [] });
  SPOT_BY_ID.set(x.id, x);
}
let undo = () => {};

const pass = (sec: number) => change((s) => { s.time.worldSec += sec; });
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  lay({ is: 'grow', as: 'bed' }, { is: 'grow', as: 'pot', crops: ['spiritGrass'] });
  open('redDust');
  change((s) => { s.tutorial.announced.push('skill:farming'); Object.assign(s.bank, { spirit_rice: 9, spirit_grass: 9 }); });
});
afterEach(() => { undo(); SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('a bed of earth', () => {
  it('is sown, looked after, and brought in when it is ripe', () => {
    let c = press(speak(), 'See to your bed');
    expect(find(c, 'Sow Spirit Rice').under).toBe('One of your 9. Ripe in about 30 min');
    expect(c.page!.notes.join(' ')).toContain('Not yet: Morning Dew Lotus. Requires Farming 6.');
    c = press(c, 'Sow Spirit Rice');
    expect([c.page!.sub, state().bank.spirit_rice]).toEqual(['Spirit Rice', 8]);
    expect(find(c, 'Water it').can).toBe(false);
    pass(WALK_DAY_SEC);
    c = press(press(speak(), 'See to your bed'), 'Water it');
    expect(c.page!.notes[0]).toContain('on 1 of 4 days');
    pass(WALK_DAY_SEC);
    expect(find(speak(), 'See to your bed').under).toBe('Spirit Rice: ripe');
    c = press(speak(), 'See to your bed');
    const reap = find(c, 'Bring it in').id;
    c = press(c, 'Bring it in');
    expect(c.toast).toMatch(/^You bring in \d+ Spirit Rice\.$/);
    const had = state().bank.spirit_rice;
    expect(had).toBeGreaterThanOrEqual(8 + CROP_BY_ID.spiritRice.yield[0]);
    answer(reap);
    expect([state().bank.spirit_rice, state().kept.world.plots]).toEqual([had, []]);
  });

  it('is two beds when there are two, each for its own crops, and is dug up again for the seed', () => {
    const c = answer('work:1>home');
    expect(c.page!.buttons.filter((b) => b.label.startsWith('Sow')).map((b) => b.label)).toEqual(['Sow Spirit Grass']);
    expect(answer('work:1>sow:spiritRice').toast).toContain('does not grow');
    press(c, 'Sow Spirit Grass');
    answer('work:0>sow:spiritRice');
    answer('work:0>sow:spiritRice');
    expect(state().kept.world.plots.map((p) => p.at)).toEqual([`${YARD_ID}.pot`, `${YARD_ID}.bed`]);
    expect(state().bank).toMatchObject({ spirit_rice: 8, spirit_grass: 8 });
    answer('work:0>dig:spiritGrass');
    press(answer('work:0>home'), 'Dig it up');
    answer('work:0>dig:spiritRice');
    expect([state().bank.spirit_rice, state().kept.world.plots.length]).toEqual([9, 1]);
    for (const x of ['sow:toString', 'reap:spiritGrass', 'care', 'more:9', 'more:x', 'zzz']) answer(`work:1>${x}`);
    expect(state().kept.world.plots.length).toBe(1);
  });

  it('says what is missing before anything can be sown', () => {
    change((s) => { s.tutorial.announced = s.tutorial.announced.filter((x) => x !== 'skill:farming'); });
    const c = press(speak(), 'See to your bed');
    expect(c.page!.notes[0]).toBe('You have not learned Spirit Farming yet.');
    expect(find(c, 'Sow Spirit Rice').can).toBe(false);
  });
});

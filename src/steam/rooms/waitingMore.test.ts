// The second sheet of drafts (waitingMore.ts): the merchant at a table, the rare ore, the beasts of a den, the second hollow.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MERCHANTS } from '../../data/merchants';
import { DAY_REAL_SEC } from '../../data/time';
import { UNLOCKS } from '../../data/unlocks';
import { merchantsHere } from '../../engine/systems/merchants';
import * as steam from '../engine';
import type { RoomCame } from '../doorRoom';
import { open, setClock, state } from '../tasks/playing';
import { ROOM_BY_ID } from './run';
import { READ_KINDS } from './uses';
import { withAdded } from './waiting';
import { MORE } from './waitingMore';

const KINDS = withAdded(READ_KINDS, MORE.map((a) => a.id));
const TABLE = 'azureFoothills/cloudrest/inn/table@12#4', TEA = 'azureFoothills/cloudrest/teahouse/tea@12#4', CART = 'Trade with the travelling merchant';
const speak = (id: string) => JSON.parse(steam.speak('room', id)) as RoomCame;
const answer = (id: string, b: string) => JSON.parse(steam.answer('room', id, b)) as RoomCame;
const find = (c: RoomCame, label: string) => c.page?.buttons.find((b) => b.label === label);
const press = (id: string, label: string) => answer(id, find(speak(id), label)!.id);
/** A day on which somebody's cart is, or is not, in the Foothills. */
const onDay = (carts: boolean) => {
  for (let day = 0; day < 200; day++) {
    open('azureFoothills', [], 4, (s) => { s.spiritStones = 1e6; s.tutorial.announced = UNLOCKS.map((u) => u.key); s.time.worldSec = day * DAY_REAL_SEC + 1; });
    if (!!merchantsHere(state()).length === carts) return;
  }
  throw new Error('no such day');
};

describe('the second sheet, with a yes', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); for (const k of KINDS) ROOM_BY_ID.set(k.id, k); });
  afterEach(() => { for (const k of KINDS) ROOM_BY_ID.delete(k.id); vi.useRealTimers(); });

  it('the merchant trades at the inn and tea table only on the days they are in the land', () => {
    onDay(false);
    for (const at of [TABLE, TEA]) expect(find(speak(at), CART)).toBeUndefined();
    onDay(true);
    const who = merchantsHere(state())[0].merchant;
    for (const at of [TABLE, TEA]) {
      expect(find(speak(at), CART)!.under).toContain(who.name);
      expect(JSON.stringify(press(at, CART).page)).toContain(who.name);
    }
    expect(MERCHANTS.map((m) => m.id)).toContain(who.id);
  });
  it('the rock face of a mine tells where the rare ore is mined, and takes nothing', () => {
    onDay(false);
    const had = [state().spiritStones, JSON.stringify(state().bank)];
    const page = press('azureFoothills/cloudrest/mine/ore@12#4', 'Think where the rare ore lies').page!;
    expect(page.text[0]).toContain('asks for mining of level');
    expect(page.notes[0]).toMatch(/market/i);
    expect([state().spiritStones, JSON.stringify(state().bank)]).toEqual(had);
    expect(find(speak('azureFoothills/cloudrest/cave/ore@12#4'), 'Think where the rare ore lies')).toBeUndefined();
  });
  it('a den tells which hunting grounds hold the land’s beasts', () => {
    onDay(false);
    const text = press('azureFoothills/cloudrest/den/lair@12#4', 'Work out where the beasts are now').page!.text.join(' ');
    expect(text).toContain('The Lower Terraces');
    expect(text).toContain('Moonshadow Ridge');
  });
  it('only the caves with a second hollow send one to look', () => {
    onDay(false);
    for (const [at, label] of [['hermit/mat', 'Look for the side cell'], ['spring/mat', 'Look across the water'], ['den/lair', 'Look for the side hollow']]) {
      expect(press(`azureFoothills/cloudrest/${at}@12#4`, label).page!.text[0]).toContain('Go and see.');
    }
    expect(speak('azureFoothills/cloudrest/tomb/mat@12#4').page!.buttons.some((b) => b.label.startsWith('Look '))).toBe(false);
  });
});

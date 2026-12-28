// A thing left as a pledge and fetched back, by an invented keeper through the engine's way in.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ITEMS } from '../../data/items';
import { ORDERS_MOST, type MakerDef } from '../../data/steamWorks';
import type { GameState } from '../../engine/state';
import { pledgePays, redeemCosts } from '../../engine/systems/world/pledge';
import { newWorld, PLEDGED, repairWorld, worldAfterRebirth } from '../../engine/systems/world/state';
import * as steam from '../engine';
import type { Came } from '../page';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import { open, reopen, setClock, state } from '../tasks/playing';
import { addDefs } from './defs';
import { READ } from './read';

const KEEPER = `${YARD_ID}.keeper@12`, SWORD = 'iron_sword', PAID = pledgePays(SWORD), BACK = redeemCosts(SWORD);
const MAKER: MakerDef = { id: `${YARD_ID}.maker`, place: YARD_ID, name: 'Maker', says: 'Yes?', done: 'Here.', makes: [{ what: SWORD, n: 1, uses: [['spirit_wood', 3]], hours: 6 }] };
const speak = () => JSON.parse(steam.speak('spot', KEEPER)) as Came;
const answer = (b: string) => JSON.parse(steam.answer('spot', KEEPER, b)) as Came;
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${c.page?.buttons.map((x) => x.label).join(' | ')}`); return b; };
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
const has = () => [state().bank[SWORD] ?? 0, state().spiritStones, state().kept.world.orders.length];
const asked = () => answer(find(answer(find(answer(find(speak(), 'Leave something as').id), 'Leave something here').id), ITEMS[SWORD].name).id);
const left = () => answer(find(asked(), 'Leave it here').id);

let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  undo = addDefs({ makers: [MAKER] });
  const x = structuredClone(YARD);
  x.people[0].works = [{ is: 'pledge' }, { is: 'order', maker: MAKER.id }];
  SPOT_BY_ID.set(x.id, x);
  READ.push('pledges');
  open('redDust', [], 4, (s) => { s.bank = { [SWORD]: 2 }; s.spiritStones = 1000; });
});
afterEach(() => { undo(); READ.splice(0); SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('a pledge', () => {
  it('is not offered before the owner has read the words', () => {
    READ.splice(0);
    expect(speak().page!.buttons.some((b) => b.label.includes('pledge'))).toBe(false);
    answer(`work:0>leave:0:${SWORD}`);
    expect(has()).toEqual([2, 1000, 0]);
  });
  it('costs more to have back than was paid, for everything there is', () => {
    const all = Object.values(ITEMS).filter((i) => pledgePays(i.id) > 0);
    expect(all.length).toBeGreaterThan(100);
    expect(all.filter((i) => redeemCosts(i.id) <= pledgePays(i.id) || pledgePays(i.id) > i.sellPrice / 2).map((i) => i.id)).toEqual([]);
  });
  it('says both prices first, is left once and fetched once', () => {
    const page = asked(), once = find(page, 'Leave it here').id;
    expect(page.page!.text[0]).toContain(`To have it back costs ${BACK} spirit stones`);
    answer(once); answer(once);
    expect(has()).toEqual([1, 1000 + PAID, 1]);
    const back = find(answer(find(speak(), 'Leave something as').id), `Fetch ${ITEMS[SWORD].name}`).id;
    answer(back); answer(back);
    expect(has()).toEqual([2, 1000 + PAID - BACK, 0]);
  });
  it('is not given back without the stones, nor by a maker who has nothing to do with it', () => {
    left();
    change((s) => { s.spiritStones = BACK - 1; });
    expect(answer(`work:0>fetch:1:${SWORD}`).toast).toContain('have not got them');
    vi.setSystemTime(Date.now() + 7 * 86_400_000);
    answer('work:1>take');
    expect(has()).toEqual([1, BACK - 1, 1]);
  });
  it('is never what cannot be sold: money, what is locked, what is not there, what is worth nothing', () => {
    const none = (id: string) => { const was = has(); answer(`work:0>leave:${was[2]}:${id}`); expect(has(), id).toEqual(was); };
    const money = Object.values(ITEMS).find((i) => i.category === 'currency')!.id, free = Object.values(ITEMS).find((i) => i.sellPrice === 0 && i.category !== 'currency')?.id;
    change((s) => { s.bank[money] = 5; if (free) s.bank[free] = 5; s.locked = [SWORD]; });
    for (const id of [money, SWORD, 'spirit_wood', 'nothing', 'constructor', ...(free ? [free] : [])]) none(id);
    change((s) => { s.locked = []; s.kept.world.orders = Array.from({ length: ORDERS_MOST }, () => ({ maker: MAKER.id, what: SWORD, n: 1, since: 0, hours: 6, fine: false })); });
    none(SWORD);
  });
  it('lives through a save, and does not cross into the next life, where an order is finished and cannot be taken back', () => {
    left();
    const w = state().kept.world;
    expect(repairWorld(JSON.parse(JSON.stringify(w)), 1e9).orders).toEqual(w.orders);
    const order = { maker: MAKER.id, what: SWORD, n: 1, since: 5000, hours: 6, fine: true };
    expect(worldAfterRebirth({ ...newWorld(), orders: [{ ...w.orders[0], maker: PLEDGED }, order] }).orders).toEqual([{ ...order, since: 0, hours: 1 }]);
  });
});

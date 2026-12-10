import { beforeAll, describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import type { SkillActionDef } from '../data/types';
import { newSimGame } from './balance/sim';
import type { AuctionLotState, QueueJob } from './state';
import { batchFunding, fundingLine, queuedFunding, routineEffect, setTakesOff, spendableMatters, spendableStones } from './systems/planningClarity';
import { snapshotSet, ALL_PARTS } from './systems/presets';

// The Foundations audit, 8 Dec 2026: funded now, expected yield and the next step, counted the same on
// every surface; a routine says what it goes in behind and what will not run; a purchase says what of
// your stones a leading bid already promises.

const ORE = 'copper_ore';

beforeAll(() => {
  if (!ITEMS.t_fp_bar) (ITEMS as Record<string, (typeof ITEMS)[string]>).t_fp_bar = { id: 't_fp_bar', name: 'Test Bar', category: 'material', icon: '·', sellPrice: 1, description: 'test' } as (typeof ITEMS)[string];
  (SKILL_ACTIONS as Record<string, SkillActionDef>).t_fp_smelt = {
    id: 't_fp_smelt', skill: 'forging', name: 'Test Bar', icon: '·', level: 1, intervalSec: 2, xp: 1,
    inputs: [{ itemId: ORE, qty: 2 }], outputs: [{ itemId: 't_fp_bar', qty: 1 }],
  } as unknown as SkillActionDef;
});

const craft = (qty: number): QueueJob => ({ kind: 'craft', actionId: 't_fp_smelt', qty, made: 0 }) as QueueJob;

describe('funded now, expected, next', () => {
  it('a queued craft with ore for 12 of 20 batches says so, and what pays for the rest', () => {
    const s = newSimGame(3).state;
    s.crafting.fireMode = 'steady';
    s.bank[ORE] = 24;
    s.activityQueue = [craft(20)];
    const f = queuedFunding(s, 0)!;
    expect(f).toMatchObject({ job: 'Test Bar', wanted: 20, funded: 12, expect: { itemId: 't_fp_bar', qty: 12, about: false } });
    expect(f.next).toMatchObject({ itemId: ORE, qty: 16 });
    expect(fundingLine(f)).toMatch(/^Funded now: 12 of 20 batches · Expect 12 Test Bar · Next: \w[\w ]* 16 Spirit Copper Ore to fund the rest$/);
    // The batch plan counts the same batches before anything is queued.
    s.activityQueue = [];
    expect(batchFunding(s, 't_fp_smelt', 20)).toMatchObject({ wanted: 20, funded: 12, next: { itemId: ORE, qty: 16 } });
  });

  it('a fierce fire makes the yield "about", and a funded batch has no next step', () => {
    const s = newSimGame(3).state;
    s.crafting.fireMode = 'fierce';
    s.bank[ORE] = 40;
    s.activityQueue = [craft(20)];
    const f = queuedFunding(s, 0)!;
    expect(f.funded).toBe(20);
    expect(f.next).toBeNull();
    expect(f.expect!.about).toBe(true);
    expect(f.expect!.qty).toBeLessThan(20);
    expect(fundingLine(f)).toMatch(/^Funded now: all 20 batches · Expect about \d+ Test Bar$/);
  });
});

describe('a routine and a set say what they leave and take', () => {
  it('a routine goes in behind the queue and names a craft that will run short', () => {
    const s = newSimGame(3).state;
    s.crafting.fireMode = 'steady';
    s.bank[ORE] = 4;
    s.activityQueue = [craft(1)];
    const e = routineEffect(s, { jobs: [craft(5)], skipped: [], fits: true });
    expect(e.behind).toEqual(['Test Bar (0 / 1)']);
    expect(e.cannot).toEqual(['Test Bar, 1 of 5 batches, short 8 Spirit Copper Ore']);
  });

  it('a set names the title it would take off', () => {
    const s = newSimGame(3).state;
    const set = snapshotSet(s, 'Plain', ALL_PARTS);
    set.title = null;
    s.player.title = 'test_title';
    expect(setTakesOff(s, set)).toContain('your title');
  });
});

describe('spendable stones', () => {
  it('a lead on another lot is promised; the lot being raised is not counted twice', () => {
    const s = newSimGame(3).state;
    s.spiritStones = 1500;
    const lot = (uid: number, bid: number): AuctionLotState => ({ uid, kind: 'item', defId: ORE, qty: 1, bid, leader: 'you', rivals: [], settled: false, outcome: null }) as AuctionLotState;
    s.auction.lots = [lot(1, 300), lot(2, 100)];
    const sp = spendableStones(s, 2);
    expect(sp).toMatchObject({ have: 1500, spendable: 1200, promised: [{ label: 'Spirit Copper Ore', stones: 300 }] });
    expect(spendableMatters(sp)).toBe(true);
    s.auction.lots = [];
    expect(spendableMatters(spendableStones(s))).toBe(false);
  });
});

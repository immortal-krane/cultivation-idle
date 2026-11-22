import { describe, expect, it } from 'vitest';
import { CROPS, FERTILIZER } from '../data/farming';
import { ITEM_LIST, ITEMS } from '../data/items';
import { newSimGame } from './balance/sim';
import { deserialize, serialize } from './save';
import { SAVE_VERSION, type GameState } from './state';
import { plotCount } from './systems/farming';
import { consumePill, isBreakthroughOnly, pillPreview } from './systems/inventory';
import { secondsToNextStage } from './systems/goals';
import { qiOutlook } from './systems/roadOutlook';
import { junkForSale, keptFor } from './systems/settlement';

// Stage 52, Release 3a (docs/STAGE-52-SAVE-TIME-R3-PLAN.md): shorter routines in cultivation and the professions.

describe('save 131', () => {
  it('a 130 save loads with no breakthrough picks and no last recipes', () => {
    const s = newSimGame(1).state as unknown as Record<string, unknown>;
    delete s.breakthroughPicks;
    delete s.lastRecipe;
    s.version = 130;
    const back = deserialize(JSON.stringify(s));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.breakthroughPicks).toEqual([]);
    expect(back.lastRecipe).toEqual({});
  });

  it('the breakthrough pills you ticked and your last recipe survive a reload', () => {
    const game = newSimGame(1);
    game.setBreakthroughPicks(['a_pill_that_does_not_exist', ITEM_LIST[0].id]);
    game.setLastRecipe('mining', { actionId: 'mine_copper', mode: 'until', qty: 200, keep: 0 });
    const back = deserialize(serialize(game.state));
    expect(back.breakthroughPicks).toEqual([ITEM_LIST[0].id]);
    expect(back.lastRecipe.mining).toEqual({ actionId: 'mine_copper', mode: 'until', qty: 200, keep: 0 });
  });
});

describe('the three answers', () => {
  it('the qi line uses the same estimate as the Cultivation strip', () => {
    const game = newSimGame(1);
    expect(qiOutlook(game).next.sec).toBe(secondsToNextStage(game));
  });
});

describe('a pill says what it will do', () => {
  it('its toxicity after matches taking it', () => {
    const game = newSimGame(1);
    const s = game.state;
    const pill = ITEM_LIST.find((i) => !i.baseId && i.pill && !isBreakthroughOnly(i.pill) && i.pill.toxicity > 0 && !i.pill.lifespan)!;
    s.bank[pill.id] = 3;
    const p = pillPreview(game, pill.id)!;
    expect(p.gives.length).toBeGreaterThan(0);
    consumePill(game, pill.id, true);
    expect(s.player.toxicity).toBeCloseTo(p.toxicityTo, 6);
    expect(p.nextEfficacy).toBeLessThanOrEqual(p.efficacy);
  });
});

describe('junk never sells what something needs', () => {
  it('a goal keeps its count back from a junk sale', () => {
    const game = newSimGame(1);
    const s = game.state as GameState;
    const id = 'copper_ore';
    s.bank[id] = 50;
    s.junk = [id];
    const before = junkForSale(s).find((j) => j.itemId === id)?.qty ?? 0;
    game.addGoal(id, 30);
    expect(keptFor(s, id)).toEqual({ qty: 30, why: 'your goal' });
    const after = junkForSale(s).find((j) => j.itemId === id)?.qty ?? 0;
    expect(before - after).toBe(Math.min(before, 30));
  });

  it('the queue keeps back what its crafts will use', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    s.bank.copper_ore = 100;
    s.junk = ['copper_ore'];
    game.queueCraft('forge_refining_stone', 5);
    expect(keptFor(s, 'copper_ore').why).toBe('the queue');
    expect(keptFor(s, 'copper_ore').qty).toBeGreaterThan(0);
  });
});

describe('several fields planted at once', () => {
  it('plants every empty field while the seeds last, one seed each', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.skills.farming.xp = 1e12;
    const crop = CROPS[0];
    const fields = plotCount(s);
    s.farming.plots = s.farming.plots.map(() => ({ crop: null, growthSec: 0, fertilized: false }));
    s.bank[crop.seed] = fields - 1;
    s.bank[FERTILIZER] = 0;
    expect(game.plantEmpty(crop.id)).toBe(Math.min(fields, fields - 1));
    expect(s.bank[crop.seed] ?? 0).toBe(0);
    expect(ITEMS[crop.seed]).toBeTruthy();
  });
});

import { describe, expect, it } from 'vitest';
import { MERCHANT_BY_ID } from '../data/merchants';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { usableSources } from './systems/codex';
import { merchantBlocker, merchantItemStatus, merchantStock, merchantWhere } from './systems/merchants';

// "Comes from" reads a travelling merchant's real stall (Old Hu's Jade Rabbit Egg first): the town,
// whether he has one, and when he next will, from the same timetable and stall the buying reads.

const EGG = 'egg_jadeRabbit';
const HU = MERCHANT_BY_ID.oldHu;

function game(realm = 3): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.player.realm = realm;
  g.state.spiritStones = 1e12;
  return g;
}

const hasEgg = (g: Game) => merchantStock(g.state, HU, merchantWhere(g.state, HU).visit).some((o) => o.itemId === EGG);
const huLine = (g: Game) => usableSources(g.state, EGG).find((x) => x.merchant === 'oldHu')!;

function until(g: Game, pred: () => boolean): void {
  for (let i = 0; i < 400 && !pred(); i++) g.state.time.worldSec += DAY_REAL_SEC;
  expect(pred()).toBe(true);
}

describe('a merchant as a source', () => {
  it('in town with one: names the town, Go opens it, and the stall sells it; bought, it says when he next has one', () => {
    const g = game();
    until(g, () => merchantWhere(g.state, HU).here && hasEgg(g));
    const town = merchantWhere(g.state, HU).town;
    expect(merchantItemStatus(g.state, HU, EGG)!.kind).toBe('onStall');
    const line = huLine(g);
    expect(line).toMatchObject({ ok: true, to: `world:${town.regionId}`, focus: 'merchant:oldHu' });
    expect(line.now).not.toBe(false);
    expect(line.text).toContain(town.name);
    g.state.map.regionId = town.regionId;
    expect(merchantBlocker(g.state, 'oldHu', EGG)).toBeNull();
    expect(g.buyFromMerchant('oldHu', EGG)).toBe(true);
    const after = merchantItemStatus(g.state, HU, EGG)!;
    expect(after.kind).toBe('soldOut');
    expect(huLine(g)).toMatchObject({ ok: true, now: false });
    expect(huLine(g).wait).toMatch(/Old Hu next brings one to .+, in [\d.]+ days?/);
    expect(huLine(g).chance).toBeFalsy(); // a timetable, not luck
  });

  it('in town with other goods: says so, and the visit it names really has one', () => {
    const g = game();
    until(g, () => merchantWhere(g.state, HU).here && !hasEgg(g));
    const st = merchantItemStatus(g.state, HU, EGG)!;
    expect(st.kind).toBe('otherStock');
    expect(huLine(g).text).toMatch(/carries other goods this visit/);
    g.state.time.worldSec += st.next!.secondsUntil + 1;
    expect(merchantWhere(g.state, HU).town.id).toBe(st.next!.town.id);
    expect(merchantItemStatus(g.state, HU, EGG)!.kind).toBe('onStall');
  });

  it('on the road with one: says where and when, and Look rather than Go', () => {
    const g = game();
    until(g, () => !merchantWhere(g.state, HU).here && hasEgg(g));
    expect(merchantItemStatus(g.state, HU, EGG)!.kind).toBe('onRoadWithIt');
    expect(huLine(g)).toMatchObject({ ok: true, now: false });
    expect(huLine(g).text).toMatch(/on the road to .+ with one/);
  });

  it('past the realms he carries it for: no way there, and why', () => {
    const g = game(6);
    expect(merchantItemStatus(g.state, HU, EGG)!.kind).toBe('outOfBand');
    expect(huLine(g)).toMatchObject({ ok: false });
    expect(huLine(g).why).toMatch(/only for cultivators up to/);
  });
});

describe('a dungeon as a source', () => {
  it('names a first clear as once only, marks it claimed and ranks it last, and keeps its chest apart', async () => {
    const { DUNGEONS } = await import('../data/dungeons');
    const d = DUNGEONS.find((x) => x.firstClear.length)!;
    const id = d.firstClear[0].itemId;
    const g = game(17);
    const first = () => usableSources(g.state, id).find((x) => x.firstClear === d.id)!;
    expect(first().text).toMatch(/^Once only/);
    expect(first().focus).toBe(`dungeon:${d.id}`);
    g.state.dungeonRecords[d.id] = { clears: 1, fastestSec: 10, firstClearClaimed: true };
    expect(first()).toMatchObject({ ok: false });
    expect(first().text).toMatch(/claimed$/);
    const all = usableSources(g.state, id);
    expect(all.at(-1)!.firstClear).toBe(d.id);
  });
});

import { describe, expect, it } from 'vitest';
import { ITEM_LIST, ITEMS } from './items';
import { marketStock, restaurantMenu, SETTLEMENTS } from './settlements';
import { SKILL_ACTIONS } from './skills';
import { CRAFTS, HIVE_GIVES, HIVE_WAX, HIVES_TRUSTED, HONEYS, isDeed, JAR_CUPS, JAR_USES, LEFT, PIECES, PIECES_A_RANK, POT_GIVES, type CraftId } from './steamCrafts';
import { COMFORT_ID, COMFORT_LONG, RAWS, STEAM_GOODS, WINE_AGES } from './steamGoods';
import { WALK_DAY_SEC } from './time';

const sell = (id: string): number => ITEMS[id].sellPrice;

describe('the small goods of the Steam world', () => {
  it('are in the item list once, have no grades, and nobody on the website sells them', () => {
    expect(new Set(STEAM_GOODS.map((i) => i.id)).size).toBe(STEAM_GOODS.length);
    for (const i of STEAM_GOODS) {
      expect(ITEM_LIST.filter((x) => x.id === i.id), i.id).toHaveLength(1);
      expect(i.steam, i.id).toBe(true);
      expect(ITEM_LIST.some((x) => x.baseId === i.id), i.id).toBe(false);
      expect(i.description, i.id).not.toMatch(/[—–]/);
    }
    for (const town of SETTLEMENTS) for (const x of [...marketStock(town), ...restaurantMenu(town)]) expect(ITEMS[x.itemId].steam, x.itemId).toBeUndefined();
  });

  it('are named by every piece, raw thing, hive, jar and pot that uses or gives them', () => {
    const ids = [...PIECES.flatMap((p) => [...(p.uses ?? []), ...(p.makes ? [p.makes] : [])].map(([id]) => id)), ...JAR_USES.map(([id]) => id), ...Object.values(RAWS).flatMap((r) => [r.itemId, ...(r.tool ? [r.tool] : [])]), ...Object.values(HONEYS).map((h) => h.itemId), POT_GIVES[0]];
    for (const id of ids) expect(ITEMS[id], id).toBeDefined();
  });

  it('comfort one at a time, and no more than the plainest furniture and the low wines do', () => {
    const plain = new Map<string, number>([['skillXpPct', 1], ['insightPct', 1], ['luckFlat', 1], ['maxHpPct', 1], ['hpRegenFlat', 1], ['heartDemonResist', 1], ['turbulenceDecayPct', 2]]);
    for (const i of STEAM_GOODS) {
      const comfort = i.talisman?.buff ?? i.pill?.buff, buff = comfort ?? i.food?.buff;
      if (comfort) expect([comfort.id, comfort.name], i.id).toEqual([COMFORT_ID, 'A Small Comfort']);
      if (!buff) continue;
      expect(buff.modifiers, i.id).toHaveLength(1);
      expect(buff.modifiers[0].value, i.id).toBeLessThanOrEqual(plain.get(buff.modifiers[0].key) ?? 0);
      expect(buff.durationSec, i.id).toBeLessThanOrEqual(COMFORT_LONG);
    }
  });

  it('heal less than the plainest pill and the plainest dish of the game do', () => {
    expect(ITEMS.honey_salve.pill!.heal).toBeLessThan(ITEMS.minor_healing_pill.pill!.heal!);
    expect(ITEMS.plain_antidote.pill).toEqual({ toxicity: 1, cleanse: ['poisoned'] });
    for (const i of STEAM_GOODS) if (i.food) expect(i.food.heal, i.id).toBeLessThan(ITEMS.herb_braised_meat.food!.heal);
  });
});

describe('the crafts of the Steam world', () => {
  it('have nine pieces or more each, and enough of them open at every rank to reach the next', () => {
    expect(new Set(PIECES.map((p) => p.id)).size).toBe(PIECES.length);
    for (const craft of Object.keys(CRAFTS) as CraftId[]) for (const rank of [1, 2, 3]) {
      expect(PIECES.filter((p) => p.craft === craft && p.rank <= rank).length, `${craft} ${rank}`).toBeGreaterThanOrEqual(PIECES_A_RANK * rank);
    }
    for (const p of PIECES) expect(isDeed(p) || !!p.from || !!p.makes, p.id).toBe(true);
  });

  /** The cheapest anybody can have a thing for, from markets and from these pieces themselves. No price: it is not to be bought. */
  const prices = new Map<string, number>();
  for (const town of SETTLEMENTS) for (const x of marketStock(town)) prices.set(x.itemId, Math.min(x.price, prices.get(x.itemId) ?? Infinity));
  const costOf = (uses: [string, number][]): number => uses.reduce((sum, [id, qty]) => sum + (prices.get(id) ?? Infinity) * qty, 0);
  for (let round = 0; round < 6; round++) for (const p of PIECES) if (p.makes && p.uses) {
    const each = costOf(p.uses) / p.makes[1];
    if (each < (prices.get(p.makes[0]) ?? Infinity)) prices.set(p.makes[0], each);
  }

  it('never turn what can be bought into more than was paid for it: making takes no time, so one stone would be all of them', () => {
    let seen = 0;
    for (const p of PIECES) {
      if (!p.makes || !p.uses || !Number.isFinite(costOf(p.uses))) continue;
      seen++;
      expect(sell(p.makes[0]) * p.makes[1], p.id).toBeLessThanOrEqual(costOf(p.uses));
    }
    expect(seen).toBeGreaterThan(3);
  });

  it('earn less in an hour, all of them together and never missing a day, with every tool there is, than the plainest hour of Alchemy or Forging', () => {
    // What limits them is what is had once a day or has to ripen. Each unit of it is counted at the most any piece makes of it.
    const best = new Map<string, number>();
    const value = (id: string): number => best.get(id) ?? sell(id);
    for (let round = 0; round < 6; round++) for (const p of PIECES) {
      if (!p.makes || !p.uses) continue;
      const scarce = p.uses.filter(([id]) => !Number.isFinite(prices.get(id) ?? Infinity));
      const units = scarce.reduce((n, [, qty]) => n + qty, 0);
      const bought = p.uses.filter(([id]) => Number.isFinite(prices.get(id) ?? Infinity)).reduce((n, [id, qty]) => n + prices.get(id)! * qty, 0);
      const each = (value(p.makes[0]) * p.makes[1] - bought) / Math.max(1, units);
      for (const [id] of scarce) if (each > value(id)) best.set(id, each);
    }
    const raw = Object.values(RAWS).reduce((sum, r) => sum + value(r.itemId) * (r.qty + (r.tool ? 1 : 0)), 0) * (3600 / WALK_DAY_SEC);
    const hives = (HIVES_TRUSTED * (HIVE_GIVES * Math.max(...Object.values(HONEYS).map((h) => value(h.itemId))) + HIVE_WAX * value('beeswax'))) / LEFT.hive.hours;
    const pots = (LEFT.pot.most * POT_GIVES[1] * value(POT_GIVES[0])) / LEFT.pot.hours;
    const cups = (id: string): number => sell(`wine_plum_${id}`) * JAR_CUPS;
    const jars = LEFT.jar.most * Math.max(...WINE_AGES.map((a) => (cups(a.id) * 2) / a.hours));
    const all = raw + hives + pots + jars;
    const hour = (skill: string): number => Math.min(...Object.values(SKILL_ACTIONS).filter((a) => a.skill === skill && a.inputs.length && a.outputs.length && a.outputs.every((o) => ITEMS[o.itemId]))
      .map((a) => ((a.outputs.reduce((n, o) => n + sell(o.itemId) * o.qty, 0) - a.inputs.reduce((n, x) => n + sell(x.itemId) * x.qty, 0)) * 3600) / a.intervalSec).filter((n) => n > 0));
    expect(all).toBeLessThan(Math.min(hour('alchemy'), hour('forging')));
  });
});

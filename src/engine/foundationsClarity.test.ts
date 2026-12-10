import { describe, expect, it } from 'vitest';
import { GU_LIST, STARVE_DAYS } from '../data/gu';
import { MAX_DAO_LEVEL } from '../data/daos';
import { SKILL_ACTIONS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { isQualitySkill } from './systems/crafting';
import { guLarder, guWaitingText, orderQuote, readingOnBreakthrough, readingOnCraft } from './systems/foundationsClarity';
import { addItem } from './systems/inventory';
import { dailyUpkeep, daysOfFood } from './systems/gu';
import { orderMaterials } from './systems/standingOrder';

// The Foundations audit, 8 Dec 2026: Gu food in real time with protected Gu apart, today's reading
// on the breakthrough and craft it moves, and a standing order's terms.

function game(realm = 6): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  g.state.player.luck = 50;
  g.state.daily.fortune = 0;
  return g;
}

function hold(g: Game, id: string): number {
  const uid = g.state.gu.nextUid++;
  g.state.gu.held.push({ uid, defId: id, hungryDays: 0, fedTotal: 0, refinedAt: 0, grade: 0 });
  return uid;
}

/** Two Gu that eat the same thing. */
function sharedEaters(): [string, string, string] {
  for (const a of GU_LIST) {
    const b = GU_LIST.find((x) => x.id !== a.id && x.upkeep.itemId === a.upkeep.itemId);
    if (b) return [a.id, b.id, a.upkeep.itemId];
  }
  throw new Error('no two Gu share a food');
}

describe('the Foundations audit, 8 Dec 2026', () => {
  it('Gu food: the shared stock in real time, the choice to carry fewer, and protected Gu left off the bill', () => {
    const g = game();
    const [a, b, food] = sharedEaters();
    hold(g, a);
    const second = hold(g, b);
    addItem(g.state, food, 1000);
    let larder = guLarder(g.state);
    const line = larder.lines.find((l) => l.itemId === food)!;
    expect(line.eaters).toHaveLength(2);
    expect(line.days).toBe(Math.floor(line.have / line.perDay));
    expect(line.realSec).toBe(line.days * DAY_REAL_SEC);
    // Without the hungrier one, the stock lasts longer.
    expect(line.without!.realSec).toBeGreaterThan(line.realSec);
    expect(larder.ordinary).toHaveLength(2);
    expect(larder.starveSec).toBe(STARVE_DAYS * DAY_REAL_SEC);

    // A Gu Spirit's swarm tends the second: off the bill, listed as protected.
    g.state.player.race = 'guspirit';
    g.state.raceLife.swarm.tend = second;
    larder = guLarder(g.state);
    expect(larder.ordinary).toHaveLength(1);
    expect(larder.protectedGu.map((p) => p.why).join()).toContain('swarm');
    expect(larder.lines.find((l) => l.itemId === food)!.eaters).toHaveLength(1);
    // The Gu page's older figures follow the same rule: the tended one is off the daily bill, the
    // other's food lasts as long as the larder says, and the tended one never runs out.
    const bill = dailyUpkeep(g.state).find((x) => x.itemId === food)!;
    expect(bill.qty).toBe(larder.lines.find((l) => l.itemId === food)!.perDay);
    const tendedGu = g.state.gu.held.find((x) => x.uid === second)!;
    const otherGu = g.state.gu.held.find((x) => x.uid !== second)!;
    expect(daysOfFood(g.state, tendedGu)).toBe(Infinity);
    expect(daysOfFood(g.state, otherGu)).toBe(larder.lines.find((l) => l.itemId === food)!.days);

    // At Unity none can die: every Gu protected, and the Overview says it only sleeps.
    g.state.raceLife.swarm.tend = null;
    g.state.gu.held[0].hungryDays = 10;
    expect(guWaitingText(g.state, (s) => `${s}s`)).toContain(`${(STARVE_DAYS - 10) * DAY_REAL_SEC}s`);
    g.state.daos.gu.level = MAX_DAO_LEVEL;
    g.state.legacy.daoBuild.utility = ['gu'];
    larder = guLarder(g.state);
    expect(larder.canDie).toBe(false);
    expect(larder.ordinary).toHaveLength(0);
    expect(larder.protectedGu).toHaveLength(2);
    expect(guWaitingText(g.state, (s) => `${s}s`)).toContain('sleeps');
  });

  it("today's reading: said as its share of the breakthrough and of a craft's likely quality", () => {
    const g = game();
    expect(readingOnBreakthrough(g, Date.now())).toBeNull();
    g.state.daily.fortune = 10;
    const r = readingOnBreakthrough(g, Date.now())!;
    // luckBreakthroughBonus is 0.1% a point of luck: ten points of fortune, +1%.
    expect(r.fortunePct).toBe(1);
    expect(r.recastThreads).toBeGreaterThan(0);

    const craft = Object.values(SKILL_ACTIONS).find((d) => isQualitySkill(d.skill))!;
    expect(readingOnCraft(g, craft, Date.now())!.qualityShift).toBeGreaterThan(0);
    g.state.daily.fortune = -10;
    expect(readingOnCraft(g, craft, Date.now())!.qualityShift).toBeLessThan(0);
    g.state.daily.fortune = 0;
    expect(readingOnCraft(g, craft, Date.now())).toBeNull();
  });

  it('a standing order quotes what comes, how often and what each one costs', () => {
    const g = game(9);
    const itemId = orderMaterials(g.state)[0].outputs[0].itemId;
    const q = orderQuote(itemId)!;
    expect(q.everySec).toBe(DAY_REAL_SEC);
    expect(q.perHour).toBe(Math.round((q.perDelivery * 3600) / DAY_REAL_SEC));
    expect(q.monthSec).toBe(30 * DAY_REAL_SEC);
    expect(Math.abs(q.eachPrice * q.perDelivery * 30 - q.monthFee)).toBeLessThanOrEqual(q.perDelivery * 30);
    expect(orderQuote('not_an_item')).toBeNull();
  });
});

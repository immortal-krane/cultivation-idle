import { gradeIndex } from '../data/grades';
import { describe, expect, it } from 'vitest';
import { MANUAL_LIST } from '../data/manuals';
import { PAVILION_FLOORS, pavilionRankRequired, pavilionStock, pavilionUpgradeCost } from '../data/pavilion';
import { TECHNIQUE_LIST } from '../data/combat';
import { Game } from './game';
import { availableScriptures, knowsScripture } from './systems/sect';
import { createInitialState } from './state';

function member(contribution = 0, rank = 4, floor = 1): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'male',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian',
  });
  g.state.sect = { ...g.state.sect, id: 'azureCloud', rank, contribution, pavilionFloor: floor };
  return g;
}

describe('the Scripture Pavilion', () => {
  it('stocks scriptures and nothing else', () => {
    // A pavilion is a library. Pills, flags and swords stay in the treasury.
    const stock = pavilionStock();
    expect(stock.length).toBeGreaterThan(20);
    for (const e of stock) expect(['technique', 'manual']).toContain(e.kind);
  });

  it('never sells a path its own ladder back to it', () => {
    // The eighteen ranks of techniques are taught by walking the path. Shelving them would be
    // charging a cultivator for something they were going to be given.
    const innate = new Set(TECHNIQUE_LIST.filter((t) => t.innate).map((t) => t.id));
    for (const e of pavilionStock()) {
      if (e.kind === 'technique') expect(innate.has(e.id), `${e.name} is innate and on a shelf`).toBe(false);
    }
  });

  it('shelves every manual up to Heaven grade somewhere reachable', () => {
    // Above Heaven a method is found, not lent (data/catalogueArts.ts): no sect's library holds it.
    const shelved = new Set(pavilionStock().filter((e) => e.kind === 'manual').map((e) => e.id));
    for (const m of MANUAL_LIST.filter((x) => gradeIndex(x.grade) <= gradeIndex('heaven'))) expect(shelved.has(m.id), `${m.name} is on no floor`).toBe(true);
  });

  it('puts something new on every floor, so climbing is worth it', () => {
    const stock = pavilionStock();
    for (let floor = 1; floor <= PAVILION_FLOORS; floor++) {
      expect(stock.filter((e) => e.floor === floor).length, `floor ${floor} is empty`).toBeGreaterThan(0);
    }
  });

  it('shelves the rare things high and the common things low', () => {
    const stock = pavilionStock();
    const lowest = (grade: string) => Math.min(...stock.filter((e) => e.grade === grade).map((e) => e.floor));
    expect(lowest('mortal')).toBeLessThan(lowest('spiritual'));
    expect(lowest('spiritual')).toBeLessThan(lowest('earth'));
    expect(lowest('earth')).toBeLessThan(lowest('heaven'));
  });

  it('costs more the higher you climb', () => {
    for (let f = 2; f <= PAVILION_FLOORS; f++) {
      expect(pavilionUpgradeCost(f)).toBeGreaterThan(pavilionUpgradeCost(f - 1));
    }
    expect(pavilionRankRequired(PAVILION_FLOORS)).toBeGreaterThan(pavilionRankRequired(1));
  });

  it('shows only the floors you have opened', () => {
    const low = member(0, 4, 1);
    const high = member(0, 4, PAVILION_FLOORS);
    expect(availableScriptures(low.state).length).toBeLessThan(availableScriptures(high.state).length);
    for (const e of availableScriptures(low.state)) expect(e.floor).toBe(1);
  });

  it('refuses to open a floor you cannot afford, and takes nothing for the refusal', () => {
    const g = member(10, 4, 1);
    g.upgradePavilion();
    expect(g.state.sect.pavilionFloor).toBe(1);
    expect(g.state.sect.contribution).toBe(10);
  });

  it('refuses a floor your rank does not permit, however rich you are', () => {
    // The point of a rank gate: the ninth floor is not a thing you grind missions into.
    const g = member(10_000_000, 0, 3);
    g.upgradePavilion();
    expect(g.state.sect.pavilionFloor, 'rank was ignored').toBe(3);
    expect(g.state.sect.contribution).toBe(10_000_000);
  });

  it('opens a floor when both prices are met, and charges exactly once', () => {
    const cost = pavilionUpgradeCost(1);
    const g = member(cost + 5, 4, 1);
    g.upgradePavilion();
    expect(g.state.sect.pavilionFloor).toBe(2);
    expect(g.state.sect.contribution).toBe(5);
  });

  it('teaches what you pay for, and keeps it', () => {
    const g = member(1_000_000, 4, PAVILION_FLOORS);
    const entry = availableScriptures(g.state).find((e) => e.kind === 'manual' && !knowsScripture(g.state, e))!;
    const before = g.state.sect.contribution;

    g.studyScripture(entry.key);
    expect(g.state.player.learnedManuals).toContain(entry.id);
    expect(g.state.sect.contribution).toBe(before - entry.cost);
  });

  it('will not sell you the same scripture twice', () => {
    const g = member(1_000_000, 4, PAVILION_FLOORS);
    const entry = availableScriptures(g.state).find((e) => e.kind === 'technique' && !knowsScripture(g.state, e))!;
    g.studyScripture(entry.key);
    const after = g.state.sect.contribution;

    g.studyScripture(entry.key);
    expect(g.state.sect.contribution, 'charged twice for one scripture').toBe(after);
    expect(g.state.player.learnedTechniques.filter((id) => id === entry.id)).toHaveLength(1);
  });

  it('will not sell you something shelved above you', () => {
    const g = member(10_000_000, 4, 1);
    const high = pavilionStock().find((e) => e.floor === PAVILION_FLOORS)!;
    g.studyScripture(high.key);
    expect(g.state.sect.contribution, 'sold from a sealed floor').toBe(10_000_000);
  });
});

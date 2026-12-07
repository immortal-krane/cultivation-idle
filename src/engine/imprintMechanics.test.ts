import { describe, expect, it } from 'vitest';
import { DAWN_CHANCE } from '../data/imprints';
import { ITEMS } from '../data/items';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { commandBlocker } from './rankedAscent';
import { serialize, upgradeRaw } from './save';
import { addItem, itemCount } from './systems/inventory';
import { buildingPurse, creditFor, deepenRoot, payBuilding } from './systems/imprintFortune';
import { answerRetreat, chooseMeridians, earnRescue, familiarDose, holdForRetreat, noteFamiliarDose, retreatCost, retreatOffered, retreatYears, useRescue } from './systems/imprintLife';
import { armSpare, bargains, bindWorkshop, borrowDawn, dawnChance, keepSparePill, setDawn, spareBlocker, strikeBargain } from './systems/imprintExtras';
import { MONSTERS } from '../data/combat';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { completeAction } from './systems/skills';
import type { DaoId } from '../data/daos';
import { impOf } from './systems/imprints';

// The Imprint rework's second pass: Fortune, Life and the twelve extra perks (data/imprints.ts).

function engrave(g: Game, ...perks: string[]) {
  for (const id of perks) g.state.legacy.perks[id] = 1;
  g.invalidate();
}

describe('the imprint mechanics', () => {
  it('Roots Run Deep deepens only the chosen element, never past 100', () => {
    const root = { elements: [{ element: 'fire', purity: 60 }, { element: 'water', purity: 98 }] } as never;
    const fire = deepenRoot(root, 'fire', 10) as unknown as { elements: { element: string; purity: number }[] };
    expect(fire.elements.map((e) => e.purity)).toEqual([70, 98]);
    const water = deepenRoot(root, 'water', 10) as unknown as { elements: { purity: number }[] };
    expect(water.elements[1].purity).toBe(100);
    expect(deepenRoot(root, 'earth', 10)).toBe(root);
  });

  it('Hidden Inheritance credit is worth twice the stones, and building spends it first', () => {
    const g = newSimGame(5);
    expect(creditFor(500)).toBe(1000);
    impOf(g.state).credit = 300;
    g.state.spiritStones = 1000;
    expect(buildingPurse(g.state)).toBe(1300);
    payBuilding(g.state, 500);
    expect(impOf(g.state).credit).toBe(0);
    expect(g.state.spiritStones).toBe(800);
  });

  it('Ageless holds old age off once a life, and the retreat costs stones for years', () => {
    const g = newSimGame(6);
    expect(holdForRetreat(g)).toBe(false);
    engrave(g, 'ageless');
    expect(holdForRetreat(g)).toBe(true);
    expect(retreatOffered(g.state)).toBe(true);
    const realm = g.state.player.realm;
    g.state.spiritStones = retreatCost(realm) - 1;
    expect(answerRetreat(g, true)).toBe(false);
    g.state.spiritStones = retreatCost(realm);
    const before = g.state.player.lifespanBonus;
    expect(answerRetreat(g, true)).toBe(true);
    expect(g.state.player.lifespanBonus).toBe(before + retreatYears(realm));
    expect(g.state.spiritStones).toBe(0);
    expect(holdForRetreat(g)).toBe(false);
  });

  it('Gentle Fate earns one rescue that keeps half the bag, then is spent', () => {
    const g = newSimGame(7);
    earnRescue(g, 'a villager');
    expect(useRescue(g, { herb: 5 }, 10)).toBeNull();
    engrave(g, 'gentleFate');
    earnRescue(g, 'a villager');
    expect(useRescue(g, { herb: 5, ore: 1 }, 11)).toEqual({ bag: { herb: 2 }, stones: 5 });
    expect(useRescue(g, { herb: 5 }, 10)).toBeNull();
  });

  it('Seasoned Meridians: the familiar pill’s first dose in each realm leaves no toxicity', () => {
    const g = newSimGame(8);
    const pill = Object.keys(ITEMS).find((id) => ITEMS[id].pill && !ITEMS[id].pill!.book && !ITEMS[id].doseOf)!;
    addItem(g.state, pill, 2);
    expect(chooseMeridians(g, pill)).toBe(false);
    engrave(g, 'pillTolerance');
    expect(chooseMeridians(g, pill)).toBe(true);
    expect(familiarDose(g.state, pill)).toBe(true);
    noteFamiliarDose(g.state, pill);
    expect(familiarDose(g.state, pill)).toBe(false);
    g.state.player.realm += 1;
    expect(familiarDose(g.state, pill)).toBe(true);
  });

  it('Borrowed Dawn turns half the first hour away into breakthrough chance, once until spent', () => {
    const g = newSimGame(9);
    engrave(g, 'borrowedDawn');
    g.state.player.cultivation = 1000;
    borrowDawn(g, 400);
    expect(g.state.player.cultivation).toBe(1000);
    setDawn(g, 'stability');
    borrowDawn(g, 400);
    expect(g.state.player.cultivation).toBe(800);
    expect(dawnChance(g.state)).toBe(DAWN_CHANCE);
    borrowDawn(g, 400);
    expect(g.state.player.cultivation).toBe(800);
  });

  it('The Spare Pill gives a pill back only when the roll would have held without it, once a realm', () => {
    const g = newSimGame(10);
    expect(spareBlocker(g.state)).toMatch(/Engrave/);
    engrave(g, 'sparePill');
    const pill = Object.keys(ITEMS).find((id) => ITEMS[id].pill)!;
    const had = itemCount(g.state, pill);
    armSpare(g, true);
    keepSparePill(g, 0.5, 0.4, [pill]);
    expect(itemCount(g.state, pill)).toBe(had);
    keepSparePill(g, 0.3, 0.4, [pill]);
    expect(itemCount(g.state, pill)).toBe(had + 1);
    expect(spareBlocker(g.state)).toMatch(/already/);
  });

  it('Dao in the Workshop: a craft of the bound skill teaches the bound Dao', () => {
    const g = newSimGame(12);
    engrave(g, 'daoWorkshop');
    const fire = g.state.daos.fire as { level: number; percent: number };
    fire.level = 1;
    expect(bindWorkshop(g, 'fire' as DaoId, 'alchemy')).toBe(true);
    const def = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && SKILLS[a.skill].kind !== 'gathering')!;
    for (const i of def.inputs) addItem(g.state, i.itemId, i.qty * 2);
    const before = fire.level * 1000 + fire.percent;
    expect(() => completeAction(g, def)).not.toThrow();
    expect(fire.level * 1000 + fire.percent).toBeGreaterThan(before);
  });

  it('A Collector’s Bargain trades three of one boss trophy for one never had', () => {
    const g = newSimGame(13);
    engrave(g, 'collectorsBargain');
    for (const m of Object.values(MONSTERS)) if (m.boss) for (const l of m.loot) addItem(g.state, l.itemId, 3);
    for (const id of Object.keys(g.state.codex.items)) delete g.state.codex.items[id];
    const deal = bargains(g.state)[0];
    expect(deal).toBeDefined();
    const had = itemCount(g.state, deal.get);
    expect(strikeBargain(g, deal.boss, deal.give, deal.get)).toBe(true);
    expect(itemCount(g.state, deal.get)).toBe(had + 1);
  });

  it('keeps the new records through a save, and blocks every new command in a ranked season', () => {
    const g = newSimGame(11);
    engrave(g, 'gentleFate', 'borrowedDawn');
    earnRescue(g, 'a villager');
    setDawn(g, 'stability');
    const back = upgradeRaw(JSON.parse(serialize(g.state)));
    expect(back.legacy.carry?.life.imp).toMatchObject({ rescue: true, dawn: 'stability' });
    for (const op of ['setDawn', 'armSpare', 'answerRetreat', 'chooseMeridians', 'strikeBargain', 'sealHeirloom', 'makeAppointment', 'chooseFork']) {
      expect(commandBlocker({ at: 0, op, args: [] })).toMatch(/not allowed/);
    }
  });
});

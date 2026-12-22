import { describe, expect, it } from 'vitest';
import { ITEM_LIST, ITEMS } from '../data/items';
import { ABILITY_LEVEL, DAO_ABILITY_BY_DAO } from '../data/daoAbilities';
import { RESISTANCE_CAP } from '../data/resistance';
import { Game } from './game';
import { createInitialState, type SecretRealmRun } from './state';
import { toxicityThreshold, playerStats } from './stats';
import { addItem, equipItem, pillDose, pillPreview, unequipSlot, useItem, wearPathGear } from './systems/inventory';
import { useSupplies } from './systems/secretRealm';

// Six item fixes (2026-12-05): no fruit wasted on full roots, an expedition's pill paid like any
// other, one toxicity sum for bulk use, the Codex not counting gear moved in and out of the ring, a
// preview in your own numbers, and bulk use saying once why it stopped.

const FRUIT = 'heaven_defying_fruit';
const HEAL = 'minor_healing_pill';
const CLEANSE = 'body_tempering_pill';
const STABILITY = 'base_consolidation_pill';

function game(roots: number[] = [50, 50]): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: roots.map((purity, i) => ({ element: (['wood', 'fire', 'water'] as const)[i], purity })) },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return g;
}

function medicine(g: Game): void {
  g.state.daos.medicine.level = ABILITY_LEVEL;
  g.state.legacy.daoBuild[DAO_ABILITY_BY_DAO.medicine!.slot] = ['medicine'];
  g.invalidate();
}

const lastLog = (g: Game) => g.state.log.at(-1)!.text;
const maxHp = (g: Game) => playerStats(g.state, g.mods()).maxHp;

describe('the Heaven-Defying Spirit Fruit', () => {
  it('Use 5 on roots at 98 eats one and keeps four, and says why it stopped', () => {
    const g = game([98, 98]);
    g.state.bank[FRUIT] = 5;
    expect(g.usePills(FRUIT, 5)).toBe(1);
    expect(g.state.bank[FRUIT]).toBe(4);
    expect(g.state.player.root.elements.map((e) => e.purity)).toEqual([100, 100]);
    expect(lastLog(g)).toBe('Took 1 pill of Heaven-Defying Spirit Fruit. Stopped because every spirit root is already at 100 purity.');
  });

  it('roots at 100 and 85 take two, and the second ends at 100', () => {
    const g = game([100, 85]);
    g.state.bank[FRUIT] = 5;
    expect(g.usePills(FRUIT, 5)).toBe(2);
    expect(g.state.bank[FRUIT]).toBe(3);
    expect(g.state.player.root.elements.map((e) => e.purity)).toEqual([100, 100]);
  });

  it('a single use on full roots is refused and leaves the ring and resistance alone', () => {
    const g = game([100, 100]);
    g.state.bank[FRUIT] = 2;
    expect(useItem(g, FRUIT)).toBe(false);
    expect(g.state.bank[FRUIT]).toBe(2);
    expect(g.state.resistance.byPill[FRUIT] ?? 0).toBe(0);
    expect(lastLog(g)).toContain('every spirit root is already at 100 purity');
  });
});

describe('a healing pill on an expedition', () => {
  it('costs the same potency, toxicity and resistance as an ordinary dose, and heals only the expedition', () => {
    const setup = () => {
      const g = game();
      medicine(g);
      g.state.bank[HEAL] = 3;
      g.state.player.toxicity = 20;
      g.state.resistance.byPill[HEAL] = 30;
      g.state.autoHeal.itemId = HEAL;
      return g;
    };
    const plain = setup();
    const expected = pillDose(plain, HEAL)!;
    expect(expected.toxicityAdded).toBeLessThan(ITEMS[HEAL].pill!.toxicity); // the Medicine discount is in
    plain.state.player.hp = 1;
    useItem(plain, HEAL);

    const away = setup();
    const hpBefore = away.state.player.hp;
    const run = { hp: 1, supplies: 1 } as SecretRealmRun;
    useSupplies(away, run);

    expect(run.supplies).toBe(0);
    expect(run.hp).toBeCloseTo(Math.min(maxHp(away), 1 + ITEMS[HEAL].pill!.heal! * expected.efficacy), 6);
    expect(away.state.player.toxicity).toBeCloseTo(plain.state.player.toxicity, 9);
    expect(away.state.resistance.byPill[HEAL]).toBe(plain.state.resistance.byPill[HEAL]);
    expect(away.state.bank[HEAL]).toBe(plain.state.bank[HEAL]);
    expect(away.state.player.hp).toBe(hpBefore);
  });
});

describe('bulk pills and the toxicity limit', () => {
  it('takes a discounted dose landing exactly on the limit, and leaves the next in the ring', () => {
    const g = game();
    medicine(g);
    g.state.circulation.phase = 'stabilize';
    g.state.bank[STABILITY] = 5;
    const added = pillDose(g, STABILITY)!.toxicityAdded;
    expect(added).toBeLessThan(ITEMS[STABILITY].pill!.toxicity);
    g.state.player.toxicity = toxicityThreshold(g.mods()) - added;
    expect(g.usePills(STABILITY, 5)).toBe(1);
    expect(g.state.bank[STABILITY]).toBe(4);
    expect(g.state.player.toxicity).toBeCloseTo(toxicityThreshold(g.mods()), 9);
    expect(lastLog(g)).toMatch(/^Took 1 pill of Base Consolidation Pill\. Stopped because another would carry your toxicity to \d+, over your limit of \d+\.$/);
  });
});

describe('the Codex counts what you obtain, not what you move', () => {
  const sword = ITEM_LIST.find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq === 0 && !i.baseId)!;
  const obtained = (g: Game) => g.state.codex.items[sword.id] ?? 0;

  it('equip and unequip five times stays at 1; a second sword makes 2', () => {
    const g = game();
    g.state.equipment.weapon = null;
    g.state.bank[sword.id] = 1;
    g.state.codex.items[sword.id] = 1;
    for (let i = 0; i < 5; i++) {
      equipItem(g, sword.id);
      unequipSlot(g, 'weapon');
    }
    expect(obtained(g)).toBe(1);
    expect(g.state.bank[sword.id]).toBe(1);
    addItem(g.state, sword.id, 1);
    expect(obtained(g)).toBe(2);
  });

  it('replacing worn gear and a path swap do not count either', () => {
    const g = game();
    const other = ITEM_LIST.find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq === 0 && i.id !== sword.id && !i.baseId)!;
    g.state.equipment.weapon = null;
    g.state.bank[sword.id] = 1;
    g.state.bank[other.id] = 1;
    g.state.codex.items[sword.id] = 1;
    g.state.codex.items[other.id] = 1;
    equipItem(g, sword.id);
    equipItem(g, other.id); // the sword goes back to the ring
    g.state.player.gearByPath.jian = { weapon: sword.id, robe: null, treasure: null };
    expect(wearPathGear(g, 'jian')).toBe(1); // the other goes back
    expect(g.state.equipment.weapon).toBe(sword.id);
    expect(obtained(g)).toBe(1);
    expect(g.state.codex.items[other.id]).toBe(1);
  });
});

describe('"One now gives", in your own numbers', () => {
  it('heals only what is missing', () => {
    const g = game();
    g.state.bank[HEAL] = 1;
    g.state.player.hp = maxHp(g) - 5;
    expect(pillPreview(g, HEAL)!.gives[0]).toBe('5 vitality (all you are missing)');
  });

  it('shows each root its real gain', () => {
    const g = game([98, 100]);
    g.state.bank[FRUIT] = 1;
    const p = pillPreview(g, FRUIT)!;
    expect(p.gives[0]).toBe('Wood root +2 (to 100), Fire root nothing (already 100)');
    expect(p.refused).toBeUndefined();
  });

  it('a cure or a buff still shows at full health, and the pill is not refused', () => {
    const g = game();
    g.state.bank[CLEANSE] = 1;
    g.state.player.hp = maxHp(g);
    const p = pillPreview(g, CLEANSE)!;
    expect(p.refused).toBeUndefined();
    expect(p.gives.join(' ')).toMatch(/Tempered Body/);
    expect(useItem(g, CLEANSE)).toBe(true);
  });
});

describe('bulk use says once why it stopped', () => {
  it('stops at the resistance limit', () => {
    const g = game();
    g.state.circulation.phase = 'stabilize';
    g.state.bank[STABILITY] = 5;
    g.state.resistance.byPill[STABILITY] = RESISTANCE_CAP;
    const before = g.state.log.length;
    expect(g.usePills(STABILITY, 5)).toBe(0);
    expect(lastLog(g)).toBe('Base Consolidation Pill not taken: resistance reached its limit.');
    expect(g.state.log.length).toBe(before + 1);
  });

  it('took some, then the resistance limit: one line, no per-dose warning', () => {
    const g = game();
    g.state.circulation.phase = 'stabilize';
    g.state.player.toxicity = 0;
    g.state.bank[STABILITY] = 10;
    // Two doses short of the limit (each adds a fixed step).
    const step = pillDose(g, STABILITY)!.resistanceTo - (g.state.resistance.byPill[STABILITY] ?? 0);
    g.state.resistance.byPill[STABILITY] = RESISTANCE_CAP - 2 * step;
    const before = g.state.log.length;
    expect(g.usePills(STABILITY, 10)).toBe(2);
    expect(lastLog(g)).toBe('Took 2 pills of Base Consolidation Pill. Stopped because resistance reached its limit.');
    expect(g.state.log.slice(before).filter((l) => l.kind === 'warning')).toHaveLength(1);
  });

  it('refuses a stability pill in the wrong phase', () => {
    const g = game();
    g.state.circulation.phase = 'accumulate';
    g.state.bank[STABILITY] = 3;
    expect(g.usePills(STABILITY, 3)).toBe(0);
    expect(lastLog(g)).toBe('Base Consolidation Pill not taken: it can only consolidate a base that is settling or stabilizing.');
    expect(g.state.bank[STABILITY]).toBe(3);
  });

  it('says when a pill would take the place of one running, and which is stronger', () => {
    const g = game();
    const PILL = 'hg_19_gathering';
    g.state.bank[PILL] = 3;
    expect(pillPreview(g, PILL)!.replaces, 'nothing running').toBeUndefined();
    const buff = ITEMS[PILL].pill!.buff!;
    const run = (value: number) => (g.state.buffs = [{ id: buff.id, name: 'Another Qi-Gathering', kind: 'pill', modifiers: [{ key: 'cultivationPct', value }], remainingSec: 600 }]);
    run(200);
    expect(pillPreview(g, PILL)!.replaces).toBe('Takes the place of Another Qi-Gathering, 10 min left: this one is weaker');
    run(20);
    expect(pillPreview(g, PILL)!.replaces).toContain('this one is stronger');
    run(80);
    expect(pillPreview(g, PILL)!.replaces).toContain('the same strength');
  });

  it('a full quantity says plainly that it was taken', () => {
    const g = game();
    g.state.bank[FRUIT] = 2;
    expect(g.usePills(FRUIT, 2)).toBe(2);
    expect(lastLog(g)).toBe('You take 2 × Heaven-Defying Spirit Fruit.');
  });
});

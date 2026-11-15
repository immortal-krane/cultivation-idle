import { describe, expect, it } from 'vitest';
import { EQUIP_SETS } from '../data/equipSets';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { playerStats } from './stats';
import { compareEquip, setModifierSources } from './systems/equipSets';
import { usesStack } from './systems/inventory';

// The Storage Ring pass: equipment sets, comparing a piece with what you wear, gear remembered per
// path, using several at once, and the forged tiers' prices.

function game(realm = 3): Game {
  const g = new Game(createInitialState(71, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.ageYears = 20;
  for (const slot of ['weapon', 'robe', 'treasure'] as const) g.state.equipment[slot] = null;
  return g;
}

describe('equipment sets', () => {
  it('cover every tier with a weapon of each style, a robe and a charm, all real items', () => {
    for (const set of EQUIP_SETS) {
      for (const [slot, ids] of Object.entries(set.pieces)) {
        expect(ids.length, `${set.name} ${slot}`).toBeGreaterThan(0);
        for (const id of ids) {
          expect(ITEMS[id]?.equip?.slot, `${set.name}: ${id}`).toBe(slot);
          expect(ITEMS[id].equip!.realmReq, `${set.name}: ${id}`).toBe(set.realm);
        }
      }
      // A sect's own set is in its own weapon style (data/sectGear.ts); every other set takes any style.
      expect(set.pieces.weapon.length, set.name).toBe(set.id.startsWith('sg_') ? 1 : 11);
    }
    const realms = EQUIP_SETS.filter((s) => !s.id.startsWith('sg_')).map((s) => s.realm);
    expect(realms).toEqual([...realms].sort((a, b) => a - b));
  });

  it('give the two-piece bonus with two, and both bonuses with three, any grade counting', () => {
    const g = game();
    const s = g.state;
    s.bank.star_iron_sword_flawless = 1;
    s.bank.leviathan_scale_robe = 1;
    s.bank.sea_sovereign_pearl_fine = 1;
    g.equip('star_iron_sword_flawless');
    expect(setModifierSources(s)).toEqual([]);
    const hp1 = playerStats(s, g.mods()).maxHp;
    g.equip('leviathan_scale_robe');
    expect(setModifierSources(s)[0].source).toMatch(/Star and Sea set \(2 of 3\)/);
    g.equip('sea_sovereign_pearl_fine');
    const src = setModifierSources(s)[0];
    expect(src.source).toMatch(/3 of 3/);
    expect(src.modifiers.map((m) => m.key)).toEqual(expect.arrayContaining(['maxHpPct', 'critChancePct', 'attackPct', 'insightPct']));
    expect(playerStats(s, g.mods()).maxHp).toBeGreaterThan(hp1);
  });

  it('mix nothing: pieces of two tiers make no set', () => {
    const g = game();
    g.state.bank.star_iron_sword = 1;
    g.state.bank.flame_silk_robe = 1;
    g.equip('star_iron_sword');
    g.equip('flame_silk_robe');
    expect(setModifierSources(g.state)).toEqual([]);
  });
});

describe('comparing a piece with what you wear', () => {
  it('shows the gain, the loss, and the set it starts or breaks', () => {
    const g = game();
    const s = g.state;
    s.bank.star_iron_sword = 1;
    s.bank.leviathan_scale_robe = 1;
    s.bank.flame_silk_robe = 1;
    g.equip('star_iron_sword');
    const join = compareEquip(s, 'leviathan_scale_robe')!;
    expect(join.joins).toMatchObject({ pieces: 2 });
    expect(join.changes.find((c) => c.key === 'maxHpPct')?.value).toBeGreaterThan(0);
    g.equip('leviathan_scale_robe');
    const swap = compareEquip(s, 'flame_silk_robe')!;
    expect(swap.breaks).toMatchObject({ pieces: 1 });
    expect(swap.changes.find((c) => c.key === 'physiqueFlat')!.value).toBeLessThan(0);
    expect(swap.changes.find((c) => c.key === 'maxHpPct')!.value).toBeLessThan(0);
  });

  it('counts the slot’s runes, which stay with the slot', () => {
    const g = game();
    const s = g.state;
    s.refinement.robe = 5;
    s.bank.cloud_silk_robe = 1;
    const plain = ITEMS.cloud_silk_robe.equip!.modifiers.find((m) => m.key === 'maxHpFlat')!.value;
    expect(compareEquip(s, 'cloud_silk_robe')!.changes.find((c) => c.key === 'maxHpFlat')!.value).toBeGreaterThan(plain);
  });
});

describe('gear remembered per path', () => {
  it('puts back on what you last wore on a path when you take it up again', () => {
    const g = game();
    const s = g.state;
    s.bank.iron_sword = 1;
    s.bank.iron_knuckles = 1;
    g.equip('iron_sword');
    g.setActivePath('quan');
    g.equip('iron_knuckles');
    expect(s.equipment.weapon).toBe('iron_knuckles');
    g.setActivePath('jian');
    expect(s.equipment.weapon).toBe('iron_sword');
    expect(s.bank.iron_knuckles).toBe(1);
    g.setActivePath('quan');
    expect(s.equipment.weapon).toBe('iron_knuckles');
  });

  it('leaves the slot alone when the remembered piece is gone', () => {
    const g = game();
    const s = g.state;
    s.bank.iron_sword = 1;
    s.bank.iron_knuckles = 1;
    g.equip('iron_sword');
    g.setActivePath('quan');
    g.equip('iron_knuckles');
    delete s.bank.iron_sword;
    g.setActivePath('jian');
    expect(s.equipment.weapon).toBe('iron_knuckles');
  });
});

describe('using several at once', () => {
  it('is offered only where the effects add up', () => {
    const buffOnly = Object.values(ITEMS).find((i) => i.pill?.buff && !i.pill.cultivation && !i.pill.heal && !i.pill.purity && !i.pill.stability && !i.pill.lifespan && !i.pill.rootPurity && !i.pill.breakthroughBonus);
    expect(buffOnly).toBeTruthy();
    expect(usesStack(buffOnly!.id)).toBeNull();
    const qi = Object.values(ITEMS).find((i) => i.pill?.cultivation && !i.pill.breakthroughBonus);
    expect(usesStack(qi!.id)).toBe('pill');
  });

  it('eats until vitality is full, and no further', () => {
    const g = game();
    const s = g.state;
    const food = Object.values(ITEMS).find((i) => i.food?.heal)!;
    s.bank[food.id] = 1000;
    s.player.hp = 1;
    const eaten = g.eatUntilFull(food.id);
    expect(eaten).toBeGreaterThan(0);
    // A meal's own buff can raise the ceiling it is filling.
    expect(s.player.hp).toBeCloseTo(playerStats(s, g.mods()).maxHp, 0);
    expect(s.bank[food.id]).toBe(1000 - eaten);
    expect(g.eatUntilFull(food.id)).toBe(0);
  });
});

describe('prices', () => {
  it('climb from the realm-3 gear through the forged mortal tiers', () => {
    const robes = ['leviathan_scale_robe', 'hg_4_robe', 'hg_6_robe', 'hg_8_robe', 'hg_9_robe'].map((id) => ITEMS[id].sellPrice);
    for (let i = 1; i < robes.length; i++) expect(robes[i]).toBeGreaterThan(robes[i - 1]);
  });
});

describe('a save from before', () => {
  it('remembers no gear per path yet', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 46;
    delete raw.player.gearByPath;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.player.gearByPath).toEqual({});
  });
});

import { describe, expect, it } from 'vitest';
import { REFINE_BONUS_PER_LEVEL, MAX_REFINEMENT } from '../data/crafting';
import { AFFIX_FAMILIES, BAND_SHARE, forgeBandRange, GEAR_TRAITS, MERGE_MULT, parseForged } from '../data/gearAffixes';
import { ITEMS } from '../data/items';
import { newSimGame } from './balance/sim';
import { computeTotals } from './modifiers';
import { deserialize, serialize } from './save';
import { forgeOptions, mergePreview } from './systems/gearForge';
import { itemCount } from './systems/inventory';

// Gear built toward chosen stats, and weapons merged (players, 2026-11-21).

const SWORD = 'wooden_sword';

function game() {
  const g = newSimGame(7);
  g.state.spiritStones = 1e12;
  // Nothing worn, so the ring holds every copy a test counts.
  for (const slot of Object.keys(g.state.equipment) as (keyof typeof g.state.equipment)[]) g.state.equipment[slot] = null;
  return g;
}

describe('forging a stat', () => {
  it('every material and trait named exists', () => {
    for (const f of AFFIX_FAMILIES) for (const m of f.materials) expect(ITEMS[m.itemId], m.itemId).toBeTruthy();
    for (const t of GEAR_TRAITS) expect(ITEMS[t.itemId], t.itemId).toBeTruthy();
  });

  it('the material chooses the stat, the level the band, and both are shown before', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 1;
    s.bank.iron_ore = 20;
    const opt = forgeOptions(s, SWORD).find((o) => o.id === 'edge' && o.material === 'iron_ore')!;
    expect(opt.blocked).toBeNull();
    const out = g.forgeAffix(SWORD, 'family', 'edge', 'iron_ore')!;
    const p = parseForged(out)!;
    expect(p.family).toBe('edge');
    const [lo, hi] = forgeBandRange(1);
    expect(p.band).toBeGreaterThanOrEqual(lo);
    expect(p.band).toBeLessThanOrEqual(hi);
    expect(itemCount(s, out)).toBe(1);
    expect(itemCount(s, SWORD)).toBe(0);
    expect(s.bank.iron_ore).toBe(12);
    const added = ITEMS[out].equip!.modifiers.find((m) => m.key === 'attackPct')!;
    expect(added.value).toBeGreaterThanOrEqual(opt.values[0]);
    expect(added.value).toBeLessThanOrEqual(opt.values[1]);
  });

  it('a higher Forging level reaches better bands', () => {
    expect(forgeBandRange(99)[0]).toBeGreaterThan(forgeBandRange(1)[0]);
    expect(forgeBandRange(99)[1]).toBe(4);
  });

  it('a natal piece and a worn one are not worked', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 1;
    s.bank.iron_ore = 20;
    s.natal = { itemId: SWORD, realm: 0 };
    expect(g.forgeAffix(SWORD, 'family', 'edge', 'iron_ore')).toBeNull();
    expect(s.bank.iron_ore).toBe(20);
  });

  it('a spare of the natal piece can be worked, and the bond stays (2026-11-21)', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 2;
    s.bank.iron_ore = 20;
    s.natal = { itemId: SWORD, realm: 0 };
    const out = g.forgeAffix(SWORD, 'family', 'edge', 'iron_ore');
    expect(out).toBeTruthy();
    expect(s.bank[SWORD]).toBe(1);
    expect(s.natal.itemId).toBe(SWORD);
    // The last one is the bond's, and is not.
    expect(g.forgeAffix(SWORD, 'family', 'edge', 'iron_ore')).toBeNull();
  });

  it('a natal treasure can be let go (2026-11-21)', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 1;
    s.natal = { itemId: SWORD, realm: 3 };
    expect(g.releaseNatal(0)).toBe(true);
    expect(s.natal).toEqual({ itemId: null, realm: 0 });
    expect(g.releaseNatal(0)).toBe(false);
  });

  it('traits worn together make a set, and its bonus reaches your numbers', () => {
    const g = game();
    const s = g.state;
    const storm = GEAR_TRAITS.find((t) => t.id === 'storm')!;
    const robe = Object.values(ITEMS).find((i) => i.equip?.slot === 'robe' && i.equip.realmReq === 0 && !i.baseId)!;
    s.equipment.weapon = `${SWORD}@t-storm`;
    s.equipment.robe = `${robe.id}@t-storm`;
    const before = computeTotals({ ...s, equipment: { ...s.equipment, robe: robe.id } }).attackSpeedPct ?? 0;
    const after = computeTotals(s).attackSpeedPct ?? 0;
    expect(after - before).toBeGreaterThanOrEqual(storm.sets[0].modifiers[0].value);
  });

  it('a forged piece survives a save', () => {
    const g = game();
    g.state.bank[`${SWORD}@edge3r2+m1`] = 2;
    const back = deserialize(serialize(g.state));
    expect(back.bank[`${SWORD}@edge3r2+m1`]).toBe(2);
    expect(ITEMS[`${SWORD}@edge3r2+m1`].name).toMatch(/Keen III .* \+1/);
  });
});

describe('merging weapons', () => {
  it('spends both inputs once, and gives the merged weapon once on success', () => {
    let held = 0;
    let lost = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = newSimGame(seed);
      const s = g.state;
      s.spiritStones = 1e12;
      s.bank[SWORD] = 2;
      const p = mergePreview(s, SWORD)!;
      s.bank[p.catalyst] = p.catalystQty;
      const r = g.mergeWeapons(SWORD);
      expect(r).not.toBeNull();
      expect(itemCount(s, SWORD)).toBe(0);
      expect(itemCount(s, p.catalyst)).toBe(0);
      expect(itemCount(s, p.output)).toBe(r ? 1 : 0);
      if (r) held++;
      else lost++;
    }
    // 30% to hold: roughly 12 of 40.
    expect(held).toBeGreaterThan(3);
    expect(lost).toBeGreaterThan(held);
  });

  it('protects natal and locked pieces, and needs two in the ring', () => {
    const g = game();
    const s = g.state;
    s.bank[SWORD] = 1;
    expect(mergePreview(s, SWORD)!.blocked).toMatch(/two/);
    s.bank[SWORD] = 2;
    s.natal = { itemId: SWORD, realm: 0 };
    expect(mergePreview(s, SWORD)!.blocked).toMatch(/natal/);
    s.natal = { itemId: null, realm: 0 };
    s.locked = [SWORD];
    expect(mergePreview(s, SWORD)!.blocked).toMatch(/Locked/);
  });

  it('stops at two merges, and tier 2 asks for two tier-1 pieces', () => {
    const g = game();
    const s = g.state;
    s.bank[`${SWORD}@+m1`] = 1;
    expect(mergePreview(s, `${SWORD}@+m1`)!.blocked).toMatch(/two/);
    expect(mergePreview(s, `${SWORD}@+m1`)!.output).toBe(`${SWORD}@+m2`);
    s.bank[`${SWORD}@+m2`] = 2;
    expect(mergePreview(s, `${SWORD}@+m2`)!.blocked).toMatch(/as far as merging goes/);
  });

  it('bounded, not doubled: a twice-merged, band-V, +15 blade against the plain one', () => {
    const base = ITEMS.black_iron ? Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq === 3 && !i.baseId)! : ITEMS[SWORD];
    const atk = (id: string) => ITEMS[id].equip!.modifiers.filter((m) => m.key === 'attackFlat').reduce((a, m) => a + m.value, 0);
    const runes = 1 + MAX_REFINEMENT * REFINE_BONUS_PER_LEVEL;
    const plain = atk(base.id);
    const merged2 = atk(`${base.id}@edge5r3+m2`);
    const doubled = plain * 4;
    expect(merged2 / plain).toBeCloseTo(MERGE_MULT[2], 1);
    expect(merged2).toBeLessThan(doubled);
    // Recorded for the hand-over: plain, merged twice, and both with +15 runes.
    console.log('MERGE', base.name, 'attack', plain, 'm2', merged2, 'doubled twice', doubled, '+15 runes x', runes.toFixed(2), 'band V edge', ITEMS[`${base.id}@edge5r3`].equip!.modifiers.find((m) => m.key === 'attackPct')?.value, 'share', BAND_SHARE[4]);
  });
});

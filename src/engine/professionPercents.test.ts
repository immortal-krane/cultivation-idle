import { describe, expect, it, vi } from 'vitest';
import { MAX_DAO_LEVEL } from '../data/daos';
import { SKILL_ACTIONS } from '../data/skills';
import { rarePct } from '../ui/format';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { addItem, itemCount } from './systems/inventory';
import { effectiveLuck } from './systems/luck';
import { CLOCKWORK_CHANCE, completeAction, furnaceProtects, overflowChance, preserveChances, rareOutputChance } from './systems/skills';

const yearStar = SKILL_ACTIONS.div_year_star;
const starFragment = yearStar.outputs.find((o) => o.itemId === 'star_fragment')!;

function withOrder(game: Game) {
  const s = game.state;
  s.daos.order = { ...s.daos.order, level: MAX_DAO_LEVEL };
  (s as unknown as { beyond: { throne: string[] } }).beyond = { throne: ['order'] };
}

describe('profession rare drops show the chance the roll uses', () => {
  it('Read the Year Star: 1.3% base is 1.95% at 100 Luck, with no Dao bonus', () => {
    const g = newSimGame(3);
    g.state.player.luck = 100;
    g.state.daily.fortune = 0;
    expect(effectiveLuck(g.state, g.mods())).toBeGreaterThanOrEqual(100);
    const luck = effectiveLuck(g.state, g.mods());
    expect(rareOutputChance(g, yearStar, starFragment)).toBeCloseTo(0.013 * (0.5 + luck / 100), 10);
    g.state.player.luck = 100 - g.mods().luckFlat;
    expect(rareOutputChance(g, yearStar, starFragment)).toBeCloseTo(0.0195, 10);
    expect(rarePct(0.0195)).toBe('1.95%');
    expect(rarePct(0.2)).toBe('20.0%');
  });

  it('a worker puppet gets Luck alone, never the Dao bonuses its owner works with', () => {
    const g = newSimGame(3);
    const own = rareOutputChance(g, yearStar, starFragment, true);
    expect(rareOutputChance(g, yearStar, starFragment, false)).toBeCloseTo(own, 10);
    expect(rareOutputChance(g, yearStar, { itemId: 'fate_thread' }, false)).toBe(1);
  });
});

describe('Grandmother Ye furnace preview', () => {
  it('stays armed through every preview, is spent by the batch once, then the normal chance returns', () => {
    const g = newSimGame(7);
    const s = g.state;
    s.lineage.masterId = 'pillCrone';
    s.lineage.favourUsed = false;
    s.lineage.favourArmed = false;
    const recipes = Object.values(SKILL_ACTIONS).filter((a) => a.skill === 'alchemy' && a.level <= 1);
    const brew = recipes[0];
    for (const i of brew.inputs) s.bank[i.itemId] = (s.bank[i.itemId] ?? 0) + i.qty * 3;
    s.crafting.fireMode = 'fierce';
    expect(furnaceProtects(s, brew)).toBe(false);
    g.callMasterFavour();
    expect(s.lineage.favourArmed).toBe(true);
    const rng = JSON.stringify(s.rng);
    for (const r of Object.values(SKILL_ACTIONS).filter((a) => a.skill === 'alchemy')) expect(furnaceProtects(s, r)).toBe(true);
    expect(Object.values(SKILL_ACTIONS).some((a) => a.skill !== 'alchemy' && furnaceProtects(s, a))).toBe(false);
    expect(s.lineage.favourArmed).toBe(true);
    expect(JSON.stringify(s.rng)).toBe(rng);
    completeAction(g, brew);
    expect(s.lineage.favourArmed).toBe(false);
    expect(furnaceProtects(s, brew)).toBe(false);
  });
});

describe('queued crafting preservation', () => {
  it('Clockwork rolls apart from ordinary preservation, in queued crafts only', () => {
    const g = newSimGame(5);
    const craft = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy')!;
    const plain = preserveChances(g, craft);
    expect(plain.clockwork).toBe(0);
    expect(plain.queued).toBeCloseTo(plain.manual, 10);
    withOrder(g);
    const withClock = preserveChances(g, craft);
    expect(withClock.clockwork).toBe(CLOCKWORK_CHANCE);
    expect(withClock.manual).toBeCloseTo(plain.manual, 10);
    expect(withClock.queued).toBeCloseTo(1 - (1 - withClock.manual) * 0.95, 10);
    // At 20% ordinary the two make 24%.
    expect(1 - 0.8 * (1 - CLOCKWORK_CHANCE)).toBeCloseTo(0.24, 10);
  });

  it('a gathering action has nothing to preserve', () => {
    const g = newSimGame(5);
    const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering')!;
    expect(preserveChances(g, gather)).toEqual({ manual: 0, queued: 0, clockwork: 0 });
  });

  it('Beast Taming feed keeps its materials and over-cap extras like any other craft', () => {
    const g = newSimGame(5);
    const s = g.state;
    const honey = SKILL_ACTIONS.mix_sunfire_honey;
    // Raise the preserve share well past the 80% cap.
    s.skills.beastTaming.comprehension[honey.id] = 10_000_000;
    s.skills.beastTaming.xp = 1e12;
    s.player.realm = Math.max(s.player.realm, 4);
    const real = g.mods();
    vi.spyOn(g, 'mods').mockReturnValue({ ...real, preserveChancePct: 130 });
    expect(preserveChances(g, honey).manual).toBeCloseTo(0.8, 10);
    expect(overflowChance(g, honey)).toBeGreaterThan(0.2);
    const runs = 200;
    const ing = honey.inputs[0].itemId;
    for (const i of honey.inputs) addItem(s, i.itemId, runs * i.qty);
    for (let i = 0; i < runs; i++) completeAction(g, honey);
    expect(itemCount(s, ing)).toBeGreaterThan(0);
    expect(itemCount(s, 'sunfire_honey')).toBeGreaterThan(runs);
  });
});

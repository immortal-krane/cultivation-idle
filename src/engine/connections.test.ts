import { describe, expect, it } from 'vitest';
import { ITEM_LIST, ITEMS } from '../data/items';
import { OPPORTUNITIES } from '../data/opportunities';
import { SECTS } from '../data/sects';
import { Game } from './game';
import { createInitialState } from './state';
import { itemCount } from './systems/inventory';
import { CODEX_ITEMS, itemEndpoint, itemSources, itemUses, usableSources } from './systems/codex';
import { isNurturing } from './systems/nurture';
import { resolveOpportunity } from './systems/opportunities';

// The connections audit (2026-11-30): where an item comes from and what it is for, read from the
// same definitions the game acts on. Before it, an encounter's costs were listed as its rewards,
// the sects' Scripture Pavilions were missing from every source list, and 618 of the 2,003 base
// items had no use at all, among them every egg, glyph, puppet and piece of furniture.

function cultivator(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Lin Yuan', gender: 'male', root: { grade: 'earth', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = 2;
  return g;
}

const sourceTexts = (id: string) => itemSources(id).map((s) => s.text);
const useTexts = (id: string) => itemUses(id).map((u) => u.text);

describe('an encounter’s costs are uses, its outcomes are sources', () => {
  it('lists no encounter as a source of what it only asks for', () => {
    expect(sourceTexts('minor_healing_pill').some((t) => /The Dying Senior|The Plague Village/.test(t))).toBe(false);
    expect(sourceTexts('fireball_talisman').some((t) => /Cornered/.test(t))).toBe(false);
    expect(useTexts('minor_healing_pill').filter((t) => /The Plague Village/.test(t))).toHaveLength(2); // give, and sell
    expect(useTexts('minor_healing_pill').some((t) => /The Dying Senior/.test(t))).toBe(true);
    expect(useTexts('fireball_talisman').some((t) => /Cornered/.test(t))).toBe(true);
  });

  it('agrees with every encounter: each listed source really is an outcome, each cost really is a use', () => {
    for (const o of OPPORTUNITIES) {
      const rewards = new Set(o.choices.flatMap((c) => [c.success, c.failure].flatMap((out) => [...(out?.items ?? []), ...(out?.lootTable ?? [])].map((x) => ITEMS[x.itemId]?.baseId ?? x.itemId))));
      const costs = new Set(o.choices.flatMap((c) => (c.cost?.items ?? []).map((x) => ITEMS[x.itemId]?.baseId ?? x.itemId)));
      for (const id of costs) expect(itemUses(id).some((u) => u.text.includes(`: ${o.title} (`)), `${o.id} asks for ${id}`).toBe(true);
      for (const id of costs) if (!rewards.has(id)) expect(itemSources(id).some((s) => s.text.endsWith(`: ${o.title}`)), `${o.id} only asks for ${id}`).toBe(false);
      for (const id of rewards) expect(itemSources(id).some((s) => s.text.endsWith(`: ${o.title}`)), `${o.id} gives ${id}`).toBe(true);
    }
  });

  it('spends exactly the cost, and gives exactly the outcome, when the Plague Village is answered', () => {
    for (const [choice, expectStones, karmaSign] of [['give', 0, 1], ['sell', 1, -1]] as const) {
      const g = cultivator();
      const s = g.state;
      s.bank.minor_healing_pill = 7;
      s.opportunities.inbox.push({ uid: 900, id: 'villagePlague', foundAt: 0, realm: 2 });
      const stones = s.spiritStones;
      const karma = s.player.karma;
      expect(resolveOpportunity(g, 900, choice)).not.toBeNull();
      expect(itemCount(s, 'minor_healing_pill')).toBe(2);
      expect(Math.sign(s.player.karma - karma)).toBe(karmaSign);
      expect(s.spiritStones > stones).toBe(expectStones === 1);
    }
  });

  it('refuses a cost you cannot pay, and spends nothing', () => {
    const g = cultivator();
    const s = g.state;
    s.bank.minor_healing_pill = 4;
    s.opportunities.inbox.push({ uid: 901, id: 'villagePlague', foundAt: 0, realm: 2 });
    expect(resolveOpportunity(g, 901, 'give')).toBeNull();
    expect(itemCount(s, 'minor_healing_pill')).toBe(4);
  });
});

describe('a sect’s Scripture Pavilion is a source, for its own disciples at its rank', () => {
  it('indexes every library shelf', () => {
    let n = 0;
    for (const sect of SECTS) {
      for (const e of sect.library) {
        expect(sourceTexts(e.itemId).some((t) => t.startsWith(`In the ${sect.name}’s Scripture Pavilion`)), `${sect.id} ${e.itemId}`).toBe(true);
        n++;
      }
    }
    expect(n).toBeGreaterThanOrEqual(40);
  });

  it('judges the Azure Cloud Sword Sect’s Sword Qi Crescent by membership, rank and contribution', () => {
    const g = cultivator();
    const s = g.state;
    s.tutorial.announced.push('sect');
    const pavilion = () => usableSources(s, 'tech_sword_crescent').find((x) => x.text.startsWith('In the Azure Cloud Sword Sect’s Scripture Pavilion'))!;
    expect(pavilion().text).toMatch(/Outer Disciple and up, 500 contribution/);
    // Sectless: not yours to use, and it says why.
    expect(pavilion()).toMatchObject({ ok: false, why: 'Join a sect first' });
    // Another sect.
    s.sect.id = 'hundredPills';
    expect(pavilion()).toMatchObject({ ok: false, why: 'Only for disciples of the Azure Cloud Sword Sect' });
    // The right sect, below its rank.
    s.sect.id = 'azureCloud';
    s.sect.rank = 0;
    expect(pavilion()).toMatchObject({ ok: false, why: 'Needs the rank of Outer Disciple' });
    // At its rank, saving up: reachable, not yet affordable.
    s.sect.rank = 1;
    s.sect.contribution = 120;
    expect(pavilion()).toMatchObject({ ok: true, now: false, wait: 'Costs 500 contribution; you have 120' });
    s.sect.contribution = 600;
    expect(pavilion().ok).toBe(true);
    expect(pavilion().now).toBeUndefined();
    // Ordinary play has other ways to the same scroll, and they are still listed.
    expect(sourceTexts('tech_sword_crescent').some((t) => /Dropped in/.test(t))).toBe(true);
    expect(sourceTexts('tech_sword_crescent').some((t) => /Tally Exchange/.test(t))).toBe(true);
  });
});

describe('secondary uses the general index missed', () => {
  it('names the universe’s offerings and the remaking', () => {
    expect(itemUses('dao_fragment').some((u) => u.verb === 'Offer' && u.page === 'universe')).toBe(true);
    expect(itemUses('law_shard').filter((u) => u.verb === 'Offer' && u.page === 'universe').length).toBeGreaterThanOrEqual(2);
    // Their crafting uses are still there.
    const craftedBefore = ['dao_fragment', 'law_shard'].map((id) => itemUses(id).filter((u) => u.verb === 'Craft').length);
    expect(craftedBefore.every((n) => n > 0)).toBe(true);
  });

  it('names a gift for a child or disciple exactly when the game takes it as one', () => {
    let checked = 0;
    for (const item of ITEM_LIST) {
      if (item.baseId) continue;
      expect(itemUses(item.id).some((u) => u.verb === 'Give' && u.page === 'clan'), item.id).toBe(isNurturing(item.id));
      checked++;
    }
    // Every item of the codex, and what only the Steam world gives, which the codex does not count.
    expect(checked).toBe(CODEX_ITEMS.length + ITEM_LIST.filter((i) => i.steam && !i.baseId).length);
    // Negative: a sword is not a gift for a child.
    expect(isNurturing('iron_sword')).toBe(false);
  });

  it('says what happens to the item: a tool is kept, a seal is needed but not used up, an egg and a pill are used up', () => {
    const tool = itemUses('iron_axe').find((u) => u.verb === 'Set up')!;
    expect(tool.spends).toBe('equipped');
    const seal = itemUses('seal_witheredBone').find((u) => u.verb === 'Open')!;
    expect(seal.spends).toBe('required');
    expect(itemUses('egg_jadeRabbit')[0]).toMatchObject({ verb: 'Hatch', page: 'skill:beastTaming' });
    expect(itemUses('egg_jadeRabbit')[0].spends ?? 'spent').toBe('spent');
    expect(itemUses('qi_gathering_pill')[0]).toMatchObject({ verb: 'Take' });
    expect(itemUses('glyph_keen_1')[0]).toMatchObject({ verb: 'Inscribe', spends: 'placed' });
    expect(itemUses('glyph_bounty_1')[0].text).toMatch(/axe, pickaxe, sickle or leash/);
    expect(itemUses('furn_lantern')[0]).toMatchObject({ verb: 'Place', page: 'abode', spends: 'placed' });
    expect(itemUses('puppet_woodenGatherer')[0]).toMatchObject({ verb: 'Install', spends: 'equipped' });
    expect(itemUses('disc_lesserGathering')[0]).toMatchObject({ verb: 'Lay out', spends: 'equipped' });
  });

  it('puts an item’s own action before the recipes that use it up', () => {
    const pill = itemUses('qi_gathering_pill');
    const firstCraft = pill.findIndex((u) => u.verb === 'Craft');
    if (firstCraft >= 0) expect(pill.findIndex((u) => u.verb === 'Take')).toBeLessThan(firstCraft);
  });

  it('resolves a grade or quality variant through its base, with the same uses', () => {
    const variants = ITEM_LIST.filter((i) => i.baseId && (ITEMS[i.baseId].category === 'puppet' || ITEMS[i.baseId].pill));
    expect(variants.length).toBeGreaterThan(0);
    for (const v of variants.slice(0, 40)) expect(itemUses(v.id)).toEqual(itemUses(v.baseId!));
  });
});

describe('the inventory', () => {
  it('leaves no base item without a use or a known end, and every item with a source', () => {
    const gaps = CODEX_ITEMS.filter((i) => !itemUses(i.id).length && !itemEndpoint(i.id)).map((i) => i.id);
    expect(gaps).toEqual([]);
    expect(CODEX_ITEMS.filter((i) => !itemSources(i.id).length)).toEqual([]);
  });

  it('tells a known end from a gap: an item with a use has none', () => {
    expect(itemEndpoint('qi_gathering_pill')).toBeNull();
    expect(itemEndpoint('no_such_item')).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { DAOS } from '../data/daos';
import { forgedId } from '../data/gearAffixes';
import { ITEM_LIST, ITEMS } from '../data/items';
import { itemCount } from './systems/inventory';
import { HEAVEN_ROOT_CHANCE, MASTER_DAOS_REVEAL, PERK_BY_ID, TREE_BY_PERK } from '../data/legacy';
import { ROOT_COUNT } from '../data/roots';
import { stageRealm, SUPREME_ARTS } from '../data/supremeArts';
import { SANCTUARY } from '../data/worldGrowth';
import { newSimGame, SIM_ROOT } from './balance/sim';
import { breakdown } from './modifiers';
import { deserialize, serialize } from './save';
import { heavenRootValid, rollBirthRoot, rollSpiritRoot } from './systems/character';
import { endLife, imprintsInvested, perkBuyCheck, visibleTree } from './systems/legacy';
import { keptArtStage, tickPassives } from './systems/legacyPassive';
import { sanctuaryBonus, setSanctuary } from './systems/sanctuaries';
import { tendingPace } from './systems/worldGrowth';

// Three Imprint Tree changes from hentaiko, approved by the owner (2026-12-10): Child of Heaven names a
// root at birth, Keeper of Legacies keeps the Supreme Inheritance Arts sealed until their realm, and
// Master of the 3000 Daos, hidden until 5000 imprints are engraved, draws on idle sanctuaries.

describe('Child of Heaven', () => {
  it('gives the named root and element on about half the tests, and heaven’s roll on the rest', () => {
    const choice = { grade: 'heavenly' as const, element: 'fire' as const };
    let named = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) {
      const root = rollBirthRoot({ seed: 1000 + i }, 0, choice);
      if (root.grade === 'heavenly' && root.elements[0].element === 'fire') named++;
    }
    // Heaven's own roll gives a Heavenly fire root about 0.4% of the time, so the share sits a hair over a half.
    expect(named / N).toBeGreaterThan(HEAVEN_ROOT_CHANCE - 0.03);
    expect(named / N).toBeLessThan(HEAVEN_ROOT_CHANCE + 0.04);
  });

  it('keeps the grade’s root count with the element among them, and rolls purity as ever', () => {
    const choice = { grade: 'earth' as const, element: 'water' as const };
    for (let i = 0; i < 200; i++) {
      const root = rollBirthRoot({ seed: i }, 10, choice);
      if (root.grade !== 'earth' || !root.elements.some((e) => e.element === 'water')) continue;
      expect(root.elements).toHaveLength(ROOT_COUNT.earth);
      expect(new Set(root.elements.map((e) => e.element)).size).toBe(ROOT_COUNT.earth);
      for (const e of root.elements) expect(e.purity).toBeGreaterThanOrEqual(35 + 10);
    }
  });

  it('ignores a root that cannot be, and with none named is heaven’s roll exactly', () => {
    expect(heavenRootValid({ grade: 'variant', element: 'fire' })).toBe(false);
    expect(heavenRootValid({ grade: 'variant', element: 'ice' })).toBe(true);
    for (let i = 0; i < 50; i++) {
      expect(rollBirthRoot({ seed: i }, 5, null)).toEqual(rollSpiritRoot({ seed: i }, 5));
      expect(rollBirthRoot({ seed: i }, 5, { grade: 'variant', element: 'fire' })).toEqual(rollSpiritRoot({ seed: i }, 5));
    }
  });

  it('no longer spends a Heaven’s Favour once a realm', () => {
    expect(PERK_BY_ID.childOfHeaven.description).toMatch(/name a spirit root and an element/);
    expect(PERK_BY_ID.childOfHeaven.description).not.toMatch(/Once a realm/);
  });
});

describe('Keeper of Legacies', () => {
  const art = SUPREME_ARTS.find((a) => !a.sect && a.realm >= 5 && stageRealm(a, 3) > a.realm)!;

  function liveAndDie(withPerk: boolean) {
    const g = newSimGame(11);
    const s = g.state;
    s.player.realm = 17;
    if (withPerk) s.legacy.perks.keeperOfLegacies = 1;
    s.supreme.owned[art.id] = { stage: 4, mastery: 5000 };
    s.supreme.belted = art.id;
    g.invalidate();
    endLife(g, 'voluntary');
    g.reincarnate();
    g.createCharacter({ name: 'Again', root: SIM_ROOT, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    return g;
  }

  it('is a Life node of about two hundred imprints', () => {
    expect(TREE_BY_PERK.keeperOfLegacies.branch).toBe('life');
    expect(PERK_BY_ID.keeperOfLegacies.baseCost).toBe(200);
  });

  it('keeps an art sealed until its realm, then wakes it stage by stage with its mastery whole', () => {
    const g = liveAndDie(true);
    const s = g.state;
    expect(s.supreme.owned[art.id]).toBeUndefined();
    expect(s.legacy.marks?.keptArts?.[art.id]).toEqual({ stage: 4, mastery: 5000 });
    // Sealed below its realm.
    s.player.realm = art.realm - 1;
    tickPassives(g);
    expect(s.supreme.owned[art.id]).toBeUndefined();
    // Its realm: it wakes at the stages that realm allows.
    s.player.realm = art.realm;
    tickPassives(g);
    expect(s.supreme.owned[art.id]).toEqual({ stage: keptArtStage(s, art.id), mastery: 5000 });
    expect(s.supreme.owned[art.id].stage).toBeLessThan(4);
    expect(s.supreme.belted).toBe(art.id);
    // Higher, it climbs back to the stage kept, and no further.
    s.player.realm = 17;
    tickPassives(g);
    expect(s.supreme.owned[art.id].stage).toBe(4);
  });

  it('still holds a kept art after the game was saved and opened again', () => {
    const g = liveAndDie(true);
    const s = deserialize(serialize(g.state));
    expect(s.legacy.marks?.keptArts?.[art.id]).toEqual({ stage: 4, mastery: 5000 });
    // What is no kept art goes, and only that.
    s.legacy.marks!.keptArts = { ...s.legacy.marks!.keptArts, noSuchArt: { stage: 1, mastery: 1 }, powerSage: { stage: 'x', mastery: 1 } as never };
    expect(Object.keys(deserialize(serialize(s)).legacy.marks!.keptArts!)).toEqual([art.id]);
  });

  it('keeps nothing without the perk', () => {
    const g = liveAndDie(false);
    g.state.player.realm = 17;
    tickPassives(g);
    expect(g.state.supreme.owned[art.id]).toBeUndefined();
    expect(g.state.legacy.marks?.keptArts).toBeUndefined();
  });
});

describe('Master of the 3000 Daos', () => {
  it('stays off the board and closed until 5000 imprints are engraved, and costs 10000', () => {
    const g = newSimGame(5);
    const s = g.state;
    s.legacy.imprints = 50_000;
    expect(visibleTree(s).some((n) => n.perk === 'masterOfDaos')).toBe(false);
    expect(perkBuyCheck(s, 'masterOfDaos').ok).toBe(false);
    expect(perkBuyCheck(s, 'masterOfDaos').reason).toMatch(/5,000 imprints/);
    // Engrave keystones and the like until 5000 are invested.
    for (const id of ['heartOfFurnace', 'enlightenedSoul', 'indomitableFrame', 'grandmasterLegacy', 'childOfHeaven', 'ageless', 'nameOnGate', 'keeperOfLegacies', 'oneBreathTwoTruths', 'smithsOwnBones', 'incenseAcrossLifetimes', 'twinReflections', 'emptyChair', 'discipleRemembers', 'masterApprentice', 'offHand', 'heirloomChest', 'twinReflections']) {
      if (imprintsInvested(s) >= MASTER_DAOS_REVEAL) break;
      s.legacy.perks[id] = 1;
    }
    for (let r = 1; imprintsInvested(s) < MASTER_DAOS_REVEAL; r++) s.legacy.perks.cultivationMemory = r;
    expect(visibleTree(s).some((n) => n.perk === 'masterOfDaos')).toBe(true);
    expect(perkBuyCheck(s, 'masterOfDaos')).toEqual({ ok: true, cost: 10_000 });
    g.buyPerk('masterOfDaos');
    expect(s.legacy.perks.masterOfDaos).toBe(1);
    expect(s.legacy.imprints).toBe(40_000);
  });

  it('gives a tenth of every idle sanctuary as one source, summed before rounding, and tends half as fast again', () => {
    const g = newSimGame(5);
    const s = g.state;
    s.player.realm = 9;
    const world = (stage: number) => ({ stage, progressSec: 0, paid: false, region: 'x' }) as (typeof s.legacy.worlds)[string];
    s.legacy.worlds = { fire: world(SANCTUARY), water: world(SANCTUARY), wood: world(SANCTUARY), metal: world(SANCTUARY - 1) };
    expect(setSanctuary(g, 'fire', true)).toBe(true);
    const pace = tendingPace(s, 'metal', 0);
    const key = DAOS.water.perLevel[0].key;
    expect(breakdown(s, key).some((l) => l.source === 'Master of the 3000 Daos')).toBe(false);

    s.legacy.perks.masterOfDaos = 1;
    g.invalidate();
    expect(tendingPace(s, 'metal', 0)).toBeCloseTo(pace * 1.5, 9);
    // Water and wood are idle sanctuaries; fire is active and metal is not grown whole.
    const exact: Record<string, number> = {};
    for (const id of ['water', 'wood'] as const) for (const m of DAOS[id].perLevel) exact[m.key] = (exact[m.key] ?? 0) + m.value * 3 * 0.1;
    for (const [k, v] of Object.entries(exact)) {
      const lines = breakdown(s, k as typeof key).filter((l) => l.source === 'Master of the 3000 Daos');
      expect(lines, k).toHaveLength(1);
      expect(lines[0].value).toBeCloseTo(Math.round(v * 100) / 100, 9);
    }
    // The active one is not counted twice.
    expect(sanctuaryBonus(s, 'fire').length).toBeGreaterThan(0);
  });
});

describe('The Heirloom Chest', () => {
  it('returns a worn robe and treasure with their forged stat and merges intact', () => {
    const g = newSimGame(12);
    const s = g.state;
    const pick = (slot: string) => ITEM_LIST.find((i) => i.equip?.slot === slot && !i.baseId && i.equip.realmReq <= 3)!;
    const robe = pick('robe');
    const treasure = pick('treasure');
    const robeId = forgedId({ base: robe.id, family: 'precise', band: 2, matRealm: 3, merge: 1 });
    const treasureId = forgedId({ base: treasure.id, merge: 2 });
    expect(ITEMS[robeId]?.baseId).toBe(robe.id);
    s.player.realm = 3;
    s.legacy.perks.heirloomChest = 1;
    s.equipment.robe = robeId;
    s.equipment.treasure = treasureId;
    endLife(g, 'voluntary');
    g.reincarnate();
    g.createCharacter({ name: 'Again', root: SIM_ROOT, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    const s2 = g.state;
    s2.player.realm = 17;
    tickPassives(g);
    expect(itemCount(s2, robeId)).toBe(1);
    expect(itemCount(s2, treasureId)).toBe(1);
    expect(itemCount(s2, robe.id)).toBe(0);
  });
});

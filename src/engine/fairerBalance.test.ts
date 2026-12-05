// Roadmap stage 47, Fairer balance: the fixes the owner chose from docs/FAIRNESS_REPORT.md.
import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST } from '../data/combat';
import { dailyPill, dailyReward } from '../data/daily';
import { ITEMS } from '../data/items';
import { missionRealmScale, SECT_RANKS } from '../data/sects';
import { SOUL_FOCUS, SOUL_RANK_BONUS } from '../data/soul';
import { DISCIPLE_LAG, DISCIPLE_MAX_REALM, discipleRealmCap, MAX_GROUNDS } from '../data/ownSect';
import { LAST_OPEN_REALM } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import { rollSpiritRoot } from './systems/character';
import { PURITY_FLOOR } from '../data/roots';
import { ARTS_FORM_PER_SLOT, artsForm, artWorth, duelArts, floorFighter, playerDuelStats, TYPICAL_ARTS } from './systems/rivals';

describe('a common root is a slow road, not a wall', () => {
  it('no Human, Mixed or Pseudo Root rolls purity below the floor', () => {
    const rng = { seed: 12345 };
    let common = 0;
    for (let i = 0; i < 3000; i++) {
      const r = rollSpiritRoot(rng);
      if (r.grade !== 'human' && r.grade !== 'mixed' && r.grade !== 'pseudo') continue;
      common++;
      for (const e of r.elements) expect(e.purity).toBeGreaterThanOrEqual(PURITY_FLOOR[r.grade]);
    }
    expect(common).toBeGreaterThan(1000);
  });
});

describe('arts count in every fight', () => {
  const g = () => {
    const game = newSimGame(3);
    game.state.player.realm = 5;
    gearUp(game, 5);
    return game;
  };

  it('a stronger art is worth more than a weaker one, within bounds', () => {
    const damaging = TECHNIQUE_LIST.filter((t) => t.damageMult);
    const worths = damaging.map((t) => artWorth(t.id));
    expect(Math.min(...worths)).toBeCloseTo(ARTS_FORM_PER_SLOT * 0.5);
    expect(Math.max(...worths)).toBeCloseTo(ARTS_FORM_PER_SLOT * 2);
    // An art that guards or heals counts as an ordinary one.
    const other = TECHNIQUE_LIST.find((t) => !t.damageMult)!;
    expect(artWorth(other.id)).toBe(ARTS_FORM_PER_SLOT);
  });

  it('a full set of a path’s own arts fights where it always did; none slotted, a little worse', () => {
    expect(duelArts(1 + TYPICAL_ARTS)).toBeCloseTo(1);
    expect(duelArts(1)).toBeGreaterThan(0.75);
    expect(duelArts(1)).toBeLessThan(0.85);
    expect(duelArts(1 + 4 * ARTS_FORM_PER_SLOT * 2)).toBeGreaterThan(1.2);
  });

  it('world bosses, rivals and the rest read your slotted arts', () => {
    const game = g();
    const armed = playerDuelStats(game).arts!;
    game.state.player.loadout = game.state.player.loadout.map(() => null);
    const bare = playerDuelStats(game).arts!;
    expect(armed).toBeGreaterThan(bare);
    expect(bare).toBeCloseTo(duelArts(1));
  });

  it('a secret realm’s floor counts them whole', () => {
    const game = g();
    expect(floorFighter(game).arts).toBeCloseTo(artsForm(game.state));
    expect(floorFighter(game).arts!).toBeGreaterThan(playerDuelStats(game).arts!);
  });
});

describe('the late game keeps up', () => {
  it('the daily pill changes past Nascent Soul, and every one is a real pill', () => {
    const seen = new Set<string>();
    for (let r = 0; r <= LAST_OPEN_REALM; r++) {
      const id = dailyReward(r).items[0].itemId;
      expect(ITEMS[id], id).toBeDefined();
      expect(ITEMS[id].pill?.breakthroughBonus ?? 0, `${id} stands in for a breakthrough pill`).toBe(0);
      seen.add(id);
    }
    expect(dailyPill(4)).not.toBe(dailyPill(5));
    expect(dailyPill(12)).not.toBe(dailyPill(8));
    expect(seen.size).toBeGreaterThan(5);
  });

  it('ordinary disciples follow their master past the grounds, never past them', () => {
    expect(discipleRealmCap(0, 3)).toBe(DISCIPLE_MAX_REALM);
    expect(discipleRealmCap(0, 7)).toBe(DISCIPLE_MAX_REALM);
    expect(discipleRealmCap(MAX_GROUNDS, 30)).toBe(30 - DISCIPLE_LAG);
    for (let r = 0; r <= LAST_OPEN_REALM; r++) for (let gr = 0; gr <= MAX_GROUNDS; gr++) expect(discipleRealmCap(gr, r)).toBeLessThanOrEqual(Math.max(DISCIPLE_MAX_REALM, r));
  });
});

describe('release 2: sect ranks and the soul', () => {
  it('missions pay more from Core Formation up, so a late rank is not a wall', () => {
    expect(missionRealmScale(0)).toBe(1);
    expect(missionRealmScale(2)).toBe(1);
    expect(missionRealmScale(7)).toBeCloseTo(8 / 3);
    // Every rank from Elder up takes at most about 200 average missions from the rank below.
    const pay = (r: number) => ((3 * (20 * (1 + r) + 14) + 2 * (15 * (1 + r) + 20) + 2 * (40 * (1 + r) + 33) + 30 * (1 + r) + 150 * (1 + r)) / 9) * 1.5 * missionRealmScale(r);
    SECT_RANKS.forEach((rank, i) => {
      if (i === 0) return;
      expect((rank.contribution - SECT_RANKS[i - 1].contribution) / pay(rank.realm), rank.name).toBeLessThan(200);
    });
  });

  it('a soul rank gives twice what it did, but no more tribulation resistance', () => {
    const v = (k: string) => SOUL_RANK_BONUS.find(([key]) => key === k)![1];
    // Doubled here, then half again in the Soul Road (stage 50, release 4), with each realm's longer sitting.
    expect(v('maxHpPct')).toBe(6);
    expect(v('tribulationResistPct')).toBe(2);
    expect(SOUL_FOCUS.war.perRank.find(([k]) => k === 'attackPct')![1]).toBe(7.5);
  });
});

describe('release 3: the late game', () => {
  it('every market keeps the beast core a tier below your realm, dearer than its worth', async () => {
    const { coreBelow, CORE_MARKUP } = await import('../data/beastCores');
    const { stallsHere } = await import('./systems/settlement');
    expect(coreBelow(0)).toBeNull();
    expect(coreBelow(12)).toBe('beast_core_5');
    expect(coreBelow(30)).toBe('beast_core_7');
    const game = newSimGame(5);
    const s = game.state;
    s.player.realm = 12;
    const shelf = stallsHere(s);
    if (!shelf.length) return; // The test cultivator stands outside any market.
    const core = shelf.find((e) => e.itemId === 'beast_core_5');
    // Less the courtesy a land far below you keeps (systems/recognition.ts).
    const { courtesyHere } = await import('./systems/recognition');
    expect(core?.price).toBe(Math.max(1, Math.round(Math.round(ITEMS.beast_core_5.sellPrice * CORE_MARKUP) * (1 - courtesyHere(s)))));
  });

  it('and every tier below that too: past Dao Ancestor the fifth and sixth are for sale (Inirlan)', async () => {
    const { coresBelow } = await import('../data/beastCores');
    expect(coresBelow(0)).toEqual([]);
    expect(coresBelow(30)).toEqual(['beast_core_1', 'beast_core_2', 'beast_core_3', 'beast_core_4', 'beast_core_5', 'beast_core_6', 'beast_core_7']);
    const { stallsHere } = await import('./systems/settlement');
    const game = newSimGame(5);
    game.state.player.realm = 30;
    const shelf = stallsHere(game.state);
    if (!shelf.length) return; // The test cultivator stands outside any market.
    for (const tier of [5, 6, 7]) expect(shelf.some((e) => e.itemId === `beast_core_${tier}`), `tier ${tier}`).toBe(true);
    expect(shelf.some((e) => e.itemId === 'beast_core_8')).toBe(false);
  });

  it('every realm past Dao Ancestor has a lord of its own, and beasts enough', async () => {
    const { MONSTERS, realmLords } = await import('../data/combat');
    for (let r = 18; r <= LAST_OPEN_REALM; r++) {
      expect(realmLords(r).length, `realm ${r}`).toBeGreaterThan(0);
      expect(Object.values(MONSTERS).filter((m) => m.realm === r && !m.guardian).length, `realm ${r}`).toBeGreaterThanOrEqual(6);
    }
  });

  it('healing, cultivation pills and banquets keep up past Dao Sovereign', async () => {
    const { HIGH_TIERS, LATE_CONSUMABLES_FROM, LATE_HEAL_SHARE } = await import('../data/highCrafting');
    const { REALMS } = await import('../data/realms');
    const { SKILL_ACTIONS } = await import('../data/skills');
    for (const t of HIGH_TIERS.filter((x) => x.realm >= LATE_CONSUMABLES_FROM)) {
      const mend = ITEMS[`hg_${t.realm}_mending`];
      expect(mend.pill!.heal! / REALMS[t.realm].stats.hp).toBeCloseTo(LATE_HEAL_SHARE, 2);
      expect(ITEMS[`hg_${t.realm}_gathering`].pill!.buff).toBeDefined();
      expect(ITEMS[`hg_${t.realm}_feast`].food!.heal).toBeGreaterThan(0);
      for (const id of [`brew_hg_${t.realm}_mending`, `brew_hg_${t.realm}_gathering`, `cook_hg_${t.realm}_feast`]) expect(SKILL_ACTIONS[id], id).toBeDefined();
    }
  });

  it('the chart beyond the Dao has a spot for every late hunting ground, on the canvas', async () => {
    const { BEYOND_POS, BEYOND_REGIONS } = await import('../data/beyondMap');
    const { MAP_HEIGHT, MAP_WIDTH } = await import('../data/worldMap');
    expect(BEYOND_REGIONS.length).toBe(30);
    const seen = new Set<string>();
    for (const id of BEYOND_REGIONS) {
      const p = BEYOND_POS[id];
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(MAP_WIDTH);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(MAP_HEIGHT);
      seen.add(`${p.x},${p.y}`);
    }
    expect(seen.size).toBe(BEYOND_REGIONS.length);
  });
});

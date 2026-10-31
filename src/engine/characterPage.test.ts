import { describe, expect, it } from 'vitest';
import { BURN_FLOOR_YEARS, LIFE_BURN_BY_ID, LIFE_BURNS, burnYears } from '../data/lifespan';
import { DAO_ANCESTOR, REALMS } from '../data/realms';
import { TITLES, titleBonus, titleTier, wornTitleId } from '../data/titles';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { cultivationRate } from './systems/cultivation';
import { playerStats } from './stats';
import { burnBlocker, effectiveLifespan, yearsLeft } from './systems/legacy';

// The Character page pass: lifespans that matter all game, burning years for power, and titles in
// the colour of their rarity.

function game(realm = 3): Game {
  const g = new Game(createInitialState(61, 0), 'test');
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
  return g;
}

describe('lifespans', () => {
  it('double with every realm, from a mortal eighty to a Dao Ancestor ten million', () => {
    expect(REALMS[0].lifespan).toBe(80);
    expect(REALMS[1].lifespan).toBe(160);
    for (let i = 2; i < REALMS.length; i++) expect(REALMS[i].lifespan, REALMS[i].name).toBe(REALMS[i - 1].lifespan * 2);
    expect(REALMS[DAO_ANCESTOR].lifespan).toBe(10_485_760);
  });
});

describe('burning lifespan', () => {
  it('spends the years for good and grants the burst', () => {
    const g = game();
    const before = yearsLeft(g.state, g.mods());
    const years = burnYears(LIFE_BURN_BY_ID.burnQi, g.state.player.realm);
    expect(g.burnLife('burnQi')).toBe(true);
    expect(yearsLeft(g.state, g.mods())).toBeCloseTo(before - years);
    expect(g.mods().cultivationMorePct).toBe(100);
    expect(g.state.stats.yearsBurned).toBe(years);
  });

  it('doubles the whole pace, however much else you have (a player’s report)', () => {
    const g = game();
    // A late cultivator's bonuses: added to these, +100% was only a ninth more.
    g.state.buffs.push({ id: 'test', name: 'Test', kind: 'pill', modifiers: [{ key: 'cultivationPct', value: 800 }], remainingSec: 9999 });
    const rate = cultivationRate(g.state, g.mods()).total;
    g.burnLife('burnQi');
    expect(cultivationRate(g.state, g.mods()).total).toBeCloseTo(rate * 2);
  });

  it('costs the same share of a life at every realm', () => {
    const qi = LIFE_BURN_BY_ID.burnQi;
    expect(burnYears(qi, 0)).toBe(10);
    expect(burnYears(qi, 1)).toBe(10);
    expect(burnYears(qi, DAO_ANCESTOR)).toBe(655_360);
    for (let r = 1; r < REALMS.length; r++) {
      expect(burnYears(qi, r) / REALMS[r].lifespan).toBeGreaterThan(0.05);
      expect(burnYears(qi, r) / REALMS[r].lifespan).toBeLessThan(0.075);
    }
    // Every burn scales: a flat price would cost nothing of a life that doubles each realm.
    expect(burnYears(LIFE_BURN_BY_ID.burnBreakthrough, 1)).toBe(25);
    expect(burnYears(LIFE_BURN_BY_ID.burnBreakthrough, DAO_ANCESTOR) / REALMS[DAO_ANCESTOR].lifespan).toBeCloseTo(25 / 160);
  });

  it('refreshes rather than stacks', () => {
    const g = game();
    g.burnLife('burnStrength');
    const atk = g.mods().attackMorePct;
    g.burnLife('burnStrength');
    expect(g.mods().attackMorePct).toBe(atk);
    expect(g.state.buffs.filter((b) => b.id === 'lifeBurn_burnStrength')).toHaveLength(1);
    expect(g.state.stats.yearsBurned).toBe(2 * burnYears(LIFE_BURN_BY_ID.burnStrength, g.state.player.realm));
  });

  it('Blood Burning multiplies attack and vitality, however much else you have', () => {
    const g = game();
    g.state.buffs.push({ id: 'test', name: 'Test', kind: 'pill', modifiers: [{ key: 'attackPct', value: 800 }, { key: 'maxHpPct', value: 800 }], remainingSec: 9999 });
    g.invalidate();
    const before = playerStats(g.state, g.mods());
    g.burnLife('burnStrength');
    const after = playerStats(g.state, g.mods());
    expect(after.attack).toBeCloseTo(before.attack * 1.5);
    expect(after.maxHp / before.maxHp).toBeCloseTo(1.3, 2);
  });

  it('never burns you within ten years of the end', () => {
    const g = game();
    const lifespan = effectiveLifespan(g.state, g.mods());
    g.state.player.ageYears = lifespan - BURN_FLOOR_YEARS - 5;
    for (const b of LIFE_BURNS) expect(burnBlocker(g.state, g.mods(), b.id)).toMatch(/fewer than/);
    const bonus = g.state.player.lifespanBonus;
    expect(g.burnLife('burnQi')).toBe(false);
    expect(g.state.player.lifespanBonus).toBe(bonus);
  });
});

describe('a save from before', () => {
  it('is never left near the end by the new lifespans', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 45;
    raw.player.realm = 6;
    raw.player.ageYears = 900;
    raw.player.lifespanBonus = 0;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(REALMS[6].lifespan + up.player.lifespanBonus - up.player.ageYears).toBeGreaterThanOrEqual(30);
  });

  it('leaves a young life as it was', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 45;
    raw.player.realm = 2;
    raw.player.ageYears = 40;
    raw.player.lifespanBonus = 5;
    expect(upgradeRaw(raw).player.lifespanBonus).toBe(5);
  });
});

describe('title colours', () => {
  it('follow the reward of the deed, with gold for the hardest', () => {
    for (const t of TITLES) {
      const tier = titleTier(t.id);
      const i = t.achievement.imprints;
      expect(tier).toBe(i >= 15 ? 'gold' : i >= 10 ? 'violet' : i >= 6 ? 'jade' : 'plain');
    }
    expect(TITLES.some((t) => titleTier(t.id) === 'gold')).toBe(true);
    expect(TITLES.some((t) => titleTier(t.id) === 'plain')).toBe(true);
  });

  it('show only a title that is earned', () => {
    const g = game();
    const t = TITLES[0];
    g.state.player.title = t.id;
    expect(wornTitleId(g.state)).toBeNull();
    g.state.legacy.achievements[t.id] = 1;
    expect(wornTitleId(g.state)).toBe(t.id);
  });
});

describe('title bonuses (El)', () => {
  it('every title gives one, larger the rarer the title', () => {
    const size = { plain: 3, jade: 5, violet: 8, gold: 12 };
    for (const t of TITLES) {
      const b = titleBonus(t.id);
      expect(b, t.id).not.toBeNull();
      if (b!.key !== 'luckFlat') expect(b!.value, t.id).toBe(size[titleTier(t.id)]);
    }
  });

  it('counts only while worn, and only once earned', () => {
    const g = game();
    const before = g.mods().cultivationPct;
    g.state.legacy.achievements.realmDaoAncestor = 1;
    g.invalidate();
    expect(g.mods().cultivationPct).toBe(before);
    g.setTitle('realmDaoAncestor');
    expect(g.mods().cultivationPct).toBe(before + titleBonus('realmDaoAncestor')!.value);
    g.setTitle(null);
    expect(g.mods().cultivationPct).toBe(before);
  });
});

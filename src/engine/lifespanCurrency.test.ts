import { describe, expect, it } from 'vitest';
import { ESSENCE_DRAW, ESSENCE_ITEM, ESSENCE_PER_DRAW } from '../data/lifespan';
import { SKILL_ACTIONS } from '../data/skills';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { castReading, readingBlocker, readingCost } from './systems/divination';
import { consumePill } from './systems/inventory';
import { drawEssence, yearsLeft, yearsPrice } from './systems/legacy';
import { heldInsight } from './systems/enlightenment';
import { stormSetup } from './systems/tribulation';

// Lifespan as a currency (docs/LIFESPAN-CURRENCY-PLAN.md).

const TRIB = REALMS.findIndex((r) => r.tribulation);
const NOW = Date.UTC(2026, 11, 4, 12);

function game(): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter({ name: 'Years', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  return g;
}

function diviner(): Game {
  const g = game();
  g.state.skills.divination.xp = 1e15;
  g.state.player.capBonus = { ...(g.state.player.capBonus ?? {}), divination: 99 };
  g.state.bank.fate_thread = 1e7;
  g.state.bank.star_fragment = 100;
  return g;
}

describe('life essence and life-price pills', () => {
  it('drawing essence takes years, gives essence and makes later burns dearer', () => {
    const g = game();
    const years = yearsPrice(g.state, ESSENCE_DRAW.years);
    const before = yearsLeft(g.state, g.mods());
    expect(drawEssence(g)).toBe(true);
    expect(g.state.bank[ESSENCE_ITEM]).toBe(ESSENCE_PER_DRAW);
    expect(g.state.player.lifeBurned).toBeGreaterThan(0);
    expect(yearsLeft(g.state, g.mods())).toBeLessThan(before);
    expect(yearsPrice(g.state, ESSENCE_DRAW.years)).toBeGreaterThanOrEqual(years);
  });

  it('the recipes take essence and the pills exist', () => {
    for (const id of ['brew_heaven_defying_qi', 'brew_life_bound_body', 'brew_heart_devouring']) {
      const a = SKILL_ACTIONS[id];
      expect(a.inputs.some((i) => i.itemId === ESSENCE_ITEM)).toBe(true);
      for (const i of [...a.inputs, ...a.outputs]) expect(ITEMS[i.itemId], i.itemId).toBeTruthy();
    }
  });

  it('the Heart-Devouring Pill leaves Torn Meridians when it ends', () => {
    const g = game();
    g.state.bank.heart_devouring_pill = 1;
    expect(consumePill(g, 'heart_devouring_pill', true)).toBe(true);
    const buff = g.state.buffs.find((b) => b.id === 'heartDevouring')!;
    expect(buff.after?.id).toBe('tornMeridians');
    buff.remainingSec = 0.5;
    g.step(1);
    expect(g.state.buffs.some((b) => b.id === 'heartDevouring')).toBe(false);
    const torn = g.state.buffs.find((b) => b.id === 'tornMeridians')!;
    expect(torn.kind).toBe('injury');
    expect(torn.remainingSec).toBeGreaterThan(1700);
  });
});

describe('secrets of the heavens', () => {
  it('cost years as well as threads, and the years are paid', () => {
    const g = diviner();
    const cost = readingCost(g.state, 'heavenLooksAway');
    expect(cost.years).toBeGreaterThan(0);
    expect(readingBlocker(g.state, 'heavenLooksAway', NOW, g.mods())).toBeNull();
    castReading(g, 'heavenLooksAway', NOW);
    expect(g.state.player.lifeBurned).toBeGreaterThan(0);
    expect(g.state.player.heavenAway).toBe(true);
    expect(readingBlocker(g.state, 'heavenLooksAway', NOW, g.mods())).toMatch(/today/);
  });

  it('heaven looking away makes the next storm gentle', () => {
    const g = diviner();
    g.state.player.heavenAway = true;
    expect(stormSetup(g, TRIB).gentle).toBe(true);
    g.state.player.heavenAway = false;
    expect(stormSetup(g, TRIB).gentle).toBe(false);
  });

  it('a future glimpsed is an insight held now, and refused while one is held', () => {
    const g = diviner();
    castReading(g, 'futureGlimpsed', NOW);
    expect(heldInsight(g.state, NOW)).not.toBeNull();
    const g2 = diviner();
    g2.state.player.enlightenment.held = { until: NOW + 60_000, why: 'x' };
    expect(readingBlocker(g2.state, 'futureGlimpsed', NOW, g2.mods())).toMatch(/already hold/);
  });

  it('a secret of the Dao gives an hour of insight', () => {
    const g = diviner();
    const before = Object.values(g.state.daos).reduce((n, d) => n + d.level * 100 + d.percent, 0);
    expect(castReading(g, 'secretOfDao', NOW)).toMatch(/hour of stillness/);
    const after = Object.values(g.state.daos).reduce((n, d) => n + d.level * 100 + d.percent, 0);
    expect(after).toBeGreaterThan(before);
  });

  it('an older save gets heavenAway', () => {
    const raw = JSON.parse(JSON.stringify(game().state));
    raw.version = 157;
    delete raw.player.heavenAway;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.player.heavenAway).toBe(false);
  });
});

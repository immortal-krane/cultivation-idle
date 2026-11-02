import { describe, expect, it } from 'vitest';
import { CURSE_CORES, CURSE_HUNT, CURSE_REALM } from '../data/curses';
import { MONSTERS } from '../data/combat';
import { REALMS } from '../data/realms';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../data/time';
import { gearUp, newSimGame } from './balance/sim';
import { Game } from './game';
import { createInitialState } from './state';
import { addItem } from './systems/inventory';
import { activeCurse, casterStats, curseCore, faceBlocker, offerBlocker, tickCurse } from './systems/curse';
import { companionModifierSources } from './systems/companions';
import { duelOddsAgainst } from './systems/rivals';

// Trouble from a higher realm (El): a curse laid from above, lifted in three steps.

function game(realm = 6): Game {
  const g = new Game(createInitialState(101, 0), 'test');
  g.createCharacter({
    name: 'Cursed',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  return g;
}

function month(g: Game) {
  g.state.time.worldSec += DAY_REAL_SEC * DAYS_PER_MONTH;
  tickCurse(g);
}

describe('a curse from above', () => {
  it('never reaches you below Spirit Severing, and comes now and then above it', () => {
    const low = game(CURSE_REALM - 1);
    for (let i = 0; i < 200; i++) month(low);
    expect(low.state.curse).toBeNull();
    const g = game();
    let months = 0;
    while (!g.state.curse && months < 400) {
      month(g);
      months++;
    }
    expect(g.state.curse).not.toBeNull();
    expect(months).toBeGreaterThan(1);
  });

  it('takes its share while it holds, and a cursed partner gives nothing', () => {
    const g = game();
    const pace = g.mods().cultivationPct;
    g.state.curse = { id: 'witheringMark', since: 0, step: 0, base: 0, tryDay: -1 };
    g.invalidate();
    expect(g.mods().cultivationPct).toBe(pace - 25);
    g.state.companions.partner = 'huaLian';
    g.state.companions.bond = 10_000;
    expect(companionModifierSources(g.state).length).toBeGreaterThan(0);
    g.state.curse = { id: 'severedFate', since: 0, step: 0, base: 0, tryDay: -1 };
    expect(companionModifierSources(g.state)).toEqual([]);
  });

  it('is lifted in three steps: the hunt, the cores, the caster', () => {
    const g = game();
    g.state.curse = { id: 'cloudedMind', since: 0, step: 0, base: g.state.stats.kills ?? 0, tryDay: -1 };
    tickCurse(g);
    expect(g.state.curse!.step).toBe(0);
    g.state.stats.kills = (g.state.stats.kills ?? 0) + CURSE_HUNT;
    tickCurse(g);
    expect(g.state.curse!.step).toBe(1);
    expect(offerBlocker(g.state)).toMatch(/Needs/);
    addItem(g.state, curseCore(g.state), CURSE_CORES);
    expect(g.offerCurseCores()).toBe(true);
    expect(g.state.curse!.step).toBe(2);
    // Once a day at the caster, until they fall.
    for (let day = 0; day < 200 && g.state.curse; day++) {
      if (!faceBlocker(g.state)) g.faceCurseCaster();
      expect(faceBlocker(g.state) === null || g.state.curse === null || /today/.test(faceBlocker(g.state)!)).toBe(true);
      g.state.time.worldSec += DAY_REAL_SEC;
    }
  });

  it('the caster is a real fight for a prepared cultivator, and winnable', () => {
    for (const realm of [5, 8, 11]) {
      const g = newSimGame(7);
      g.state.player.realm = realm;
      g.state.player.stage = REALMS[realm].stageNames.length - 1;
      gearUp(g, realm);
      const odds = duelOddsAgainst(g, 'caster', casterStats(g.state), 120);
      expect(odds, `realm ${realm}`).toBeGreaterThan(0.2);
      expect(odds, `realm ${realm}`).toBeLessThan(0.98);
    }
    expect(activeCurse(game().state)).toBeNull();
  });
});

describe('the cores a curse asks for', () => {
  it('are ones the beasts of your own realm drop, at every realm a curse can strike (Void2)', () => {
    const missing: string[] = [];
    for (let realm = CURSE_REALM; realm < REALMS.length; realm++) {
      const g = game(realm);
      const core = curseCore(g.state);
      const drops = Object.values(MONSTERS).some((m) => m.realm === realm && m.loot.some((l) => l.itemId === core));
      if (!drops) missing.push(`${REALMS[realm].name}: ${core}`);
    }
    expect(missing).toEqual([]);
  });
});

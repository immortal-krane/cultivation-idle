import { describe, expect, it } from 'vitest';
import { AGES, KINGDOMS, PRETENDER_ANSWER_DAYS, PHASES } from '../data/arcs';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { DAY_REAL_SEC, YEAR_REAL_SEC } from '../data/time';
import { Game } from './game';
import { computeTotals } from './modifiers';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { ageAt, innerHarmony, innerStrength, ownTownTaxPerDay, throneBlocker, throneHeld } from './systems/arcs';

// Roadmap stage 57, Release 4: the long arcs.

function game(realm = 4): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.save = () => {};
  g.state.player.realm = realm;
  g.state.player.hp = 1e15;
  return g;
}

describe('ages', () => {
  it('four eras each, golden, waning, decline and recovering in turn', () => {
    const span = 12 * YEAR_REAL_SEC;
    expect(AGES.map((_, i) => ageAt(span * i + 1).age.id)).toEqual(['golden', 'waning', 'decline', 'recovering']);
    expect(ageAt(span * 4).age.id).toBe('golden');
  });
});

describe('a town of your own', () => {
  it('is founded, grows, and pays taxes for the days that pass', () => {
    const g = game();
    g.state.spiritStones = 1e12;
    expect(g.growTown()).toBe(true);
    expect(g.growTown()).toBe(true);
    expect(g.state.arcs.town!.level).toBe(2);
    const before = g.state.spiritStones;
    g.state.time.worldSec += DAY_REAL_SEC * 3;
    g.simulate(0.1, 0.1);
    expect(g.state.spiritStones - before).toBeGreaterThanOrEqual(ownTownTaxPerDay(g.state) * 3);
  });
});

describe('mortal kingdoms', () => {
  it('every capital has a town', () => {
    for (const k of KINGDOMS) expect(SETTLEMENT_BY_REGION[k.capital], k.id).toBeTruthy();
  });

  it('a throne is claimed in its capital, and lost to a pretender left unanswered', () => {
    const g = game(5);
    const k = KINGDOMS[0];
    g.state.spiritStones = 1e12;
    expect(throneBlocker(g.state, k)).toMatch(/court sits/);
    g.state.map.regionId = k.capital;
    // A long fight from full health against a guard a tenth past you: tried until it falls once.
    let won = false;
    for (let i = 0; i < 40 && !won; i++) {
      g.state.player.hp = 1e15;
      won = g.claimThrone(k.id);
    }
    expect(won).toBe(true);
    expect(throneHeld(g.state)!.id).toBe(k.id);
    g.state.time.worldSec = (g.state.arcs.nextPretenderDay + 1) * DAY_REAL_SEC;
    g.simulate(0.1, 0.1);
    expect(g.state.arcs.pretender).toBeTruthy();
    g.state.time.worldSec += (PRETENDER_ANSWER_DAYS + 1) * DAY_REAL_SEC;
    g.simulate(0.1, 0.1);
    expect(throneHeld(g.state)).toBeNull();
  });
});

describe('the standing order against pretenders (Xie Yang, 2026-12-05)', () => {
  it('fights the pretender when the days run out, where the throne would have been given up', () => {
    const g = game(5);
    const k = KINGDOMS[0];
    g.state.spiritStones = 1e12;
    g.state.map.regionId = k.capital;
    let won = false;
    for (let i = 0; i < 40 && !won; i++) {
      g.state.player.hp = 1e15;
      won = g.claimThrone(k.id);
    }
    expect(won).toBe(true);
    g.setAnswerAway(true);
    g.state.time.worldSec = (g.state.arcs.nextPretenderDay + 1) * DAY_REAL_SEC;
    g.simulate(0.1, 0.1);
    expect(g.state.arcs.pretender).toBeTruthy();
    const beaten = g.state.stats.pretendersBeaten ?? 0;
    g.state.time.worldSec += (PRETENDER_ANSWER_DAYS + 1) * DAY_REAL_SEC;
    g.simulate(0.1, 0.1);
    // Fought, not forfeited: the pretender is gone, and the throne went by the fight.
    expect(g.state.arcs.pretender).toBeNull();
    const kept = throneHeld(g.state) !== null;
    expect((g.state.stats.pretendersBeaten ?? 0) - beaten).toBe(kept ? 1 : 0);
    expect(g.state.log.some((l) => /by your standing order/.test(l.text))).toBe(true);
  });
});

describe('the inner world', () => {
  it('opens late, each land feeds the next, and harmony adds insight', () => {
    const g = game(4);
    g.state.spiritStones = 1e15;
    expect(g.raiseInnerLand('water')).toBe(false);
    g.state.player.realm = 11;
    expect(g.raiseInnerLand('water')).toBe(true);
    g.raiseInnerLand('water');
    // Water feeds wood: half its level.
    expect(innerStrength(g.state, 'wood')).toBe(1);
    expect(innerHarmony(g.state)).toBe(0);
    for (const p of PHASES) if (p.id !== 'water') g.raiseInnerLand(p.id);
    expect(innerHarmony(g.state)).toBe(1);
    expect(computeTotals(g.state).insightPct).toBeGreaterThan(0);
  });
});

describe('save', () => {
  it('a save from before has no town, throne or inner world', () => {
    const raw = JSON.parse(serialize(game().state));
    delete raw.arcs;
    raw.version = 146;
    const out = upgradeRaw(raw);
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.arcs.town).toBeNull();
    expect(out.arcs.inner.water).toBe(0);
  });
});

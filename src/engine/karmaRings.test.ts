import { describe, expect, it } from 'vitest';
import { BLOOD_SEC, BLOOD_TURBULENCE, FURY, MEND_SEC, PEARL_MEASURES, PEARLS_MAX, RING_TURNS, RINGS, turnNeed } from '../data/karmaRings';
import { MONSTERS } from '../data/combat';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { addKarma } from './systems/karma';
import { heavenFavour, disfavourPowerMult } from './systems/disfavour';
import { killExperience } from './systems/combat';
import { meditationRate } from './systems/cultivation';
import { bloodBlocker, bloodPearls, bloodWorth, karmaRings, pearlProgress, refineBlood, ringLit, ringModifierSource, ringTurns, setBloodMode, sinHardening, turnsLit } from './systems/karmaRings';
import { endLife, rebirthState } from './systems/legacy';

// The karmic path and the demonic path (docs/KARMIC-PATH-PLAN.md).

function game(): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.createCharacter({ name: 'Ring', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  return g;
}

const monsterAt = (realm: number) => Object.values(MONSTERS).find((m) => m.realm === realm && !m.boss)!;

describe('rings of karma', () => {
  it('fill from karma moved either way, even past the limit, and turn at 30, 120, 270 …', () => {
    const g = game();
    expect(ringTurns(29)).toBe(0);
    expect(ringTurns(turnNeed(1))).toBe(1);
    expect(ringTurns(turnNeed(3))).toBe(3);
    expect(ringTurns(1e9)).toBe(RING_TURNS);
    g.state.player.karma = 100;
    addKarma(g, 40, 'A saint does good');
    expect(g.state.player.karma).toBe(100);
    expect(karmaRings(g.state).merit).toBe(40);
    addKarma(g, -10, 'A slip');
    expect(karmaRings(g.state).sin).toBe(10);
    expect(g.state.log.some((l) => l.text.includes('Golden Ring of Merit') && l.text.includes('1 of 9'))).toBe(true);
  });

  it('only the ring of the road you walk burns; a neutral heart lights both at half', () => {
    const g = game();
    const s = g.state;
    s.legacy.karmaRings = { merit: turnNeed(4), sin: turnNeed(2) };
    s.player.karma = 50;
    expect(ringLit(s, 'merit')).toBe(1);
    expect(ringLit(s, 'sin')).toBe(0);
    expect(turnsLit(s, 'merit')).toBe(4);
    s.player.karma = -50;
    expect(turnsLit(s, 'merit')).toBe(0);
    expect(turnsLit(s, 'sin')).toBe(2);
    s.player.karma = 0;
    expect(turnsLit(s, 'merit')).toBe(2);
    expect(turnsLit(s, 'sin')).toBe(1);
    const mods = ringModifierSource(s)!.modifiers;
    expect(mods.find((m) => m.key === 'heartDemonResist')?.value).toBe(4);
    expect(mods.find((m) => m.key === 'attackPct')?.value).toBe(2);
  });

  it('merit weakens heaven’s bolts, sin weakens its disfavour', () => {
    const g = game();
    const s = g.state;
    s.legacy.karmaRings = { merit: turnNeed(9), sin: turnNeed(9) };
    s.player.karma = 40;
    expect(heavenFavour(s)).toBeCloseTo(9 * RINGS.merit.heavenPerTurn);
    s.player.karma = -80;
    expect(sinHardening(s)).toBeCloseTo(9 * RINGS.sin.heavenPerTurn);
    expect(disfavourPowerMult(2, 0, sinHardening(s))).toBeLessThan(disfavourPowerMult(2, 0));
  });

  it('are kept in every life', () => {
    const g = game();
    g.state.legacy.karmaRings = { merit: 500, sin: 50 };
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(next.legacy.karmaRings).toEqual({ merit: 500, sin: 50 });
    expect(next.player.karma).toBe(0);
  });
});

describe('blood refining', () => {
  it('is shut to anyone not Demonic', () => {
    const g = game();
    g.state.player.karma = -10;
    expect(bloodBlocker(g.state)).toMatch(/Demonic/);
    expect(setBloodMode(g, 'unbound')).toBe(false);
    expect(g.state.player.bloodRefining).toBe('off');
  });

  it('a kill gives qi up to meditation’s pace, stirs turbulence, and costs karma in whole points', () => {
    const g = game();
    const s = g.state;
    s.player.karma = -40;
    expect(setBloodMode(g, 'unbound')).toBe(true);
    s.player.realm = 3;
    s.player.cultivation = 0;
    g.invalidate();
    const m = monsterAt(s.player.realm);
    s.time.worldSec = 1000;
    s.circulation.turbulence = 0;
    const qi = s.player.cultivation;
    killExperience(g, m);
    const perSec = meditationRate(s, g.mods()).perSec;
    expect(s.player.cultivation - qi).toBeCloseTo(perSec * BLOOD_SEC, 3);
    expect(s.circulation.turbulence).toBeCloseTo(BLOOD_TURBULENCE, 3);
    // A second kill at once: no time has passed, so no blood qi (the pace holds).
    const again = s.player.cultivation;
    killExperience(g, m);
    expect(s.player.cultivation).toBe(again);
    // Enough kills, spaced out, write whole points of karma.
    for (let i = 0; i < 4; i++) {
      s.time.worldSec += BLOOD_SEC;
      killExperience(g, m);
    }
    expect(s.player.karma).toBeLessThanOrEqual(-41);
    expect(s.player.karmaLog?.at(-1)?.why).toBe('Refined the blood of what you slew');
  });

  it('thin blood from beasts below you, and restraint lets it be when turbulence runs high', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 3;
    expect(bloodWorth(s, 3)).toBe(1);
    expect(bloodWorth(s, 1)).toBe(0.25);
    s.player.karma = -40;
    setBloodMode(g, 'restrained');
    s.circulation.turbulence = 90;
    s.time.worldSec = 1000;
    const qi = s.player.cultivation;
    killExperience(g, monsterAt(0));
    expect(s.player.cultivation).toBe(qi);
  });

  it('stops by itself once karma climbs out of the demonic road', () => {
    const g = game();
    const s = g.state;
    s.player.karma = -40;
    setBloodMode(g, 'unbound');
    s.player.karma = 0;
    killExperience(g, monsterAt(0));
    expect(s.player.bloodRefining).toBe('off');
  });

  it('an older save has no rings and refines nothing', () => {
    const raw = JSON.parse(JSON.stringify(game().state));
    raw.version = 157;
    delete raw.legacy.karmaRings;
    delete raw.player.bloodRefining;
    delete raw.player.bloodAt;
    delete raw.player.bloodOwed;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.legacy.karmaRings).toEqual({ merit: 0, sin: 0 });
    expect(up.player.bloodRefining).toBe('off');
  });
});

describe('Blood Pearls, what the demonic road earns', () => {
  const demon = () => {
    const g = game();
    g.state.player.karma = -60;
    setBloodMode(g, 'unbound');
    return g;
  };
  /** Refine `n` full measures of blood at your own realm, a measure's time apart. */
  const refine = (g: Game, n: number, below = 0) => {
    for (let i = 0; i < n; i++) {
      g.state.time.worldSec += BLOOD_SEC;
      refineBlood(g, { realm: g.state.player.realm - below, name: 'Wolf' }, 1, () => {}, () => {}, () => {});
    }
  };

  it('one sets from a quarter of an hour of fighting your own realm, slower on weak blood, and three are all you carry', () => {
    const g = demon();
    g.state.player.realm = 3;
    refine(g, PEARL_MEASURES - 1);
    expect(bloodPearls(g.state)).toBe(0);
    refine(g, 1);
    expect(bloodPearls(g.state)).toBe(1);
    refine(g, PEARL_MEASURES, 1);
    expect(bloodPearls(g.state)).toBe(1);
    expect(pearlProgress(g.state)).toBeCloseTo(0.5);
    refine(g, PEARL_MEASURES * 5);
    expect(bloodPearls(g.state)).toBe(PEARLS_MAX);
  });

  it('is spent on a fight or a wound, one at a time, and only by a Demonic hand', () => {
    const g = demon();
    const s = g.state;
    s.player.bloodPearls = 3;
    const before = g.mods().attackPct;
    expect(g.spendPearl('fury')).toBe(true);
    expect(g.mods().attackPct - before).toBe(FURY.value);
    expect(g.spendPearl('fury')).toBe(false);
    expect(g.spendPearl('mend')).toBe(false);
    s.buffs.push({ id: 'grievousInjury', name: 'Grievous Injury', kind: 'injury', modifiers: [], remainingSec: MEND_SEC + 60 });
    expect(g.spendPearl('mend')).toBe(true);
    expect(s.buffs.find((b) => b.id === 'grievousInjury')!.remainingSec).toBe(60);
    s.player.karma = 0;
    expect(g.spendPearl('mend')).toBe(false);
    expect(bloodPearls(s)).toBe(1);
  });
});

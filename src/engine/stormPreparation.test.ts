import { describe, expect, it } from 'vitest';
import { REALMS, stageRequirement } from '../data/realms';
import { gearUp, newSimGame, prepareTribulation } from './balance/sim';
import type { Game } from './game';
import { playerStats } from './stats';
import { soulKeepsPct } from '../data/soul';
import { breakSetbackCapHours, failBreakthrough, meditationRate } from './systems/cultivation';
import { PERMANENT_SEC } from './systems/circulation';
import { BREAKTHROUGH_GRADES, COURT_STEPS, courtBlocker, gradeNow, setCourting } from './systems/peak';
import {
  beginStorm, estimateTribulation, heartDemonLesson, FLAW_DEMON, lightningLesson, lastingCounts, stormBoltTotal, LASTING_FULL, MAX_LASTING_RESIST, MAX_RESIST, MAX_WARD_RESIST, runTribulation, setbackCapHours, STORM_HEAL_FLOOR, stormResist, stormSetback, stormSetup, stormStakes, tribulationNeeds, STORM_SETBACK, DEMON_SETBACK,
} from './systems/tribulation';

// Storms that ask to be prepared for (the December 2026 audit, docs/TRIBULATION_REPORT.md). Before
// it, a cultivator with enough resistance built in, or a body many times its realm's, sat through
// every storm in the game with nothing brought, and two pills reached the ceiling for anyone.

const realm = (name: string) => REALMS.findIndex((r) => r.name === name);

/** At the peak before `target` in realm gear, with its healing set, and `health` times that body. */
function atPeak(target: number, seed = 11, health = 1): Game {
  const game = newSimGame(seed);
  const s = game.state;
  s.player.realm = target - 1;
  s.player.stage = REALMS[target - 1].stageNames.length - 1;
  s.player.cultivation = stageRequirement(target - 1, s.player.stage);
  gearUp(game, target - 1);
  if (health > 1) s.buffs.push({ id: 'built', name: 'A built body', kind: 'state', modifiers: [{ key: 'maxHpMorePct', value: (health - 1) * 100 }], remainingSec: PERMANENT_SEC });
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
  return game;
}

const ward = (game: Game, pct: number) => {
  game.state.buffs.push({ id: `ward${pct}`, name: 'A ward', kind: 'pill', modifiers: [{ key: 'tribulationResistPct', value: pct }], remainingSec: 1800 });
  game.invalidate();
};

describe('resistance, counted in two parts', () => {
  it('counts what you are to one ceiling and what you bring to another, and needs both to reach the top', () => {
    const t = realm('Great Ascension');
    const game = atPeak(t);
    const s = game.state;
    // Lasting: a past life's Lightning Remembered and a deep Dao of Heavenly Tribulation, far past the ceiling.
    s.legacy.perks.tribulationMemory = 4;
    s.daos.tribulation.level = 9;
    game.invalidate();
    const lasting = stormResist(s, game.mods());
    expect(lasting.lastingHeld).toBeGreaterThan(LASTING_FULL);
    expect(lasting.total).toBeCloseTo(lastingCounts(lasting.lastingHeld));
    expect(lasting.total).toBeLessThan(MAX_LASTING_RESIST);

    // Brought: more wards than count.
    ward(game, 25);
    ward(game, 35);
    const both = stormResist(s, game.mods());
    expect(both.wardsHeld).toBeCloseTo(0.6);
    expect(both.wards).toBeCloseTo(MAX_WARD_RESIST);
    expect(both.total).toBeCloseTo(MAX_RESIST);
    expect(stormSetup(game, t).resist).toBeCloseTo(MAX_RESIST);
  });

  it('counts lasting resistance whole to 30%, then five points a doubling, and never reaches the ceiling', () => {
    expect(lastingCounts(0.2)).toBeCloseTo(0.2);
    expect(lastingCounts(0.3)).toBeCloseTo(0.3);
    expect(lastingCounts(0.6)).toBeCloseTo(0.35);
    expect(lastingCounts(1.2)).toBeCloseTo(0.4);
    expect(lastingCounts(2.4)).toBeCloseTo(0.45);
    // A point past 30% always counts for something (hentaiko), and lasting alone never reaches the top.
    expect(lastingCounts(2.09)).toBeGreaterThan(lastingCounts(2.08));
    expect(lastingCounts(1000)).toBe(MAX_LASTING_RESIST);
    expect(MAX_LASTING_RESIST).toBeLessThan(MAX_RESIST);
  });

  it('cannot be carried to the top by wards alone', () => {
    const t = realm('Great Ascension');
    const game = atPeak(t);
    const own = stormResist(game.state, game.mods()).lasting;
    ward(game, 200);
    expect(stormSetup(game, t).resist).toBeCloseTo(Math.min(MAX_RESIST, own + MAX_WARD_RESIST));
    expect(stormSetup(game, t).resist).toBeLessThan(MAX_RESIST);
  });

  it('tells the panel the same two parts the storm uses', () => {
    const t = realm('Great Ascension');
    const game = atPeak(t);
    ward(game, 25);
    const needs = tribulationNeeds(game, t);
    expect(needs.resistNow).toBe(Math.round(stormSetup(game, t).resist * 100));
    expect(needs.lastingNow + needs.wardsNow).toBe(needs.resistNow);
    expect(needs.wardsNow).toBe(25);
  });
});

describe('a body beyond its realm', () => {
  it('no longer sits through a late storm with nothing brought, and does when it brings its wards', () => {
    const t = realm('Dao Sovereign');
    const bare = atPeak(t, 11, 25);
    expect(estimateTribulation(bare, t).lightning).toBeLessThan(0.2);
    const warded = atPeak(t, 11, 25);
    prepareTribulation(warded, t, true);
    expect(estimateTribulation(warded, t).lightning).toBeGreaterThan(0.9);
  });

  it('is given back at least a fifth of its vitality by a healing pill under the storm', () => {
    const t = realm('Dao Ancestor');
    const st = stormSetup(atPeak(t, 11, 25), t);
    expect(st.heals).toBeGreaterThan(0);
    expect(st.healAmount).toBeCloseTo(st.maxHp * STORM_HEAL_FLOOR);
  });

  it('enters with no more vitality than it holds', () => {
    const t = realm('Great Ascension');
    const game = atPeak(t);
    game.state.player.hp = 1e40;
    const st = stormSetup(game, t);
    expect(st.hp).toBe(st.maxHp);
  });
});

describe('the odds the panel shows', () => {
  it('are the odds the storm then plays out', () => {
    // A preparation that is a real gamble: realm gear, a talisman a bolt and a Thunder-Warding Pill.
    const t = realm('Great Ascension');
    // Every cultivator here holds the same luck: since luck counts point by point (the progression
    // rework), each seed's own birth luck gave it really different odds from the one the panel was read for.
    const prepared = (seed: number) => {
      const game = atPeak(t, seed);
      game.state.player.luck = 50;
      game.state.daily.fortune = 0;
      prepareTribulation(game, t);
      return game;
    };
    const shown = estimateTribulation(prepared(1), t, 2000).lightning;
    expect(shown).toBeGreaterThan(0.15);
    expect(shown).toBeLessThan(0.85);
    const runs = 400;
    let lived = 0;
    for (let i = 0; i < runs; i++) if (runTribulation(prepared(1000 + i), t).survivedLightning) lived++;
    expect(Math.abs(lived / runs - shown)).toBeLessThan(0.08);
  });
});

// A lost storm is a setback, not a season (the December 2026 audit): half the cultivation held, up
// to a ceiling counted in hours of your own meditation. Early storms cost what they always did.
describe('what a lost storm takes', () => {
  /** Lose the storm into `target` for certain (no health to stand on) and say what share of the bar it took. */
  function lose(target: number): { share: number; hours: number; game: Game } {
    const game = atPeak(target);
    const s = game.state;
    game.meditate();
    const perSec = meditationRate(s, game.mods()).perSec;
    const held = s.player.cultivation;
    s.player.hp = 1;
    s.bank = {};
    const report = runTribulation(game, target);
    expect(report.survivedLightning).toBe(false);
    return { share: (held - s.player.cultivation) / held, hours: (held - s.player.cultivation) / perSec / 3600, game };
  }

  it('takes half at the first storms, as it always did', () => {
    for (const name of ['Core Formation', 'Nascent Soul']) expect(lose(realm(name)).share, name).toBeCloseTo(0.5, 6);
  });

  it('takes less from a steady soul: 4% a soul realm from Awakened Soul, to 40%', () => {
    expect(soulKeepsPct(3, 3)).toBe(0);
    expect(soulKeepsPct(4, 0)).toBe(4);
    expect(soulKeepsPct(6, 0)).toBe(12);
    expect(soulKeepsPct(12, 0)).toBe(36);
    expect(soulKeepsPct(18, 3)).toBe(40);
    // A lost storm, with a Condensed Soul: 8% of the half stays.
    const plain = lose(realm('Nascent Soul'));
    const game = atPeak(realm('Nascent Soul'));
    const s = game.state;
    s.soul.rank = 5;
    game.meditate();
    const held = s.player.cultivation;
    s.player.hp = 1;
    s.bank = {};
    runTribulation(game, realm('Nascent Soul'));
    expect((held - s.player.cultivation) / held).toBeCloseTo(plain.share * 0.92, 6);
    // And a failed breakthrough: the same roll takes 8% less.
    const a = atPeak(realm('Nascent Soul'));
    const b = atPeak(realm('Nascent Soul'));
    b.state.soul.rank = 5;
    const before = a.state.player.cultivation;
    failBreakthrough(a);
    failBreakthrough(b);
    expect(before - b.state.player.cultivation).toBeCloseTo((before - a.state.player.cultivation) * 0.92, 3);
  });

  it('a failed breakthrough has a ceiling too, a little under that of a storm', () => {
    const fail = (name: string) => {
      const game = atPeak(realm(name));
      const s = game.state;
      game.meditate();
      const perSec = meditationRate(s, game.mods()).perSec;
      const held = s.player.cultivation;
      failBreakthrough(game);
      return { share: (held - s.player.cultivation) / held, hours: (held - s.player.cultivation) / perSec / 3600 };
    };
    // Early on it takes its 20 to 50%, as it always did.
    const early = fail('Core Formation');
    expect(early.share).toBeGreaterThanOrEqual(0.2);
    expect(early.share).toBeLessThanOrEqual(0.5);
    for (const name of ['Void Refinement', 'Earth Immortal', 'Dao Ancestor', 'True Eternity']) {
      const t = realm(name);
      const lost = fail(name);
      expect(lost.hours, name).toBeCloseTo(breakSetbackCapHours(t), 3);
      expect(lost.share, name).toBeLessThan(0.2);
      expect(breakSetbackCapHours(t), name).toBeLessThan(setbackCapHours(t));
    }
    expect(breakSetbackCapHours(realm('Void Refinement'))).toBe(8.4);
  });

  it('takes no more than its ceiling of hours later on: half a day at Void Refinement, not two days', () => {
    for (const name of ['Void Refinement', 'Earth Immortal', 'Dao Ancestor', 'True Eternity']) {
      const t = realm(name);
      const lost = lose(t);
      expect(lost.hours, name).toBeCloseTo(setbackCapHours(t), 3);
      expect(lost.share, name).toBeLessThan(0.5);
      expect(lost.share, name).toBeGreaterThan(0);
    }
    expect(setbackCapHours(realm('Void Refinement'))).toBe(11);
    expect(setbackCapHours(realm('True Eternity'))).toBe(28.5);
  });

  it('still leaves the injury, and the loss is never more than the share', () => {
    const { game } = lose(realm('Earth Immortal'));
    expect(game.state.buffs.some((b) => b.id === 'grievousInjury')).toBe(true);
    expect(stormSetback(1000, 0.5, 0, 9)).toBe(500);
    expect(stormSetback(1000, 0.5, 1e9, 9)).toBe(500);
    expect(stormSetback(1000, 0.5, 0.001, 9)).toBeCloseTo(0.001 * 12.5 * 3600);
  });
});

describe('courting the heavens', () => {
  it('a fiercer storm asked for makes up a check of the grade, and is spent by the storm', () => {
    const t = realm('Void Refinement');
    const game = atPeak(t);
    const s = game.state;
    const plainPower = stormSetup(game, t).power;
    const plainBolts = stormSetup(game, t).bolts;
    const plainGrade = gradeNow(s);
    expect(courtBlocker(s)).toBeNull();
    expect(setCourting(game, 2)).toBe(true);
    expect(stormSetup(game, t).power).toBeCloseTo(plainPower * COURT_STEPS[2].power);
    expect(stormSetup(game, t).bolts).toBe(Math.round(plainBolts * (1 + COURT_STEPS[2].bolts)));
    const order = BREAKTHROUGH_GRADES.map((g) => g.id);
    expect(order.indexOf(gradeNow(s))).toBe(Math.min(order.length - 1, order.indexOf(plainGrade) + 2));
    runTribulation(game, t);
    expect(s.player.courting).toBe(0);
    expect(s.stats.heavensCourted).toBe(1);
  });

  it('a courted storm faced in person has as many marks as it has bolts', () => {
    const t = realm('Void Refinement');
    const game = atPeak(t);
    const plainBolts = stormSetup(game, t).bolts;
    expect(setCourting(game, 3)).toBe(true);
    beginStorm(game, t, 1, true);
    // The hand and walk storms count from this, not the realm's bare number (Chaim, 2026-12-04).
    expect(stormBoltTotal(game)).toBe(Math.round(plainBolts * (1 + COURT_STEPS[3].bolts)));
    expect(stormBoltTotal(game)).toBeGreaterThan(REALMS[t].tribulation!.bolts);
  });

  it('cannot be asked of a realm with no storm, or once the storm is overhead', () => {
    const game = atPeak(2);
    expect(courtBlocker(game.state)).not.toBeNull();
    expect(setCourting(game, 1)).toBe(false);
    expect(game.state.player.courting).toBe(0);
  });
});

// The Foundations audit (8 Dec 2026): a lost storm should say what ended it and one thing to change,
// and a bolt and a heart demon ask for different answers.
describe('what a lost storm teaches', () => {
  it('a storm lost to the lightning names the bolt and the preparation to change', () => {
    const game = atPeak(realm('Core Formation'));
    const s = game.state;
    s.player.hp = 1;
    s.bank = {};
    const report = runTribulation(game, realm('Core Formation'));
    expect(report.survivedLightning).toBe(false);
    expect(report.lesson?.cause).toMatch(/^Bolt 1 of \d+ struck for \d+ with 1 vitality left\.$/);
    expect(report.lesson?.change).toMatch(/^Bring a warding talisman for every bolt/);
  });

  it('a heart demon fed by flaws asks for a steadier base; otherwise for a calmer heart', () => {
    const game = atPeak(realm('Core Formation'));
    const s = game.state;
    s.circulation.flaws = 3;
    const flawed = heartDemonLesson(s, 0, { resolve: 40, demon: 70 });
    expect(flawed.cause).toBe(`Your resolve 40 fell short of its hunger 70; flaws in your base (3) fed it most.`);
    expect(flawed.change).toContain(`feeds it ${FLAW_DEMON}`);
    expect(flawed.change).toContain('tear down your base to clear the 3');
    s.circulation.flaws = 0;
    s.player.deviations = 0;
    s.player.karma = 0;
    const calm = heartDemonLesson(s, 0, { resolve: 40, demon: 50 });
    expect(calm.change).toMatch(/^Take a Heart-Calming Pill/);
  });

  it('saying it changes nothing the storm decides', () => {
    // The lesson is read off the storm, never rolled for: no dice drawn, nothing spent.
    const game = atPeak(realm('Nascent Soul'), 23);
    const s = game.state;
    const before = JSON.stringify({ rng: s.rng, bank: s.bank, hp: s.player.hp, cult: s.player.cultivation });
    const st = stormSetup(game, realm('Nascent Soul'));
    lightningLesson(game, realm('Nascent Soul'), st, [{ index: 0, damage: 10, talisman: false, healed: 0, hpAfter: 0 }]);
    heartDemonLesson(s, 0, { resolve: 1, demon: 2 });
    expect(JSON.stringify({ rng: s.rng, bank: s.bank, hp: s.player.hp, cult: s.player.cultivation })).toBe(before);
  });
});

// Foundations audit, 8 Dec 2026: before the storm, what it spends and what losing costs, and whether
// the lightning or the heart demon is the danger, so a weak heart is not answered with more wards.
describe('what a storm puts at stake', () => {
  it('names what it spends and the toll of each way to lose, at the toll a loss takes', () => {
    const target = REALMS.findIndex((r) => r.tribulation?.heartDemon);
    const game = atPeak(target, 5);
    const s = game.state;
    const st = stormSetup(game, target);
    const stakes = stormStakes(game, target, { lightning: 1, overall: 1 });
    expect(stakes.talismans).toBe(Math.min(st.talismans, st.bolts));
    expect(stakes.heals).toBe(st.heals);
    const perSec = meditationRate(s, game.mods()).perSec;
    const keep = 1 - soulKeepsPct(s.soul.rank, s.soul.stage) / 100;
    expect(stakes.lightningLossSec).toBeCloseTo((stormSetback(s.player.cultivation, STORM_SETBACK, perSec, target) * keep) / perSec, 3);
    expect(stakes.demonLossSec).toBeCloseTo((stormSetback(s.player.cultivation, DEMON_SETBACK, perSec, target) * keep) / perSec, 3);
    expect(stakes.lightningLossSec).toBeGreaterThan(stakes.demonLossSec!);
  });

  it('calls the heart demon the danger when the lightning is safe, and the lightning when it is not', () => {
    const target = REALMS.findIndex((r) => r.tribulation?.heartDemon);
    const game = atPeak(target, 5);
    expect(stormStakes(game, target, { lightning: 0.98, overall: 0.4 }).danger).toBe('heart');
    expect(stormStakes(game, target, { lightning: 0.5, overall: 0.45 }).danger).toBe('lightning');
    expect(stormStakes(game, target, { lightning: 0.97, overall: 0.95 }).danger).toBeNull();
  });
});

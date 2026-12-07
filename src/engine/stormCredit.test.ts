import { describe, expect, it } from 'vitest';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { setCourting } from './systems/peak';
import { stormBolt } from './systems/cultivation';
import { unwrite } from './systems/beyondPath';
import { beginStorm, plainStormBolts, stormBoltTotal, stormRefined, type TribulationReport } from './systems/tribulation';

// A storm's bolts refine you once a life (fair-play audit F1, docs/LOOPHOLE-AUDIT-2026-12-07.md).
// Every lost storm paid every bolt it stood through again, and a courted storm paid its extra bolts
// lost or won: one failed storm gave a player about 100 stacks, and the next the same again. Now a
// failure refines only bolts past the furthest this life has already been refined toward that realm,
// up to the realm's plain storm; a victory refines the rest, the courted bolts with it.

/** A cultivator one realm below `target`, with nothing in the ring and a heart no demon can beat. */
function below(target: number, seed = 31): Game {
  const g = newSimGame(seed);
  const s = g.state;
  s.player.realm = target - 1;
  s.bank = {};
  s.player.daoHeart = 100;
  s.circulation.purity = 100;
  s.circulation.flaws = 0;
  s.player.deviations = 0;
  g.invalidate();
  return g;
}

/** Meet the storm into `target` in person, as the walk does, standing through `stand` bolts and falling to the next (or winning). */
function storm(g: Game, target: number, stand: number, life = 1e9): TribulationReport {
  const s = g.state;
  beginStorm(g, target, 1);
  for (let i = 0; ; i++) {
    const fall = i >= stand;
    s.storm!.hp = fall ? 1 : life;
    s.player.hp = fall ? 1 : life;
    const r = stormBolt(g, false);
    if (r?.report) return r.report;
  }
}

describe('a storm refines you once a life', () => {
  it('a lost storm refines only bolts no storm this life has refined, and a win the rest', () => {
    const g = below(6);
    const s = g.state;
    const plain = plainStormBolts(g, 6);
    expect(stormBoltTotal(g)).toBe(0);
    expect(plain).toBeGreaterThanOrEqual(11);
    const stacks: number[] = [];
    for (const stand of [8, 8, 11]) {
      expect(storm(g, 6, stand).success).toBe(false);
      stacks.push(s.player.lightningRefinement);
    }
    expect(stacks).toEqual([8, 8, 11]);
    expect(stormRefined(s, 6)).toBe(11);
    // Every bolt still counts toward the bolts stood through over every life.
    expect(s.stats.boltsSurvived).toBe(27);
    const won = storm(g, 6, 1_000);
    expect(won.success).toBe(true);
    expect(s.player.lightningRefinement).toBe(plain);
    expect(stormRefined(s, 6)).toBe(plain);
  });

  it('the courted bolts refine you only in a storm you win', () => {
    const g = below(7);
    const s = g.state;
    const plain = plainStormBolts(g, 7);
    expect(setCourting(g, 1)).toBe(true);
    beginStorm(g, 7, 1);
    const courted = stormBoltTotal(g);
    s.storm = null;
    expect(courted).toBeGreaterThan(plain);
    // Lost one bolt short of the courted end: refined only as far as the plain storm.
    expect(storm(g, 7, courted - 1).success).toBe(false);
    expect(s.player.lightningRefinement).toBe(plain);
    // Courted again and won: the rest.
    expect(setCourting(g, 1)).toBe(true);
    expect(storm(g, 7, 1_000).success).toBe(true);
    expect(s.player.lightningRefinement).toBe(courted);
  });

  it('a courted storm stood through and lost to the heart demon refines only the plain storm', () => {
    const g = below(7);
    const s = g.state;
    const plain = plainStormBolts(g, 7);
    // A heart nothing could steady.
    s.player.daoHeart = 0;
    s.circulation.purity = 0;
    s.circulation.flaws = 10;
    expect(setCourting(g, 1)).toBe(true);
    const r = storm(g, 7, 1_000);
    expect(r.survivedLightning).toBe(true);
    expect(r.heartDemon?.passed).toBe(false);
    expect(r.bolts.length).toBeGreaterThan(plain);
    expect(s.player.lightningRefinement).toBe(plain);
  });

  it('a first storm, lost or won, refines every bolt it stood through, as before', () => {
    const lost = below(6);
    storm(lost, 6, 6);
    expect(lost.state.player.lightningRefinement).toBe(6);
    const won = below(6, 32);
    storm(won, 6, 1_000);
    expect(won.state.player.lightningRefinement).toBe(plainStormBolts(won, 6));
  });

  it('a save from before has refined nothing yet', () => {
    const g = below(6);
    delete g.state.player.stormCredit;
    expect(stormRefined(g.state, 6)).toBe(0);
    storm(g, 6, 4);
    expect(g.state.player.lightningRefinement).toBe(4);
  });

  it('a lost storm struck out by The Unwritten and lost again refines nothing new (audit F5)', () => {
    const g = below(41);
    const s = g.state;
    expect(storm(g, 41, 10, 1e28).success).toBe(false);
    const after = s.player.lightningRefinement;
    expect(after).toBe(10);
    expect(unwrite(g, 'failure')).toBe(true);
    // Unwriting does not hand the bolts back: the record of what refined you stays.
    expect(stormRefined(s, 41)).toBe(10);
    expect(storm(g, 41, 10, 1e28).success).toBe(false);
    expect(s.player.lightningRefinement).toBe(after);
  });
});

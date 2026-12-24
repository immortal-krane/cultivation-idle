import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { SPARS_A_DAY, type LadderDef, type SparWay } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState } from '../../state';
import { beatenOf, boutsLeft, foughtOf, ladderAt, sparBout, sparWhy } from './ladder';
import { worldAfterRebirth } from './state';

const rung = (name: string, edge: number, right: SparWay) => ({ name, who: 'Wrestles.', edge, tell: 'He leans.', right, wins: 'He sits down.', loses: 'You sit down.' });
const RING: LadderDef = {
  id: 'redDust:inventedYard.ring', place: 'redDust:inventedYard', name: 'The ring', says: 'Sand and a rope.', top: 'Again?',
  rungs: [{ ...rung('Ox', 0.5, 'patience'), gives: { item: 'spirit_grass' } }, rung('Reed', 0.5, 'force'), rung('Wall', 1.5, 'speed')],
};
const KEY = RING.id, now = Date.UTC(2026, 9, 6, 12);
let g: Game;
beforeEach(() => {
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'ladder-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  g.state.bank = {};
});
afterEach(() => { g.dispose(); setClock(null); });
const nextDay = () => { g.state.time.worldSec += WALK_DAY_SEC; };
const bout = (i: number, way: SparWay, def = RING, key = KEY) => sparBout(g, key, def, i, way, foughtOf(g.state, key));
/** Until this one is beaten: a bout can always be lost. */
const beat = (i: number, key = KEY) => { for (let n = 0; n < 60; n++) { if (!boutsLeft(g.state, key)) nextDay(); const b = bout(i, RING.rungs[i].right, RING, key); if (b?.r.won) return b; } throw new Error(`rung ${i} is never beaten`); };

describe('a ladder of opponents', () => {
  it('is climbed one after another, and the first win of a rung gives once', () => {
    expect(bout(1, 'force')).toBeNull();
    expect(sparWhy(g.state, KEY, RING, 1)).toBe('First you stand against Ox.');
    expect(beat(0)).toMatchObject({ first: true, right: true });
    expect(g.state.bank.spirit_grass).toBe(1);
    expect(beatenOf(g.state, KEY, RING)).toBe(1);
    expect(beat(0)).toMatchObject({ first: false, said: [] });
    expect(beatenOf(g.state, KEY, RING)).toBe(1);
    beat(1);
    expect(beatenOf(g.state, KEY, RING)).toBe(2);
    expect(g.state.bank).toEqual({ spirit_grass: 1 });
  });

  it('gives once over all towns and lives, and the climb is kept by the next life', () => {
    beat(0);
    expect(beat(0, 'redDust:room.town.arena.ring')).toMatchObject({ first: true, said: [] });
    expect(g.state.bank.spirit_grass).toBe(1);
    expect(worldAfterRebirth(g.state.kept.world).rungs[KEY].rung).toBe(1);
  });

  it('is five bouts a day of the walk, one for each press, and every one is written down', () => {
    expect(bout(0, 'patience')).not.toBeNull();
    expect(sparBout(g, KEY, RING, 0, 'patience', 0), 'the same press again').toBeNull();
    expect(foughtOf(g.state, KEY)).toBe(1);
    for (let i = 1; i < SPARS_A_DAY; i++) expect(bout(0, 'force')).not.toBeNull();
    expect(boutsLeft(g.state, KEY)).toBe(0);
    expect(bout(0, 'patience')).toBeNull();
    const { won, lost } = ladderAt(g.state, KEY);
    expect(won + lost).toBe(SPARS_A_DAY);
    nextDay();
    expect(boutsLeft(g.state, KEY)).toBe(SPARS_A_DAY);
  });

  it('is lost the wrong way far more often than the right one, and the best can be beaten', () => {
    const wins = (edge: number, way: SparWay): number => {
      const def = { ...RING, rungs: [{ ...RING.rungs[0], edge }] };
      let n = 0;
      for (let i = 0; i < 200; i++) { nextDay(); if (bout(0, way, def)!.r.won) n++; }
      return n / 200;
    };
    expect(wins(1, 'patience')).toBeGreaterThan(0.6);
    expect(wins(1, 'force')).toBeLessThan(0.35);
    expect(wins(1.2, 'patience')).toBeGreaterThan(0.3);
    expect(wins(1.2, 'guard')).toBeLessThan(0.15);
    expect(wins(1.5, 'patience')).toBeGreaterThan(0.01);
  });

  it('refuses what is no rung, no way, and a ranked season', () => {
    for (const i of [-1, 0.5, 3, NaN]) expect(bout(i, 'force')).toBeNull();
    expect(bout(0, 'constructor' as SparWay)).toBeNull();
    g.state.legacy.seasonal = true;
    expect(bout(0, 'patience')).toBeNull();
    expect(g.state.kept.world.rungs).toEqual({});
  });
});

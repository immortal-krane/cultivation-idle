import { describe, expect, it } from 'vitest';
import { ELDER_BY_ID, ELDERS, eldersOf, headOf } from '../data/sectElders';
import { MORTAL_SECTS, SECTS } from '../data/sects';
import { Game } from './game';
import { createInitialState } from './state';
import { elderCultivation } from './systems/elders';

// The heads and elders of the six old sects (data/sectElders.ts).

function atRealm(realm: number): Game {
  const game = new Game(createInitialState(3, 0), 'test');
  game.state.player.realm = realm;
  game.state.player.stage = 0;
  return game;
}

describe('the old sects’ heads and elders', () => {
  it('every sect has a head and two elders, each with something to say', () => {
    for (const sect of SECTS) {
      const people = eldersOf(sect.id);
      expect(people.filter((e) => e.role === 'head'), sect.id).toHaveLength(1);
      expect(people.filter((e) => e.role === 'elder'), sect.id).toHaveLength(2);
      for (const e of people) expect(e.lines.length, e.id).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(ELDERS.map((e) => e.name)).size).toBe(ELDERS.length);
  });

  it('stand above a young cultivator, and are passed by one who keeps climbing', () => {
    const young = atRealm(1);
    for (const sect of SECTS) expect(elderCultivation(young.state, headOf(sect.id)!).realm).toBeGreaterThanOrEqual(5);
    const middling = atRealm(5);
    expect(elderCultivation(middling.state, ELDER_BY_ID.qiuLan).realm).toBeGreaterThanOrEqual(5);
    const old = atRealm(12);
    // The old six's: the Upper Lands' stand higher (sectUpper.test.ts).
    for (const e of ELDERS.filter((x) => MORTAL_SECTS.some((m) => m.id === x.sect))) expect(elderCultivation(old.state, e).realm, e.id).toBeLessThan(12);
  });
});

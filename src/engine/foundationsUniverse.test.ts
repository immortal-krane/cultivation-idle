// The Foundations audit, 8 Dec 2026: the universe's epoch on both sides of rebirth, and the three Dao counters told apart.
import { describe, expect, it } from 'vitest';
import { UNIVERSE_REALM, UNIVERSES } from '../data/universe';
import { Game } from './game';
import { createInitialState } from './state';
import { epochNow, epochsNow, threeCountersExample } from './systems/foundationsUniverse';

function at(realm: number): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Walker', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  return g;
}

describe('the universe says its epoch now and what the next life asks again', () => {
  it('shows nothing before a universe is in reach', () => {
    expect(epochsNow(at(3).state)).toEqual([]);
  });

  it('names the epoch, its time left and what carries through rebirth', () => {
    const s = at(UNIVERSE_REALM).state;
    const first = UNIVERSES.first.epochs[0];
    const waiting = epochNow(s, 'first');
    expect(waiting.status).toBe('waiting');
    expect(waiting.title).toBe(`Epoch 1 of ${UNIVERSES.first.epochs.length}: the ${first.name}`);
    expect(waiting.nextLife[0]).toContain('Dao Ancestor again');

    s.legacy.universe.begun = true;
    s.legacy.universe.hours = first.hours - 2;
    const shaping = epochNow(s, 'first');
    expect(shaping.status).toBe('shaping');
    expect(shaping.secondsLeft).toBeCloseTo(2 * 3600, 0);
    expect(shaping.nextLife[0]).toContain('goes on taking shape through rebirth');
    expect(shaping.nextLife.join(' ')).toContain('works stay optional');

    s.legacy.universe.hours = first.hours;
    expect(epochNow(s, 'first').status).toBe('whole');
    // The second universe waits for its own realm.
    expect(epochsNow(s).map((e) => e.which)).toEqual(['first']);
  });

  it('tells the three Dao counters apart, and which survive rebirth', () => {
    const rows = threeCountersExample();
    expect(rows.map((r) => r.where)).toEqual(['The Dao page', 'The Three Thousand', 'Universe, the Three Thousand Daos']);
    expect(rows[0].moves).toContain('Dao of Fire');
    expect(rows[1].moves).toContain('Dao Seed');
    expect(rows[2].moves).toContain('Unity');
    expect(rows[1].rebirth).toContain('every life');
  });
});

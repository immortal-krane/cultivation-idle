import { describe, expect, it } from 'vitest';
import { ABILITY_LEVEL, DAO_ABILITY_BY_DAO } from '../data/daoAbilities';
import { createInitialState } from './state';
import { abilityStatus, abilityValue, waitSpeed } from './systems/daoAbilities';
import { heldWholePace, tendingPace } from './systems/worldGrowth';

// Dao of the World and of Time, traced to where they work, and every ability's state said plainly
// (a player, 2026-11-21).

function withWorld(level: number, slotted: boolean, realm = 5) {
  const s = createInitialState(1, 0);
  s.player.realm = realm;
  s.daos.world.level = level;
  if (slotted) s.legacy.daoBuild.utility = ['world'];
  return s;
}

describe('the Dao of the World', () => {
  it('slotted at Dao Seed, it quickens tending a world long before the universe', () => {
    const s = withWorld(ABILITY_LEVEL, true);
    s.legacy.worlds.fire = { stage: 0, progressSec: 0, paid: true, region: 'x' };
    expect(heldWholePace(s)).toBeCloseTo(1 + DAO_ABILITY_BY_DAO.world!.values[0] / 100);
    expect(tendingPace(s, 'fire', 0)).toBeCloseTo(heldWholePace(s));
    expect(abilityStatus(s, 'world')).toMatchObject({ active: true });
    expect(abilityStatus(s, 'world').note).toMatch(/universe half waits/);
  });

  it('says why it does nothing: asleep, or not slotted', () => {
    expect(abilityStatus(withWorld(ABILITY_LEVEL - 1, true), 'world').why).toMatch(/Asleep/);
    expect(abilityStatus(withWorld(ABILITY_LEVEL, false), 'world').why).toMatch(/Not in a utility slot/);
    expect(heldWholePace(withWorld(ABILITY_LEVEL, false))).toBe(1);
  });

  it('names the next improvement from its own numbers', () => {
    const st = abilityStatus(withWorld(ABILITY_LEVEL, true), 'world');
    expect(st.next).toContain(`${DAO_ABILITY_BY_DAO.world!.values[1]}%`);
  });
});

describe('the Dao of Time', () => {
  it('its ability is the wait speed the game reads', () => {
    const s = createInitialState(1, 0);
    s.daos.time.level = ABILITY_LEVEL + 2;
    s.legacy.daoBuild.utility = ['time'];
    expect(waitSpeed(s)).toBeCloseTo(1 + abilityValue(s, 'time') / 100);
    expect(abilityValue(s, 'time')).toBe(DAO_ABILITY_BY_DAO.time!.values[2]);
  });
});

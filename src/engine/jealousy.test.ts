import { describe, expect, it } from 'vitest';
import { newSimGame } from './balance/sim';
import {
  autoFetters,
  FETTER_COUNT,
  FETTERS_REALM,
  fetterModifierSources,
  fetterRealm,
  fetterState,
  fettersBroken,
  HEAT_MAX,
  hideFromHeaven,
  standUnfettered,
  strikeFetter,
} from './systems/fetters';
import {
  defiantBreakthrough,
  faceHunters,
  HUNT_EVERY_SEC,
  HUNT_WAIT_SEC,
  JEALOUSY_REALM,
  MAX_JEALOUSY,
  QUIET_SEC,
  raiseJealousy,
  tickJealousy,
} from './systems/jealousy';

// Heaven's Jealousy, its hunters and its fetters (roadmap stage 52, Release 3).

function immortal(realm = JEALOUSY_REALM) {
  const g = newSimGame(1);
  g.state.player.realm = realm;
  g.state.player.stage = 0;
  return g;
}

describe("heaven's jealousy", () => {
  it('rises only for defiance from Earth Immortal, to five at most', () => {
    const g = immortal();
    const s = g.state;
    defiantBreakthrough(g, JEALOUSY_REALM - 1, 2, false);
    expect(s.heaven.jealousy).toBe(0);
    defiantBreakthrough(g, JEALOUSY_REALM, 0, false);
    expect(s.heaven.jealousy).toBe(0);
    defiantBreakthrough(g, JEALOUSY_REALM, 1, false);
    defiantBreakthrough(g, JEALOUSY_REALM, 0, true);
    expect(s.heaven.jealousy).toBe(2);
    for (let i = 0; i < 9; i++) raiseJealousy(g, 'test');
    expect(s.heaven.jealousy).toBe(MAX_JEALOUSY);
  });

  it('cools in quiet years, never below one', () => {
    const g = immortal();
    const s = g.state;
    raiseJealousy(g, 'test');
    raiseJealousy(g, 'test');
    s.time.worldSec += QUIET_SEC;
    tickJealousy(g, 1);
    expect(s.heaven.jealousy).toBe(1);
    s.time.worldSec += QUIET_SEC * 3;
    tickJealousy(g, 1);
    expect(s.heaven.jealousy).toBe(1);
  });

  it('sends hunters from the second pip, who strike on their own if left waiting, and never take anything', () => {
    const g = immortal();
    const s = g.state;
    raiseJealousy(g, 'test');
    raiseJealousy(g, 'test');
    tickJealousy(g, 1);
    expect(s.heaven.hunt).toBeNull();
    s.time.worldSec += HUNT_EVERY_SEC[2];
    s.heaven.quietSec = s.time.worldSec;
    tickJealousy(g, 1);
    expect(s.heaven.hunt?.pip).toBe(2);
    const stones = s.spiritStones;
    const items = JSON.stringify(s.bank);
    s.time.worldSec += HUNT_WAIT_SEC;
    tickJealousy(g, 1);
    expect(s.heaven.hunt).toBeNull();
    const won = (s.stats.heavenHuntersBeaten ?? 0) > 0;
    if (won) expect(s.spiritStones).toBeGreaterThan(stones);
    else {
      expect(s.buffs.some((b) => b.id === 'heavensWound')).toBe(true);
      expect(s.spiritStones).toBe(stones);
      expect(JSON.stringify(s.bank)).toBe(items);
    }
  });

  it('is met by hand, with a bout to watch', () => {
    const g = immortal();
    g.state.heaven.jealousy = 3;
    g.state.heaven.hunt = { arrivedSec: 0, pip: 3 };
    const r = faceHunters(g);
    expect(r?.result.blows?.length).toBeGreaterThan(0);
    expect(g.state.heaven.hunt).toBeNull();
  });
});

describe("heaven's fetters", () => {
  it('bind only from the breakthrough to Dao Ancestor', () => {
    expect(fetterRealm(immortal(FETTERS_REALM - 2).state)).toBeNull();
    expect(fetterRealm(immortal(FETTERS_REALM - 1).state)).toBe(FETTERS_REALM);
  });

  it('break one a strike, keep what was broken on standing, and give a lasting gain', () => {
    const g = immortal(FETTERS_REALM - 1);
    strikeFetter(g);
    strikeFetter(g);
    const f = fetterState(g.state, FETTERS_REALM);
    expect(f.broken).toBe(2);
    expect(f.heat).toBeGreaterThan(0);
    expect(fettersBroken(g.state)).toBe(0);
    standUnfettered(g);
    expect(fettersBroken(g.state)).toBe(2);
    expect(fetterModifierSources(g.state)[0].modifiers[0].value).toBeCloseTo(1);
    expect(strikeFetter(g)).toBe(false);
  });

  it('cool when you hide, and tighten what is left', () => {
    const g = immortal(FETTERS_REALM - 1);
    strikeFetter(g);
    const before = fetterState(g.state, FETTERS_REALM).heat;
    hideFromHeaven(g);
    const f = fetterState(g.state, FETTERS_REALM);
    expect(f.heat).toBeLessThan(before);
    expect(f.tight).toBe(1);
  });

  it("close heaven's hand at a hundred: every fetter lost, and you are shaken", () => {
    const g = immortal(FETTERS_REALM - 1);
    for (let i = 0; i < FETTER_COUNT * 3 && !fetterState(g.state, FETTERS_REALM).done; i++) {
      strikeFetter(g);
      g.state.heaven.fetters[FETTERS_REALM].tight = 10;
    }
    const f = fetterState(g.state, FETTERS_REALM);
    expect(f.heat).toBe(HEAT_MAX);
    expect(f.broken).toBe(0);
    expect(g.state.buffs.some((b) => b.id === 'heavensHand')).toBe(true);
  });

  it('play themselves safely to a normal result', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const g = newSimGame(seed);
      g.state.player.realm = FETTERS_REALM - 1;
      autoFetters(g);
      const f = fetterState(g.state, FETTERS_REALM);
      expect(f.done).toBe(true);
      expect(f.heat).toBeLessThan(HEAT_MAX);
      expect(f.broken).toBeGreaterThanOrEqual(4);
    }
  });
});

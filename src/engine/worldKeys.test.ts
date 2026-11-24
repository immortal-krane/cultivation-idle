import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { addItem } from './systems/inventory';
import { canonicalWorldKey, offeringFor, smallWorldKey, worldDev, worldKeyLit, worldName } from './systems/worldGrowth';

// Finding 42: "s0", "s", "s00" and "s0.0" all named the first small Dao's world but each addressed its own
// progress record. One spelling per world now; older saves holding two are joined, keeping the further growth.

function game(): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.state.created = true;
  g.state.player.realm = 12;
  g.state.spiritStones = 1e9;
  g.state.legacy.universe.epoch = 1;
  return g;
}

const ALIASES = ['s', 's00', 's0.0', 's01', 's 0', 'S0', 's-0', 's1e0', ' s0', 'constructor', '__proto__', 'toString'];

describe('one key per world', () => {
  it('knows the canonical spellings and refuses the rest', () => {
    expect(canonicalWorldKey('s0')).toBe('s0');
    expect(canonicalWorldKey('s12')).toBe('s12');
    expect(canonicalWorldKey('fire')).toBe('fire');
    for (const k of ALIASES) expect(canonicalWorldKey(k), k).toBeNull();
  });

  it('a spelling that is not canonical is not lit, has no name and no record', () => {
    const g = game();
    expect(worldKeyLit(g.state, 's0')).toBe(true);
    for (const k of ['s', 's00', 's0.0']) {
      expect(worldKeyLit(g.state, k), k).toBe(false);
      expect(worldName(k), k).toBe('A world of yours');
      expect(worldDev(g.state, k), k).toBeNull();
    }
    expect(worldName('s0')).not.toBe('A world of yours');
  });

  it('cannot make a second record for the same world', () => {
    const g = game();
    const o = offeringFor(g.state, 's0', 'x');
    if (o) addItem(g.state, o.itemId, o.qty);
    for (const k of ['s', 's00', 's0.0']) expect(g.offerToWorld(k, 'Flame & Combustion'), k).toBe(false);
    expect(Object.keys(g.state.legacy.worlds ?? {})).toEqual([]);
  });
});

describe('joining an alias in a stored save', () => {
  const raw = (worlds: Record<string, unknown>) => {
    const s = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    s.version = SAVE_VERSION;
    s.legacy.worlds = worlds;
    return s;
  };
  const dev = (stage: number, progressSec: number, paid: boolean, extra: object = {}) => ({ stage, progressSec, paid, region: 'Flame & Combustion', ...extra });

  it('moves a lone alias to the canonical key', () => {
    const w = upgradeRaw(raw({ s00: dev(2, 50, true) })).legacy.worlds;
    expect(Object.keys(w)).toEqual(['s0']);
    expect(w.s0).toMatchObject({ stage: 2, progressSec: 50, paid: true });
  });

  it('takes the further stage and never sums progress', () => {
    const w = upgradeRaw(raw({ s0: dev(1, 900, false), s: dev(2, 10, false), 's0.0': dev(2, 30, false) })).legacy.worlds;
    expect(Object.keys(w)).toEqual(['s0']);
    expect(w.s0).toMatchObject({ stage: 2, progressSec: 30, paid: false });
  });

  it('keeps an offering paid on either record at the same stage, and does not carry it to a later one', () => {
    let w = upgradeRaw(raw({ s0: dev(1, 20, false), s00: dev(1, 5, true) })).legacy.worlds;
    expect(w.s0).toMatchObject({ stage: 1, progressSec: 20, paid: true });
    w = upgradeRaw(raw({ s0: dev(1, 20, false), s00: dev(2, 5, false) })).legacy.worlds;
    expect(w.s0).toMatchObject({ stage: 2, paid: false });
    w = upgradeRaw(raw({ s0: dev(2, 5, false), s00: dev(1, 99, true) })).legacy.worlds;
    expect(w.s0).toMatchObject({ stage: 2, paid: false });
  });

  it('keeps a steward and leaves canonical and unnamed keys alone', () => {
    const w = upgradeRaw(raw({ s0: dev(1, 20, false), s00: dev(1, 5, false, { steward: 7 }), fire: dev(1, 1, false), s3: dev(0, 0, false), junk: dev(1, 1, false) })).legacy.worlds;
    expect(w.s0.steward).toBe(7);
    expect(w.fire).toBeDefined();
    expect(w.s3).toBeDefined();
    expect(w.junk).toBeDefined();
    expect(smallWorldKey(0)).toBe('s0');
  });
});

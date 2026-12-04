import { describe, expect, it } from 'vitest';
import { REGIONS } from '../data/combat';
import { FALLEN_H, INVASION_LASTS_H, INVASION_WAVES, invasionForce } from '../data/invasions';
import { SETTLEMENTS } from '../data/settlements';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { playerStats } from './stats';
import { defendTown, invasionBlocker, setTownWarden, tickInvasion, townFallen } from './systems/invasion';
import { addItem, itemCount } from './systems/inventory';
import { puppetItemId } from '../data/puppets';
import { tradeBlocker } from './systems/place';

// Invasions (data/invasions.ts), as the owner chose: a town besieged now and then, held by fighting
// its line on the Combat page, or lost, its doors shut until it is retaken.

const H = 3_600_000;

function game(realm = 3, regionId = 'emberWastes'): Game {
  const g = new Game(createInitialState(53, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.map.regionId = regionId;
  g.state.tutorial.announced = [...g.state.tutorial.announced, 'combat', 'world'];
  return g;
}

/**
 * A body well past its realm. A Dao Ancestor in nothing at all held the line once; since the beasts
 * past Core Formation bite as hard as those before (data/combat.ts, monsterThreat), it takes more.
 */
function strong(g: Game) {
  g.state.buffs.push({ id: 'testBody', name: 'Test body', kind: 'pill', remainingSec: 1e9, modifiers: [{ key: 'maxHpFlat', value: 1e15 }, { key: 'attackFlat', value: 1e13 }] });
  g.invalidate();
}

/** Bring the first invasion to a town, now. */
function besiege(g: Game, now: number) {
  tickInvasion(g, now);
  g.state.invasion.nextAt = now;
  tickInvasion(g, now);
}

describe('the line at the gate', () => {
  it('every town with a hunting ground behind it can be marched on, weakest first, the leader last', () => {
    for (const t of SETTLEMENTS) {
      const force = invasionForce(t.regionId);
      expect(force.length, t.name).toBe(INVASION_WAVES + 1);
      const region = REGIONS.find((r) => r.id === t.regionId)!;
      for (const id of force) expect(region.monsters, `${id} at ${t.name}`).toContain(id);
    }
  });
});

describe('an invasion', () => {
  it('comes to a town you could reach, and none before you have been shown the world', () => {
    const fresh = game();
    fresh.state.tutorial.announced = [];
    besiege(fresh, 10 * H);
    expect(fresh.state.invasion.active).toBeNull();
    const g = game();
    besiege(g, 10 * H);
    const a = g.state.invasion.active!;
    expect(a).not.toBeNull();
    expect(a.endsAt - a.startedAt).toBe(INVASION_LASTS_H * H);
  });

  it('held: fight the whole line and the town pays', () => {
    const g = game(17);
    g.state.player.stage = 9;
    strong(g);
    // The game's own tick reads the real clock, so the siege starts on it too.
    besiege(g, Date.now());
    const before = g.state.spiritStones;
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    expect(invasionBlocker(g)).toBeNull();
    expect(defendTown(g)).toBe(true);
    g.simulate(3600, 0.5);
    expect(g.state.invasion.active).toBeNull();
    expect(g.state.invasion.repelled).toBe(1);
    expect(g.state.stats.invasionsRepelled).toBe(1);
    expect(g.state.spiritStones).toBeGreaterThan(before);
    // A long simulation: past the 5 s default when the machine is busy.
  }, 20_000);

  it('a defence begun before going away is judged by when it would have ended, not by the hour you return', () => {
    const g = game(17);
    g.state.player.stage = 9;
    strong(g);
    const now = Date.now();
    besiege(g, now);
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    expect(defendTown(g)).toBe(true);
    g.state.lastUpdate = now;
    // Back four hours later, after the siege would have ended: the fight held the gate long before.
    g.catchUp(now + (INVASION_LASTS_H + 1) * H);
    expect(g.state.invasion.repelled).toBe(1);
    expect(g.state.invasion.lost).toBe(0);
  }, 20_000);

  it('left alone: the town falls, its doors shut, and it is retaken in time', () => {
    const g = game();
    besiege(g, 10 * H);
    const town = g.state.invasion.active!.townId;
    tickInvasion(g, 10 * H + INVASION_LASTS_H * H + 1);
    expect(g.state.invasion.active).toBeNull();
    expect(g.state.invasion.lost).toBe(1);
    const fellAt = 10 * H + INVASION_LASTS_H * H + 1;
    expect(townFallen(g.state, town, fellAt + 1)).toBe(true);
    // Standing in it, its market is shut.
    g.state.map.regionId = SETTLEMENTS.find((t) => t.id === town)!.regionId;
    g.state.invasion.fallen[town] = Date.now() + H;
    expect(tradeBlocker(g.state, 'market')).toMatch(/fallen/);
    tickInvasion(g, Date.now() + FALLEN_H * H + H);
    expect(townFallen(g.state, town)).toBe(false);
  });
  it('a warden posted at the gate meets a siege nobody went out to, and holds it for half the purse (Blackshard)', () => {
    const g = game();
    strong(g);
    const general = puppetItemId('heavenlyGeneral');
    addItem(g.state, general, 1);
    expect(setTownWarden(g, general)).toBe(true);
    expect(itemCount(g.state, general)).toBe(0);
    besiege(g, 10 * H);
    const stones = g.state.spiritStones;
    tickInvasion(g, 10 * H + INVASION_LASTS_H * H + 1);
    expect(g.state.invasion.active).toBeNull();
    expect(g.state.invasion.lost).toBe(0);
    expect(g.state.invasion.repelled).toBe(1);
    expect(g.state.spiritStones).toBeGreaterThan(stones);
    // Called home, it comes back to the ring.
    setTownWarden(g, null);
    expect(itemCount(g.state, general)).toBe(1);
  });
});


describe('a save from before', () => {
  it('has no invasion yet, and no hall chosen', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 52;
    delete raw.invasion;
    delete raw.auction.townId;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.invasion).toEqual({ active: null, coming: null, guard: null, nextAt: 0, fallen: {}, repelled: 0, lost: 0 });
    expect(up.auction.townId).toBeNull();
  });
});

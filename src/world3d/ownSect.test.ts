import { describe, expect, it } from 'vitest';
import { createInitialState, type GameState } from '../engine/state';
import { inside } from './controller';
import { ownSectPeople } from './people';
import { wound } from './herd';
import { newRaidParty, sendHome, tickRaid } from './raiders';
import { HOME_RADIUS, OWN_SECT_REGION, ownSectSite, RAID_GATE_Z, RAID_ROAD_Z } from './site';
import { slopeAt } from './terrain';
import { Walker } from './walker';

// The sect you founded, as a place to walk (Roadmap stage 3): built from its halls as they stand,
// with its disciples at their duties.

const duties = ['guarding', 'alchemy', 'gathering', 'cultivating'] as const;

function sect(halls: Record<string, number>, disciples = 0): GameState {
  const state = createInitialState(1, 0);
  Object.assign(state.ownSect, {
    founded: true,
    name: 'Cloud-Piercing Sect',
    alignment: 'righteous',
    specialty: 'sword',
    halls,
    disciples: Array.from({ length: disciples }, (_, i) => ({
      uid: i + 1,
      name: `Disciple ${i + 1}`,
      gender: i % 2 ? 'female' : 'male',
      grade: 'human',
      realm: 1,
      progress: 0,
      loyalty: 70,
      duty: duties[i % duties.length],
      joinedAt: 0,
      trait: 'quiet',
      story: [],
      away: null,
      bond: null,
    })),
  });
  return state;
}

describe('your sect, as a place', () => {
  it('stands the halls you have built, and leaves a plot where you have not', () => {
    const site = ownSectSite(sect({ discipleHall: 2, alchemyHall: 0, scripturePavilion: 3 }));
    expect(site.regionId).toBe(OWN_SECT_REGION);
    expect(site.pieces.some((p) => p.kind === 'hall' && p.label === 'Disciple Hall')).toBe(true);
    expect(site.pieces.some((p) => p.kind === 'hall' && p.label === 'Alchemy Hall')).toBe(false);
    expect(site.pieces.find((p) => p.kind === 'pagoda')?.storeys).toBe(5);
    expect(site.places.map((p) => p.name)).toContain('Alchemy Hall (not yet built)');
    expect(site.places.map((p) => p.name)).toContain('Disciple Hall · level 2');
    // Its gate bears its name, and its main hall's door leads back to its page.
    expect(site.pieces.find((p) => p.kind === 'gate')?.label).toBe('Cloud-Piercing Sect');
    expect(site.doors.filter((d) => d.home)).toHaveLength(1);
  });

  it('is built anew from the halls as they stand', () => {
    const before = ownSectSite(sect({ treasureVault: 0 }));
    const after = ownSectSite(sect({ treasureVault: 1 }));
    expect(before.places.some((p) => p.name === 'Treasure Vault (not yet built)')).toBe(true);
    expect(after.places.some((p) => p.name === 'Treasure Vault · level 1')).toBe(true);
  });

  it('sets you down on level ground before the gate, outside the walls', () => {
    const site = ownSectSite(sect({}));
    const w = new Walker(site);
    expect(Math.hypot(w.mover.x, w.mover.z)).toBeGreaterThan(HOME_RADIUS);
    expect(inside(w.mover.x, w.mover.z, site.solids, 0.4)).toBe(false);
  });
});

describe('your sect’s disciples', () => {
  it('stand at their duties, each somewhere reachable, as many as there is room for', () => {
    const state = sect({ discipleHall: 5, alchemyHall: 3 }, 24);
    const site = ownSectSite(state);
    const people = ownSectPeople(state, site);
    expect(people.npcs.length).toBeGreaterThan(15);
    for (const n of people.npcs) {
      expect(inside(n.x, n.z, site.solids, 0.3), n.name).toBe(false);
      expect(slopeAt(site.land, n.x, n.z), n.name).toBeLessThan(0.45);
      for (const p of n.route ?? []) expect(inside(p.x, p.z, site.solids, 0.3), `${n.name}'s walk`).toBe(false);
      expect(n.lines.length, n.name).toBeGreaterThan(0);
    }
    // The guards are at the gate; the ones cultivating drill.
    const guard = people.npcs.find((n) => n.lines.some((l) => /gate/.test(l)))!;
    expect(guard.z).toBeGreaterThan(HOME_RADIUS * 0.7);
    expect(people.npcs.filter((n) => n.drilling).length).toBeGreaterThan(0);
  });
});

/** Props release 3 (docs/PROPS-PLACEMENT.md): what your sect keeps in its courtyard, by its specialty. */
describe('your sect’s courtyard', () => {
  const WITH: Record<string, string[]> = {
    sword: ['incenseBurner', 'incenseBurner', 'outdoorWeaponRack', 'practiceDummy', 'practiceDummy', 'practiceDummy'],
    pill: ['herbRackOutdoor', 'herbRackOutdoor', 'incenseBurner', 'incenseBurner'],
    body: ['incenseBurner', 'incenseBurner', 'stoneBath'],
    seclusion: ['incenseBurner', 'incenseBurner', 'reflectingBasin'],
    talisman: ['incenseBurner', 'incenseBurner'],
  };

  it.each(Object.keys(WITH))('a %s sect keeps what it practises with, clear of its disciples, its door and its halls', (specialty) => {
    const state = sect({ discipleHall: 5, alchemyHall: 3, scripturePavilion: 2, treasureVault: 2, guardianFormation: 2, spiritVein: 2 }, 32);
    state.ownSect.specialty = specialty as typeof state.ownSect.specialty;
    const site = ownSectSite(state);
    const props = site.pieces.filter((p) => p.kind === 'prop');
    expect(props.map((p) => p.model).sort()).toEqual(WITH[specialty]);
    const door = site.doors.find((d) => d.home)!;
    for (const p of props) {
      expect(Math.hypot(p.x - door.x, p.z - door.z), p.model).toBeGreaterThan(door.r + 2);
      for (const q of site.pieces) {
        if (q === p || q.kind === 'wall') continue;
        expect(Math.hypot(p.x - q.x, p.z - q.z), `${p.model} on ${q.kind}`).toBeGreaterThan(Math.min(q.w, q.d) / 2 + Math.min(p.w, p.d) / 2);
      }
    }
    for (const n of ownSectPeople(state, site).npcs) expect(inside(n.x, n.z, site.solids, 0.3), n.name).toBe(false);
    // The way from the gate to the hall's door is still open: up the lantern path, then round the sign.
    for (let z = HOME_RADIUS - 4; z > door.z; z -= 0.5) expect(inside(z > 6 ? 0 : 5, z, site.solids, 0.4), `at ${z}`).toBe(false);
  });
});

describe('raiders at your gate', () => {
  const withRaid = sect({ discipleHall: 5, guardianFormation: 2 }, 24);
  withRaid.ownSect.raid = { from: 'Azure Cloud Sword Sect', attack: 500, party: 6, realm: 5, dueAt: 100, endsAt: null, cut: [] };

  it('sets you down outside the gate facing down the road, and stands the gate to arms', () => {
    const site = ownSectSite(withRaid);
    expect(site.spawn.facing).toBe(0);
    expect(site.spawn.z).toBeGreaterThan(RAID_GATE_Z);
    expect(inside(site.spawn.x, site.spawn.z, site.solids, 0.4)).toBe(false);
    const people = ownSectPeople(withRaid, site);
    const guards = people.npcs.filter((n) => n.lines.some((l) => /gate/.test(l)));
    expect(guards.length).toBeGreaterThan(0);
    expect(guards.every((g) => g.drilling)).toBe(true);
    // Nobody is out in the meadow the raiders come through; everybody stands somewhere reachable.
    for (const n of people.npcs) {
      expect(n.z, n.name).toBeLessThan(HOME_RADIUS);
      expect(n.route, n.name).toBeUndefined();
      expect(inside(n.x, n.z, site.solids, 0.3), n.name).toBe(false);
    }
  });

  function party(n = 6) {
    return newRaidParty({
      party: n,
      cut: [],
      names: (i) => `Raider ${i}`,
      hp: () => 100,
      gate: { x: 0, z: RAID_GATE_Z },
      road: { x: 0, z: RAID_ROAD_Z },
      firstUid: 1,
      seed: 7,
    });
  }

  it('come up the road to the gate and fight the guards across it, if nobody stops them', () => {
    const p = party();
    let swings = 0;
    for (let t = 0; t < 40; t += 1 / 30) swings += tickRaid(p, 1 / 30, null).length;
    expect(swings).toBe(0);
    for (const f of p.foes) {
      expect(Math.hypot(f.x - p.slots[f.raider!].x, f.z - p.slots[f.raider!].z), f.name).toBeLessThan(0.5);
      expect(f.size?.height).toBeLessThan(2.5);
    }
  });

  it('turn on you when you come near, and a swing you step out of misses', () => {
    const p = party();
    const me = { x: 0, z: RAID_ROAD_Z - 6 };
    const events: ReturnType<typeof tickRaid> = [];
    for (let t = 0; t < 6; t += 1 / 30) events.push(...tickRaid(p, 1 / 30, me));
    expect(events.length).toBeGreaterThan(0);
    expect(events.every((e) => e.raider !== undefined && e.lands)).toBe(true);
    // Step well away while one winds up: it comes down on nothing.
    const winding = p.foes.find((f) => f.mode === 'windup') ?? p.foes[0];
    winding.mode = 'windup';
    winding.timer = 0.01;
    const far = { x: winding.x + 10, z: winding.z };
    const missed = tickRaid(p, 1 / 30, far).filter((e) => e.uid === winding.uid);
    expect(missed).toEqual([expect.objectContaining({ lands: false })]);
  });

  it('those cut down stay down, and when the raid is over the rest go back down the road', () => {
    const p = party();
    wound(p.foes[0], 1000);
    for (let t = 0; t < 30; t += 1 / 30) tickRaid(p, 1 / 30, null);
    expect(p.foes[0].mode).toBe('dead');
    sendHome(p);
    for (let t = 0; t < 60; t += 1 / 30) tickRaid(p, 1 / 30, null);
    expect(p.foes.every((f) => f.mode === 'dead')).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { ROOM_LAYOUT } from '../data/abodeRooms';
import { createInitialState } from '../engine/state';
import { clearWay, firstSpot, freeAt, HALL_CHILDREN, nextSpot, PEN_MAX, residentsOf, residentSolids, wanderStep } from './residents';
import { newSimGame } from '../engine/balance/sim';
import { MASTER_BY_ID } from '../data/lineage';
import { DAY_REAL_SEC, DAYS_PER_YEAR } from '../data/time';

// Who lives in the cave abode's rooms, and how they go about them (residents.ts).

function state() {
  const s = createInitialState(5, 0);
  s.created = true;
  return s;
}

/** The same run of numbers every time. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('who lives in the rooms', () => {
  it('puts your companion and disciple in the hall, and your beasts in the pen', () => {
    const s = state();
    s.companions.partner = 'linTian';
    s.abode.rooms = { beastPen: 1 };
    s.beasts.owned = [{ uid: 1, species: 'jadeRabbit', xp: 0, bound: 0 }, { uid: 2, species: 'cloudFox', xp: 0, bound: 0 }];
    s.beasts.companions[0] = 1;
    // The beast out with you lives in the pen too, not the hall.
    expect(residentsOf(s, 'hall').map((f) => f.kind)).toEqual(['partner']);
    // The pen holds every beast you own, out with you or not.
    expect(residentsOf(s, 'beastPen').map((f) => f.species)).toEqual(['jadeRabbit', 'cloudFox']);
    expect(residentsOf(s, 'forge')).toEqual([]);
  });

  it('shows no more beasts in the pen than it has room for', () => {
    const s = state();
    s.abode.rooms = { beastPen: 1 };
    s.beasts.owned = Array.from({ length: PEN_MAX + 3 }, (_, i) => ({ uid: i + 1, species: 'jadeRabbit', xp: 0, bound: 0 }));
    expect(residentsOf(s, 'beastPen')).toHaveLength(PEN_MAX);
  });
});

describe('going about a room', () => {
  const hall = residentSolids(ROOM_LAYOUT.hall, false);

  it('stands nowhere solid, in no wall and not in the doorway', () => {
    const table = ROOM_LAYOUT.hall.find((p) => p.kind === 'lowTable')!;
    expect(freeAt(hall, table.x, table.z)).toBe(false);
    expect(freeAt(hall, 7.2, 0)).toBe(false);
    expect(freeAt(hall, 0, -4.4)).toBe(false);
    expect(freeAt(hall, 2.5, -2)).toBe(true);
    expect(clearWay(hall, { x: -2, z: 1.2 }, { x: 2, z: 1.2 }), 'through the table').toBe(false);
  });

  it('walks from spot to spot, never through anything, and stays a while at each', () => {
    const rand = seeded(7);
    let w = firstSpot(hall, rand);
    expect(freeAt(hall, w.x, w.z)).toBe(true);
    let arrivals = 0;
    for (let t = 0; t < 600; t += 0.1) {
      const was = w.moving;
      w = wanderStep(w, hall, rand, 0.1, 1);
      expect(freeAt(hall, w.x, w.z), `stood in something at ${w.x.toFixed(2)}, ${w.z.toFixed(2)}`).toBe(true);
      if (was && !w.moving) arrivals++;
    }
    // Ten minutes: a good few walks, with a stand of several seconds after each.
    expect(arrivals).toBeGreaterThan(20);
    expect(arrivals).toBeLessThan(120);
  });

  it('steps round the others in the room, and never walks into one', () => {
    const pen = residentSolids(ROOM_LAYOUT.beastPen, true);
    const nests = ROOM_LAYOUT.beastPen.filter((p) => p.kind === 'nest').map((p) => ({ x: p.x, z: p.z }));
    const rand = seeded(11);
    const crowd: ReturnType<typeof firstSpot>[] = [];
    for (let i = 0; i < 5; i++) crowd.push(firstSpot(pen, rand, nests, crowd.flatMap((c) => [c, { x: c.tx, z: c.tz }])));
    const gap = (i: number, j: number) => Math.hypot(crowd[i].x - crowd[j].x, crowd[i].z - crowd[j].z);
    for (let t = 0; t < 600; t += 0.1) {
      for (let i = 0; i < crowd.length; i++) {
        const others = crowd.flatMap((c, j) => (j === i ? [] : [c, { x: c.tx, z: c.tz }]));
        const before = crowd.map((_, j) => gap(i, j));
        crowd[i] = wanderStep(crowd[i], pen, rand, 0.1, 1, nests, others);
        // Nobody closes in on somebody already close.
        for (let j = 0; j < crowd.length; j++) if (j !== i && gap(i, j) < 0.8) expect(gap(i, j), `${i} walked into ${j}`).toBeGreaterThanOrEqual(before[j] - 1e-9);
      }
    }
  });

  it('takes a beast to a nest now and then', () => {
    const pen = residentSolids(ROOM_LAYOUT.beastPen, true);
    const nests = ROOM_LAYOUT.beastPen.filter((p) => p.kind === 'nest').map((p) => ({ x: p.x, z: p.z }));
    const rand = seeded(3);
    const spots = Array.from({ length: 40 }, () => nextSpot(pen, { x: 0, z: -2 }, rand, nests));
    expect(spots.some((p) => nests.some((n) => n.x === p?.x && n.z === p?.z))).toBe(true);
    expect(spots.every((p) => p && freeAt(pen, p.x, p.z))).toBe(true);
  });
});

describe('your master in the hall', () => {
  it('visits on the days they have guidance for you, and goes once it is given', () => {
    const game = newSimGame(9);
    expect(residentsOf(game.state, 'hall').some((r) => r.kind === 'master')).toBe(false);
    expect(game.takeMaster('swordHermit')).toBe(true);
    const visitor = residentsOf(game.state, 'hall').find((r) => r.kind === 'master');
    expect(visitor?.name).toBe(MASTER_BY_ID.swordHermit.name);
    expect(residentsOf(game.state, 'meditation').some((r) => r.kind === 'master')).toBe(false);
    game.askGuidance();
    expect(residentsOf(game.state, 'hall').some((r) => r.kind === 'master')).toBe(false);
  });

  it('a master written as neither he nor she comes under a hat', () => {
    const game = newSimGame(9);
    game.state.lineage.masterId = 'theOneWhoReturned';
    game.state.lineage.lastGuidanceDay = -999;
    expect(residentsOf(game.state, 'hall').find((r) => r.kind === 'master')?.look?.hat).toBe(true);
  });
});

describe('your children in the hall (the roadmap’s clan extras)', () => {
  it('are about the hall, a few at a time, as tall as their years', () => {
    const game = newSimGame(9);
    const s = game.state;
    const born = (uid: number, daysAgo: number) => ({
      uid, name: `Child ${uid}`, gender: 'female' as const, grade: 'human' as const, elements: [], bornDay: Math.floor(s.time.worldSec / 86400) - daysAgo,
      realm: 0, progress: 0, closeness: 50, duty: 'cultivate' as const, guardTown: null, timeDate: null, lessonDate: null, named: true,
    });
    s.clan.children = [born(1, 0), born(2, 99999), born(3, 1), born(4, 2)];
    const kids = residentsOf(s, 'hall').filter((r) => r.kind === 'child');
    expect(kids.length).toBe(HALL_CHILDREN);
    const [baby, grown] = kids;
    expect(baby.look!.height!).toBeLessThan(grown.look!.height!);
    expect(residentsOf(s, 'meditation').some((r) => r.kind === 'child')).toBe(false);
  });

  it.each([
    ['male', 5, undefined],
    ['male', 6, 'childBoy'],
    ['female', 11, 'childGirl'],
    ['male', 12, 'youthMale'],
    ['female', 15, 'youthFemale'],
    ['male', 16, 'discipleMale'],
    ['female', 16, 'discipleFemale'],
  ] as const)('uses the %s model for age %s', (gender, years, model) => {
    const s = state();
    s.time.worldSec = years * DAYS_PER_YEAR * DAY_REAL_SEC;
    s.clan.children = [{
      uid: 1, name: 'Child', gender, grade: 'human', elements: [], bornDay: 0,
      realm: 0, progress: 0, closeness: 50, duty: 'cultivate', guardTown: null,
      timeDate: null, lessonDate: null, named: true,
    }];
    expect(residentsOf(s, 'hall').find((r) => r.kind === 'child')?.model).toBe(model);
  });
});

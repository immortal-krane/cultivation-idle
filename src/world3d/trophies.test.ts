import { describe, expect, it } from 'vitest';
import { ROOM_D, ROOM_LAYOUT, ROOM_W, WALL_H, FURNITURE, footprint, within } from '../data/abodeRooms';
import { MONSTERS } from '../data/combat';
import { createInitialState } from '../engine/state';
import { FRAME, TROPHY_SLOTS, trophiesOf } from './trophies';

// The bosses you have slain, hung in the main hall (trophies.ts).

describe('trophies in the hall', () => {
  it('hangs a boss once you have slain it, the least first', () => {
    const s = createInitialState(5, 0);
    expect(trophiesOf(s)).toEqual([]);
    const bosses = Object.values(MONSTERS).filter((m) => m.boss);
    const [low, high] = [bosses.find((m) => m.realm === 1)!, bosses.find((m) => m.realm >= 10)!];
    s.stats[`kill_${high.id}`] = 1;
    s.stats[`kill_${low.id}`] = 3;
    s.stats.kill_someWolf = 40;
    expect(trophiesOf(s).map((t) => [t.boss.id, t.slain])).toEqual([[low.id, 3], [high.id, 1]]);
  });

  it('has a place on the walls for every boss there is', () => {
    // A sealed vault's guardian (roadmap stage 46) is not hung in the hall.
    expect(TROPHY_SLOTS.length).toBeGreaterThanOrEqual(Object.values(MONSTERS).filter((m) => m.boss && !m.guardian).length);
  });

  it('hangs every frame inside the hall, under the beam, apart, and over the furniture', () => {
    for (const [i, a] of TROPHY_SLOTS.entries()) {
      // A frame on a side wall runs along z; one on the back wall, along x.
      const back = a.rot === Math.PI;
      if (back) expect(Math.abs(a.x) + FRAME.w / 2).toBeLessThan(ROOM_W / 2);
      else expect(Math.abs(a.z) + FRAME.w / 2).toBeLessThan(ROOM_D / 2);
      expect(a.y + FRAME.h / 2).toBeLessThan(WALL_H);
      for (const b of TROPHY_SLOTS.slice(i + 1)) {
        if (a.x === b.x && a.y === b.y) expect(Math.abs(a.z - b.z)).toBeGreaterThanOrEqual(FRAME.w);
        if (a.z === b.z && a.y === b.y) expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(FRAME.w);
        // Where the back wall meets a side wall, the corner frames keep clear of each other.
        if (back !== (b.rot === Math.PI) && a.y === b.y) expect(Math.abs(a.x - b.x) > FRAME.w / 2 || Math.abs(a.z - b.z) > FRAME.w / 2).toBe(true);
      }
      // Nothing in the hall as built stands up into a frame on its wall.
      for (const p of ROOM_LAYOUT.hall) {
        if (within(a.x, a.z, footprint(p), 0.5)) expect(FURNITURE[p.kind].h, `${p.kind} under a frame`).toBeLessThan(a.y - FRAME.h / 2);
      }
    }
  });
});

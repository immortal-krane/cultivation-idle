import { describe, expect, it } from 'vitest';
import { DUNGEON_BY_ID } from '../data/dungeons';
import { MONSTERS } from '../data/combat';
import { Game } from './game';
import { createInitialState } from './state';
import { deserialize, serialize } from './save';
import { completeDungeon, dungeonBlocker, resumeBlocker, resumeDungeon, startDungeon } from './systems/combat';
import { queueDungeon, queueTimed } from './systems/activityQueue';

// Dungeon runs as a queue job (Kit, 2026-12-06: "Enable users to queue dungeons like other mobs").

function fresh(): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.spiritStones = 100_000;
  return g;
}

const DEN = 'wolfDen';
const clear = (g: Game) => {
  const d = DUNGEON_BY_ID[DEN];
  completeDungeon(g, d, MONSTERS[d.monsters[d.monsters.length - 1]]);
};

describe('queued dungeon runs', () => {
  it('runs the dungeon for its count, then the queue moves on to the next job', () => {
    const g = fresh();
    expect(queueDungeon(g.state, DEN, 2)).toBe(true);
    expect(queueTimed(g.state, 'meditate', 1)).toBe(true);
    g.runQueue();
    expect(g.state.action).toMatchObject({ type: 'dungeon', dungeonId: DEN, runs: 1, queued: true });
    clear(g);
    // The second run is paid as it begins, and is still the queue's job.
    expect(g.state.action).toMatchObject({ type: 'dungeon', queued: true, runs: 0 });
    expect(g.state.activityQueue[0]).toMatchObject({ kind: 'dungeon', done: 1 });
    clear(g);
    expect(g.state.activityQueue).toHaveLength(1);
    expect(g.state.activityQueue[0].kind).toBe('timed');
    expect(g.state.action).toMatchObject({ type: 'meditate', queued: true });
  });

  it('waits its turn when the entry cannot be paid, and a sect dungeon mission can be queued', () => {
    const g = fresh();
    g.state.spiritStones = 0;
    queueDungeon(g.state, DEN, 1);
    g.runQueue();
    expect(g.state.action?.type).not.toBe('dungeon');
    expect(g.state.activityQueue[0].waiting).toMatch(/spirit stones/);

    const h = fresh();
    h.state.sect.missions = [{ uid: 1, type: 'dungeon', target: DEN, qty: 1, stat: `dungeon_${DEN}`, base: 0, contribution: 150, stones: 10 }];
    expect(h.missionJob(1)).toEqual({ kind: 'dungeon', dungeonId: DEN, qty: 1 });
    expect(h.queueMission(1)).toBe(1);
    expect(h.state.activityQueue[0]).toMatchObject({ kind: 'dungeon', dungeonId: DEN, qty: 1 });
  });

  it('keeps a queued dungeon through a save and load', () => {
    const g = fresh();
    queueDungeon(g.state, DEN, 3, { keepHeal: 2 });
    const back = deserialize(serialize(g.state));
    expect(back.activityQueue[0]).toMatchObject({ kind: 'dungeon', dungeonId: DEN, qty: 3, done: 0, keepHeal: 2 });
  });
});

describe('a dungeon on the road', () => {
  it('cannot be entered or resumed while travelling, as hunting cannot', () => {
    const g = fresh();
    g.state.map.travellingTo = 'blackwindMarsh';
    expect(dungeonBlocker(g, DEN)).toBe('You are on the road.');
    expect(startDungeon(g, DEN)).toBe(false);
    expect(g.state.action?.type).not.toBe('dungeon');
    g.state.dungeonRecords[DEN] = { clears: 0, fastestSec: null, firstClearClaimed: false, paused: { index: 0, hp: 10, elapsed: 0, enemyHp: 1, spent: 0 } as never };
    expect(resumeBlocker(g.state, DEN)).toBe('You are on the road.');
    expect(resumeDungeon(g, DEN)).toBe(false);
  });
});

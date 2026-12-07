import { describe, expect, it } from 'vitest';
import { DUNGEONS } from '../data/dungeons';
import { SECTS } from '../data/sects';
import { Game } from './game';
import { createInitialState } from './state';
import { worthDoing, WORTH_DOING_MAX } from './systems/worthDoing';

// "What's the next best thing I could be doing right now?" (Kit, 2026-12-06).

function at(realm: number): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  g.state.tutorial.announced = [...new Set([...g.state.tutorial.announced, 'combat', 'sect'])];
  return g;
}

describe('worth doing now', () => {
  it('names a first clear still to be had, a mission for an empty queue, and never more than three', () => {
    const g = at(3);
    const d = DUNGEONS[0];
    g.state.sect = { ...g.state.sect, id: SECTS[0].id, rank: 1 };
    g.state.sect.missions = [{ uid: 5, type: 'hunt', target: 'x', qty: 10, stat: 'kill_x', base: 0, contribution: 99, stones: 1 }];
    g.state.activityQueue = [];
    const list = worthDoing(g, Date.now());
    expect(list.length).toBeLessThanOrEqual(WORTH_DOING_MAX);
    expect(list.some((w) => w.key === `dungeon:${d.id}`)).toBe(true);
    expect(list.find((w) => w.key === 'mission:5')?.missionUid).toBe(5);

    g.state.dungeonRecords[d.id] = { clears: 1, fastestSec: 10, firstClearClaimed: true };
    g.state.activityQueue = [{ kind: 'timed', activity: 'meditate', sec: 60, spent: 0 }];
    const after = worthDoing(g, Date.now());
    expect(after.some((w) => w.key === `dungeon:${d.id}`)).toBe(false);
    expect(after.some((w) => w.key.startsWith('mission:'))).toBe(false);
  });
});

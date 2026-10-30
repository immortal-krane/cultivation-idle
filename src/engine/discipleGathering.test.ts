import { describe, expect, it } from 'vitest';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type PersonalDiscipleState } from './state';
import { GATHERING_EVERY_DAYS, gatheringBlocker, gatheringChance, sendToGathering } from './systems/discipleGathering';

// The Gathering of Young Talents: your disciples against the old sects', once a month.

function pupil(uid: number, over: Partial<PersonalDiscipleState> = {}): PersonalDiscipleState {
  return { uid, name: `Pupil ${uid}`, gender: 'female', grade: 'earth', realm: 3, progress: 0.3, taughtCount: 0, takenAt: 0, background: 'riverChild', closeness: 0, read: 0, choice: null, timeDate: null, ...over };
}

function withPupils(n: number): Game {
  const g = new Game(createInitialState(66, 0), 'test');
  g.createCharacter({
    name: 'Master',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 7;
  g.state.lineage.disciples = Array.from({ length: n }, (_, i) => pupil(i + 1));
  return g;
}

describe('the Gathering of Young Talents', () => {
  it('needs a disciple, and comes once a month', () => {
    expect(gatheringBlocker(withPupils(0).state)).toMatch(/no disciples/);
    const g = withPupils(2);
    expect(sendToGathering(g)).toHaveLength(2);
    expect(gatheringBlocker(g.state)).toMatch(/next in/);
    g.state.time.worldSec += DAY_REAL_SEC * GATHERING_EVERY_DAYS;
    expect(gatheringBlocker(g.state)).toBeNull();
  });

  it('a better root and a closer bond fight better', () => {
    expect(gatheringChance(pupil(1, { grade: 'heavenly' }))).toBeGreaterThan(gatheringChance(pupil(1, { grade: 'mixed' })));
    expect(gatheringChance(pupil(1, { closeness: 100 }))).toBeGreaterThan(gatheringChance(pupil(1, { closeness: 0 })));
  });

  it('wins bring progress and closeness, never past the step you teach, and a sweep pays', () => {
    let sweeps = 0;
    for (let i = 0; i < 30; i++) {
      const g = withPupils(1);
      g.state.rng.seed = 1000 + i;
      const d = g.state.lineage.disciples[0];
      const stones = g.state.spiritStones;
      const r = sendToGathering(g)![0];
      const wins = r.bouts.filter((b) => b.won).length;
      expect(r.bouts.length).toBe(wins === 3 ? 3 : wins + 1);
      expect(d.realm).toBe(3);
      expect(d.progress).toBeLessThan(1);
      if (wins) expect(d.closeness).toBeGreaterThan(0);
      if (wins === 3) {
        sweeps++;
        expect(g.state.spiritStones).toBeGreaterThan(stones);
      }
    }
    expect(sweeps).toBeGreaterThan(0);
  });
});

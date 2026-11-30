import { describe, expect, it } from 'vitest';
import { newSimGame } from './balance/sim';
import { queueRunning } from './systems/activityQueue';

// A job taken out of the queue by mistake can be put back where it stood (roadmap stage 55).

describe('putting a job back', () => {
  it('goes back at its old place, keeping what it had done, and the front starts again', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    game.queueCraft('mine_copper', 50);
    game.queueTimed('meditate', 1);
    game.runQueue();
    game.simulate(30, 1);
    const job = structuredClone(s.activityQueue[0]);
    expect(job.kind === 'craft' && job.made).toBeGreaterThan(0);
    game.unqueue(0);
    expect(s.activityQueue[0]).toMatchObject({ kind: 'timed' });
    game.requeue([{ index: 0, job }]);
    expect(s.activityQueue[0]).toMatchObject({ kind: 'craft', made: job.kind === 'craft' ? job.made : -1 });
    expect(s.activityQueue).toHaveLength(2);
    expect(queueRunning(s)).toBe(true);
  });

  it('several go back in their order, past the end when the queue has shrunk', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    game.queueTimed('meditate', 1);
    game.queueTimed('meditate', 2);
    game.queueTimed('meditate', 3);
    const taken = [1, 2].map((index) => ({ index, job: structuredClone(s.activityQueue[index]) }));
    game.unqueueMany([1, 2]);
    expect(s.activityQueue).toHaveLength(1);
    game.requeue(taken);
    expect(s.activityQueue.map((j) => (j.kind === 'timed' ? j.sec / 3600 : 0))).toEqual([1, 2, 3]);
  });
});

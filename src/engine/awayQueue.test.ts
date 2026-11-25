import { describe, expect, it } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { Game } from './game';

// The queue across an absence (systems/awayQueue.ts; the interface review, 2026-11-24, brief 4): the
// away report's first line knows whether the queue finished, ran short, is still under way, or was
// left paused, and an absence with nothing to say is quiet.

const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level <= 1 && a.inputs.length === 0)!;
const brew = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level <= 1 && a.inputs.length > 0)!;
const HOURS = 3;

/** A cultivator set up by `setUp`, then away for three hours and back. */
function away(setUp: (g: Game) => void) {
  const g = newSimGame(3);
  setUp(g);
  const back = g.state.lastUpdate + HOURS * 3600 * 1000;
  const again = Game.fromState(g.state, 'away-test', back);
  return again.offlineSummary!;
}

describe('the queue across an absence', () => {
  it('finished: every job done', () => {
    const o = away((g) => {
      g.queueCraft(gather.id, 3);
      g.runQueue();
    });
    expect(o.queue?.state).toBe('finished');
    expect(o.queue?.jobs[0].finished).toBe(true);
    expect(o.quiet).toBe(false);
  });

  it('short: the brew stopped for lack of an herb, and says which and how many', () => {
    const o = away((g) => {
      for (const i of brew.inputs) g.state.bank[i.itemId] = i.qty * 2;
      g.queueCraft(brew.id, 10);
      g.runQueue();
    });
    expect(o.queue?.state).toBe('short');
    const job = o.queue!.jobs[o.queue!.focus].job;
    expect(job.kind === 'craft' && job.made).toBe(2);
    expect(o.queue!.missing.length).toBeGreaterThan(0);
    expect(brew.inputs.map((i) => i.itemId)).toContain(o.queue!.missing[0].itemId);
  });

  it('running: still under way, with about how long it has left', () => {
    const o = away((g) => {
      g.queueCraft(gather.id, 9000);
      g.runQueue();
    });
    expect(o.queue?.state).toBe('running');
    const job = o.queue!.jobs[0].job;
    expect(job.kind === 'craft' && job.made).toBeGreaterThan(0);
    expect(o.queue!.etaSec).toBeGreaterThan(0);
  });

  it('paused: left paused, it stayed paused, and the report says so', () => {
    const o = away((g) => {
      g.queueCraft(gather.id, 50);
      g.meditate();
    });
    expect(o.queue?.state).toBe('paused');
    const job = o.queue!.jobs[0].job;
    expect(job.kind === 'craft' && job.made).toBe(0);
  });

  it('quiet: no queue and nothing wrong, so nothing needs you', () => {
    const o = away((g) => g.meditate());
    expect(o.queue).toBeNull();
    expect(o.quiet).toBe(true);
  });
});

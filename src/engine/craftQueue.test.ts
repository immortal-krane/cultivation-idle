import { describe, expect, it } from 'vitest';
import { CRAFT_QUEUE_MAX } from '../data/crafting';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { queueRunning } from './systems/skills';

// The work queue (the roadmap's crafting queue): jobs from any profession, done in turn.

const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level <= 1 && a.inputs.length === 0)!;
const chop = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'woodcutting' && a.level <= 1 && a.inputs.length === 0)!;
const brew = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level <= 1 && a.inputs.length > 0)!;

describe('the work queue', () => {
  it('does each job its number of times, then the next, then meditates', () => {
    const game = newSimGame(3);
    const s = game.state;
    game.queueCraft(gather.id, 3);
    game.queueCraft(chop.id, 2);
    game.startQueue();
    expect(queueRunning(s)).toBe(true);
    expect(s.action).toMatchObject({ type: 'skill', actionId: gather.id });
    game.simulate((gather.intervalSec * 3 + chop.intervalSec * 2) * 1.5, 0.5);
    expect(s.craftQueue).toHaveLength(0);
    expect(s.action?.type).toBe('meditate');
    expect(s.stats.skillActions).toBe(5);
  });

  it('moves on when a job runs out, and skips one that cannot be started', () => {
    const game = newSimGame(3);
    const s = game.state;
    for (const i of brew.inputs) s.bank[i.itemId] = 0;
    game.queueCraft(gather.id, 1);
    game.queueCraft(brew.id, 5);
    game.queueCraft(chop.id, 1);
    game.startQueue();
    game.simulate((gather.intervalSec + chop.intervalSec) * 2, 0.5);
    expect(s.craftQueue).toHaveLength(0);
    expect(s.log.some((l) => /skipped/.test(l.text))).toBe(true);
    expect(s.stats[`made_${chop.outputs[0].itemId}`] ?? 0).toBeGreaterThan(0);
  });

  it('pauses when something is started by hand, and resumes where it was', () => {
    const game = newSimGame(3);
    const s = game.state;
    game.queueCraft(gather.id, 4);
    game.startQueue();
    game.simulate(gather.intervalSec * 2.2, 0.5);
    const made = s.craftQueue[0].made;
    expect(made).toBeGreaterThan(0);
    game.startSkill(chop.id);
    expect(queueRunning(s)).toBe(false);
    game.simulate(chop.intervalSec * 2, 0.5);
    expect(s.craftQueue[0].made).toBe(made);
    game.startQueue();
    expect(queueRunning(s)).toBe(true);
  });

  it(`holds at most ${CRAFT_QUEUE_MAX} jobs, and taking out the running one moves on`, () => {
    const game = newSimGame(3);
    const s = game.state;
    for (let i = 0; i < CRAFT_QUEUE_MAX + 2; i++) game.queueCraft(i === 1 ? chop.id : gather.id, 2);
    expect(s.craftQueue).toHaveLength(CRAFT_QUEUE_MAX);
    game.startQueue();
    game.unqueueCraft(0);
    expect(s.action).toMatchObject({ type: 'skill', actionId: chop.id, queued: true });
  });
});

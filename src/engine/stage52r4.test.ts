import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES } from '../data/opportunities';
import { SKILL_ACTIONS } from '../data/skills';
import { gatherRoutine } from '../ui/chronicleFilters';
import { newSimGame } from './balance/sim';
import { deserialize } from './save';
import { SAVE_VERSION } from './state';
import { aheadWarnings } from './systems/ahead';
import { foreseeReminders } from './systems/reminders';
import { oppKey, standingOffered, STANDING_AFTER } from './systems/standing';

// Stage 52, Release 4 (docs/STAGE-52-SAVE-TIME-R4-PLAN.md): waiting that is worth it.

const smelt = () => Object.values(SKILL_ACTIONS).find((a) => a.inputs.length === 1 && a.inputs[0].itemId === 'copper_ore' && a.level <= 1)!;

describe('save 132', () => {
  it('a 131 save loads with no reminders asked and no standing answers', () => {
    const s = newSimGame(1).state as unknown as Record<string, unknown>;
    delete s.remindMe;
    delete s.standing;
    s.version = 131;
    const back = deserialize(JSON.stringify(s));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.remindMe).toEqual([]);
    expect(back.standing).toEqual({});
  });
});

describe('the away report tells work, filling in and waiting apart', () => {
  it('a queue with nothing to make waits the whole absence', () => {
    const game = newSimGame(2);
    const s = game.state;
    s.activityQueue = [];
    s.bank.copper_ore = 0;
    game.queueCraft(smelt().id, 10);
    game.runQueue();
    game.catchUp(s.lastUpdate + 3600_000);
    const t = game.offlineSummary!.workTotals!;
    expect(t.waiting).toBeGreaterThan(3000);
    expect(t.work).toBeLessThan(600);
  });

  it('a planned queue works, then fills in once it is done', () => {
    const game = newSimGame(2);
    const s = game.state;
    s.activityQueue = [];
    s.bank.copper_ore = 0;
    game.queueBatchPlan(smelt().id, 5);
    game.runQueue();
    game.catchUp(s.lastUpdate + 3600_000);
    const t = game.offlineSummary!.workTotals!;
    expect(t.work).toBeGreaterThan(0);
    expect(t.fillin).toBeGreaterThan(0);
    expect(t.waiting).toBe(0);
  });

  it('the same hour played and away makes the same crafts', () => {
    const run = (away: boolean) => {
      const game = newSimGame(4);
      const s = game.state;
      s.activityQueue = [];
      s.bank.copper_ore = 0;
      game.queueBatchPlan(smelt().id, 5);
      game.runQueue();
      if (away) game.catchUp(s.lastUpdate + 3600_000);
      else game.simulate(3600, 1);
      return s.bank[smelt().outputs[0].itemId] ?? 0;
    };
    expect(run(true)).toBe(run(false));
  });
});

describe('reminders for openings', () => {
  it('an opening asked for is foreseen, and asked again it is taken back', () => {
    const game = newSimGame(1);
    const now = Date.now();
    expect(game.toggleRemindMe('realm:x', 'X is open', now + 3600_000)).toBe(true);
    expect(foreseeReminders(game, now).some((r) => r.kind === 'opening' && r.title === 'X is open')).toBe(true);
    expect(game.toggleRemindMe('realm:x', 'X is open', now + 3600_000)).toBe(false);
    expect(foreseeReminders(game, now).some((r) => r.kind === 'opening')).toBe(false);
  });
});

describe('standing answers', () => {
  it('are offered only for a free choice made enough times', () => {
    const game = newSimGame(1);
    const s = game.state;
    const free = OPPORTUNITIES.flatMap((o) => o.choices.filter((c) => !c.cost).map((c) => ({ o, c })))[0];
    expect(standingOffered(s, free.o.id, free.c.id)).toBe(false);
    s.opportunities.record[free.o.id] = { met: STANDING_AFTER, chose: { [free.c.id]: STANDING_AFTER } };
    expect(standingOffered(s, free.o.id, free.c.id)).toBe(true);
    game.setStanding(oppKey(free.o.id), free.c.id);
    expect(s.standing[oppKey(free.o.id)]).toBe(free.c.id);
    game.setStanding(oppKey(free.o.id), null);
    expect(s.standing).toEqual({});
  });

  it('a standing accept never answers a challenge that stakes a setback', () => {
    const game = newSimGame(1);
    const s = game.state;
    game.setStanding('stele', 'accept');
    s.stele.pending = { rivalId: Object.keys(s.rivals)[0], stake: 'setback', atDay: 0 };
    game.simulate(2, 1);
    expect(s.stele.pending).not.toBeNull();
  });
});

describe('quieter routine lines', () => {
  it('queue lines within a minute gather into one row; a warning between them does not', () => {
    const t = 1_000_000;
    const rows = gatherRoutine([
      { id: 4, time: t, kind: 'success' as const, text: 'Queue: A done.' },
      { id: 3, time: t - 10_000, kind: 'success' as const, text: 'Queue: B done.' },
      { id: 2, time: t - 20_000, kind: 'warning' as const, text: 'Something is wrong.' },
      { id: 1, time: t - 30_000, kind: 'success' as const, text: 'Queue: C done.' },
    ]);
    expect(rows.map((r) => ('many' in r ? r.many.length : 1))).toEqual([2, 1, 1]);
  });
});

describe('warnings ahead', () => {
  it('a seclusion-free, fresh life has no lifespan warning', () => {
    const game = newSimGame(1);
    expect(aheadWarnings(game, Date.now()).some((w) => w.kind === 'lifespan')).toBe(false);
  });
});

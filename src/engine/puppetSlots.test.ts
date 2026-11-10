import { describe, expect, it } from 'vitest';
import { QUEUE_MAX } from './systems/activityQueue';
import { MAX_WORKERS, PUPPET_XP_MULT, PUPPET_XP_MULT_FULL, WORKER_ROOM } from '../data/puppets';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { puppetXpMult, senseWorkerSlots, workerSlotCount } from './systems/puppets';

// O_foR_LiL_olD, 2026-11-03: a puppet on each resource and another crafting. More worker slots as
// spiritual sense grows, a longer work queue, and a little more xp from a fully built workshop.

function game(realm: number, workshop: number): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.player.realm = realm;
  g.state.abode.rooms.puppetWorkshop = workshop;
  return g;
}

describe('worker slots', () => {
  it('come from the workshop alone until it is fully built', () => {
    expect(workerSlotCount(game(20, 3).state)).toBe(2);
    expect(senseWorkerSlots(game(20, 4).state)).toBe(0);
  });

  it('grow with spiritual sense past three once it is, up to six', () => {
    expect(workerSlotCount(game(0, 5).state)).toBe(3);
    expect(workerSlotCount(game(3, 5).state)).toBe(4);
    expect(workerSlotCount(game(20, 5).state)).toBe(MAX_WORKERS);
  });
});

describe('puppet xp', () => {
  it('is a tenth of hand xp, a fifth from a fully built workshop', () => {
    expect(puppetXpMult(game(5, 4).state)).toBe(PUPPET_XP_MULT);
    expect(puppetXpMult(game(5, 5).state)).toBe(PUPPET_XP_MULT_FULL);
  });
});

describe('a save from before', () => {
  it('gets its three new worker slots empty, the old ones kept', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.puppets.workers = raw.puppets.workers.slice(0, 3);
    raw.puppets.workers[0] = { puppet: 'puppet_x', actionId: 'a', progressSec: 4 };
    raw.version = 91;
    const s = upgradeRaw(raw);
    expect(s.puppets.workers).toHaveLength(WORKER_ROOM);
    expect(s.puppets.workers[0]).toEqual({ puppet: 'puppet_x', actionId: 'a', progressSec: 4 });
    expect(s.puppets.workers[5]).toEqual({ puppet: null, actionId: null, progressSec: 0 });
  });
});

it('the queue holds twenty jobs: the old work queue and combat queue together', () => {
  expect(QUEUE_MAX).toBe(20);
});

import { describe, expect, it } from 'vitest';
import { QUEUE_MAX } from './systems/activityQueue';
import { MAX_WORKERS, PUPPET_BY_ITEM, puppetItemId, PUPPET_XP_MULT, PUPPET_XP_MULT_FULL, WORKER_ROOM } from '../data/puppets';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { SKILL_ACTIONS } from '../data/skills';
import { puppetLayoutInUse, tickPuppets, puppetLayoutMissing, puppetXpMult, senseWorkerSlots, workerSlotCount, workerTasks } from './systems/puppets';
import { addItem, itemCount } from './systems/inventory';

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

// Ava, Legion (2026-12-03): saved puppet layouts, and the same puppet in every empty slot.
describe('worker layouts', () => {
  const GATHERER = 'puppet_woodenGatherer';
  const MINER = 'puppet_ironMiner';

  it('save the slots, lay them out again from what you hold, and say what is short', () => {
    const g = game(20, 5);
    const s = g.state;
    addItem(s, GATHERER, 2);
    addItem(s, MINER, 1);
    g.installWorker(0, GATHERER);
    g.setWorkerAction(0, 'gather_spirit_grass');
    g.installWorker(1, MINER);
    g.savePuppetLayout(0, 'Herbs');
    expect(s.puppets.layouts?.[0].workers.slice(0, 2)).toEqual([
      { puppet: GATHERER, actionId: 'gather_spirit_grass' },
      { puppet: MINER, actionId: null },
    ]);
    expect(puppetLayoutInUse(s, s.puppets.layouts![0])).toBe(true);

    // Moved about by hand: the gatherer out, the miner in slot 0.
    g.removeWorker(0);
    g.removeWorker(1);
    g.installWorker(0, MINER);
    expect(puppetLayoutInUse(s, s.puppets.layouts![0])).toBe(false);
    expect(g.loadPuppetLayout(0)).toEqual([]);
    expect(s.puppets.workers[0]).toMatchObject({ puppet: GATHERER, actionId: 'gather_spirit_grass' });
    expect(s.puppets.workers[1]).toMatchObject({ puppet: MINER });
    expect(itemCount(s, GATHERER)).toBe(1);
    expect(itemCount(s, MINER)).toBe(0);

    // A layout asking for more than you hold lays out what it can and names the rest.
    s.puppets.layouts![1] = { name: 'Miners', workers: [{ puppet: MINER, actionId: null }, { puppet: MINER, actionId: null }] };
    expect(puppetLayoutMissing(s, s.puppets.layouts![1])).toEqual(['1 Iron Miner Puppet']);
    expect(g.loadPuppetLayout(1)).toEqual(['1 Iron Miner Puppet']);
    expect(s.puppets.workers.filter((w) => w.puppet === MINER)).toHaveLength(1);
    expect(itemCount(s, GATHERER)).toBe(2);
  });

  it('fill every empty slot with the same puppet on the same task, as many as you hold', () => {
    const g = game(20, 5);
    const s = g.state;
    const open = workerSlotCount(s);
    addItem(s, GATHERER, open - 1);
    g.installWorker(0, GATHERER);
    g.setWorkerAction(0, 'gather_spirit_grass');
    expect(g.fillEmptyWorkers(0)).toEqual({ filled: open - 2, short: 1 });
    const filled = s.puppets.workers.slice(0, open).filter((w) => w.puppet === GATHERER);
    expect(filled).toHaveLength(open - 1);
    expect(filled.every((w) => w.actionId === 'gather_spirit_grass')).toBe(true);
    expect(itemCount(s, GATHERER)).toBe(0);
  });

  it('recall every working puppet at once, each back to the ring', () => {
    const g = game(20, 5);
    const s = g.state;
    addItem(s, GATHERER, 2);
    addItem(s, MINER, 1);
    g.installWorker(0, GATHERER);
    g.setWorkerAction(0, 'gather_spirit_grass');
    g.installWorker(1, GATHERER);
    g.installWorker(2, MINER);
    g.recallWorkers();
    expect(s.puppets.workers.every((w) => w.puppet === null)).toBe(true);
    expect(itemCount(s, GATHERER)).toBe(2);
    expect(itemCount(s, MINER)).toBe(1);
  });
});

describe('a gathering puppet set to Fishing', () => {
  it('is offered the casts and the bait, and none of the other crafts', () => {
    const gatherer = PUPPET_BY_ITEM.puppet_woodenGatherer;
    const casts = workerTasks(gatherer, 'fishing');
    expect(casts.some((a) => a.fishing)).toBe(true);
    expect(casts.some((a) => a.outputs[0]?.itemId === 'bait_worms')).toBe(true);
    expect(casts.every((a) => a.skill === 'fishing')).toBe(true);
    expect(workerTasks(gatherer, 'herbGathering').every((a) => a.inputs.length === 0)).toBe(true);
  });
});

describe('a gathering puppet making bait', () => {
  it('spends the herbs from the ring, and waits when they run out', () => {
    const g = game(5, 5);
    const s = g.state;
    const def = Object.values(SKILL_ACTIONS).find((a) => a.outputs[0]?.itemId === 'bait_worms')!;
    addItem(s, puppetItemId('woodenGatherer'), 1);
    addItem(s, def.inputs[0].itemId, def.inputs[0].qty * 3);
    g.installWorker(0, puppetItemId('woodenGatherer'));
    g.setWorkerAction(0, def.id);
    expect(s.puppets.workers[0].actionId).toBe(def.id);
    tickPuppets(g, 1000);
    expect(itemCount(s, 'bait_worms')).toBeGreaterThan(0);
    expect(itemCount(s, def.inputs[0].itemId)).toBe(0);
  });
});

describe('puppet output and sect missions', () => {
  it('a crafting puppet raises the made_ count a sect mission reads', () => {
    const g = game(5, 5);
    const s = g.state;
    const def = SKILL_ACTIONS.brew_sinew_bath;
    for (const i of def.inputs) addItem(s, i.itemId, i.qty * 3);
    s.skills.alchemy.xp = 1e9;
    s.puppets.workers[0] = { puppet: puppetItemId('furnaceTender'), actionId: def.id, progressSec: 0 } as never;
    const before = s.stats.made_sinew_stretching_bath ?? 0;
    tickPuppets(g, 1000);
    expect(itemCount(s, 'sinew_stretching_bath')).toBeGreaterThan(0);
    expect((s.stats.made_sinew_stretching_bath ?? 0) - before).toBe(itemCount(s, 'sinew_stretching_bath'));
  });
});

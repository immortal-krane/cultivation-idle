import { describe, expect, it } from 'vitest';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import { gatheredSummary, gatherRoutine, logShown } from './chronicleFilters';

// WhirlyKing, 2026-11-20: Perfection crafts every batch filled the Chronicle and its notices.

describe('fine crafts in the Chronicle', () => {
  it('show under All and Finds, and can be kept out entirely', () => {
    expect(logShown('all', 'craft')).toBe(true);
    expect(logShown('loot', 'craft')).toBe(true);
    expect(logShown('progress', 'craft')).toBe(false);
    expect(logShown('all', 'craft', false)).toBe(false);
    // Real finds stay, whatever the setting.
    expect(logShown('all', 'loot', false)).toBe(true);
  });
});

// Blackshard and Agralian, 2026-11-27: puppets turned up the same herb dozens of times a minute, and
// a farmed monster's rare scroll was announced at the hundredth as at the first.

describe('rare finds that keep coming', () => {
  it('show under All and Finds, and can be kept out entirely, leaving one-off finds', () => {
    expect(logShown('all', 'find')).toBe(true);
    expect(logShown('loot', 'find')).toBe(true);
    expect(logShown('warnings', 'find')).toBe(false);
    expect(logShown('all', 'find', true, false)).toBe(false);
    expect(logShown('all', 'loot', true, false)).toBe(true);
    expect(logShown('all', 'craft', true, false)).toBe(true);
  });

  it('read as one row with a count when they come within a minute', () => {
    const find = (id: number, time: number, text = 'Your Worker Puppet turns up Jade Ginseng!') => ({ id, time, text, kind: 'find' as const });
    const rows = gatherRoutine([find(5, 50_000), find(4, 40_000), find(3, 30_000), { id: 2, time: 20_000, text: 'A storm is coming.', kind: 'warning' as const }, find(1, 10_000)]);
    expect(rows).toHaveLength(3);
    expect('many' in rows[0] && gatheredSummary(rows[0].many)).toBe('3 rare finds · Your Worker Puppet turns up Jade Ginseng!');
    expect('one' in rows[1] && rows[1].one.kind).toBe('warning');
    // Two different finds: the newest, and how many of the row are the same as it.
    const mixed = [find(3, 3), find(2, 2), find(1, 1, 'Rare find: Star Fragment!')];
    expect(gatheredSummary(mixed)).toBe('3 rare finds · Your Worker Puppet turns up Jade Ginseng! (×2)');
    // With a craft among them it is routine results, as before.
    expect(gatheredSummary([find(2, 2), { text: 'Perfection! You craft a pill.', kind: 'craft' as const }])).toMatch(/^2 routine results · /);
  });

  it('never push anything else off the scroll: at the limit, the oldest find goes first', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.state.log.length = 0;
    g.log('The storm breaks over the valley.', 'warning');
    for (let i = 0; i < 500; i++) g.log('Your Worker Puppet turns up Jade Ginseng!', 'find');
    expect(g.state.log[0].kind).toBe('warning');
    expect(g.state.log.length).toBeLessThanOrEqual(200);
    // A scroll already full of other things gives finds a quarter of its room, and no more.
    const full = new Game(createInitialState(3, 0), 'test');
    full.state.log.length = 0;
    for (let i = 0; i < 200; i++) full.log(`Day ${i}.`, 'info');
    for (let i = 0; i < 120; i++) full.log('Your Worker Puppet turns up Jade Ginseng!', 'find');
    expect(full.state.log).toHaveLength(200);
    expect(full.state.log.filter((e) => e.kind === 'find')).toHaveLength(50);
    expect(full.state.log.at(-1)!.kind).toBe('find');
    // Ordinary lines still push the oldest line out, whatever it is.
    for (let i = 0; i < 500; i++) g.log('A new day dawns.', 'info');
    expect(g.state.log.some((e) => e.kind === 'warning')).toBe(false);
  });
});

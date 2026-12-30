// What can only be done in one season: it says in how many days, and opens on that day and not before.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WALK_DAY_SEC } from '../../data/time';
import { calendar } from '../../engine/systems/time';
import { nextDay, open, setClock, state } from './playing';
import { whyNot } from './run';
import type { Task } from './types';

const HARVEST: Task = { id: 'willowmere:test.harvest', title: 'The top row', land: 'willowmere', asks: ['The cart is half full.'], when: { season: 'autumn' }, parts: [{ is: 'choose', says: 'Up?', options: [{ id: 'up', label: 'Up', says: 'Up it goes.' }] }] };
const why = () => whyNot(state(), HARVEST, 12, () => undefined);

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { vi.useRealTimers(); });

describe('an activity of one season', () => {
  it('waits for it, says how long, and is shut again when the season is over', () => {
    open('willowmere', [], undefined, (s) => { s.time.worldSec = WALK_DAY_SEC / 2; });
    expect(calendar(state()).season).toBe('spring');
    const days = Number(/^Not today\. Come in (\d+) days\.$/.exec(why())?.[1]);
    expect(days).toBeGreaterThan(1);
    nextDay(days - 1);
    expect(calendar(state()).season).toBe('summer');
    expect(why()).toBe('Not today. Come tomorrow.');
    nextDay();
    expect([calendar(state()).season, why()]).toEqual(['autumn', '']);
    while (calendar(state()).season === 'autumn') { expect(why()).toBe(''); nextDay(); }
    expect([calendar(state()).season, why()]).toEqual(['winter', expect.stringMatching(/^Not today\. Come in \d+ days\.$/)]);
  });
});

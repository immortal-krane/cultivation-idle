import { describe, expect, it } from 'vitest';
import type { LogEntry } from '../engine/state';
import { lastHuntStop } from './huntStops';

const line = (id: number, text: string): LogEntry => ({ id, time: id, text, kind: 'info' });

// The Foundations audit, 8 Dec 2026: the Combat page says why the last hunt stopped.
describe('why the last hunt stopped', () => {
  it('finds the newest line that ended a hunt or a run, past later lines that did not', () => {
    const log = [
      line(1, 'You were defeated by Ash Wolf and flee into seclusion to recover.'),
      line(2, 'Queue: Ash Wolf done, 50 kills.'),
      line(3, 'You leave the Bone Pit: your Minor Healing Pill is down to the 5 you keep. The run waits for you to take it up.'),
      line(4, 'You found a Spirit Herb.'),
    ];
    expect(lastHuntStop(log)?.id).toBe(3);
    expect(lastHuntStop(log.slice(0, 2))?.id).toBe(2);
    expect(lastHuntStop([line(9, 'Queue: Qi Gathering Pill done, 10 made.')])).toBeNull();
  });
});

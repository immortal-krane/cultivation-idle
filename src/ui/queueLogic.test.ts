import { describe, expect, it } from 'vitest';
import { dragSourceIndex, dropMove, editorHours, queueEndingText } from './queueLogic';

describe('queue help text', () => {
  it('meditation says meditation', () => {
    expect(queueEndingText('meditate', null)).toMatch(/return to meditation/);
    expect(queueEndingText(undefined, null)).toMatch(/return to meditation/);
  });
  it('names tempering or soul nurturing, and the real fallback when blocked', () => {
    expect(queueEndingText('temper', null)).toMatch(/temper your body/);
    expect(queueEndingText('temper', null)).not.toMatch(/return to meditation/);
    expect(queueEndingText('nurtureSoul', null)).toMatch(/nurture your soul/);
    expect(queueEndingText('nurtureSoul', 'Needs the Soul page.')).toMatch(/cannot be done now \(Needs the Soul page\), so you meditate instead/);
  });
});

describe('drag by job identity', () => {
  const a = { n: 'a' };
  const b = { n: 'b' };
  const c = { n: 'c' };
  it('moves the original job after the queue advances', () => {
    // Drag c from index 2, then a finishes: c is now at 1, dropped on b (now 0).
    expect(dropMove([b, c], c, b)).toEqual({ from: 1, to: 0 });
  });
  it('does nothing when the dragged job is gone', () => {
    expect(dragSourceIndex([b, c], a)).toBe(-1);
    expect(dropMove([b, c], a, c)).toBeNull();
    expect(dropMove([b, c], null, c)).toBeNull();
  });
  it('does nothing when dropped on itself or a vanished row', () => {
    expect(dropMove([a, b], a, a)).toBeNull();
    expect(dropMove([b], b, a)).toBeNull();
  });
});

describe('editor hours', () => {
  it('keeps 0.25 and short jobs exact', () => {
    expect(editorHours(900)).toBe(0.25);
    expect(Math.round(editorHours(30) * 3600)).toBe(30);
    expect(Math.round(editorHours(1) * 3600)).toBe(1);
  });
});

// The walk's visible way out on a phone (the Foundations audit, 8 Dec 2026).
import { describe, expect, it } from 'vitest';
import { cornerLeave } from './leaveCorner';

describe('the phone walk corner Leave', () => {
  it('says Leave and where it goes, and asks for a second press once a storm warning is given', () => {
    const plain = cornerLeave({ label: 'Leave', hint: 'Back to the World page.' }, false);
    expect(plain).toEqual({ text: 'Leave', label: 'Leave. Back to the World page.' });
    const storm = cornerLeave({ label: 'Leave the storm', hint: 'Every bolt still to come strikes in full.' }, true);
    expect(storm.text).toBe('Leave again');
    expect(storm.label).toBe('Leave the storm: press again to go. Every bolt still to come strikes in full.');
    // Found by the walk tests as a button whose name starts with Leave (e2e/walking.ts, leaveButton).
    expect(storm.label).toMatch(/^Leave/);
  });
});

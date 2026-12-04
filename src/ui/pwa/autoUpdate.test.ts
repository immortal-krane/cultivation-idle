import { describe, expect, it } from 'vitest';
import { quietToUpdate } from './autoUpdate';

// InvisibleOP (2026-12-04): a PC left on an old version could not open the phone's newer save, and
// nothing moved it on. A waiting new version now takes over by itself, but only where nothing is lost.

describe('a waiting new version takes over by itself', () => {
  it('on the cultivator list, the main menu and the signed-out screen', () => {
    expect(quietToUpdate('roster', false, false)).toBe(true);
    expect(quietToUpdate('signedOut', false, false)).toBe(true);
    expect(quietToUpdate('elsewhere', false, false)).toBe(true);
  });

  it('never during play, while typing, or while a choice is being made', () => {
    expect(quietToUpdate('ready', true, false)).toBe(false);
    expect(quietToUpdate('signedOut', false, true)).toBe(false);
    expect(quietToUpdate('conflict', false, false)).toBe(false);
    expect(quietToUpdate('claim', false, false)).toBe(false);
    expect(quietToUpdate('recovery', false, false)).toBe(false);
    expect(quietToUpdate('resolving', false, false)).toBe(false);
  });
});

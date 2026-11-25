import { describe, expect, it } from 'vitest';
import { draftValue, settleDraft } from './draftNumberLogic';

// The auto-heal box (5 to 95) and the queue counts: what a typed draft settles on, and what it
// already stands for while it is typed.

const HEAL = { min: 5, max: 95 };

describe('settleDraft', () => {
  it('keeps a number inside the limits', () => {
    expect(settleDraft('30', 50, HEAL)).toBe(30);
  });

  it('brings a number outside the limits inside them', () => {
    expect(settleDraft('3', 50, HEAL)).toBe(5);
    expect(settleDraft('300', 50, HEAL)).toBe(95);
    expect(settleDraft('-20', 50, HEAL)).toBe(5);
  });

  it('goes back to what it held when emptied or unreadable', () => {
    expect(settleDraft('', 40, HEAL)).toBe(40);
    expect(settleDraft('   ', 40, HEAL)).toBe(40);
    expect(settleDraft('abc', 40, HEAL)).toBe(40);
    expect(settleDraft('1e999', 40, HEAL)).toBe(40);
  });

  it('rounds to a whole number unless told otherwise', () => {
    expect(settleDraft('30.6', 50, HEAL)).toBe(31);
    expect(settleDraft('30.5', 50, { ...HEAL, whole: false })).toBe(30.5);
  });

  it('keeps zero where zero is allowed (zero healing items kept: no limit)', () => {
    expect(settleDraft('0', 12, { min: 0, max: 9999 })).toBe(0);
    expect(settleDraft('', 0, { min: 0, max: 9999 })).toBe(0);
  });

  it('has no upper limit when the limit is infinite', () => {
    expect(settleDraft('123456789', 1, { min: 1, max: Infinity })).toBe(123456789);
  });
});

describe('draftValue', () => {
  it('reads each step of typing "30" over an emptied box', () => {
    // Emptied: nothing yet. "3": below the auto-heal floor, so not yet. "30": thirty.
    expect(draftValue('', HEAL)).toBeNull();
    expect(draftValue('3', HEAL)).toBeNull();
    expect(draftValue('30', HEAL)).toBe(30);
  });

  it('a count is a count from its first digit', () => {
    expect(draftValue('3', { min: 1, max: 10000 })).toBe(3);
    expect(draftValue('0', { min: 1, max: 10000 })).toBeNull();
    expect(draftValue('0', { min: 0, max: 9999 })).toBe(0);
  });

  it('is not a number past the limits or a part of one', () => {
    expect(draftValue('96', HEAL)).toBeNull();
    expect(draftValue('30.5', HEAL)).toBeNull();
    expect(draftValue('-', HEAL)).toBeNull();
  });
});

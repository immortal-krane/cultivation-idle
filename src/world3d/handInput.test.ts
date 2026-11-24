import { describe, expect, it } from 'vitest';
import { createHandInput } from './handInput';

describe('hand-craft input', () => {
  it('lets go of a held Space and a held pointer when the window is lost', () => {
    const i = createHandInput();
    i.keyDown('Space', false);
    i.pointerHold(true);
    expect(i.held()).toBe(true);
    i.reset();
    expect(i.held()).toBe(false);
  });

  it('keeps holding by the key when the pointer lets go', () => {
    const i = createHandInput();
    i.keyDown('Space', false);
    i.pointerHold(true);
    i.pointerHold(false);
    expect(i.held()).toBe(true);
    i.keyUp('Space');
    expect(i.held()).toBe(false);
  });

  it('counts a pointer press once: its click is ignored', () => {
    const i = createHandInput();
    expect(i.click(1)).toBe(false);
  });

  it('counts Enter on a focused button once, and not on auto-repeat', () => {
    const i = createHandInput();
    i.keyDown('Enter', false);
    expect(i.click(0)).toBe(true);
    i.keyDown('Enter', true);
    expect(i.click(0)).toBe(false);
  });

  it('counts Space once: the click it makes on a focused button is ignored', () => {
    const i = createHandInput();
    i.keyDown('Space', false);
    expect(i.spacePress(false)).toBe(true);
    i.keyUp('Space');
    expect(i.click(0)).toBe(false);
    // a later assistive-tech click still counts
    expect(i.click(0)).toBe(true);
  });

  it('does not let a skipped Space click swallow a later Enter', () => {
    const i = createHandInput();
    i.keyDown('Space', false);
    i.keyUp('Space');
    i.keyDown('Enter', false);
    expect(i.click(0)).toBe(true);
  });

  it('ignores Space auto-repeat', () => {
    expect(createHandInput().spacePress(true)).toBe(false);
  });
});

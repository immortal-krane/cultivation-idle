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

  it('holds while Enter or Space is held on a focused hold button, and lets go on keyup or blur', () => {
    const i = createHandInput();
    i.buttonKey('Enter', true);
    expect(i.held()).toBe(true);
    i.buttonKey('Enter', false);
    expect(i.held()).toBe(false);
    i.buttonKey('Space', true);
    expect(i.held()).toBe(true);
    i.reset();
    expect(i.held()).toBe(false);
  });

  it('ignores other keys on a hold button', () => {
    const i = createHandInput();
    i.buttonKey('KeyA', true);
    expect(i.held()).toBe(false);
  });

  it('lays a formation point once per Enter or Space press, not on auto-repeat', () => {
    const i = createHandInput();
    expect(i.pointKey('Enter', false)).toBe(true);
    expect(i.pointKey('Space', false)).toBe(true);
    expect(i.pointKey('Enter', true)).toBe(false);
    expect(i.pointKey('KeyA', false)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { exportString } from '../engine/save';
import { createInitialState } from '../engine/state';
import { previewSave } from './savePreview';

// A save is read and shown before anything is replaced (roadmap stage 37).

describe('reading a save before it is put in place', () => {
  it('names the cultivator, their realm and their life', () => {
    const state = createInitialState(3, 0);
    state.created = true;
    state.player.name = 'Lin Yue';
    state.player.realm = 4;
    state.legacy.lives = 2;
    const p = previewSave(exportString(state));
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.summary).toMatchObject({ name: 'Lin Yue', realm: 4, life: 3 });
  });

  it('says plainly when the text is not a save', () => {
    const p = previewSave('not a save at all');
    expect(p.ok).toBe(false);
    if (!p.ok) expect(p.reason).toMatch(/not a save/);
  });

  it('says when a save is from a newer game', () => {
    const state = createInitialState(3, 0);
    state.created = true;
    const p = previewSave(exportString({ ...state, version: 9999 }));
    expect(p.ok).toBe(false);
    if (!p.ok) expect(p.reason).toMatch(/newer version/);
  });

  it('refuses an empty save that has no cultivator', () => {
    const p = previewSave(exportString(createInitialState(3, 0)));
    expect(p.ok).toBe(false);
  });
});

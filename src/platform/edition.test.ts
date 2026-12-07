import { describe, expect, it } from 'vitest';
import { caveOpen, outdoorOpen, OUTDOOR_LAYERS, OUTDOOR_PLANNED } from './edition';

// Roadmap stage 62: which 3D places each edition opens.

describe('what each edition opens in 3D', () => {
  it('itch has the cave abode and no outdoor walk', () => {
    expect(caveOpen(true)).toBe(true);
    expect(outdoorOpen(true, 'itch')).toBe(false);
    expect(outdoorOpen(true, 'itch', 'mortal')).toBe(false);
  });

  it('the website walks the Mortal Lands, and nothing above or below them yet', () => {
    expect(outdoorOpen(true, 'web')).toBe(true);
    expect(outdoorOpen(true, 'web', 'mortal')).toBe(true);
    for (const layer of ['upper', 'below', 'beyond'] as const) expect(outdoorOpen(true, 'web', layer), layer).toBe(false);
  });

  it('Steam plans the Upper Lands and the world below, and opens neither until they can be walked', () => {
    expect(OUTDOOR_PLANNED.steam).toEqual(['mortal', 'upper', 'below']);
    expect(OUTDOOR_LAYERS.steam).toEqual(['mortal']);
  });

  it('a player who turned 3D off gets neither, on any edition', () => {
    expect(caveOpen(false)).toBe(false);
    for (const e of ['itch', 'web', 'steam'] as const) expect(outdoorOpen(false, e, 'mortal'), e).toBe(false);
  });
});

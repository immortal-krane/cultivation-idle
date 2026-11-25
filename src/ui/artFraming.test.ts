import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STORY_FOCUS } from './art/storyFraming';
import { SEA_PAINTINGS } from './art/gameArt';
import { SOUL_RANK_BY } from '../data/soul';

// The art pass of 2026-11-25: framing set by hand per painting, so a renamed or mistyped one
// silently falls back to the default crop. Guarded here against the shipped files.
const files = (dir: string) => readdirSync(`src/assets/art/${dir}`).map((f) => f.replace(/\.webp$/, ''));

describe('painting framing', () => {
  it('every story focal point names a story painting', () => {
    const story = new Set(files('story'));
    expect(Object.keys(STORY_FOCUS).filter((id) => !story.has(id))).toEqual([]);
  });

  it('the Sea of Consciousness has a painting for each soul milestone, newest first', () => {
    const sea = new Set(files('soul-road'));
    expect(SEA_PAINTINGS.map((p) => p.name).filter((n) => !sea.has(n))).toEqual([]);
    expect(SEA_PAINTINGS.map((p) => SOUL_RANK_BY[p.fromRank].name)).toEqual(['Yang Spirit', 'Soul Lamp', 'Awakened Soul']);
  });
});

import { describe, expect, it } from 'vitest';
import { createInitialState } from '../engine/state';
import { seedTutorial } from '../engine/systems/tutorial';
import { AMMO } from './ammo';
import type { PathId } from './types';
import { firstStep, UNLOCK_BY_KEY } from './unlocks';

// Foundations audit, 8 Dec 2026: an archer, painter or puppeteer was born with pages open whose
// first step was the sword player's, and nothing said the archer's forge was waiting on Mining.
const born = (path: PathId) => {
  const s = createInitialState(1, 0);
  s.player.activePath = path;
  seedTutorial(s);
  return s;
};

describe("a path's first step follows its own supply", () => {
  it('an archer born with wood is told the arrows, and that the forge waits on Mining', () => {
    const s = born('gong');
    const wood = firstStep(UNLOCK_BY_KEY['skill:woodcutting'], s);
    expect(wood).toContain('arrows');
    expect(wood).toContain('Artifact Forging, which opens with Mining');
    const forge = firstStep(UNLOCK_BY_KEY['skill:forging'], s);
    expect(forge).toMatch(/^Make Bamboo Arrow at level 3 from 2 Spirit Wood/);
    expect(forge).toContain('(Mining level 8)');
  });

  it('every making path is told its first recipe where it is made', () => {
    for (const [path, def] of Object.entries(AMMO) as [PathId, NonNullable<(typeof AMMO)[PathId]>][]) {
      const s = born(path);
      const here = firstStep(UNLOCK_BY_KEY[`skill:${def.skill}`], s);
      expect(here, path).toContain(`Make ${def.tiers[0].name} at level ${def.tiers[0].level}`);
      expect(firstStep(UNLOCK_BY_KEY['skill:woodcutting'], s), path).toContain(def.many);
    }
  });

  it('a sword player keeps the ordinary advice', () => {
    const s = born('jian');
    for (const key of ['skill:woodcutting', 'skill:forging', 'skill:mining', 'skill:talismans'] as const) {
      expect(firstStep(UNLOCK_BY_KEY[key], s), key).toBe(UNLOCK_BY_KEY[key].first);
    }
  });
});

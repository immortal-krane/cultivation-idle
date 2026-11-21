import { describe, expect, it } from 'vitest';
import { ACQUIRED_PHYSIQUES, HIGH_TRIAL_FAIL_KEPT, LAID_DOWN_START, PHYSIQUE_TOP, SPEC_MAX, SPEC_STEP, TRIAL_CHANCE, TRIAL_FAIL_PROGRESS_KEPT } from '../data/physiques';
import { newSimGame } from './balance/sim';
import { acquiredModifierSources, bodyOf, expectedTries, specPreview } from './systems/physique';

// Forged bodies past Grade 3: steadier trials, and at Grade 6 a choice (players, 2026-11-21).

const def = ACQUIRED_PHYSIQUES.find((d) => !d.element)!;

function withBody(stage: number) {
  const g = newSimGame(3);
  const s = g.state;
  s.physique.learned = [...s.physique.learned, def.id];
  s.physique.bodies = [{ id: def.id, stage, progress: 0 }];
  s.physique.focus = def.id;
  s.bank.beast_core_5 = 1000;
  s.bank.immortal_jade = 1000;
  return g;
}

describe('trials past Grade 3', () => {
  it('a failure keeps more and steadies the next: before and after, in tries and tempering', () => {
    for (let stage = 3; stage < PHYSIQUE_TOP; stage++) {
      const p = TRIAL_CHANCE[stage];
      const triesBefore = 1 / p;
      const costBefore = 1 + (triesBefore - 1) * (1 - TRIAL_FAIL_PROGRESS_KEPT);
      const triesAfter = expectedTries(p, stage);
      const costAfter = 1 + (triesAfter - 1) * (1 - HIGH_TRIAL_FAIL_KEPT);
      console.log('BODY', `grade ${stage}->${stage + 1}`, `odds ${p}`, `tries ${triesBefore.toFixed(2)} -> ${triesAfter.toFixed(2)}`, `tempering x${costBefore.toFixed(2)} -> x${costAfter.toFixed(2)}`);
      expect(triesAfter).toBeLessThan(triesBefore);
      expect(costAfter).toBeLessThan(costBefore);
    }
  });
});

describe('at Grade 6', () => {
  it('specialising deepens one chosen bonus, and the numbers reach your totals', () => {
    const g = withBody(PHYSIQUE_TOP);
    const key = def.fullModifiers[0].key;
    const before = acquiredModifierSources(g.state)[0].modifiers.find((m) => m.key === key)!.value;
    const p = specPreview(g.state, def.id, key)!;
    expect(p.blocked).toBeNull();
    let tries = 0;
    while (!bodyOf(g.state, def.id)!.spec && tries++ < 50) g.specialiseBody(def.id, key);
    const after = acquiredModifierSources(g.state)[0].modifiers.find((m) => m.key === key)!.value;
    expect(after - before).toBeCloseTo(def.fullModifiers[0].value * SPEC_STEP * (after > before ? 1 : 0), 3);
    expect(after).toBeCloseTo(p.next, 3);
  });

  it('one bonus per body, and no further than its limit', () => {
    const g = withBody(PHYSIQUE_TOP);
    const [a, b] = def.fullModifiers;
    bodyOf(g.state, def.id)!.spec = { key: a.key, steps: SPEC_MAX };
    expect(specPreview(g.state, def.id, a.key)!.blocked).toMatch(/far as it goes/);
    if (b) expect(specPreview(g.state, def.id, b.key)!.blocked).toMatch(/another bonus/);
  });

  it('is not offered below Grade 6', () => {
    const g = withBody(PHYSIQUE_TOP - 1);
    expect(specPreview(g.state, def.id, def.fullModifiers[0].key)!.blocked).toMatch(/Reach/);
  });

  it('laying a body down frees its slot and starts the next ahead', () => {
    const g = withBody(PHYSIQUE_TOP);
    expect(g.layDownBody(def.id)).toBe(true);
    expect(bodyOf(g.state, def.id)).toBeNull();
    const other = ACQUIRED_PHYSIQUES.find((d) => !d.element && d.id !== def.id)!;
    g.state.physique.learned.push(other.id);
    g.beginForging(other.id);
    expect(bodyOf(g.state, other.id)!.stage).toBe(LAID_DOWN_START);
    expect(g.state.physique.laidDown).toBeUndefined();
  });
});

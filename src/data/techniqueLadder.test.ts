import { describe, expect, it } from 'vitest';
import { PATHS, TECHNIQUE_LIST, TECHNIQUES } from './combat';
import { REALMS } from './realms';
import { ladderTechniques } from './techniqueLadder';
import type { PathId } from './types';

// 396 generated techniques: two for every path at every rank. Generated content needs guarding
// more than hand-written content does, not less — nobody reads 396 entries, so the only thing
// standing between a broken curve and shipping is a test that checks the shape of the whole set.

const ALL = Object.keys(PATHS) as PathId[];
const ladder = ladderTechniques(PATHS);

describe('the technique ladder', () => {
  it('gives every path exactly two techniques at every rank', () => {
    expect(ladder).toHaveLength(ALL.length * REALMS.length * 2);
    for (const path of ALL) {
      for (let realm = 0; realm < REALMS.length; realm++) {
        const here = ladder.filter((t) => t.path === path && t.realm === realm);
        expect(here, `${path} at realm ${realm}`).toHaveLength(2);
        expect(here.filter((t) => t.damageMult).length, `${path} r${realm} has no strike`).toBeGreaterThan(0);
      }
    }
  });

  it('every id and every name is unique across the whole game', () => {
    // A duplicate id silently overwrites its twin in the TECHNIQUES record and the loser simply
    // stops existing; a duplicate name is a player being unable to tell two things apart.
    const ids = TECHNIQUE_LIST.map((t) => t.id);
    expect(new Set(ids).size, 'duplicate technique ids').toBe(ids.length);
    const names = TECHNIQUE_LIST.map((t) => t.name);
    const dupes = names.filter((n, i) => names.indexOf(n) !== i);
    expect([...new Set(dupes)], 'duplicate technique names').toEqual([]);
  });

  it('every generated technique reached the lookup the engine actually uses', () => {
    // TECHNIQUES is built from the list. Building it before the ladder is pushed has already cost
    // this project one blank screen, when the weapon arts were appended after the record froze.
    for (const t of ladder) expect(TECHNIQUES[t.id], `${t.id} is missing from TECHNIQUES`).toBeTruthy();
  });

  it('climbs: a rank is never weaker than the one below it, past Dao Ancestor too', () => {
    // Per second: a strike's damage follows its cooldown (2026-11-11), so a six-second strike hits
    // softer than the twelve-second one below it and is no weaker for it.
    const perSec = (t: (typeof ladder)[number]) => (t.damageMult! * (t.hits ?? 1)) / t.cooldownSec;
    for (const path of ALL) {
      const strikes = ladder
        .filter((t) => t.path === path && t.damageMult && t.id.endsWith('_s'))
        .sort((a, b) => (a.realm ?? 0) - (b.realm ?? 0));
      for (let i = 1; i < strikes.length; i++) {
        const prev = perSec(strikes[i - 1]) * 0.999;
        const here = perSec(strikes[i]);
        expect(here, `${path} strike at realm ${strikes[i].realm} is weaker than the rank below`).toBeGreaterThanOrEqual(prev);
      }
    }
  });

  it('stays a multiplier rather than becoming the damage', () => {
    // Attack already grows roughly a thousandfold across the ladder. A technique multiplier is how
    // much better it is than swinging, so it must stay small — if it grew with the realm too the
    // two would compound and the endgame would be decided by which technique you pressed.
    for (const t of ladder) {
      if (!t.damageMult) continue;
      // About 6 at Dao Ancestor and 12 at the last realm, more for a strike with a long cooldown.
      expect(t.damageMult * (t.hits ?? 1), `${t.id} hits for ${t.damageMult}x`).toBeLessThan(20);
    }
  });

  it('costs scale with the pool the rank actually has', () => {
    for (const t of ladder) {
      const maxQi = REALMS[t.realm!].stats.maxQi;
      expect(t.qiCost, `${t.id} costs more qi than the rank can hold`).toBeLessThan(maxQi * 0.5);
      expect(t.qiCost, `${t.id} is free`).toBeGreaterThan(0);
    }
  });

  it('says what it does, and the numbers in the sentence are the numbers it applies', () => {
    // The first version of this generator wrote descriptions separately from effects, and four of
    // six shapes lied — one promised 15% and delivered 280%.
    for (const t of ladder) {
      expect(t.description, `${t.id} has no description`).toBeTruthy();
      if (t.damageMult && !t.hits) {
        expect(t.description, `${t.id}: "${t.description}" omits its ${t.damageMult}x`).toContain(`${Math.round(t.damageMult * 100)}%`);
      }
      if (t.healPctMaxHp) expect(t.description).toContain(`${t.healPctMaxHp}%`);
      if (t.stunSec) expect(t.description).toContain(`${t.stunSec}s`);
      const attack = t.buff?.modifiers.find((m) => m.key === 'attackPct');
      if (attack) expect(t.description, `${t.id} does not mention its +${attack.value}% attack`).toContain(`${attack.value}%`);
    }
  });

  it('belongs to a rank that exists, and to its own path', () => {
    for (const t of ladder) {
      expect(REALMS[t.realm!], `${t.id} sits at realm ${t.realm}`).toBeTruthy();
      expect(t.pathLevel).toBeGreaterThan(0);
      expect(t.cooldownSec).toBeGreaterThan(0);
    }
  });

  it('is taught by the path rather than sold, because there are not 396 scrolls', () => {
    for (const t of ladder) expect(t.innate, `${t.id} is not innate and nothing sells it`).toBe(true);
  });

  it('past Dao Ancestor, every realm’s strike beats the Dao Ancestor’s (2026-11-11)', () => {
    const perSec = (t: (typeof ladder)[number]) => (t.damageMult! * (t.hits ?? 1)) / t.cooldownSec;
    for (const path of ALL) {
      const ancestor = ladder.find((t) => t.id === `lad_${path}_17_s`)!;
      for (let realm = 18; realm < REALMS.length; realm++) {
        const here = ladder.find((t) => t.id === `lad_${path}_${realm}_s`)!;
        expect(perSec(here), here.id).toBeGreaterThan(perSec(ancestor));
      }
    }
  });

  it('most of a path’s signatures spend what the path builds, and a Detonation detonates', () => {
    const spends = (t: (typeof ladder)[number]) => !!(t.resourceCost || t.venomStacks || t.detonatePerStack || t.chainDamagePerLink || t.flagCost);
    for (const path of ALL) {
      const sigs = ladder.filter((t) => t.path === path && t.id.endsWith('_g'));
      expect(sigs.filter(spends).length / sigs.length, path).toBeGreaterThanOrEqual(0.5);
    }
    for (const t of ladder.filter((x) => /Detonation/.test(x.name))) expect(t.detonatePerStack, t.name).toBeGreaterThan(0);
  });
});

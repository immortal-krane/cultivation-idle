import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { REALMS } from '../data/realms';
import { DEFY_ANGER, DEFY_REALM, defyFactor, FORGE_PER_LEVEL, PRIMORDIAL_REALM, rewrittenRoot } from './systems/beyond';
import { defyPreview, forgePreview, quickenPreview, rootRewritePreview, THRONE_NOT_KINGDOM } from './systems/beyondStakes';

// The Foundations audit, 8 Dec 2026: Beyond Heaven says what a choice changes before the press.

function cultivator(realm: number): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({
    name: 'Stakes',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 40 }, { element: 'water', purity: 20 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  g.invalidate();
  return g;
}

describe('Beyond Heaven stakes', () => {
  it('quotes the defied storm from the real storm, and changes nothing', () => {
    const g = cultivator(DEFY_REALM);
    const before = JSON.stringify(g.state);
    const p = defyPreview(g)!;
    expect(p).not.toBeNull();
    expect(JSON.stringify(g.state)).toBe(before);
    expect(p.targetRealm).toBe(DEFY_REALM + 1);
    expect(REALMS[p.targetRealm].tribulation).toBeTruthy();
    expect(p.firstHarder).toBeCloseTo(DEFY_ANGER - 1);
    expect(p.lastShare).toBeCloseTo(defyFactor(p.bolts - 1));
    if (p.softerFrom !== null) {
      expect(defyFactor(p.softerFrom - 1)).toBeLessThan(1);
      expect(defyFactor(p.softerFrom - 2)).toBeGreaterThanOrEqual(1);
    }
    // A harder start never makes the average storm gentler to stand through.
    if (p.defied.survived) expect(p.plain.survived).toBe(true);
    expect(THRONE_NOT_KINGDOM).toMatch(/not the throne of a mortal kingdom/);
  });

  it('names what a rewritten root keeps and lets go', () => {
    const g = cultivator(22);
    const p = rootRewritePreview(g.state)!;
    expect(p.toGrade).not.toBe(p.fromGrade);
    expect(p.letGo).toEqual({ element: 'Water', purity: 20 });
    expect(p.kept.map((e) => e.element)).toEqual(['Wood', 'Fire']);
    expect(rewrittenRoot(g.state.player.root)!.elements).toHaveLength(2);
  });

  it('shows what one more tempering adds to the piece worn', () => {
    const g = cultivator(PRIMORDIAL_REALM);
    g.state.equipment.weapon = null as never;
    expect(forgePreview(g.state, 'weapon')).toBeNull();
    g.state.equipment.weapon = 'iron_sword';
    g.state.beyond.forged.weapon = 2;
    const p = forgePreview(g.state, 'weapon')!;
    expect(p.next).toBe(3);
    expect(p.lines.length).toBeGreaterThan(0);
    for (const l of p.lines) expect(l.to / l.from).toBeCloseTo((1 + FORGE_PER_LEVEL * 3) / (1 + FORGE_PER_LEVEL * 2));
  });

  it('says what stepping outside time replaces', () => {
    const g = cultivator(23);
    const now = Date.now();
    expect(quickenPreview(g.state, 'combat', now)!.replaces).toBeNull();
    g.state.buffs.push({ id: 'outsideTime', name: 'Work outside time', kind: 'pill', modifiers: [], remainingSec: 600 });
    const p = quickenPreview(g.state, 'combat', now)!;
    expect(p.replaces).toEqual({ name: 'Work outside time', sec: 600 });
    expect(p.others).toHaveLength(2);
  });
});

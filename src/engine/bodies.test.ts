import { describe, expect, it } from 'vitest';
import { ACQUIRED_BY_ID, bodySlots, ELEMENT_PHYSIQUES, STAGE_BONUS_FRACTION, VARIANT_VIA_BASE } from '../data/physiques';
import { PHYSIQUES } from '../data/roots';
import type { Element } from '../data/types';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { acquiredModifierSources, affinity, beginBlocker, knowsMethod } from './systems/physique';

// Many bodies, and the element bodies (data/physiques.ts): which a root may forge, how many at once,
// and how much each is worth.

function newGame(elements: Element[], grade: 'heavenly' | 'variant' | 'earth' | 'human' = 'human'): Game {
  const game = new Game(createInitialState(5, 0), 'test');
  game.createCharacter({
    name: 'Smith',
    root: { grade, elements: elements.map((element) => ({ element, purity: 60 })) },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'quan',
  });
  game.state.action = null;
  return game;
}

const def = (id: string) => ACQUIRED_BY_ID[id];

describe('element bodies follow the root', () => {
  it('a root knows the body of every element it holds, and no other', () => {
    const s = newGame(['wood', 'fire', 'earth']).state;
    const known = ELEMENT_PHYSIQUES.filter((d) => knowsMethod(s, d)).map((d) => d.id);
    expect(known).toEqual(['woodBody', 'fireBody', 'earthBody', 'windBody']);
  });

  it('Thunder, Ice and Wind are full strength with their own root, weaker through their base element', () => {
    expect(affinity(newGame(['lightning'], 'variant').state, def('lightningBody'))).toBe(1);
    expect(affinity(newGame(['metal', 'fire'], 'earth').state, def('lightningBody'))).toBe(VARIANT_VIA_BASE);
    expect(affinity(newGame(['water'], 'heavenly').state, def('iceBody'))).toBe(VARIANT_VIA_BASE);
    expect(affinity(newGame(['fire', 'earth'], 'earth').state, def('iceBody'))).toBe(0);
  });

  it('a Thunder, Ice or Wind root forges its base body at the same share, so its fusion can be reached', () => {
    expect(affinity(newGame(['ice'], 'variant').state, def('waterBody'))).toBe(VARIANT_VIA_BASE);
    expect(affinity(newGame(['wind'], 'variant').state, def('woodBody'))).toBe(VARIANT_VIA_BASE);
    expect(affinity(newGame(['lightning'], 'variant').state, def('metalBody'))).toBe(VARIANT_VIA_BASE);
    expect(affinity(newGame(['ice'], 'variant').state, def('fireBody'))).toBe(0);
  });

  it('the found methods are open to any root, once found', () => {
    const s = newGame(['fire']).state;
    expect(knowsMethod(s, def('ironBone'))).toBe(false);
    s.physique.learned.push('ironBone');
    expect(knowsMethod(s, def('ironBone'))).toBe(true);
    expect(affinity(s, def('ironBone'))).toBe(1);
  });

  it('a body the root cannot take says why, and cannot be begun', () => {
    const s = newGame(['fire', 'earth'], 'earth').state;
    s.player.realm = 3;
    expect(beginBlocker(s, 'waterBody')).toMatch(/Water/);
  });
});

describe('several bodies at once', () => {
  it('a slot for every major realm, from one to five', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 9].map(bodySlots)).toEqual([1, 1, 2, 3, 4, 5, 5, 5]);
  });

  it('carries as many as the slots allow, and refuses the next', () => {
    const game = newGame(['wood', 'fire', 'earth']);
    game.state.player.realm = 2;
    game.beginForging('woodBody');
    game.beginForging('fireBody');
    expect(game.state.physique.bodies.map((b) => b.id)).toEqual(['woodBody', 'fireBody']);
    expect(beginBlocker(game.state, 'earthBody')).toMatch(/Every body slot is taken/);
    game.beginForging('earthBody');
    expect(game.state.physique.bodies).toHaveLength(2);
    // Abandoning one frees its slot.
    game.abandonBody('woodBody');
    game.beginForging('earthBody');
    expect(game.state.physique.bodies.map((b) => b.id)).toEqual(['fireBody', 'earthBody']);
  });

  it('every body past Unformed gives its bonus at once, each scaled by its stage', () => {
    const game = newGame(['wood', 'fire', 'earth']);
    game.state.player.realm = 3;
    game.beginForging('fireBody');
    game.beginForging('earthBody');
    for (const b of game.state.physique.bodies) b.stage = 3;
    game.invalidate();
    const sources = acquiredModifierSources(game.state);
    expect(sources.map((x) => x.source)).toEqual(['Blazing Fire Body (Grade 3)', 'Thick Earth Body (Grade 3)']);
    const earth = sources[1].modifiers.find((m) => m.key === 'physiqueFlat')!;
    expect(earth.value).toBe(25 * STAGE_BONUS_FRACTION[3]);
  });

  it('a variant body forged through its base element gives 70% of its strength', () => {
    const game = newGame(['wood', 'fire'], 'earth');
    game.state.player.realm = 3;
    game.beginForging('windBody');
    game.state.physique.bodies[0].stage = 3;
    const evasion = acquiredModifierSources(game.state)[0].modifiers.find((m) => m.key === 'evasionFlat')!;
    expect(evasion.value).toBeCloseTo(20 * VARIANT_VIA_BASE);
  });

  it('tempering works on the body named, and turns to it', () => {
    const game = newGame(['wood', 'fire', 'earth']);
    game.state.player.realm = 2;
    game.state.bank = { flame_lily: 50, copper_ore: 50, spirit_wood: 50, jade_ginseng: 50 };
    game.invalidate();
    game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
    game.beginForging('woodBody');
    game.beginForging('fireBody');
    game.temper('woodBody');
    expect(game.state.physique.focus).toBe('woodBody');
    expect(game.state.action?.type).toBe('temper');
  });
});

describe('forged is never the equal of innate', () => {
  // The element bodies against the innate body of the same element, bonus for bonus.
  const pairs: [string, string][] = [
    ['fireBody', 'nineYangBody'],
    ['waterBody', 'frostYinBody'],
  ];
  for (const [forged, innate] of pairs) {
    it(`${forged} gives less than ${innate}, wherever they give the same thing`, () => {
      const inn = PHYSIQUES.find((p) => p.id === innate)!;
      for (const m of inn.modifiers) {
        const f = def(forged).fullModifiers.find((x) => x.key === m.key);
        if (f) expect(f.value).toBeLessThan(m.value);
      }
    });
  }
});

describe('an old save', () => {
  it('keeps the one body it was forging, as the first of many and the one in focus', () => {
    const game = newGame(['wood']);
    const raw = JSON.parse(serialize(game.state)) as Record<string, unknown> & { physique: Record<string, unknown> };
    raw.version = 21;
    raw.physique = { learned: ['ironBone'], acquired: { id: 'ironBone', stage: 2, progress: 12 } };
    delete (raw as Record<string, unknown>).sum;
    const s = upgradeRaw(raw);
    expect(s.physique.bodies).toEqual([{ id: 'ironBone', stage: 2, progress: 12 }]);
    expect(s.physique.focus).toBe('ironBone');
    expect('acquired' in s.physique).toBe(false);
  });
});

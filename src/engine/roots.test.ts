import { describe, expect, it } from 'vitest';
import { giftShare, ROOT_GIFTS, rootPace } from '../data/roots';
import { WAR_BATTLES_PER_DAY } from '../data/sectWar';
import { DAY_REAL_SEC } from '../data/time';
import type { Element } from '../data/types';
import { Game } from './game';
import { createInitialState, type SpiritRoot } from './state';
import { rootGiftSources, rootMultiplier } from './systems/character';
import { masteryMultiplier } from './systems/combat';
import { breakthroughChance } from './systems/cultivation';
import { npcProgress } from './systems/rivals';
import { fightWarBattle, nextOpponent } from './systems/sectWar';

// One root or many (docs/SPEC.md, "Spirit roots: one road or many"): the pace is a single root's,
// each extra root slows it and makes breakthroughs harder, and pays in more, smaller gifts.

const root = (...elements: Element[]): SpiritRoot => ({
  grade: elements.length === 1 ? 'heavenly' : elements.length === 2 ? 'earth' : elements.length === 3 ? 'human' : elements.length === 4 ? 'mixed' : 'pseudo',
  elements: elements.map((element) => ({ element, purity: 70 })),
});

function newGame(r: SpiritRoot): Game {
  const game = new Game(createInitialState(5, 0), 'test');
  game.createCharacter({ name: 'Rooted', root: r, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  game.state.action = null;
  return game;
}

describe('the pace is a single root, and every extra root is slower, the fourth and fifth by less', () => {
  it('one root is the pace; five take 2.3 times as long', () => {
    [1, 1.4, 1.8, 2.1, 2.3].forEach((t, i) => expect(1 / rootPace(i + 1)).toBeCloseTo(t));
    // More roots than five, or none: the ends of the list, never a pace of nothing.
    expect(rootPace(0)).toBe(1);
    expect(rootPace(9)).toBeCloseTo(1 / 2.3);
    const one = rootMultiplier(root('fire'));
    expect(rootMultiplier(root('fire', 'water', 'wood'))).toBeCloseTo(one / 1.8);
    expect(rootMultiplier(root('fire', 'water', 'wood', 'metal', 'earth'))).toBeCloseTo(one / 2.3);
  });

  it('rivals obey the same rule: the same talent with more roots is further behind', () => {
    const g = newGame(root('fire'));
    g.state.time.worldSec += DAY_REAL_SEC * 360 * 3;
    const single = npcProgress(g.state, 'x', 1, 'heavenly');
    const three = npcProgress(g.state, 'x', 1, 'human');
    expect(three).toBeLessThan(single);
  });
});

describe('many roots: a jack of all trades', () => {
  it('a single root has one strong gift; five roots have five, each smaller', () => {
    const one = rootGiftSources(root('metal'));
    const five = rootGiftSources(root('metal', 'wood', 'water', 'fire', 'earth'));
    expect(one).toHaveLength(1);
    const edge = (sources: typeof one) => sources.find((s) => s.source.startsWith(ROOT_GIFTS.metal.name))!.modifiers.find((m) => m.key === 'attackPct')!.value;
    expect(edge(five)).toBeLessThan(edge(one));
    expect(five.filter((s) => !s.source.startsWith('Deeper')).length).toBe(5);
    // Spread thinner, but more in all.
    expect(giftShare(5) * 5).toBeGreaterThan(giftShare(1));
  });

  it('every extra root deepens the foundation', () => {
    expect(rootGiftSources(root('metal')).some((s) => s.source.startsWith('Deeper'))).toBe(false);
    const deep = rootGiftSources(root('metal', 'wood', 'water')).find((s) => s.source.startsWith('Deeper'))!;
    expect(deep.modifiers.find((m) => m.key === 'maxHpPct')!.value).toBeGreaterThan(0);
  });

  it('every extra root makes a breakthrough harder', () => {
    const at = (r: SpiritRoot) => {
      const g = newGame(r);
      g.state.player.realm = 3;
      g.invalidate();
      return breakthroughChance(g, []).parts.find((p) => p.label.startsWith('Binding'))?.value ?? 0;
    };
    expect(at(root('fire'))).toBe(0);
    expect(at(root('fire', 'wood', 'earth'))).toBeLessThan(0);
    expect(at(root('fire', 'wood', 'earth', 'metal', 'water'))).toBeLessThan(at(root('fire', 'wood', 'earth')));
  });

  it('mastery: an element you hold hits harder and hurts less, most for a single root', () => {
    const single = { mastered: ['fire' as const], mastery: giftShare(1) };
    const many = { mastered: ['fire' as const, 'water' as const], mastery: giftShare(5) };
    const none = {};
    expect(masteryMultiplier(single, none, 'fire')).toBeGreaterThan(masteryMultiplier(many, none, 'fire'));
    expect(masteryMultiplier(many, none, 'fire')).toBeGreaterThan(1);
    expect(masteryMultiplier(none, single, 'fire')).toBeLessThan(1);
    expect(masteryMultiplier(single, none, 'metal')).toBe(1);
  });
});

describe('the sect war runs on its own clock', () => {
  it('its disciples do not grow with you, and pay for their own realm, not yours', () => {
    const g = newGame(root('fire', 'wood', 'earth'));
    g.state.player.realm = 1;
    g.invalidate();
    g.joinSect('azureCloud');
    const now = Date.now();
    const before = nextOpponent(g.state, now)!.stats;
    g.state.player.realm = 8;
    g.invalidate();
    const after = nextOpponent(g.state, now)!.stats;
    expect(after.realm).toBe(before.realm);
    expect(after.maxHp).toBe(before.maxHp);

    // A cultivator far above them earns what the disciple is worth.
    g.state.player.hp = 1e18;
    const result = fightWarBattle(g, now)!;
    expect(result.won).toBe(true);
    expect(result.stones).toBe(Math.round(15 * Math.pow(4, before.realm)));
    expect(g.state.sectWar.bestRealm).toBe(before.realm);
    expect(WAR_BATTLES_PER_DAY).toBeGreaterThan(1);
  });
});

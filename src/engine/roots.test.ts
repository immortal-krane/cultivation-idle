import { describe, expect, it } from 'vitest';
import { giftShare, HARMONY_KEEP, PURITY_FLOOR, ROOT_GIFTS, ROOT_GRADES, rootBinding, rootOdds, rootOddsText, rootPace } from '../data/roots';
import { MANUALS } from '../data/manuals';
import type { RootGrade } from '../data/types';
import { WAR_BATTLES_PER_DAY } from '../data/sectWar';
import { DAY_REAL_SEC } from '../data/time';
import type { Element } from '../data/types';
import { Game } from './game';
import { createInitialState, type SpiritRoot } from './state';
import { rollSpiritRoot, rootGiftSources, rootMultiplier } from './systems/character';
import { checkHarmonyDeeds, harmonyProgress } from './systems/harmony';
import { masteryMultiplier } from './systems/combat';
import { breakthroughChance, failBreakthrough, manualCompatibility } from './systems/cultivation';
import { deserialize, serialize } from './save';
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
    // On top of every other bonus (allhailgingging and Chaim, 2026-12-05), 8% a root past the first,
    // and 6% insight a root past the first (the progression rework, docs/PROGRESSION_REWORK.md).
    expect(deep.modifiers).toEqual([{ key: 'foundationPct', value: 16 }, { key: 'insightPct', value: 12 }]);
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

// The root balance pass of 2026-12-05.
describe('odds, purity and Harmony methods', () => {
  const five = () => root('metal', 'wood', 'water', 'fire', 'earth');

  it('shown odds are the weights, and the roll lands on them', () => {
    expect(rootOddsText('heavenly')).toBe('2 in 100 rolls');
    expect(rootOddsText('pseudo')).toBe('23 in 100 rolls');
    const rng = { seed: 77 };
    const seen: Partial<Record<RootGrade, number>> = {};
    for (let i = 0; i < 100000; i++) {
      const g = rollSpiritRoot(rng).grade;
      seen[g] = (seen[g] ?? 0) + 1;
    }
    for (const g of Object.keys(ROOT_GRADES) as RootGrade[]) expect((seen[g] ?? 0) / 100000).toBeCloseTo(rootOdds(g), 2);
  });

  it('new rolls keep to each grade’s purity floor, and a root already born keeps its purity', () => {
    const rng = { seed: 9 };
    const lowest: Partial<Record<RootGrade, number>> = {};
    for (let i = 0; i < 20000; i++) {
      const r = rollSpiritRoot(rng);
      for (const e of r.elements) lowest[r.grade] = Math.min(lowest[r.grade] ?? 100, e.purity);
    }
    expect([lowest.human, lowest.mixed, lowest.pseudo]).toEqual([30, 40, 40]);
    expect([PURITY_FLOOR.earth, PURITY_FLOOR.heavenly]).toEqual([35, 55]);
    const old = five();
    old.elements.forEach((e) => (e.purity = 31));
    const g = newGame(old);
    expect(deserialize(serialize(g.state)).player.root.elements.every((e) => e.purity === 31)).toBe(true);
  });

  it('binding four roots costs 10 points of breakthrough and five cost 12', () => {
    expect([1, 2, 3, 4, 5].map(rootBinding)).toEqual([0, 0.04, 0.08, 0.1, 0.12]);
    const g = newGame(five());
    expect(breakthroughChance(g, []).parts.find((p) => p.label.startsWith('Binding'))!.value).toBeCloseTo(-0.12);
  });

  it('a Harmony method held whole is balanced lightly; held in part, and other methods, are not', () => {
    expect(manualCompatibility(five(), 'fiveElementsPrimordialSutra').mult).toBeCloseTo(1.5 / 1.4);
    expect(manualCompatibility(five(), 'threeTalentScripture').mult).toBeCloseTo(1.5 / 1.2);
    expect(manualCompatibility(root('earth', 'water'), 'threeTalentScripture').mult).toBeCloseTo(0.45 / 1.44);
    expect(manualCompatibility(five(), 'waterFireDualCanon').mult).toBeCloseTo(1.5 / 1.22);
  });

  it('a neutral manual gains 0.05 for each element of your root', () => {
    expect(manualCompatibility(root('fire'), 'basicBreathing').mult).toBeCloseTo(1.05);
    expect(manualCompatibility(five(), 'basicBreathing').mult).toBeCloseTo(1.25);
    expect(manualCompatibility(five(), 'basicBreathing').label).toMatch(/each of your 5 root elements/);
    // A manual that names its own elements is not neutral, and keeps its own match.
    expect(manualCompatibility(five(), 'waterFireDualCanon').mult).toBeCloseTo(1.5 / 1.22);
  });

  it('a failed breakthrough takes less Qi under a Harmony method held whole', () => {
    const lostWith = (manual: string) => {
      const g = newGame(five());
      g.state.player.realm = 4;
      g.state.player.manual = manual;
      g.state.player.cultivation = 100;
      g.state.rng = { seed: 3 };
      failBreakthrough(g);
      return 100 - g.state.player.cultivation;
    };
    expect(MANUALS.azureWoodScripture.harmony).toBeUndefined();
    expect(lostWith('fiveElementsPrimordialSutra')).toBeCloseTo(lostWith('azureWoodScripture') * (1 - HARMONY_KEEP), 4);
  });

  it('Three Talents teaches at Foundation, once, and only a root that holds all three', () => {
    const g = newGame(root('earth', 'water', 'wood'));
    g.state.player.realm = 1;
    checkHarmonyDeeds(g);
    expect(g.state.player.learnedManuals).not.toContain('threeTalentScripture');
    g.state.player.realm = 2;
    checkHarmonyDeeds(g);
    checkHarmonyDeeds(g);
    expect(g.state.player.learnedManuals.filter((m) => m === 'threeTalentScripture')).toHaveLength(1);
    const other = newGame(root('earth', 'water', 'fire'));
    other.state.player.realm = 2;
    expect(harmonyProgress(other.state)).toEqual([]);
  });

  it('Five Lamps asks for all five elemental Daos and Nascent Soul, and says what is left', () => {
    const g = newGame(five());
    g.state.player.realm = 3;
    for (const id of ['metal', 'wood', 'water', 'fire'] as const) g.state.daos[id].level = 2;
    checkHarmonyDeeds(g);
    const lamps = () => harmonyProgress(g.state).find((h) => h.name === 'Five Lamps')!;
    expect(lamps().next).toBe('Raise the Dao of Earth (0 of 2), and reach Nascent Soul.');
    g.state.daos.earth.level = 2;
    g.state.player.realm = 4;
    g.update(g.state.lastUpdate + 1000);
    expect(lamps().done).toBe(true);
  });
});

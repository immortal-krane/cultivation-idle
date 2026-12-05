import { describe, expect, it } from 'vitest';
import { BIND_BONUS, BIND_XP_SHARE, MAX_BOUND } from '../data/beasts';
import { HEART_SETTLE_PER_DAY, heartAfter } from '../data/seclusion';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { deserialize, serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type BeastInstance } from './state';
import { beastModifiers, bindBlocker, bindTarget, companionPower } from './systems/beasts';

// Two player suggestions: a way to work on the Dao Heart (seclusion's third focus), and a use for
// spare beasts (binding one into its own kind).

function game(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = 3;
  return g;
}

const beast = (uid: number, species: string, xp: number, bound = 0): BeastInstance => ({ uid, species, xp, bound });

describe('settling the heart in seclusion', () => {
  it('raises the Dao Heart a little each day, slower the nearer it is to whole, with no faster cultivation or insight', () => {
    const g = game();
    g.state.player.daoHeart = 50;
    expect(g.beginSeclusion('season', 'heart')).toBe(true);
    // The settling alone: no knock at the door, whose answer moves the heart on its own.
    g.state.seclusion.momentDays = [];
    for (let d = 0; d < 31; d++) {
      g.state.time.worldSec += DAY_REAL_SEC;
      g.step(0.1);
    }
    expect(g.state.seclusion.termId).toBeNull();
    // Losing a fraction to rounding of whole days at most.
    expect(g.state.player.daoHeart).toBeCloseTo(heartAfter(50, 30), 0);
    expect(g.state.player.daoHeart).toBeGreaterThan(60);
    expect(heartAfter(50, 365)).toBeGreaterThan(97);
    expect(heartAfter(99, 30)).toBeLessThan(100);
    expect(HEART_SETTLE_PER_DAY).toBeLessThan(0.05);
  });
});

describe('binding spare beasts', () => {
  it('binds a spare into one of its own kind: experience, a lasting boost, and the spare gone', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'jadeRabbit', 5000), beast(2, 'jadeRabbit', 1000), beast(3, 'cloudFox', 900)];
    g.state.beasts.companions = [1, null, null];
    const before = { xp: 5000, power: companionPower(g.state, g.state.beasts.owned[0]), mods: beastModifiers(g.state, g.state.beasts.owned[0]) };
    expect(bindTarget(g.state, 2)?.uid).toBe(1);
    expect(bindBlocker(g.state, 1)).toMatch(/at your side/);
    expect(bindBlocker(g.state, 3)).toMatch(/No other of its kind/);
    expect(g.bindBeast(2)).toBe(true);
    const kept = g.state.beasts.owned.find((b) => b.uid === 1)!;
    expect(g.state.beasts.owned.some((b) => b.uid === 2)).toBe(false);
    expect(kept.xp).toBe(before.xp + 1000 * BIND_XP_SHARE);
    expect(kept.bound).toBe(1);
    expect(companionPower(g.state, kept)).toBeGreaterThan(before.power);
    const mod = beastModifiers(g.state, kept)[0].value;
    expect(mod).toBeGreaterThan(before.mods[0].value * (1 + BIND_BONUS) * 0.99);
  });

  it('takes in no more than its share', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'jadeRabbit', 5000, MAX_BOUND), beast(2, 'jadeRabbit', 10)];
    expect(bindBlocker(g.state, 2)).toMatch(/all it can/);
  });

  it('a fresh, unlevelled spare binds into the levelled one, and both survive a reload as shown', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'jadeRabbit', 5000), beast(7, 'jadeRabbit', 0)];
    g.state.beasts.companions = [1, null, null];
    // The fresh one is the spare: it goes, and the levelled one keeps everything it had.
    expect(g.bindBeast(7, 1)).toBe(true);
    const loaded = deserialize(serialize(g.state));
    expect(loaded.beasts.owned.map((b) => b.uid)).toEqual([1]);
    expect(loaded.beasts.owned[0]).toMatchObject({ uid: 1, xp: 5000, bound: 1 });
    expect(loaded.beasts.companions[0]).toBe(1);
    // A levelled spare binding into a fresh one: the fresh one is the one kept.
    const h = game();
    h.state.beasts.owned = [beast(1, 'jadeRabbit', 5000), beast(7, 'jadeRabbit', 0)];
    expect(h.bindBeast(1, 7)).toBe(true);
    const kept = deserialize(serialize(h.state)).beasts.owned;
    expect(kept).toHaveLength(1);
    expect(kept[0]).toMatchObject({ uid: 7, xp: 5000 * BIND_XP_SHARE, bound: 1 });
  });

  it('an old save’s beasts have nothing bound into them', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'jadeRabbit', 10)];
    const raw = JSON.parse(serialize(g.state));
    delete raw.beasts.owned[0].bound;
    raw.version = 34;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.beasts.owned[0].bound).toBe(0);
  });
});

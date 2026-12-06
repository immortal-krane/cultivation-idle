import { describe, expect, it } from 'vitest';
import { HUNT_KILL_SEC, HUNT_MAX, huntRealm, BEAST_SPECIES } from '../data/beasts';
import { MONSTERS } from '../data/combat';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { beastLayoutInUse, huntBlocker, huntTable, tickBeasts } from './systems/beasts';

function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.abode.rooms.beastPen = 5;
  g.state.beasts.nextUid = 10;
  return g;
}
const add = (g: Game, uid: number, species: string) => g.state.beasts.owned.push({ uid, species, xp: 0, bound: 0 });

describe('beasts hunting', () => {
  it('a hunting beast brings home its grade materials, never a boss or higher monster drop', () => {
    const g = game();
    add(g, 1, 'jadeRabbit');
    g.setBeastHunting(1, true);
    const before = { ...g.state.bank };
    tickBeasts(g, HUNT_KILL_SEC * 400);
    const got = Object.keys(g.state.bank).filter((id) => (g.state.bank[id] ?? 0) > (before[id] ?? 0));
    expect(got.length).toBeGreaterThan(0);
    const allowed = new Set(huntTable('jadeRabbit').map((l) => l.itemId));
    const rabbitRealm = huntRealm(BEAST_SPECIES.find((b) => b.id === 'jadeRabbit')!.tamingLevel);
    for (const id of got) {
      expect(allowed.has(id)).toBe(true);
      expect(ITEMS[id].category).toBe('material');
      expect(id).not.toMatch(/^(beast_core_|line_core_)/);
    }
    // nothing only a boss or a higher monster drops
    const forbidden = new Set<string>();
    for (const m of Object.values(MONSTERS)) if (m.boss || m.guardian || m.realm > rabbitRealm) m.loot.forEach((l) => forbidden.add(l.itemId));
    for (const m of Object.values(MONSTERS)) if (!m.boss && !m.guardian && m.realm <= rabbitRealm) m.loot.forEach((l) => forbidden.delete(l.itemId));
    for (const id of got) expect(forbidden.has(id)).toBe(false);
    expect(g.state.beasts.owned[0].brought!.length).toBeGreaterThan(0);
  });

  it('calling it back stops it, and a beast at your side cannot be sent', () => {
    const g = game();
    add(g, 1, 'jadeRabbit');
    add(g, 2, 'jadeRabbit');
    g.state.beasts.companions[0] = 2;
    g.setBeastHunting(2, true);
    expect(g.state.beasts.owned[1].hunt ?? null).toBeNull();
    g.setBeastHunting(1, true);
    g.setBeastHunting(1, false);
    const before = JSON.stringify(g.state.bank);
    tickBeasts(g, HUNT_KILL_SEC * 50);
    expect(JSON.stringify(g.state.bank)).toBe(before);
  });

  it('only a few beasts hunt at once', () => {
    const g = game();
    for (let i = 1; i <= HUNT_MAX + 1; i++) add(g, i, 'jadeRabbit');
    for (let i = 1; i <= HUNT_MAX + 1; i++) g.setBeastHunting(i, true);
    expect(g.state.beasts.owned.filter((b) => b.hunt).length).toBe(HUNT_MAX);
    expect(huntBlocker(g.state, HUNT_MAX + 1)).toMatch(/already out hunting/);
  });

  it('an old save migrates with no beast out', () => {
    const raw = { version: 156, player: {}, beasts: { owned: [{ uid: 1, species: 'jadeRabbit', xp: 0, bound: 0 }] } } as never;
    const up = upgradeRaw(raw) as { version: number; beasts: { owned: { hunt: unknown; brought: unknown[] }[] } };
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.beasts.owned[0].hunt).toBeNull();
    expect(up.beasts.owned[0].brought).toEqual([]);
  });
});

describe('beast layouts', () => {
  it('keep who is at your side and who hunts, and lay the pack out again with one press', () => {
    const g = game();
    add(g, 1, 'jadeRabbit');
    add(g, 2, 'jadeRabbit');
    add(g, 3, 'jadeRabbit');
    g.setCompanion(0, 1);
    g.setBeastHunting(2, true);
    g.saveBeastLayout(0, 'Fighting');
    expect(beastLayoutInUse(g.state, g.state.beasts.layouts[0])).toBe(true);
    // The pack moved about since.
    g.setCompanion(0, 3);
    g.setBeastHunting(2, false);
    g.setBeastHunting(1, true);
    expect(beastLayoutInUse(g.state, g.state.beasts.layouts[0])).toBe(false);
    expect(g.loadBeastLayout(0)).toEqual([]);
    expect(g.state.beasts.companions[0]).toBe(1);
    expect(g.state.beasts.owned.find((b) => b.uid === 2)!.hunt).toBeTruthy();
    expect(g.state.beasts.owned.find((b) => b.uid === 3)!.hunt ?? null).toBeNull();
    expect(beastLayoutInUse(g.state, g.state.beasts.layouts[0])).toBe(true);
    // A beast released since is said, and its slot left empty.
    g.state.beasts.owned = g.state.beasts.owned.filter((b) => b.uid !== 1);
    g.state.beasts.companions[0] = null;
    expect(g.loadBeastLayout(0).join()).toMatch(/no longer yours/);
    expect(g.state.beasts.companions[0]).toBeNull();
  });

  it('an older save comes in with none kept', () => {
    const raw = JSON.parse(JSON.stringify(game().state));
    raw.version = SAVE_VERSION - 1;
    delete raw.beasts.layouts;
    expect(upgradeRaw(raw).beasts.layouts).toEqual([]);
  });
});

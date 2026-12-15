import { describe, expect, it } from 'vitest';
import { ITEM_LIST } from '../data/items';
import { TITLES } from '../data/titles';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { favouritesFirst, GEAR_SETS_MAX, GOALS_MAX, gearSetWorn, goalHave, isFavourite, isStarredItem, setMissing, toggleFavourite } from './systems/presets';
import { abilitySlotCount } from './systems/daoAbilities';
import type { DaoId } from '../data/daos';
import { canMoveBeast } from './systems/beasts';

// Gear and art sets, and goals (the roadmap's getting around the game; Max4 asked for presets).

function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  return g;
}

describe('gear and art sets', () => {
  it('marks the set you are wearing, and only while you wear it (roadmap stage 40, Haru)', () => {
    const g = game();
    const s = g.state;
    s.bank.wooden_sword = (s.bank.wooden_sword ?? 0) + 1;
    s.bank.iron_sword = 1;
    g.equip('iron_sword');
    g.saveGearSet(0, 'Iron');
    g.equip('wooden_sword');
    g.saveGearSet(1, 'Peach');
    expect([gearSetWorn(s, 0), gearSetWorn(s, 1)]).toEqual([false, true]);
    g.wearGearSet(0);
    expect([gearSetWorn(s, 0), gearSetWorn(s, 1)]).toEqual([true, false]);
    // One piece changed by hand, and it is no longer the set.
    g.unequip('weapon');
    expect(gearSetWorn(s, 0)).toBe(false);
  });

  it('keeps what you wear, and changes back into it', () => {
    const g = game();
    const s = g.state;
    s.bank.wooden_sword = (s.bank.wooden_sword ?? 0) + 1;
    s.bank.iron_sword = 1;
    g.equip('iron_sword');
    g.saveGearSet(0, 'Iron');
    g.equip('wooden_sword');
    g.saveGearSet(1, 'Peach');
    expect(s.gearSets.map((x) => x.name)).toEqual(['Iron', 'Peach']);
    const peach = s.bank.wooden_sword ?? 0;
    g.wearGearSet(0);
    expect(s.equipment.weapon).toBe('iron_sword');
    expect(s.bank.wooden_sword).toBe(peach + 1);
  });

  it('says what a set asks for that you no longer have, and changes into the rest', () => {
    const g = game();
    const s = g.state;
    s.bank.iron_sword = 1;
    g.equip('iron_sword');
    g.saveGearSet(0, 'Gone');
    g.unequip('weapon');
    delete s.bank.iron_sword;
    g.wearGearSet(0);
    expect(s.equipment.weapon).toBeNull();
    expect(s.log.at(-1)?.text).toMatch(/Missing: Cold Iron Sword/);
  });

  it('keeps the beasts at your side and the treasures attuned, and puts them back (Max4, Aprix)', () => {
    const g = game();
    const s = g.state;
    s.abode.rooms.beastPen = 3;
    s.player.realm = 6;
    s.beasts.owned.push({ uid: 101, species: 'jadeRabbit', xp: 0, bound: 0 }, { uid: 102, species: 'cloudFox', xp: 0, bound: 0 });
    s.treasures.owned.push({ uid: 201, defId: 'void_devouring_flame', subdued: true, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1 });
    g.setCompanion(0, 101);
    g.attuneTreasure(0, 201);
    g.saveGearSet(0, 'Fighting');
    g.setCompanion(0, 102);
    g.attuneTreasure(0, null);
    g.saveGearSet(1, 'Cultivating');
    g.wearGearSet(0);
    expect(s.beasts.companions.slice(0, 2)).toEqual([101, null]);
    expect(s.treasures.attuned[0]).toBe(201);
    g.wearGearSet(1);
    expect(s.beasts.companions.slice(0, 2)).toEqual([102, null]);
    expect(s.treasures.attuned[0]).toBeNull();
    // A beast released since is named as missing, and its slot is left empty.
    s.beasts.owned = s.beasts.owned.filter((b) => b.uid !== 101);
    g.wearGearSet(0);
    expect(s.beasts.companions[0]).toBeNull();
    expect(s.log.at(-1)?.text).toMatch(/a beast you released/);
  });

  it(`holds at most ${GEAR_SETS_MAX}`, () => {
    const g = game();
    for (let i = 0; i < GEAR_SETS_MAX + 2; i++) g.saveGearSet(g.state.gearSets.length, `S${i}`);
    expect(g.state.gearSets).toHaveLength(GEAR_SETS_MAX);
  });
});

describe('goals', () => {
  it('counts every grade toward the goal, changes a goal rather than doubling it, and holds a few', () => {
    const g = game();
    const s = g.state;
    g.addGoal('spirit_grass', 50);
    g.addGoal('spirit_grass', 80);
    expect(s.goals).toEqual([{ itemId: 'spirit_grass', qty: 80 }]);
    s.bank.spirit_grass = 30;
    expect(goalHave(s, 'spirit_grass')).toBe(30);
    const graded = ITEM_LIST.find((i) => i.baseId)!;
    s.bank[graded.id] = 4;
    s.bank[graded.baseId!] = 3;
    expect(goalHave(s, graded.baseId!)).toBe(7);
    expect(goalHave(s, graded.id)).toBe(4);
    for (const id of ['dew_lotus', 'bloodvine', 'flame_lily', 'frost_orchid']) g.addGoal(id, 5);
    expect(s.goals).toHaveLength(GOALS_MAX);
    g.removeGoal(0);
    expect(s.goals.some((x) => x.itemId === 'spirit_grass')).toBe(false);
  });
});

describe('a save from before sets held beasts and treasures', () => {
  it('keeps its sets, which leave beasts and treasures as they are', () => {
    const g = game();
    g.saveGearSet(0, 'Old');
    const raw = JSON.parse(JSON.stringify(g.state));
    raw.version = 65;
    delete raw.gearSets[0].beasts;
    delete raw.gearSets[0].treasures;
    const up = upgradeRaw(raw);
    expect(up.gearSets[0]).toMatchObject({ name: 'Old', beasts: null, treasures: null });
  });
});

describe('a save from before sets and goals', () => {
  it('gains empty lists and keeps everything else', () => {
    const g = game();
    const raw = JSON.parse(JSON.stringify(g.state));
    raw.version = 63;
    delete raw.gearSets;
    delete raw.goals;
    const up = upgradeRaw(raw);
    expect(up.gearSets).toEqual([]);
    expect(up.goals).toEqual([]);
    expect(up.player.name).toBe('T');
  });
});

describe('a set of only what you want (flawzz, Haru)', () => {
  it('keeps the title and changes only the parts it is set to', () => {
    const g = game();
    const s = g.state;
    const titleId = TITLES[0].id;
    s.legacy.achievements[titleId] = 1;
    s.bank.iron_sword = 1;
    g.equip('iron_sword');
    g.setTitle(titleId);
    // A set that changes only the title.
    g.saveGearSet(0, 'Titled', { gear: false, belt: false, beasts: false, treasures: false, title: true, friends: false });
    g.setTitle(null);
    g.unequip('weapon');
    g.wearGearSet(0);
    expect(s.player.title).toBe(titleId);
    expect(s.equipment.weapon).toBeNull();
    // Turn its gear on, and it changes that too.
    g.setGearSetPart(0, 'gear', true);
    g.wearGearSet(0);
    expect(s.equipment.weapon).toBe('iron_sword');
  });

  it('carries a set kept before, unchanged in what it did', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.gearSets = [{ name: 'Old', path: 'jian', gear: { weapon: null, robe: null, treasure: null }, belt: [null, null, null, null], beasts: null, treasures: null }];
    raw.version = 88;
    const set = upgradeRaw(raw).gearSets[0];
    expect(set.parts).toEqual({ gear: true, belt: true, beasts: false, treasures: false, title: false, friends: false });
    expect(set.title).toBeNull();
    expect(set.friends).toEqual([]);
  });
});

describe('favourites (roadmap stage 40, Haru)', () => {
  it('marks and unmarks, and puts favourites first without reordering the rest', () => {
    const g = game();
    const s = g.state;
    expect(toggleFavourite(s, 'item:iron_sword')).toBe(true);
    expect(isFavourite(s, 'item:iron_sword')).toBe(true);
    const list = ['spirit_grass', 'iron_sword', 'wooden_sword', 'iron_ore'];
    expect(favouritesFirst(s, list, (id) => `item:${id}`)).toEqual(['iron_sword', 'spirit_grass', 'wooden_sword', 'iron_ore']);
    expect(toggleFavourite(s, 'item:iron_sword')).toBe(false);
    expect(favouritesFirst(s, list, (id) => `item:${id}`)).toEqual(list);
  });

  it('an item is starred in every grade of it: the star sits on its plain id (audit finding AD-0069)', () => {
    const s = game().state;
    const graded = ITEM_LIST.find((i) => i.baseId && i.baseId !== i.id)!;
    const other = ITEM_LIST.find((i) => !i.baseId && i.id !== graded.baseId)!;
    expect(isStarredItem(s, graded.id)).toBe(false);
    toggleFavourite(s, `item:${graded.baseId}`);
    expect(isStarredItem(s, graded.id)).toBe(true);
    expect(isStarredItem(s, graded.baseId!)).toBe(true);
    expect(isStarredItem(s, other.id)).toBe(false);
  });

  it('an older save starts with none', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.version = 110;
    delete raw.favourites;
    expect(upgradeRaw(raw).favourites).toEqual([]);
  });
});

describe('Dao abilities in a set restore the whole component', () => {
  function daoGame(realm = 9): Game {
    const g = game();
    g.state.player.realm = realm;
    for (const id of ['time', 'beastTaming', 'fire', 'water'] as const) g.state.daos[id].level = 6;
    g.invalidate();
    return g;
  }
  const only = { daos: true } as never;

  it('an explicitly empty preset clears a slot filled since; an old set with no Dao field leaves it', () => {
    const g = daoGame();
    g.saveGearSet(0, 'Bare', only);
    g.state.gearSets[0].daos = { combat: [], utility: [] };
    g.setDaoAbility('utility', 0, 'time');
    expect(g.state.legacy.daoBuild.utility[0]).toBe('time');
    g.wearGearSet(0);
    expect(g.state.legacy.daoBuild.utility.filter(Boolean)).toEqual([]);
    expect(gearSetWorn(g.state, 0)).toBe(true);
    g.setDaoAbility('utility', 0, 'time');
    delete g.state.gearSets[0].daos;
    g.wearGearSet(0);
    expect(g.state.legacy.daoBuild.utility[0]).toBe('time');
  });

  it('a shorter preset, and a slot opened since, are emptied', () => {
    const g = daoGame();
    g.setDaoAbility('combat', 0, 'fire');
    g.saveGearSet(0, 'One', only);
    g.state.gearSets[0].daos = { combat: ['fire'], utility: [] };
    g.setDaoAbility('combat', 1, 'water');
    g.setDaoAbility('utility', 1, 'beastTaming');
    g.wearGearSet(0);
    expect(g.state.legacy.daoBuild.combat.slice(0, 2)).toEqual(['fire', null]);
    expect(g.state.legacy.daoBuild.utility.filter(Boolean)).toEqual([]);
    expect(gearSetWorn(g.state, 0)).toBe(true);
  });

  it('a Dao in a slot your realm does not hold yet is skipped, named, and the set still shows as worn', () => {
    const g = daoGame();
    const held = abilitySlotCount(g.state);
    g.saveGearSet(0, 'Ahead', only);
    const combat: (DaoId | null)[] = Array(held + 1).fill(null);
    combat[0] = 'fire';
    combat[held] = 'water';
    g.state.gearSets[0].daos = { combat, utility: [] };
    expect(setMissing(g.state, g.state.gearSets[0])).toContain('Dao of Water (no slot for it yet)');
    g.wearGearSet(0);
    expect(g.state.legacy.daoBuild.combat[0]).toBe('fire');
    expect(gearSetWorn(g.state, 0)).toBe(true);
  });

  it('Put back returns the abilities you had, empty slots included', () => {
    const g = daoGame();
    g.setDaoAbility('utility', 0, 'time');
    g.saveGearSet(0, 'Bare', only);
    g.state.gearSets[0].daos = { combat: [], utility: [] };
    g.wearGearSetFor(0);
    expect(g.state.legacy.daoBuild.utility.filter(Boolean)).toEqual([]);
    g.putBackGear();
    expect(g.state.legacy.daoBuild.utility[0]).toBe('time');
  });
});

// Guildhart (2026-12-03): the beast page in your own order, starred beasts still first.
describe('your beasts in your own order', () => {
  it('move a beast earlier or later past its own mark, kept in the save', () => {
    const g = game();
    const s = g.state;
    const b = (uid: number) => ({ uid, species: 'cloudFox', xp: 0, bound: 0 });
    s.beasts.owned = [b(1), b(2), b(3), b(4)];
    toggleFavourite(s, 'beast:3');
    const shown = () => favouritesFirst(s, s.beasts.owned, (x) => `beast:${x.uid}`).map((x) => x.uid);
    expect(shown()).toEqual([3, 1, 2, 4]);
    g.moveBeast(4, -1);
    expect(shown()).toEqual([3, 1, 4, 2]);
    // The starred one leads its own group: it cannot move past the unstarred, nor they past it.
    expect(canMoveBeast(s, 3, 1)).toBe(false);
    expect(canMoveBeast(s, 1, -1)).toBe(false);
    g.moveBeast(1, -1);
    expect(shown()).toEqual([3, 1, 4, 2]);
    g.moveBeast(1, 1);
    expect(shown()).toEqual([3, 4, 1, 2]);
    expect(upgradeRaw(JSON.parse(JSON.stringify(s))).beasts.owned.map((x) => x.uid)).toEqual([4, 1, 3, 2]);
  });
});

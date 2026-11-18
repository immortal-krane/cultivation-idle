import { describe, expect, it } from 'vitest';
import {
  discipleCap,
  discipleRealmCap,
  DISCIPLE_LAG, DISCIPLE_MAX_REALM,
  FOUND_COST,
  groundsCost,
  hallCap,
  hallUpgradeCost,
  HALLS,
  MAX_GROUNDS,
  MAX_HALL_LEVEL,
  SECT_BANDS,
  sectBand,
  type Duty,
} from '../data/ownSect';
import { ACHIEVEMENTS } from '../data/achievements';
import { ITEMS } from '../data/items';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type DiscipleState } from './state';
import { hallUpgradeBlocker, sectGroundsBlocker, sectRealm, tickOwnSect } from './systems/ownSect';

// My Sect (2026-10-19): the grounds can be expanded, disciples keep up with you, and three new halls
// make things when disciples work them.

function newGame(seed = 7): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

function disciple(uid: number, over: Partial<DiscipleState> = {}): DiscipleState {
  return {
    uid,
    name: `Disciple ${uid}`,
    gender: 'female',
    grade: 'human',
    realm: 2,
    progress: 0,
    loyalty: 60,
    duty: 'gathering',
    joinedAt: 0,
    trait: 'quiet',
    story: [],
    away: null,
    bond: null,
    ...over,
  };
}

function sect(disciples: DiscipleState[], realm = 4): Game {
  const game = newGame();
  game.state.player.realm = 4;
  game.state.spiritStones = FOUND_COST;
  game.foundOwnSect('Grounds Test', 'neutral', 'sword');
  game.state.player.realm = realm;
  const s = game.state.ownSect;
  s.halls = { discipleHall: 5 };
  s.disciples = disciples;
  s.nextDiscipleUid = disciples.length + 1;
  s.reputation = 0;
  game.state.time.worldSec = 100 * DAY_REAL_SEC + 10;
  s.incomeDay = 100;
  return game;
}

function live(game: Game, days: number): void {
  for (let i = 0; i < days; i++) {
    game.state.time.worldSec += DAY_REAL_SEC;
    tickOwnSect(game, 0);
  }
}

const pendingOf = (game: Game, ids: string[]) => ids.reduce((n, id) => n + (game.state.ownSect.pending.items[id] ?? 0), 0);

describe('the grounds', () => {
  it('each expansion costs more, priced by your realm, and stops at the edge of the mountain', () => {
    expect(groundsCost(1, 4)).toBeGreaterThan(groundsCost(0, 4));
    expect(groundsCost(0, 8)).toBeGreaterThan(groundsCost(0, 4) * 100);
    // A round price, never a long tail of digits.
    expect(String(groundsCost(3, 9))).toMatch(/^\d{3}0*$/);

    const game = sect([]);
    game.state.spiritStones = groundsCost(0, 4) - 1;
    expect(sectGroundsBlocker(game.state)).toBe('Not enough spirit stones.');
    expect(game.expandSectGrounds()).toBe(false);
    game.state.spiritStones = 1e15;
    for (let i = 0; i < MAX_GROUNDS; i++) expect(game.expandSectGrounds()).toBe(true);
    expect(game.state.ownSect.grounds).toBe(MAX_GROUNDS);
    expect(sectGroundsBlocker(game.state)).not.toBeNull();
    expect(game.expandSectGrounds()).toBe(false);
  });

  it('lets halls rise higher, at a price of your realm past the first five levels', () => {
    const game = sect([]);
    game.state.spiritStones = 1e15;
    game.state.ownSect.halls.treasureVault = MAX_HALL_LEVEL;
    expect(hallUpgradeBlocker(game.state, 'treasureVault')).toMatch(/Expand them/);
    game.expandSectGrounds();
    expect(hallCap(1)).toBe(MAX_HALL_LEVEL + 1);
    expect(hallUpgradeBlocker(game.state, 'treasureVault')).not.toMatch(/full height/);

    const vault = HALLS.find((h) => h.id === 'treasureVault')!;
    // The first five levels cost what they always did.
    expect(hallUpgradeCost(vault, 2, 12)).toBe(hallUpgradeCost(vault, 2));
    expect(hallUpgradeCost(vault, 5, 8) / hallUpgradeCost(vault, 5, 4)).toBeCloseTo(256, 3);
  });

  it('houses more disciples and lets them climb further, never past you', () => {
    expect(discipleCap(5, 2)).toBe(discipleCap(5) + 4);
    // A master two realms past the ceiling: the grounds are what hold the disciples back.
    expect(discipleRealmCap(0, DISCIPLE_MAX_REALM + DISCIPLE_LAG)).toBe(DISCIPLE_MAX_REALM);
    expect(discipleRealmCap(3, DISCIPLE_MAX_REALM + 5)).toBe(DISCIPLE_MAX_REALM + 3);
    // Past the grounds they follow their master DISCIPLE_LAG realms behind (roadmap stage 47).
    expect(discipleRealmCap(0, 12)).toBe(12 - DISCIPLE_LAG);
    expect(discipleRealmCap(5, DISCIPLE_MAX_REALM + 1)).toBe(DISCIPLE_MAX_REALM + 1);
  });

  it('a disciple at the old ceiling breaks through once the grounds allow it', () => {
    // The master only two realms past the ceiling, so the grounds and not the master hold them back.
    const game = sect([disciple(1, { realm: DISCIPLE_MAX_REALM, progress: 0.99, duty: 'cultivating' })], DISCIPLE_MAX_REALM + DISCIPLE_LAG);
    // A gate no raid breaks: this is about the grounds.
    game.state.ownSect.halls.guardianFormation = 99;
    live(game, 30);
    expect(game.state.ownSect.disciples[0].realm).toBe(DISCIPLE_MAX_REALM);
    game.state.spiritStones = 1e15;
    game.expandSectGrounds();
    game.state.ownSect.disciples[0].progress = 0.99;
    live(game, 120);
    expect(game.state.ownSect.disciples[0].realm).toBe(DISCIPLE_MAX_REALM + 1);
  });
});

describe('what the sect makes, by its band', () => {
  it('the band follows the strongest disciple, no higher than you', () => {
    const game = sect([disciple(1, { realm: 8 })], 5);
    expect(sectRealm(game.state)).toBe(5);
    expect(sectBand(sectRealm(game.state)).from).toBe(4);
    game.state.player.realm = 12;
    expect(sectBand(sectRealm(game.state)).from).toBe(7);
  });

  it('every band names real items', () => {
    for (const b of SECT_BANDS) {
      for (const id of [...b.herbs, ...b.ores, b.core, ...b.eggs, b.pill]) expect(ITEMS[id], id).toBeTruthy();
    }
  });

  const halls: [string, Duty, (b: (typeof SECT_BANDS)[number]) => string[]][] = [
    ['spiritField', 'tending', (b) => b.herbs],
    ['beastGarden', 'herding', (b) => [b.core]],
    ['forgeHall', 'smithing', (b) => b.ores],
  ];
  for (const [hall, duty, goods] of halls) {
    it(`the ${hall} makes its band's goods only when disciples work it`, () => {
      const workers = [1, 2, 3, 4, 5, 6, 7, 8].map((uid) => disciple(uid, { realm: 5, duty }));
      const idle = sect(workers.map((d) => ({ ...d })), 5);
      live(idle, 5);
      expect(pendingOf(idle, goods(sectBand(5)))).toBe(0);

      const built = sect(workers.map((d) => ({ ...d })), 5);
      built.state.ownSect.halls[hall] = 3;
      live(built, 20);
      expect(pendingOf(built, goods(sectBand(5)))).toBeGreaterThan(0);
      // Nothing of the lowest band once the sect has outgrown it.
      expect(pendingOf(built, goods(SECT_BANDS[0]))).toBe(0);

      const shirking = sect(workers.map((d) => ({ ...d, duty: 'guarding' as Duty })), 5);
      shirking.state.ownSect.halls[hall] = 3;
      live(shirking, 5);
      expect(pendingOf(shirking, goods(sectBand(5)))).toBe(0);
    });
  }

  it('the vault pays by the sect’s realm, and a young sect’s vault is unchanged', () => {
    const young = sect([disciple(1, { realm: 1 })], 1);
    young.state.ownSect.halls.treasureVault = 3;
    live(young, 1);
    expect(young.state.ownSect.pending.stones).toBe(Math.round(3 * 260 * 1.08));

    const grown = sect([disciple(1, { realm: 9 })], 9);
    grown.state.ownSect.halls.treasureVault = 3;
    live(grown, 1);
    expect(grown.state.ownSect.pending.stones).toBeGreaterThan(young.state.ownSect.pending.stones * 10);
  });
});

describe('The Mountain Complete', () => {
  it('still counts the first six halls to level five, whatever else is built', () => {
    const game = sect([]);
    const ach = ACHIEVEMENTS.find((a) => a.id === 'allHalls')!;
    for (const id of ['discipleHall', 'scripturePavilion', 'alchemyHall', 'treasureVault', 'guardianFormation', 'spiritVein']) {
      game.state.ownSect.halls[id] = 7;
    }
    game.state.ownSect.halls.spiritField = 0;
    const [have, goal] = ach.progress(game.state);
    expect(have).toBe(goal);
    expect(goal).toBe(30);
  });
});

describe('save migration to version 54', () => {
  it('a version 53 save has unexpanded grounds', () => {
    const game = sect([]);
    const raw = JSON.parse(serialize(game.state));
    delete raw.ownSect.grounds;
    raw.version = 53;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.ownSect.grounds).toBe(0);
  });
});

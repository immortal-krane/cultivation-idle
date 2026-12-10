import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_BY_ID, ACHIEVEMENTS, FOUND_RACES } from '../data/achievements';
import { BODY_TOP } from '../data/bodyRoad';
import { DAO_TRIALS } from '../data/daoTrials';
import { TREE_OF_AGES_STAGE, TREE_STAGES } from '../data/garden';
import { SOUL_RANKS } from '../data/soul';
import { HEAVENLY_COLLECTION, TREASURE_BY_ID } from '../data/treasures';
import { ARENA_REALM } from '../data/arena';
import { ROUTES } from '../data/routes';
import { Game } from './game';
import { createInitialState } from './state';
import { achievementProgress, checkAchievements } from './systems/achievements';
import { MONSTERS } from '../data/combat';
import { FISH } from '../data/fishing';
import { REACTIONS } from '../data/moments';
import { BOSS_NARROW_SHARE, killExperience } from './systems/combat';
import { tickExpeditions } from './systems/expeditions';
import { playerStats } from './stats';

// The achievement batch from the achievement audit (2026-12-05): seven deeds the game already
// records, each paid once, and each read from what a save already keeps, so an old save that did the
// deed is paid on its next check.

function game(realm = 4): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.player.realm = realm;
  checkAchievements(g, 1);
  return g;
}
const has = (g: Game, id: string) => g.state.legacy.achievements[id] !== undefined;

/** Pays the deed once: the imprints rise by its reward on the first check and not on the second. */
function paysOnce(g: Game, id: string) {
  const before = g.state.legacy.imprints;
  expect(checkAchievements(g, 2)).toContain(id);
  expect(g.state.legacy.imprints - before).toBeGreaterThanOrEqual(ACHIEVEMENT_BY_ID[id].imprints);
  const after = g.state.legacy.imprints;
  expect(checkAchievements(g, 3)).not.toContain(id);
  expect(g.state.legacy.imprints).toBe(after);
}

describe('the achievement batch', () => {
  it('Three Roads Walked: every Route finished, in any life', () => {
    const g = game();
    const done: Record<string, number> = {};
    g.state.legacy.routes = { found: ROUTES.map((r) => r.id), done, clues: {} };
    for (const r of ROUTES.slice(0, -1)) done[r.id] = 1;
    checkAchievements(g, 2);
    expect(has(g, 'threeRoads')).toBe(false);
    done[ROUTES.at(-1)!.id] = 3;
    paysOnce(g, 'threeRoads');
  });

  it('A Dao Made Whole: every idea of one Dao, not ideas spread over two', () => {
    const def = ACHIEVEMENT_BY_ID.daoWhole;
    const [, need] = def.progress(game().state);
    expect(def.needs?.realm).toBe(9);
    const g = game(9);
    g.state.legacy.daoIdeas = { fire: Array.from({ length: need - 1 }, (_, i) => i), water: Array.from({ length: need - 1 }, (_, i) => i) };
    checkAchievements(g, 2);
    expect(has(g, 'daoWhole')).toBe(false);
    g.state.legacy.daoIdeas.fire = Array.from({ length: need }, (_, i) => i);
    paysOnce(g, 'daoWhole');
  });

  it('Bells of the Gauntlet and Bring Them Home: a full Gauntlet, and a Ward won with the junior standing', () => {
    expect(ACHIEVEMENT_BY_ID.gauntletBells.needs?.realm).toBe(ARENA_REALM);
    expect(ACHIEVEMENT_BY_ID.wardHome.needs?.realm).toBe(ARENA_REALM);
    const g = game(ARENA_REALM);
    // Four bouts won is the best so far, not a full run.
    g.state.arena = { day: '', tried: [], best: 4, gauntlets: 0, wards: 0 };
    checkAchievements(g, 2);
    expect(has(g, 'gauntletBells') || has(g, 'wardHome')).toBe(false);
    g.state.arena.gauntlets = 1;
    paysOnce(g, 'gauntletBells');
    expect(has(g, 'wardHome')).toBe(false);
    g.state.arena.wards = 2;
    paysOnce(g, 'wardHome');
  });

  it('The First Masterpiece and A Second Shape: read from the counts the game already keeps', () => {
    const g = game();
    g.state.stats.masterpieces = 1;
    paysOnce(g, 'firstMasterpiece');
    g.state.stats.beastsEvolved = 1;
    paysOnce(g, 'beastEvolved');
  });

  it('Many Forms of Life: counts the races found in the world, and each real find moves it', () => {
    const g = game();
    const def = ACHIEVEMENT_BY_ID.manyForms;
    const start = achievementProgress(g.state, def);
    expect(start.target).toBe(FOUND_RACES.length);
    g.state.stats.beastsHatched = 10; // finds the Beastkin
    expect(achievementProgress(g.state, def).value).toBe(start.value + 1);
    g.state.stats.kill_brokenSwordPatriarch = 1; // finds the Stoneborn
    expect(achievementProgress(g.state, def).value).toBe(start.value + 2);
    expect(has(g, 'manyForms')).toBe(false);
  });

  it('an old save that already did the deeds is paid on its first check', () => {
    const g = new Game(createInitialState(5, 0), 'test');
    g.state.created = true;
    g.state.player.realm = 9;
    g.state.legacy.routes = { found: [], done: Object.fromEntries(ROUTES.map((r) => [r.id, 1])), clues: {} };
    g.state.arena = { day: '', tried: [], best: 5, gauntlets: 3, wards: 1 };
    g.state.stats.masterpieces = 4;
    g.state.stats.beastsEvolved = 2;
    const got = checkAchievements(g, 1);
    for (const id of ['threeRoads', 'gauntletBells', 'wardHome', 'firstMasterpiece', 'beastEvolved']) expect(got).toContain(id);
  });
});
describe('the rest of the audit', () => {
  it('pays each counted deed from the count the game already keeps, once', () => {
    const cases: [string, string][] = [
      ['seclusionServed', 'seclusionsServed'], ['pillStorm', 'pillStormsStood'], ['unionSeal', 'unionExamsPassed'],
      ['riverInPalm', 'spiritFishCaught'], ['terrorStilled', 'terrorsSlain'], ['townsThanks', 'requestsDone'],
      ['teahouseHeard', 'rumoursTrue'], ['ancientHand', 'gravesOpened'],
    ];
    const g = game();
    for (const [id, key] of cases) {
      expect(has(g, id), id).toBe(false);
      g.state.stats[key] = 1;
      paysOnce(g, id);
    }
  });

  it('reads the records the legacy keeps: a hidden recipe, an invention, the spirit tree, every Dao Trial', () => {
    const g = game();
    g.state.legacy.hiddenFound = ['hidden_toad_breath_pill'];
    paysOnce(g, 'blankNoLonger');
    g.state.legacy.inventions = ['a+b'];
    paysOnce(g, 'inventionOwn');
    // The Tree of Ages, which the deed still asks for now that the tree grows past it.
    const last = TREE_STAGES[TREE_OF_AGES_STAGE].growth;
    g.state.legacy.spiritTree = { growth: last - 1 };
    checkAchievements(g, 2);
    expect(has(g, 'sameBoughs')).toBe(false);
    g.state.legacy.spiritTree.growth = last;
    paysOnce(g, 'sameBoughs');
    g.state.legacy.daoTrials = DAO_TRIALS.slice(0, -1).map((t) => t.id);
    checkAchievements(g, 2);
    expect(ACHIEVEMENT_BY_ID.fourTrials.missing!(g.state)).toEqual([DAO_TRIALS.at(-1)!.name]);
    g.state.legacy.daoTrials.push(DAO_TRIALS.at(-1)!.id);
    paysOnce(g, 'fourTrials');
  });

  it('the last body realm, from this life or a past one, and the last soul rank', () => {
    const g = game();
    g.state.bodyRoad.realm = BODY_TOP - 1;
    checkAchievements(g, 2);
    expect(has(g, 'temperedRoad')).toBe(false);
    g.state.legacy.bodyRoad.highest = BODY_TOP;
    paysOnce(g, 'temperedRoad');
    g.state.soul.rank = SOUL_RANKS.at(-1)!.rank - 1;
    checkAchievements(g, 2);
    expect(has(g, 'wholeSelf')).toBe(false);
    g.state.soul.rank = SOUL_RANKS.at(-1)!.rank;
    paysOnce(g, 'wholeSelf');
  });

  it('a sworn kin and a first found race', () => {
    const g = game();
    g.state.circle.sworn = ['someone'];
    paysOnce(g, 'bondSworn');
    g.state.stats.beastsHatched = 10; // finds the Beastkin
    paysOnce(g, 'faceBeyondGate');
    expect(ACHIEVEMENT_BY_ID.manyForms.missing!(g.state)).not.toContain('Beastkin');
    expect(ACHIEVEMENT_BY_ID.manyForms.missing!(g.state).length).toBe(FOUND_RACES.length - achievementProgress(g.state, ACHIEVEMENT_BY_ID.manyForms).value);
  });

  it('the Heavenly Ranking: the twenty that can be found, and the first place, and what is still missing by name', () => {
    expect(ACHIEVEMENT_BY_ID.twentyFound.needs?.realm).toBe(2);
    expect(ACHIEVEMENT_BY_ID.firstBeneathHeaven.needs?.realm).toBe(2);
    const g = game(2);
    g.state.legacy.heavenlyTreasures = HEAVENLY_COLLECTION.slice(5);
    checkAchievements(g, 2);
    expect(has(g, 'twentyFound')).toBe(false);
    expect(ACHIEVEMENT_BY_ID.twentyFound.missing!(g.state)).toEqual([TREASURE_BY_ID[HEAVENLY_COLLECTION[4]].name]);
    g.state.legacy.heavenlyTreasures.push(HEAVENLY_COLLECTION[4]);
    paysOnce(g, 'twentyFound');
    expect(has(g, 'firstBeneathHeaven') || has(g, 'treasuresUnderHeaven')).toBe(false);
    g.state.legacy.heavenlyTreasures.push(HEAVENLY_COLLECTION[0]);
    paysOnce(g, 'firstBeneathHeaven');
    expect(ACHIEVEMENT_BY_ID.treasuresUnderHeaven.missing!(g.state)).toHaveLength(3);
  });

  it('every newer deed says what its count reaches over', () => {
    const newer = ['treasuresUnderHeaven', 'threeRoads', 'daoWhole', 'gauntletBells', 'wardHome', 'firstMasterpiece', 'beastEvolved', 'manyForms',
      'twentyFound', 'firstBeneathHeaven', 'temperedRoad', 'wholeSelf', 'seclusionServed', 'pillStorm', 'unionSeal', 'blankNoLonger', 'inventionOwn',
      'riverInPalm', 'sameBoughs', 'terrorStilled', 'townsThanks', 'teahouseHeard', 'bondSworn', 'faceBeyondGate', 'ancientHand', 'fourTrials'];
    for (const id of newer) expect(ACHIEVEMENT_BY_ID[id]?.counts, id).toBeDefined();
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
  });
});

describe('the waiting achievements of stage 69', () => {
  it('a boss won by a breath, ships home, every fish and every reaction each pay once', () => {
    const g = game();
    const boss = Object.values(MONSTERS).find((m) => m.boss)!;
    g.state.player.hp = 1;
    expect(1).toBeLessThanOrEqual(playerStats(g.state, g.mods()).maxHp * BOSS_NARROW_SHARE);
    killExperience(g, boss);
    paysOnce(g, 'oneBreath');

    g.state.legacy.expeditions = Array.from({ length: 10 }, () => ({ from: 'a', to: 'b', toRegion: 'Somewhere', fromStage: 0, depart: 0, back: 1 }));
    tickExpeditions(g, 2);
    paysOnce(g, 'outAndHome');

    // An old save's fish book counts, and so does the lifelong count after a rebirth emptied it.
    g.state.fishing = { book: { cast: FISH.slice(0, 3).map((f) => f.id) }, pond: null };
    for (const f of FISH.slice(3)) g.state.stats[`caught_${f.id}`] = 1;
    paysOnce(g, 'fishBook');

    g.state.fights.reactions = REACTIONS.slice(1).map((r) => r.id);
    expect(achievementProgress(g.state, ACHIEVEMENT_BY_ID.elementsTalk).value).toBe(REACTIONS.length - 1);
    expect(has(g, 'elementsTalk')).toBe(false);
    g.state.fights.reactions.push(REACTIONS[0].id);
    paysOnce(g, 'elementsTalk');
  });

  it('the new counters count at any realm and in any life, so the ranking ceiling counts them all', () => {
    for (const id of ['pastThePeak', 'leftBehind', 'beastCameBack', 'outAndHome', 'clashOfIdeas', 'elementsTalk', 'oneBreath', 'restraint', 'fishBook', 'twoBloods']) {
      expect(ACHIEVEMENT_BY_ID[id], id).toBeDefined();
      expect(ACHIEVEMENT_BY_ID[id].needs, id).toBeUndefined();
    }
  });
});

// Heavenly Demon (a player's suggestion, 2026-12-10): a Demon at Nascent Soul or higher, karma −60 or lower.
describe('Heavenly Demon', () => {
  it('is earned by a Demon at Nascent Soul with karma −60, not by another race or a lighter heart', () => {
    const def = ACHIEVEMENT_BY_ID.heavenlyDemon;
    expect(def).toMatchObject({ title: 'Heavenly Demon', needs: { realm: 4 } });
    const g = game(3);
    g.state.player.race = 'demon';
    g.state.player.karma = -100;
    checkAchievements(g, 2);
    expect(has(g, 'heavenlyDemon')).toBe(false); // below Nascent Soul
    g.state.player.realm = 4;
    g.state.player.karma = -59;
    checkAchievements(g, 2);
    expect(has(g, 'heavenlyDemon')).toBe(false); // not deep enough
    g.state.player.race = 'human';
    g.state.player.karma = -60;
    checkAchievements(g, 2);
    expect(has(g, 'heavenlyDemon')).toBe(false); // not a Demon
    g.state.player.race = 'demon';
    paysOnce(g, 'heavenlyDemon');
  });
});

import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { beastKillsKey } from '../data/beasts';
import { MONSTERS } from '../data/combat';
import { VOW_FROM_LIFE } from '../data/legacy';
import { REGION_MAP } from '../data/map';
import { NASCENT_RECIPE_BY_ELEMENT } from '../data/treasures';
import { Game } from './game';
import { createInitialState } from './state';
import { checkAchievements } from './systems/achievements';
import { activeCompanions, onCompanionKill } from './systems/beasts';
import type { BeastInstance } from './state';
import { endLife } from './systems/legacy';
import { applyHandsKept } from './systems/memory';
import { refineNascent } from './systems/treasures';
import { xpForLevel } from './xp';
import { NAMED_ROOTS } from '../data/namedRoots';
import { DUNGEONS, dungeonPathKey } from '../data/dungeons';
import { worldsLit } from './systems/worlds';
import { slotCount } from './systems/treasures';
import { TREASURES } from '../data/treasures';
import { TUNE_SLOTS } from '../data/achievements';
import { ROOMS } from '../data/abode';
import { CROPS } from '../data/farming';
import { DAYS_PER_MONTH, DAY_REAL_SEC } from '../data/time';
import { achievementSetRule, setRuleLine } from './systems/setRule';
import { calendar } from './systems/time';
import { growthTarget, harvest } from './systems/farming';

// The last eight of the achievement audit's waiting list (2026-12-10): each counted from the moment
// the game sees it happen, kept over every life.

function game(realm = 4): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.player.realm = realm;
  checkAchievements(g, 1);
  return g;
}
const beast = (uid: number): BeastInstance => ({ uid, species: 'cloudFox', xp: 0, bound: 0 });
const has = (g: Game, id: string) => g.state.legacy.achievements[id] !== undefined;

describe('the last audit achievements', () => {
  it('Made from Mortal Hands: refining a Nascent Treasure counts it', () => {
    const g = game();
    const [element, recipe] = Object.entries(NASCENT_RECIPE_BY_ELEMENT)[0];
    g.state.skills.alchemy.xp = xpForLevel(recipe.skillLevel);
    g.state.skills.forging.xp = xpForLevel(recipe.skillLevel);
    g.state.spiritStones = recipe.stones;
    for (const i of recipe.inputs) g.state.bank[i.itemId] = i.qty;
    expect(refineNascent(g, element as never)).toBe(true);
    expect(checkAchievements(g, 2)).toContain('madeByHand');
  });

  it('Harder by Choice: only a Hunted Life vow kept to the end counts, from the fifth life', () => {
    expect(ACHIEVEMENT_BY_ID.harderByChoice.needs?.lives).toBe(VOW_FROM_LIFE);
    const kept = game(5);
    kept.state.legacy.highestRealm = 5;
    kept.state.legacy.vow = 'huntedLife';
    endLife(kept, 'voluntary');
    expect(kept.state.stats.huntedVowsKept).toBe(1);

    const short = game(3);
    short.state.legacy.highestRealm = 5;
    short.state.legacy.vow = 'huntedLife';
    endLife(short, 'voluntary');
    expect(short.state.stats.huntedVowsKept ?? 0).toBe(0);
  });

  it('Hands Still Remember: a kept craft that starts the new life ahead counts it', () => {
    expect(ACHIEVEMENT_BY_ID.handsRemember.needs?.lives).toBe(2);
    const old = createInitialState(5, 0);
    old.skills.alchemy.xp = xpForLevel(40);
    old.legacy.handsKept = ['alchemy'];
    const next = createInitialState(6, 0);
    applyHandsKept(old, next);
    expect(next.stats.handsCarried).toBe(1);
    expect(next.skills.alchemy.xp).toBe(xpForLevel(20));
  });

  it('the fight deeds pay at fifty finishers, fifty broken blows and a hundred combos', () => {
    const g = game();
    g.state.stats.openedFinishers = 49;
    g.state.stats.blowsBroken = 49;
    g.state.stats.combosLanded = 99;
    checkAchievements(g, 2);
    expect(['wordOfWard', 'rightCounter', 'duetOfBlades'].some((id) => has(g, id))).toBe(false);
    g.state.stats.openedFinishers = 50;
    g.state.stats.blowsBroken = 50;
    g.state.stats.combosLanded = 100;
    const got = checkAchievements(g, 3);
    expect(got).toEqual(expect.arrayContaining(['wordOfWard', 'rightCounter', 'duetOfBlades']));
  });

  it('A Worthy Companion: one owned beast must reach the count alone', () => {
    const g = game();
    g.state.beasts.owned = [beast(7)];
    const def = ACHIEVEMENT_BY_ID.worthyCompanion;
    const [, need] = def.progress(g.state);
    g.state.stats[beastKillsKey(7)] = need - 1;
    g.state.stats[beastKillsKey(99)] = need; // a beast no longer yours
    expect(def.progress(g.state)[0]).toBe(need - 1);
    expect(checkAchievements(g, 2)).not.toContain('worthyCompanion');
    g.state.stats[beastKillsKey(7)] = need;
    expect(checkAchievements(g, 3)).toContain('worthyCompanion');
  });

  it('A Worthy Companion: a kill with a beast at your side is counted for that beast', () => {
    const g = game();
    g.state.abode.rooms.beastPen = 5;
    g.state.beasts.owned = [beast(3), beast(4)];
    g.state.beasts.companions = [3, null, null, null];
    expect(activeCompanions(g.state).map((b) => b.uid)).toEqual([3]);
    onCompanionKill(g, Object.values(MONSTERS)[0]);
    expect(g.state.stats[beastKillsKey(3)]).toBe(1);
    expect(g.state.stats[beastKillsKey(4)] ?? 0).toBe(0);
  });

  it('Every Shore: regions set foot in over every life, all of the map', () => {
    const def = ACHIEVEMENT_BY_ID.everyShore;
    expect(def.needs?.realm).toBe(Math.max(...REGION_MAP.map((r) => r.realmReq)));
    const g = game();
    const ids = REGION_MAP.map((r) => r.id);
    g.state.map.visited = ids.slice(0, 3);
    g.state.legacy.marks = { ...(g.state.legacy.marks ?? {}), regions: ids.slice(3, -1) };
    checkAchievements(g, 2);
    expect(has(g, 'everyShore')).toBe(false);
    expect(def.missing?.(g.state)).toHaveLength(1);
    g.state.legacy.marks.regions!.push(ids.at(-1)!);
    expect(checkAchievements(g, 3)).toContain('everyShore');
  });
});

describe('the audit waiting list, recommended rules', () => {
  it('the named roots: the first found, the Chaos Root, then all of them', () => {
    const g = game();
    g.state.legacy.rootsFound = ['magma'];
    const got = checkAchievements(g, 2);
    expect(got).toContain('rootReborn');
    expect(got).not.toContain('fiveToOne');
    g.state.legacy.rootsFound.push('chaos');
    expect(checkAchievements(g, 3)).toContain('fiveToOne');
    expect(ACHIEVEMENT_BY_ID.atlasOfRoots.missing?.(g.state)).toHaveLength(NAMED_ROOTS.length - 2);
    g.state.legacy.rootsFound = NAMED_ROOTS.map((r) => r.id);
    expect(checkAchievements(g, 4)).toContain('atlasOfRoots');
  });

  it('A Form of Your Own: a changed form held now, or one counted in an earlier life', () => {
    const now = game();
    now.state.player.learnedTechniques.push('form:x');
    expect(checkAchievements(now, 2)).toContain('formOwn');
    const before = game();
    before.state.stats.formsLearned = 1;
    expect(checkAchievements(before, 2)).toContain('formOwn');
  });

  it('Lamps in the Firmament reads the worlds of the game\'s own Daos lit', () => {
    const g = game();
    expect(ACHIEVEMENT_BY_ID.lampsFirmament.progress(g.state)[0]).toBe(worldsLit(g.state).main);
  });

  it('Three Roads, One Life: Nascent Soul, Bone Forging and Awakened Soul in the same life', () => {
    const g = game(4);
    g.state.bodyRoad = { ...g.state.bodyRoad, realm: 4 } as typeof g.state.bodyRoad;
    g.state.soul = { ...g.state.soul, rank: 3 } as typeof g.state.soul;
    expect(checkAchievements(g, 2)).not.toContain('threeRoadsOneLife');
    g.state.soul.rank = 4;
    expect(checkAchievements(g, 3)).toContain('threeRoadsOneLife');
  });

  it('Three Ways to Get There: three paths on one dungeon, not spread over two', () => {
    const g = game();
    const [a, b] = DUNGEONS;
    g.state.stats[dungeonPathKey(a.id, 'jian')] = 4;
    g.state.stats[dungeonPathKey(a.id, 'dao')] = 1;
    g.state.stats[dungeonPathKey(b.id, 'gun')] = 2;
    expect(checkAchievements(g, 2)).not.toContain('threeWays');
    g.state.stats[dungeonPathKey(a.id, 'gun')] = 1;
    expect(checkAchievements(g, 3)).toContain('threeWays');
  });
});

describe('the Inner World and attunement deeds', () => {
  it('Ground to Stand On and A Universe of One\'s Own: a world grown to Habitable, then to Sanctuary', () => {
    const g = game();
    g.state.legacy.worlds = { fire: { stage: 1, progressSec: 0, paid: false } as never };
    checkAchievements(g, 2);
    expect(has(g, 'groundToStand')).toBe(false);
    g.state.legacy.worlds.fire.stage = 2;
    const got = checkAchievements(g, 3);
    expect(got).toContain('groundToStand');
    expect(got).not.toContain('universeOwn');
    g.state.legacy.worlds.fire.stage = 4;
    expect(checkAchievements(g, 4)).toContain('universeOwn');
  });

  it('Treasures in Tune: every attunement place filled with one element, at least three', () => {
    const g = game(4);
    let realm = 4;
    while (slotCount(g.state) < TUNE_SLOTS && realm < 40) g.state.player.realm = ++realm;
    const slots = g.state.treasures.attuned.length;
    const places = slotCount(g.state);
    expect(places).toBeGreaterThanOrEqual(TUNE_SLOTS);
    const byElement = new Map<string, string[]>();
    for (const d of TREASURES) byElement.set(d.element, [...(byElement.get(d.element) ?? []), d.id]);
    const [element, ids] = [...byElement.entries()].find(([, list]) => list.length >= places)!;
    const other = TREASURES.find((d) => d.element !== element)!;
    const give = (defIds: string[]) => {
      g.state.treasures.owned = defIds.map((defId, i) => ({ uid: i + 1, defId, subdued: true, devourPoints: 0 }) as never);
      // The places stay as many as the game gives; an empty one is null.
      g.state.treasures.attuned = Array.from({ length: slots }, (_, i) => (i < defIds.length ? i + 1 : null));
    };
    give([...ids.slice(0, places - 1), other.id]);
    checkAchievements(g, 2);
    expect(has(g, 'treasuresInTune')).toBe(false);
    give(ids.slice(0, places - 1));
    checkAchievements(g, 3);
    expect(has(g, 'treasuresInTune')).toBe(false);
    give(ids.slice(0, places));
    expect(checkAchievements(g, 4)).toContain('treasuresInTune');
  });
});

describe('the deed, the wards and the estate', () => {
  it('A Worthy Deed and Heaven Came Prepared read their counts', () => {
    const g = game();
    g.state.stats.deedBreakthroughs = 4;
    checkAchievements(g, 2);
    expect(has(g, 'worthyDeed')).toBe(false);
    g.state.stats.deedBreakthroughs = 5;
    g.state.stats.wardedStorms = 1;
    expect(checkAchievements(g, 3)).toEqual(expect.arrayContaining(['worthyDeed', 'heavenPrepared']));
  });

  it("Craftsman's Estate: the four crafting rooms at their top level", () => {
    const g = game();
    const crafting = ROOMS.filter((r) => ['alchemyRoom', 'forge', 'herbGarden', 'puppetWorkshop'].includes(r.id));
    for (const r of crafting) g.state.abode.rooms[r.id] = r.maxLevel;
    g.state.abode.rooms.forge = crafting.find((r) => r.id === 'forge')!.maxLevel - 1;
    checkAchievements(g, 2);
    expect(has(g, 'craftsmansEstate')).toBe(false);
    expect(ACHIEVEMENT_BY_ID.craftsmansEstate.missing?.(g.state)).toEqual(['Forge']);
    g.state.abode.rooms.forge += 1;
    expect(checkAchievements(g, 3)).toContain('craftsmansEstate');
  });
});

describe('The Ring of Four Seasons', () => {
  const ripen = (g: Game) => { g.state.farming.plots[0] = { crop: CROPS[0].id, growthSec: growthTarget(CROPS[0]), fertilized: false }; };
  const season = (g: Game, n: number) => { g.state.time.worldSec = (n * 3 + 1) * DAYS_PER_MONTH * DAY_REAL_SEC; };

  it('asks for a harvest by hand in every season, and one a field brings in itself does not count', () => {
    const g = game();
    // The farm's own harvest (tickFarming) is the system's, not yours.
    season(g, 0);
    ripen(g);
    expect(harvest(g, 0)).toBe(true);
    expect(ACHIEVEMENT_BY_ID.ringOfSeasons.missing?.(g.state)).toEqual(['Spring', 'Summer', 'Autumn', 'Winter']);
    // A hand on an unripe field brings nothing in.
    g.harvest(0);
    expect(ACHIEVEMENT_BY_ID.ringOfSeasons.missing?.(g.state)).toHaveLength(4);
    const seen: string[] = [];
    for (let n = 0; n < 4; n++) {
      season(g, n);
      seen.push(calendar(g.state).season);
      checkAchievements(g, 2 + n);
      expect(has(g, 'ringOfSeasons')).toBe(false);
      ripen(g);
      g.harvest(0);
    }
    expect(new Set(seen).size).toBe(4);
    checkAchievements(g, 9);
    expect(has(g, 'ringOfSeasons')).toBe(true);
    expect(achievementSetRule(g.state, 'ringOfSeasons')?.hold).toBe('everLives');
    expect(setRuleLine(g.state, 'ringOfSeasons', 4, 4)).toMatch(/^Out of the 4 seasons\. /);
  });
});

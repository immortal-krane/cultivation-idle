import { NOW_PASSIVE } from '../data/carry';
import { describe, expect, it } from 'vitest';
import { BEAST_SPECIES } from '../data/beasts';
import { realmLords } from '../data/combat';
import { COMPANIONS, ETERNAL_VOW_LEVEL } from '../data/companions';
import { ALL_DAO_ORDER, daoOpen, type DaoId } from '../data/daos';
import { LOST_RECIPES } from '../data/roads';
import { HEAVENLY_COLLECTION } from '../data/treasures';
import { UNIVERSE_REALM, SECOND_UNIVERSE_REALM, UNIVERSES } from '../data/universe';
import { newSimGame, SIM_ROOT } from './balance/sim';
import type { Game } from './game';
import { serialize, upgradeRaw } from './save';
import type { GameState, PersonalDiscipleState } from './state';
import { checkAchievements } from './systems/achievements';
import { chooseKeptBeast, tickBeasts, WAITED_PURITY } from './systems/beasts';
import { CARRY_PERKS, carryChoose } from './systems/carry';
import { noteLostRecipe } from './systems/carryRecords';
import { killExperience } from './systems/combat';
import { bondForLevel } from './systems/companions';
import { gainInsight } from './systems/dao';
import { endLife, rebirthLedger } from './systems/legacy';
import { lordBeatenThisLife, lordsAsked } from './systems/lordNod';
import { awakenDaos, handsKeptLevel, keepHands } from './systems/memory';
import { findNamedRoot } from './systems/namedRoots';
import { legacyRoutes, routeModifierSources } from './systems/routes';
import { grantTreasure, recordHeavenlyTreasure } from './systems/treasures';
import { beginBlocker, chooseShape, epochReady, shaping, tickUniverse } from './systems/universe';
import { levelFromXp, MAX_LEVEL, xpForLevel } from './xp';

// Idle audit, Phase 4 (docs/IDLE-AUDIT-PLAN.md): what survives a rebirth. One life holding a bit of
// everything, turned once by choice and once by old age, and each row of the plan's table checked.

const REALM = 20;
const lord = realmLords(REALM)[0];
const recipe = LOST_RECIPES[0];
const treasure = HEAVENLY_COLLECTION[0];
const [partner, friend] = COMPANIONS.filter((c) => c.kind === 'wanderer');
const [keptKind, otherKind] = BEAST_SPECIES;
const disciple: PersonalDiscipleState = { uid: 7, name: 'Lin Shu', gender: 'female', grade: 'earth', realm: 1, progress: 0, taughtCount: 0, takenAt: 0, background: 'ashVillage', closeness: 70, read: 0, choice: null, timeDate: null };
const OTHER_PERKS = ['rememberedManuals', 'rememberedTechniques', 'soulBoundAbode', 'beastThatWaits', 'skillRetention'];

/** A life at realm 20 holding items, skills, a queued craft, a finished Route, a companion, a chosen beast, two universes and all six carried perks. */
function buildLife(): Game {
  const g = newSimGame(7);
  const s = g.state;
  s.player.realm = REALM;
  s.legacy.highestRealm = REALM;
  for (const id of [...CARRY_PERKS, ...NOW_PASSIVE, ...OTHER_PERKS]) s.legacy.perks[id] = 1;
  g.invalidate();

  // Items and stones.
  s.bank.spirit_herb = 40;
  s.spiritStones = 5000;
  // Skills: alchemy kept in hand, cuisine left to Muscle Memory.
  s.skills.alchemy.xp = xpForLevel(40);
  s.skills.cuisine.xp = xpForLevel(30);
  expect(keepHands(s, 'alchemy', true)).toBe(true);
  // A queued craft.
  s.activityQueue = [{ kind: 'craft', actionId: recipe.id, qty: 5, made: 1 }];
  // A lost recipe found, and a batch of it made (the Master's Margin).
  s.roads.recipes.push(recipe.id);
  noteLostRecipe(s, recipe.id);
  // A Route finished in this life, the first time ever.
  s.routes = { nineTurnCore: { status: 'done', trial: 3, step: 0 } };
  const lr = legacyRoutes(s);
  lr.found.push('nineTurnCore');
  lr.done.nineTurnCore = s.legacy.lives;
  // Daos: some understanding, earned in this life (the Unfinished Verse).
  const dao = ALL_DAO_ORDER.find((id) => daoOpen(REALM, id) && daoOpen(0, id))!;
  s.daos[dao].level = 3;
  gainInsight(g, dao, 30);
  // A Dao companion at bond 10 (Eternal Vow) and a friend met.
  s.companions.met = [partner.id, friend.id];
  s.companions.partner = partner.id;
  s.companions.bond = bondForLevel(ETERNAL_VOW_LEVEL);
  s.companions.affinity = { [partner.id]: 100, [friend.id]: 60 };
  // How the player likes to play (owner's call, 2026-12-06: kept but for gear sets).
  s.junk = ['copper_ore'];
  s.locked = ['spirit_grass'];
  s.standing = { 'beggar:alms': 'give' };
  s.routines = [{ name: 'Mornings', jobs: [] }];
  s.restock = [{ itemId: 'spirit_grass', below: 5, to: 20 }];
  s.goals = [{ itemId: 'spirit_grass', qty: 50 }];
  s.autoBuffs = ['qi_pill'];
  s.gearSets = [{ name: 'Hunt' } as unknown as (typeof s.gearSets)[number]];
  // Two beasts, one chosen to wait (The Beast That Waits); an egg an earlier life sent, not yet hatched.
  s.beasts.owned = [
    { uid: 1, species: keptKind.id, xp: 9e5, bound: 2, purity: 95, form: 1 },
    { uid: 2, species: otherKind.id, xp: 1e4, bound: 0 },
  ];
  expect(chooseKeptBeast(g, 1)).toBe(true);
  // A disciple, kept by A Disciple Remembers, tending the garden.
  s.lineage.disciples = [{ ...disciple }];
  expect(carryChoose(g, { perk: 'discipleRemembers', value: { uid: 7, origin: 'abode', task: 'garden' } })).toBe(true);
  // The abode built up (Soul-Bound Abode keeps it).
  s.abode.rooms = { ...s.abode.rooms, meditation: 3, beastPen: 1 };
  // An unpaid kindness to carry.
  s.legacy.carry!.life.deeds = [{ key: 'deed1', deed: 'plague', who: 'a village', place: 'Willowmere' }];
  // A lord of this realm beaten (also the Familiar Opponent's boss).
  killExperience(g, lord);
  expect(lordBeatenThisLife(s)).toBe(true);
  // An epoch under way in the first universe, the second still waiting for its realm.
  const first = UNIVERSES.first.epochs[0];
  s.legacy.universe = { epoch: 0, shapes: [], begun: true, hours: first.hours / 2 };
  s.legacy.universe2 = { epoch: 0, shapes: [], begun: false, hours: 0 };
  // A named root found and woken; a Heavenly treasure found and held.
  findNamedRoot(g, 'void');
  s.rootLife.named = 'void';
  grantTreasure(g, treasure, 0);
  // Achievements, and a title worn.
  checkAchievements(g, 1);
  s.player.title = Object.keys(s.legacy.achievements)[0] ?? null;
  g.invalidate();
  return g;
}

/** Through the wheel the way the game does it, then saved and loaded, as a closed and reopened game would. */
function rebirth(cause: 'voluntary' | 'oldAge') {
  const g = buildLife();
  const ledger = rebirthLedger(g.state);
  endLife(g, cause);
  const ended: GameState = structuredClone(g.state);
  g.reincarnate();
  g.createCharacter({ name: 'Second', root: SIM_ROOT, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state = upgradeRaw(JSON.parse(serialize(g.state)));
  g.invalidate();
  return { g, s: g.state, ended, ledger };
}

const dupes = (xs: unknown[]) => xs.length - new Set(xs.map((x) => JSON.stringify(x))).size;

describe.each(['voluntary', 'oldAge'] as const)('what survives a rebirth (%s)', (cause) => {
  it('keeps achievements, titles, imprints, the Codex and Routes once, and the new life earns its own Route reward', () => {
    const { g, s, ended } = rebirth(cause);
    expect(s.legacy.lives).toBe(ended.legacy.lives + 1);
    expect(s.legacy.pastLives).toHaveLength(1);
    expect(s.legacy.achievements).toEqual(ended.legacy.achievements);
    expect(Object.keys(s.legacy.achievements).length).toBeGreaterThan(0);
    expect(s.player.title).toBe(ended.player.title);
    // Imprints were credited when the life ended, not again at birth; achievements held pay nothing twice.
    expect(s.legacy.imprints).toBe(ended.legacy.imprints);
    expect(s.legacy.totalImprints).toBe(ended.legacy.totalImprints);
    checkAchievements(g, 2);
    const again = Object.keys(s.legacy.achievements).filter((id) => !(id in ended.legacy.achievements));
    expect(again.every((id) => s.legacy.achievements[id] === 2)).toBe(true);
    // The Codex: everything seen stays seen.
    for (const [id, n] of Object.entries(ended.codex.items)) expect(s.codex.items[id]).toBeGreaterThanOrEqual(n);
    // Routes: found and first-finished kept; this life has none under way, so only the rebirth benefit.
    expect(s.legacy.routes!.found).toEqual(['nineTurnCore']);
    expect(s.legacy.routes!.done.nineTurnCore).toBe(0);
    expect(s.routes ?? {}).toEqual({});
    const sources = routeModifierSources(s).map((x) => x.source);
    expect(sources.some((x) => /a past life/.test(x))).toBe(true);
    expect(sources.some((x) => /finished/.test(x))).toBe(false);
  });

  it('keeps Daos understood, waking as the new realm holds them', () => {
    const { s, ended } = rebirth(cause);
    const dao = (Object.keys(ended.daos) as DaoId[]).find((id) => ended.daos[id].level === 3)!;
    expect(s.legacy.remembered.daos[dao]).toBe(3);
    // A new life is at realm 0: the Dao waits for the realm that can hold it, not lost.
    expect(s.daos[dao].level).toBeLessThan(3);
    s.player.realm = REALM;
    awakenDaos(s);
    expect(s.daos[dao].level).toBe(3);
  });

  it('brings skills back by their rules: Hands Kept at half, the rest by Muscle Memory', () => {
    const { s, ended } = rebirth(cause);
    expect(levelFromXp(s.skills.alchemy.xp, MAX_LEVEL)).toBe(handsKeptLevel(ended, 'alchemy'));
    expect(levelFromXp(s.skills.alchemy.xp, MAX_LEVEL)).toBe(20);
    expect(s.skills.cuisine.xp).toBe(0);
    expect(s.legacy.remembered.skills.cuisine).toBe(ended.skills.cuisine.xp);
    // Lost recipes are known again; the manual learned stays (Remembered Scriptures).
    expect(s.roads.recipes).toContain(recipe.id);
    expect(dupes(s.roads.recipes)).toBe(0);
    expect(s.player.learnedManuals).toEqual(expect.arrayContaining(ended.player.learnedManuals));
    expect(dupes(s.player.learnedManuals)).toBe(0);
    expect(s.player.learnedTechniques).toEqual(expect.arrayContaining(ended.player.learnedTechniques));
    // Items, stones and the queued craft belong to the life that ended.
    expect(s.bank.spirit_herb ?? 0).toBe(0);
    expect(s.activityQueue).toEqual([]);
    expect(s.action).toBeNull();
  });

  it('carries every carried perk', () => {
    const { s } = rebirth(cause);
    const active = s.legacy.carry!.active;
    // The perks made passive in the Legacy rework carry no record of their own: they read the marks.
    expect(Object.keys(active).sort()).toEqual(['imp', 'kindness', 'verse']);
    // Remembered Arts keeps the belts too, put back as the arts become usable (the Imprint rework's records).
    expect(active.imp!.belts).toBeDefined();
    expect(s.legacy.marks!.beaten).toContain(lord.id);
    expect(s.legacy.marks!.roster!.map((d) => d.name)).toContain('Lin Shu');
    // The Wall Remembers needs nothing carried: it reads the highest realm, which is kept.
    expect(s.legacy.highestRealm).toBe(REALM);
  });

  it('carries an epoch under way on, and a new one waits for its realm', () => {
    const { g, s, ended, ledger } = rebirth(cause);
    expect(ledger.running.some((x) => /underway/.test(x))).toBe(true);
    // Said apart from what is there on the first day (the Foundations audit, 8 Dec 2026).
    expect(ledger.keep.some((x) => /underway/.test(x))).toBe(false);
    expect(s.legacy.universe).toEqual(ended.legacy.universe);
    expect(shaping(s)).toBe(true);
    const was = s.legacy.universe.hours;
    tickUniverse(g, 3600);
    expect(s.legacy.universe.hours).toBeGreaterThan(was);
    // Whole: its shape is chosen in the new life, at any realm.
    s.legacy.universe.hours = UNIVERSES.first.epochs[0].hours;
    expect(epochReady(s)).toBe(true);
    expect(chooseShape(g, UNIVERSES.first.epochs[0].shapes[0].id)).toBe(true);
    // The next epoch, and the second universe, wait for the realm that begins them.
    expect(beginBlocker(s)).toMatch(/waits until you stand there again/);
    expect(beginBlocker(s, 'second')).toMatch(/waits until you stand there again/);
    expect(UNIVERSE_REALM).toBeLessThan(SECOND_UNIVERSE_REALM);
  });

  it('resets companions, beasts, disciples and home but for each exception, and keeps a returned beast apart', () => {
    const { g, s, ended } = rebirth(cause);
    // Eternal Vow: the partner seeks you out again, warm. Nobody else is a companion.
    expect(s.companions.partner).toBeNull();
    expect(s.companions.affinity).toEqual({ [partner.id]: expect.any(Number) });
    // Only the partner is remembered; a friend is met again (owner's call, 2026-12-06).
    expect(s.companions.met).toEqual([partner.id]);
    // Beasts: none of the last life's; the chosen one waits to come home, its kind and no more.
    expect(s.beasts.owned).toEqual([]);
    expect(s.legacy.waitingBeast).toEqual({ species: keptKind.id });
    expect(s.legacy.keptBeast).toBeNull();
    expect(ended.beasts.owned).toHaveLength(2);
    expect(s.codex.beasts).toEqual(ended.codex.beasts);
    // With a pen (the abode kept), it comes home hatched once, at the wild's middle blood, a newborn, apart from any beast of the last life.
    tickBeasts(g, 1);
    tickBeasts(g, 1);
    expect(s.legacy.waitingBeast).toBeNull();
    expect(s.beasts.incubators.filter(Boolean)).toEqual([]);
    expect(s.beasts.owned).toEqual([expect.objectContaining({ species: keptKind.id, purity: WAITED_PURITY, xp: 0, bound: 0 })]);
    // Disciples: none, but the one remembered is carried as a record, not a disciple.
    expect(s.lineage.disciples).toEqual([]);
    // The abode: kept by Soul-Bound Abode, its guard and raid cleared.
    expect(s.abode.rooms.meditation).toBe(3);
    expect(s.abode.guard).toBeNull();
  });

  it('keeps named roots and Heavenly treasures found apart from those held, with nothing recorded twice', () => {
    const { g, s } = rebirth(cause);
    expect(s.legacy.rootsFound).toEqual(['void']);
    expect(s.rootLife.named).toBeNull();
    expect(s.legacy.heavenlyTreasures).toEqual([treasure]);
    expect(s.treasures.owned).toEqual([]);
    // Finding them again in this life records nothing new.
    expect(findNamedRoot(g, 'void')).toBe(false);
    grantTreasure(g, treasure, 0);
    expect(recordHeavenlyTreasure(s, treasure)).toBe(false);
    expect(s.legacy.heavenlyTreasures).toEqual([treasure]);
    for (const list of [s.legacy.rootsFound, s.legacy.heavenlyTreasures, s.legacy.routes!.found, s.legacy.pastLives.map((l) => l.life)]) expect(dupes(list ?? [])).toBe(0);
  });

  it('asks again for a lord beaten in the last life', () => {
    const { g, s, ended } = rebirth(cause);
    expect(ended.stats[`kill_${lord.id}`]).toBeGreaterThan(0);
    expect(s.stats[`kill_${lord.id}`]).toBe(ended.stats[`kill_${lord.id}`]);
    s.player.realm = REALM;
    g.invalidate();
    expect(lordsAsked(s).length).toBeGreaterThan(0);
    expect(lordBeatenThisLife(s)).toBe(false);
    killExperience(g, lord);
    expect(lordBeatenThisLife(s)).toBe(true);
  });

  it('keeps how you like to play, but not gear sets (owner’s call, 2026-12-06)', () => {
    const { s, ended } = rebirth(cause);
    expect(s.junk).toEqual(ended.junk);
    expect(s.locked).toEqual(ended.locked);
    expect(s.standing).toEqual(ended.standing);
    expect(s.routines).toEqual(ended.routines);
    expect(s.restock).toEqual(ended.restock);
    expect(s.goals).toEqual(ended.goals);
    expect(s.autoBuffs).toEqual(ended.autoBuffs);
    expect(s.gearSets).toEqual([]);
    expect(ended.gearSets).toHaveLength(1);
  });
});

describe('an older save of the same life', () => {
  it('upgrades without losing what was found, and records nothing twice', () => {
    const g = buildLife();
    const raw = JSON.parse(serialize(g.state));
    delete raw.sum;
    raw.version = 162;
    delete raw.legacy.heavenlyTreasures;
    delete raw.legacy.rootsFound;
    raw.lordNods = [];
    const s = upgradeRaw(raw);
    // A treasure still held is recorded; a named root found before the save knew of them cannot be.
    expect(s.legacy.heavenlyTreasures).toEqual([treasure]);
    expect(s.legacy.rootsFound).toEqual([]);
    // A lord of the present realm with a kill is credited once.
    expect(s.lordNods.filter((n) => n.by === 'fight')).toEqual([{ realm: REALM, by: 'fight', readyDay: 0 }]);
    const twice = upgradeRaw({ ...JSON.parse(serialize(s)), version: 163 });
    expect(twice.legacy.heavenlyTreasures).toEqual([treasure]);
    expect(twice.lordNods.filter((n) => n.by === 'fight')).toHaveLength(1);
  });
});

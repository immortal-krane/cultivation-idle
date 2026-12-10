import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { MONSTERS, PATHS, TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import { CHAOS_AFTER, LEARN_AT, LEARN_WATCH, LEARNED_SHARE, SECOND_PATH_REALM, SECOND_PATH_XP_SHARE } from '../data/deeperFights';
import { DUNGEONS, VAULT_DUNGEONS } from '../data/dungeons';
import { REALMS } from '../data/realms';
import type { PathId } from '../data/types';
import { gearUp, newSimGame } from './balance/sim';
import type { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { chaosOpen, completeDungeon, fightHabit, killExperience, newCombatState, secondBeltArts, secondFits, startDungeon, tickCombat } from './systems/combat';
import { learnFrom, learns, openLearning, remembered } from './systems/foesThatLearn';
import { endLife, rebirthState } from './systems/legacy';
import { secondArts, secondPathOpen, setSecondBelt, setSecondPath } from './systems/secondPath';

// Deeper fights (roadmap stage 61, Release 3): foes that learn, chaos dungeons, a second path.

function cultivator(realm = SECOND_PATH_REALM): Game {
  const g = newSimGame(7);
  const s = g.state;
  s.player.realm = realm;
  s.player.stage = REALMS[realm].stageNames.length - 1;
  gearUp(g, realm);
  return g;
}

function facing(g: Game, monsterId: string): void {
  g.state.action = { type: 'combat', regionId: 'x', monsterId } as never;
  g.state.combat = newCombatState(monsterId);
}

const boss = Object.values(MONSTERS).find((m) => m.boss)!;
const beast = Object.values(MONSTERS).find((m) => !m.boss && !learns(m))!;
const strike = TECHNIQUE_LIST.find((t) => t.damageMult && !t.innate)!;

describe('foes that learn', () => {
  it('only bosses and named foes learn', () => {
    expect(learns(boss)).toBe(true);
    expect(learns(beast)).toBe(false);
    const g = cultivator();
    facing(g, beast.id);
    for (let i = 0; i < LEARN_AT + 2; i++) expect(learnFrom(g, strike, beast)).toBe(1);
  });

  it('watches an art at the fourth cast and guards against it from the sixth', () => {
    const g = cultivator();
    facing(g, boss.id);
    openLearning(g, boss);
    const shares = Array.from({ length: LEARN_AT + 1 }, () => learnFrom(g, strike, boss));
    expect(shares.slice(0, LEARN_AT - 1).every((x) => x === 1)).toBe(true);
    expect(shares[LEARN_AT - 1]).toBe(LEARNED_SHARE);
    expect(shares[LEARN_AT]).toBe(LEARNED_SHARE);
    expect(g.state.combat!.read!.learned).toBe(strike.id);
    expect(g.state.combat!.read!.taken![strike.id]).toBeGreaterThanOrEqual(LEARN_WATCH);
  });

  it('a fresh fight forgets what the last one learned', () => {
    const g = cultivator();
    facing(g, boss.id);
    openLearning(g, boss);
    for (let i = 0; i < LEARN_AT; i++) learnFrom(g, strike, boss);
    facing(g, boss.id);
    openLearning(g, boss);
    expect(learnFrom(g, strike, boss)).toBe(1);
  });

  it('a boss remembers the art you cast most at bosses last life, if it is on your belt', () => {
    const g = cultivator();
    const s = g.state;
    facing(g, boss.id);
    openLearning(g, boss);
    for (let i = 0; i < 3; i++) learnFrom(g, strike, boss);
    expect(s.fights.bossCasts[strike.id]).toBe(3);
    endLife(g, 'voluntary');
    const next = rebirthState(s)!;
    expect(next.fights.favourite).toBe(strike.id);
    expect(next.fights.bossCasts).toEqual({});
    next.player.loadout = [strike.id];
    expect(remembered(next, boss)).toBe(strike.id);
    expect(remembered(next, beast)).toBeNull();
    next.player.loadout = [];
    expect(remembered(next, boss)).toBeNull();
  });
});

describe('chaos dungeons', () => {
  const d = DUNGEONS.find((x) => !x.key)!;

  it(`opens after ${CHAOS_AFTER} clears, and never for a sealed vault`, () => {
    const g = cultivator();
    const s = g.state;
    expect(chaosOpen(s, d.id)).toBe(false);
    s.dungeonRecords[d.id] = { clears: CHAOS_AFTER - 1, fastestSec: null, firstClearClaimed: true };
    expect(chaosOpen(s, d.id)).toBe(false);
    s.spiritStones = 1e12;
    expect(startDungeon(g, d.id, 1, { chaos: true })).toBe(false);
    s.dungeonRecords[d.id].clears = CHAOS_AFTER;
    expect(chaosOpen(s, d.id)).toBe(true);
    const vault = VAULT_DUNGEONS[0];
    if (vault) {
      s.dungeonRecords[vault.id] = { clears: 99, fastestSec: null, firstClearClaimed: true };
      expect(chaosOpen(s, vault.id)).toBe(false);
    }
  });

  it('every foe has a habit in a chaos run, only bosses outside one', () => {
    const g = cultivator();
    const s = g.state;
    expect(fightHabit(beast, s)).toBeNull();
    s.dungeonRecords[d.id] = { clears: CHAOS_AFTER, fastestSec: null, firstClearClaimed: true };
    s.spiritStones = 1e12;
    expect(startDungeon(g, d.id, 1, { chaos: true })).toBe(true);
    expect(fightHabit(beast, s)).not.toBeNull();
  });

  it('a chaos clear opens its cache and is counted, every dungeon once', () => {
    const g = cultivator();
    const s = g.state;
    s.dungeonRecords[d.id] = { clears: CHAOS_AFTER, fastestSec: null, firstClearClaimed: true };
    s.spiritStones = 1e12;
    const lord = MONSTERS[d.monsters[d.monsters.length - 1]];
    for (let i = 0; i < 2; i++) {
      startDungeon(g, d.id, 1, { chaos: true });
      completeDungeon(g, d, lord);
    }
    expect(s.dungeonRecords[d.id].chaosClears).toBe(2);
    expect(s.stats.chaosClears).toBe(2);
    expect(s.stats.chaosDungeons).toBe(1);
    expect(ACHIEVEMENT_BY_ID.chaos1).toBeDefined();
    expect(ACHIEVEMENT_BY_ID.chaosAll.title).toBe('Chaos-Walker');
  });

  it('a plain run counts no chaos', () => {
    const g = cultivator();
    const s = g.state;
    s.spiritStones = 1e12;
    startDungeon(g, d.id, 1);
    completeDungeon(g, d, MONSTERS[d.monsters[d.monsters.length - 1]]);
    expect(s.dungeonRecords[d.id].chaosClears).toBeUndefined();
    expect(s.stats.chaosClears).toBeUndefined();
  });
});

describe('a second path', () => {
  /** A path other than the active one with an art that fits the second belt. */
  function otherPath(g: Game): { path: PathId; art: string } {
    const own = g.state.player.activePath;
    for (const path of Object.keys(PATHS) as PathId[]) {
      if (path === own) continue;
      const t = TECHNIQUE_LIST.find((x) => x.path === path && secondFits(x) && x.damageMult && (x.realm ?? 0) <= SECOND_PATH_REALM && x.pathLevel <= 1);
      if (t) return { path, art: t.id };
    }
    throw new Error('no second path with a fitting art');
  }

  it(`is closed below ${REALMS[SECOND_PATH_REALM].name}`, () => {
    const g = cultivator(SECOND_PATH_REALM - 1);
    const { path } = otherPath(g);
    expect(secondPathOpen(g.state)).toBe(false);
    expect(setSecondPath(g, path)).toBe(false);
    expect(g.state.player.secondPath).toBeNull();
  });

  it('cannot be the path you walk, and belts only its own fitting arts', () => {
    const g = cultivator();
    const s = g.state;
    expect(setSecondPath(g, s.player.activePath)).toBe(false);
    const { path, art } = otherPath(g);
    expect(setSecondPath(g, path)).toBe(true);
    if (!s.player.learnedTechniques.includes(art)) s.player.learnedTechniques.push(art);
    expect(secondArts(s).every((t) => t.path === path && secondFits(t))).toBe(true);
    expect(setSecondBelt(s, 0, art)).toBe(true);
    const ownArt = s.player.loadout.find((id) => id && TECHNIQUES[id]);
    if (ownArt) expect(setSecondBelt(s, 1, ownArt)).toBe(false);
    expect(secondBeltArts(s).map((t) => t.id)).toEqual([art]);
    // Changing the path clears the belt.
    setSecondPath(g, null);
    expect(s.player.secondBelt.every((x) => x === null)).toBe(true);
  });

  it('casts its arts in the fight, each on its own cooldown', () => {
    const g = cultivator();
    const s = g.state;
    const { path, art } = otherPath(g);
    setSecondPath(g, path);
    if (!s.player.learnedTechniques.includes(art)) s.player.learnedTechniques.push(art);
    setSecondBelt(s, 0, art);
    s.player.loadout = s.player.loadout.map(() => null);
    facing(g, beast.id);
    s.combat!.enemyHp = 1e15;
    for (let i = 0; i < 20 && !s.stats.secondPathCasts; i++) tickCombat(g, 0.5);
    expect(s.stats.secondPathCasts).toBeGreaterThan(0);
    expect(s.combat!.cooldowns['second:' + art]).toBeGreaterThan(0);
  });

  it(`a kill teaches it ${Math.round(SECOND_PATH_XP_SHARE * 100)}% of what it teaches your own`, () => {
    const g = cultivator();
    const s = g.state;
    const { path } = otherPath(g);
    setSecondPath(g, path);
    const before = s.paths[path].xp;
    killExperience(g, beast);
    expect(s.paths[path].xp - before).toBeCloseTo(beast.pathXp * SECOND_PATH_XP_SHARE * (1 + g.mods().pathXpPct / 100), 5);
  });

  it('offers a path\'s own ladder strike when the path needs no weapon (Five Elements Spellcraft)', () => {
    const g = cultivator();
    const s = g.state;
    s.player.activePath = s.player.activePath === 'spell' ? 'poison' : s.player.activePath;
    s.player.realm = 5;
    const lance = TECHNIQUE_LIST.find((t) => t.path === 'spell' && t.name === 'Verdant Lance')!;
    expect(lance).toBeTruthy();
    expect(setSecondPath(g, 'spell')).toBe(true);
    s.paths.spell.xp = 1e15;
    if (!s.player.learnedTechniques.includes(lance.id)) s.player.learnedTechniques.push(lance.id);
    expect(secondArts(s).map((t) => t.id)).toContain(lance.id);
  });

  it('keeps an art above your realm off the second belt', () => {
    const g = cultivator();
    const s = g.state;
    const { path } = otherPath(g);
    setSecondPath(g, path);
    const high = TECHNIQUE_LIST.find((t) => t.path === path && secondFits(t) && t.damageMult && (t.realm ?? 0) > s.player.realm)!;
    expect(high).toBeTruthy();
    s.player.learnedTechniques.push(high.id);
    expect(secondArts(s).map((t) => t.id)).not.toContain(high.id);
    expect(setSecondBelt(s, 0, high.id)).toBe(false);
    // Already belted from before the cap: it does not fire.
    s.player.secondBelt[0] = high.id;
    expect(secondBeltArts(s).map((t) => t.id)).not.toContain(high.id);
  });

  it('rests in a new life until it reaches the realm again', () => {
    const g = cultivator();
    const { path } = otherPath(g);
    setSecondPath(g, path);
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(secondBeltArts(next)).toEqual([]);
  });
});

describe('an older save', () => {
  it('gains the learning record and an empty second path', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    raw.version = 153;
    const fights = raw.fights as Record<string, unknown>;
    delete fights.bossCasts;
    delete fights.favourite;
    const player = raw.player as Record<string, unknown>;
    delete player.secondPath;
    delete player.secondBelt;
    const up = upgradeRaw(raw as never) as ReturnType<typeof createInitialState>;
    expect(up.fights.bossCasts).toEqual({});
    expect(up.fights.favourite).toBeNull();
    expect(up.player.secondPath).toBeNull();
    expect(up.player.secondBelt).toEqual([null, null, null]);
  });
});

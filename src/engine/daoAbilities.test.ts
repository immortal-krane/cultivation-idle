import { describe, expect, it, vi } from 'vitest';
import { FLOOD_LANDS } from '../data/weather';
import { BEAST_SPECIES, beastXpForLevel, FEED_XP, SPECIES_BY_EGG } from '../data/beasts';
import { xpForLevel } from './xp';
import { beastLevel, beastLevelCap, feedBeast } from './systems/beasts';
import { ABILITY_LEVEL, DAO_ABILITIES, DAO_ABILITY_BY_DAO, ORIGIN_UNTIL_REALM, SHADOW_CLONE_REALM, WALL_SHARE } from '../data/daoAbilities';
import { ITEM_LIST } from '../data/items';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { REFINING_STONE } from '../data/crafting';
import { CROP_BY_ID } from '../data/farming';
import { ALL_DAO_ORDER, DAOS, MAX_DAO_LEVEL, UNIQUE_DAOS, unityInPlaceOfOwn, type DaoId } from '../data/daos';
import { DAO_UNITY, FUSED_EFFECTS } from '../data/daoUnity';
import { FINAL_REALM, REALMS } from '../data/realms';
import { SMALL_DAO_THEMES, smallDaoAt } from '../data/smallDaos';
import { EPOCHS, MYRIAD_DAOS_TOTAL, SECOND_EPOCHS, SMALL_DAOS_TOTAL, UNIVERSE_REALM } from '../data/universe';
import { MONSTERS } from '../data/combat';
import { PATHS } from '../data/combat';
import type { PathId } from '../data/types';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { abilityAwake, abilitySlotBlocker, abilitySlotCount, abilityTier, abilityValue, atUnity, daoAbilitySources, isFullMoon, knottedThread, sideJobs, stepAheadBlocker, tickDaoUtility, waitSpeed } from './systems/daoAbilities';
import { growthRate, growthTarget, harvest, MONSOON_SHARE } from './systems/farming';
import { addItem, consumeFood, FEAST_HEAL_SHARE, itemCount } from './systems/inventory';
import { playerStats } from './stats';
import { attemptRefine, daoRefineCost } from './systems/refinement';
import { localDateKey } from './systems/time';
import { reachable, roadDaysTo, teleportCost } from './systems/map';
import { effectiveInterval } from './systems/skills';
import { endLife, lifeImprintBreakdown, lifeImprints, rebirthState } from './systems/legacy';
import { awakenDaos, daoWakeRealm } from './systems/memory';
import { daoPower, daoRealmBlocker, gainInsight, isDaoReady, ownDaoGateMet } from './systems/dao';
import { myriadDaos, shapingSpeed, smallDaos, tickUniverse, universeSources } from './systems/universe';
import { newCombatState, struckFor, tickCombat } from './systems/combat';

function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.state.created = true;
  return g;
}

function slot(g: Game, id: DaoId, level = ABILITY_LEVEL): void {
  g.state.daos[id].level = level;
  g.state.legacy.daoBuild[DAO_ABILITY_BY_DAO[id]!.slot] = [id];
  g.invalidate();
}

function fight(g: Game, monsterId: string): void {
  g.state.action = { type: 'combat', regionId: 'x' } as never;
  g.state.combat = newCombatState(monsterId);
}

const someMonster = Object.keys(MONSTERS)[0];
const SWORD_PATH = (Object.values(PATHS).find((x) => x.resource === 'swordIntent') as { id: PathId }).id;

describe('Dao abilities', () => {
  it('every ability belongs to a real Dao, one each, and each says something at every tier', () => {
    expect(new Set(DAO_ABILITIES.map((a) => a.dao)).size).toBe(DAO_ABILITIES.length);
    for (const a of DAO_ABILITIES) {
      expect(DAOS[a.dao], a.dao).toBeDefined();
      for (let i = 0; i < 3; i++) {
        expect(a.values[i], a.name).toBeGreaterThan(0);
        expect(a.says(a.values[i], a.extra?.[i] ?? 0)).not.toMatch(/undefined|NaN/);
      }
    }
  });

  it('wakes at Dao Seed, in a slot, and grows at Intent and Domain', () => {
    const g = game();
    const s = g.state;
    expect(abilityValue(s, 'metal')).toBe(0);
    s.daos.metal.level = ABILITY_LEVEL;
    expect(abilityTier(s, 'metal')).toBe(0);
    expect(abilityValue(s, 'metal')).toBe(0);
    s.legacy.daoBuild.combat = ['metal'];
    expect(abilityValue(s, 'metal')).toBe(DAO_ABILITY_BY_DAO.metal!.values[0]);
    s.daos.metal.level = ABILITY_LEVEL + 1;
    expect(abilityValue(s, 'metal')).toBe(DAO_ABILITY_BY_DAO.metal!.values[1]);
    s.daos.metal.level = ABILITY_LEVEL + 3;
    expect(abilityValue(s, 'metal')).toBe(DAO_ABILITY_BY_DAO.metal!.values[2]);
  });

  it('holds one slot, two at Earth Immortal, three at Dao Ancestor, and only those work', () => {
    const g = game();
    const s = g.state;
    expect(abilitySlotCount(s)).toBe(1);
    s.player.realm = 9;
    expect(abilitySlotCount(s)).toBe(2);
    s.player.realm = 17;
    expect(abilitySlotCount(s)).toBe(3);
    s.player.realm = 0;
    s.daos.fire.level = s.daos.water.level = ABILITY_LEVEL;
    s.legacy.daoBuild.combat = ['fire', 'water'];
    expect(abilityAwake(s, 'fire')).toBe(true);
    expect(abilityAwake(s, 'water')).toBe(false);
  });

  it('slots change only outside a fight, and only for a Dao at Dao Seed', () => {
    const g = game();
    expect(abilitySlotBlocker(g.state, 'combat', 0, 'fire')).toMatch(/needs/);
    expect(g.setDaoAbility('combat', 0, 'fire')).toBe(false);
    g.state.daos.fire.level = ABILITY_LEVEL;
    g.state.daos.water.level = ABILITY_LEVEL;
    fight(g, someMonster);
    expect(g.setDaoAbility('combat', 0, 'fire')).toBe(false);
    g.state.combat = null;
    g.state.action = null;
    expect(g.setDaoAbility('combat', 0, 'fire')).toBe(true);
    expect(g.setDaoAbility('combat', 1, 'water')).toBe(false);
    expect(g.setDaoAbility('combat', 0, null)).toBe(true);
    expect(g.state.legacy.daoBuild.combat[0]).toBeNull();
  });

  it('a fight with no ability slotted is untouched: nothing keeps count', () => {
    const g = game();
    fight(g, someMonster);
    for (let i = 0; i < 40; i++) tickCombat(g, 0.25);
    expect(g.state.combat?.dao).toBeUndefined();
  });

  it('One Edge starts a foe with sword intent, on the Sword path', () => {
    const g = game();
    slot(g, 'sword');
    g.state.player.activePath = SWORD_PATH;
    fight(g, someMonster);
    tickCombat(g, 0.01);
    expect(g.state.combat!.resource).toBeGreaterThan(0);
  });

  it('every ability fights a long fight at every tier without breaking the numbers', () => {
    for (const a of DAO_ABILITIES) {
      for (const level of [ABILITY_LEVEL, ABILITY_LEVEL + 1, ABILITY_LEVEL + 2]) {
        const g = game();
        slot(g, a.dao, level);
        g.state.daos.yin.level = g.state.daos.yang.level = ABILITY_LEVEL;
        fight(g, someMonster);
        g.state.player.hp = 1e9;
        for (let i = 0; i < 400 && g.state.combat; i++) tickCombat(g, 0.25);
        expect(Number.isFinite(g.state.player.hp), a.name).toBe(true);
        expect(Number.isFinite(g.state.player.qi), a.name).toBe(true);
        if (g.state.combat) expect(Number.isFinite(g.state.combat.enemyHp), a.name).toBe(true);
      }
    }
  });

  it('Strikes Inward does more damage than no ability at all', () => {
    const g = game();
    fight(g, someMonster);
    const stone = () => {
      const c = g.state.combat!;
      c.enemyHp = 1e15;
      const start = c.enemyHp;
      for (let i = 0; i < 400; i++) {
        g.state.player.hp = 1e9;
        tickCombat(g, 0.25);
      }
      return start - g.state.combat!.enemyHp;
    };
    const plain = stone();
    g.state.combat = null;
    slot(g, 'palm');
    fight(g, someMonster);
    expect(stone()).toBeGreaterThan(plain);
  });

  it('The Door Held Open turns a fatal blow, then waits', () => {
    const g = game();
    slot(g, 'life');
    fight(g, someMonster);
    const c = g.state.combat!;
    c.enemyHp = 1e12;
    g.state.player.hp = 0.001;
    c.enemyAttackTimer = 0;
    MONSTERS[someMonster].accuracy *= 1e6;
    try {
      for (let i = 0; i < 40 && g.state.player.hp <= 0.001; i++) {
        c.enemyAttackTimer = 0;
        tickCombat(g, 0.01);
      }
      expect(g.state.combat).not.toBeNull();
      expect(g.state.daoPowers.cooldowns.life).toBeGreaterThan(0);
    } finally {
      MONSTERS[someMonster].accuracy /= 1e6;
    }
  });

  it('Flow Around cuts the first hit from each foe, however small, then guards', () => {
    const g = game();
    slot(g, 'water');
    fight(g, someMonster);
    const stats = playerStats(g.state, g.mods());
    const hit = stats.maxHp * 0.01;
    const cut = abilityValue(g.state, 'water');
    const guard = DAO_ABILITY_BY_DAO.water!.extra![0];
    expect(struckFor(g, hit, stats, 'physical')).toBeCloseTo(hit * (1 - cut / 100));
    expect(struckFor(g, hit, stats, 'physical')).toBeCloseTo(hit * (1 - guard / 100));
  });

  it('The Wall halves the first hit from a foe, not cancels it, then waits', () => {
    const g = game();
    slot(g, 'shield', MAX_DAO_LEVEL);
    // Your shadow stands beside you: an ally for the Wall to stand with.
    g.state.player.realm = SHADOW_CLONE_REALM;
    g.state.daos.darkness.level = ABILITY_LEVEL;
    g.invalidate();
    fight(g, someMonster);
    const stats = playerStats(g.state, g.mods());
    const hit = stats.maxHp * 0.01;
    const cut = 1 - abilityValue(g.state, 'shield') / 100;
    expect(cut).toBeLessThan(1);
    expect(struckFor(g, hit, stats, 'physical')).toBeCloseTo(hit * cut * (1 - WALL_SHARE));
    expect(struckFor(g, hit, stats, 'physical')).toBeCloseTo(hit * cut);
  });
});

describe('the utility abilities', () => {
  const at = (id: DaoId, level = ABILITY_LEVEL) => {
    const g = game();
    slot(g, id, level);
    return g;
  };

  it('every one of the 84 Daos has exactly one ability, 36 combat and 48 utility', () => {
    expect(DAO_ABILITIES.map((a) => a.dao).sort()).toEqual([...ALL_DAO_ORDER].sort());
    expect(DAO_ABILITIES.filter((a) => a.slot === 'combat')).toHaveLength(36);
    expect(DAO_ABILITIES.filter((a) => a.slot === 'utility')).toHaveLength(48);
  });

  it('each runs a stretch of play without breaking the numbers', () => {
    for (const a of DAO_ABILITIES.filter((x) => x.slot === 'utility')) {
      const g = at(a.dao, ABILITY_LEVEL + 2);
      g.meditate();
      g.simulate(120, 1, true);
      expect(Number.isFinite(g.state.player.qi), a.name).toBe(true);
      expect(Number.isFinite(g.state.player.hp), a.name).toBe(true);
    }
  });

  it('a slot of one kind cannot hold an ability of the other', () => {
    const g = game();
    g.state.daos.time.level = ABILITY_LEVEL;
    g.state.daos.fire.level = ABILITY_LEVEL;
    expect(g.setDaoAbility('combat', 0, 'time')).toBe(false);
    expect(g.setDaoAbility('utility', 0, 'fire')).toBe(false);
    expect(g.setDaoAbility('utility', 0, 'time')).toBe(true);
    expect(abilityValue(g.state, 'time')).toBe(5);
  });

  it('Tailwind shortens roads, and Distance Is a Habit cheapens the array', () => {
    const plain = game();
    // A road that never floods: the spring floods add a whole day (roadmap stage 57).
    const to = reachable(plain.state).find((r) => !FLOOD_LANDS.includes(r.id))!.id;
    expect(roadDaysTo(at('wind').state, to)).toBeCloseTo(roadDaysTo(plain.state, to) * 0.8);
    expect(teleportCost(at('space').state, to)).toBeLessThanOrEqual(teleportCost(plain.state, to));
  });

  it('The River\'s Bank quickens crops and crafts by the same share', () => {
    const plain = game();
    const fast = at('time', ABILITY_LEVEL + 2);
    expect(waitSpeed(plain.state)).toBe(1);
    expect(waitSpeed(fast.state)).toBeCloseTo(1.15);
    expect(growthRate(fast)).toBeCloseTo(growthRate(plain) * 1.15);
    const def = Object.values(SKILL_ACTIONS)[0];
    expect(effectiveInterval(fast, def)).toBeCloseTo(effectiveInterval(plain, def) / 1.15);
  });

  it('How Much cuts the toxicity of a pill', () => {
    const pillId = ITEM_LIST.find((i) => !i.baseId && (i.pill?.toxicity ?? 0) > 0 && i.pill?.buff)!.id;
    const plain = game();
    addItem(plain.state, pillId, 1);
    plain.usePill(pillId);
    const kind = at('medicine', ABILITY_LEVEL + 2);
    addItem(kind.state, pillId, 1);
    kind.usePill(pillId);
    expect(plain.state.player.toxicity).toBeGreaterThan(0);
    expect(kind.state.player.toxicity).toBeCloseTo(plain.state.player.toxicity * 0.7);
  });

  it('The Wheel grows with each life, less each time, and works from birth through a Dao not yet woken', () => {
    const s = game().state;
    s.legacy.daoBuild.utility = ['samsara'];
    s.legacy.remembered.daos.samsara = ABILITY_LEVEL + 2;
    expect(daoAbilitySources(s).find((x) => x.source === 'The Wheel')).toBeUndefined();
    const after = (lives: number) => {
      s.legacy.lives = lives;
      return daoAbilitySources(s).find((x) => x.source === 'The Wheel')!.modifiers[0].value;
    };
    expect(after(1)).toBeCloseTo(3);
    expect(after(5)).toBeGreaterThan(after(1));
    expect(after(5) - after(4)).toBeLessThan(after(1));
    expect(after(1000)).toBeLessThanOrEqual(20);
  });

  it('Where Roads Begin carries you only until Foundation Establishment', () => {
    const s = game().state;
    s.legacy.daoBuild.utility = ['origin'];
    s.legacy.remembered.daos.origin = ABILITY_LEVEL;
    expect(daoAbilitySources(s).some((x) => x.source === 'Where Roads Begin')).toBe(true);
    s.player.realm = ORIGIN_UNTIL_REALM;
    expect(daoAbilitySources(s).some((x) => x.source === 'Where Roads Begin')).toBe(false);
  });

  it('No Master gathers beside what you are doing, slower, and only gathers', () => {
    const g = at('freedom');
    const job = sideJobs(g.state)[0];
    expect(g.setDaoSideJob(job.id)).toBe(true);
    const craft = Object.values(SKILL_ACTIONS).find((a) => SKILLS[a.skill].kind === 'artisan')!;
    expect(g.setDaoSideJob(craft.id)).toBe(false);
    g.meditate();
    g.simulate(job.intervalSec * 10, 1);
    const made = g.state.stats.skillActions ?? 0;
    expect(made).toBeGreaterThan(0);
    expect(made).toBeLessThan(5);
    expect(g.state.action?.type).toBe('meditate');
    expect(game().setDaoSideJob(job.id)).toBe(false);
  });

  it('River and Banks steps ahead once a day, on an egg first', () => {
    const g = at('spacetime');
    const s = g.state;
    expect(stepAheadBlocker(s)).toMatch(/No egg/);
    s.beasts.incubators[0] = { eggItem: Object.keys(SPECIES_BY_EGG)[0], progressSec: 0 };
    expect(g.stepAhead()).toBe(true);
    expect(s.beasts.incubators[0]!.progressSec).toBe(30 * 60);
    expect(g.stepAhead()).toBe(false);
    expect(stepAheadBlocker(s)).toMatch(/Tomorrow/);
  });

  it('Knotted Thread turns one failure a day at first', () => {
    const g = at('fate');
    expect(knottedThread(g)).toBe(true);
    expect(knottedThread(g)).toBe(false);
    expect(knottedThread(game())).toBe(false);
  });

  it('the sun follows your own clock', () => {
    const s = at('sun').state;
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date(2026, 0, 15, 8, 0, 0));
      expect(daoAbilitySources(s).some((x) => x.source === 'Lights Every Other')).toBe(true);
      vi.setSystemTime(new Date(2026, 0, 15, 20, 0, 0));
      expect(daoAbilitySources(s).some((x) => x.source === 'Lights Every Other')).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Unity, and the fused Daos', () => {
  const unity = (id: DaoId) => {
    const g = game();
    slot(g, id, MAX_DAO_LEVEL);
    return g;
  };
  /** A long fight on a tough foe, the player kept alive: how much damage it did. */
  const dealt = (g: Game) => {
    g.state.equipment.weapon = g.state.equipment.weapon ?? null;
    fight(g, someMonster);
    const c = g.state.combat!;
    c.enemyHp = 1e15;
    const start = c.enemyHp;
    for (let i = 0; i < 400; i++) {
      g.state.player.hp = 1e9;
      tickCombat(g, 0.25);
    }
    return start - g.state.combat!.enemyHp;
  };

  it('every Dao has an effect at Unity, and every fused Dao one of its own', () => {
    for (const id of ALL_DAO_ORDER) expect(DAO_UNITY[id]?.says, id).toBeTruthy();
    for (const d of UNIQUE_DAOS) expect(FUSED_EFFECTS[d.id]?.says, d.id).toBeTruthy();
    expect(new Set(Object.values(DAO_UNITY).map((u) => u.name)).size).toBe(ALL_DAO_ORDER.length);
  });

  it('needs Unity, and the slot', () => {
    const g = game();
    g.state.daos.fire.level = MAX_DAO_LEVEL;
    expect(atUnity(g.state, 'fire')).toBe(false);
    g.state.legacy.daoBuild.combat = ['fire'];
    expect(atUnity(g.state, 'fire')).toBe(true);
    g.state.daos.fire.level = MAX_DAO_LEVEL - 1;
    expect(atUnity(g.state, 'fire')).toBe(false);
  });

  it('every ability at Unity fights and passes the time without breaking the numbers', () => {
    for (const a of DAO_ABILITIES) {
      const g = unity(a.dao);
      g.state.daos.yin.level = g.state.daos.yang.level = ABILITY_LEVEL;
      g.state.daoPowers.stormBolts = 20;
      expect(Number.isFinite(dealt(g)), a.name).toBe(true);
      expect(Number.isFinite(g.state.player.qi), a.name).toBe(true);
      const idle = unity(a.dao);
      idle.meditate();
      idle.simulate(60, 1, true);
      expect(Number.isFinite(idle.state.player.qi), a.name).toBe(true);
    }
  });

  it('every fused Dao fights without breaking the numbers, and wakes both its parents with no slot', () => {
    for (const d of UNIQUE_DAOS) {
      const g = game();
      for (const p of d.parents) g.state.daos[p].level = MAX_DAO_LEVEL;
      g.state.uniqueDao.id = d.id;
      g.state.uniqueDao.level = 1;
      g.state.daoPowers.stormBolts = 20;
      for (const p of d.parents) expect(abilityAwake(g.state, p), `${d.id} ${p}`).toBe(DAO_ABILITY_BY_DAO[p] !== undefined);
      expect(Number.isFinite(dealt(g)), d.id).toBe(true);
    }
  });

  it('the Falling Blades and the Sky Divided do more than the same Daos without them', () => {
    const blades = () => {
      const g = game();
      g.state.daos.sword.level = MAX_DAO_LEVEL;
      g.state.legacy.daoBuild.combat = ['sword'];
      return g;
    };
    const plain = dealt(blades());
    const g = blades();
    g.state.uniqueDao.id = 'myriadBlades';
    g.state.uniqueDao.level = 1;
    expect(dealt(g)).toBeGreaterThan(plain);
  });

  it('Monsoon: bringing one crop in waters the rest by a tenth of the time it took, and quick rice no more than that', () => {
    const g = unity('rain');
    const crop = Object.values(CROP_BY_ID)[0];
    g.state.farming.plots[0] = { crop: crop.id, growthSec: growthTarget(crop), fertilized: false };
    g.state.farming.plots[1] = { crop: crop.id, growthSec: 0, fertilized: false };
    expect(harvest(g, 0)).toBe(true);
    expect(g.state.farming.plots[1].growthSec).toBeCloseTo(growthTarget(crop) * MONSOON_SHARE);
    // Five-minute rice brought sixteen-hour ginseng in by the hour, when it was a tenth of the other's time.
    const crops = Object.values(CROP_BY_ID).sort((x, y) => growthTarget(x) - growthTarget(y));
    const [quick, slow] = [crops[0], crops[crops.length - 1]];
    g.state.farming.plots[0] = { crop: quick.id, growthSec: growthTarget(quick), fertilized: false };
    g.state.farming.plots[1] = { crop: slow.id, growthSec: 0, fertilized: false };
    expect(harvest(g, 0)).toBe(true);
    expect(g.state.farming.plots[1].growthSec).toBeCloseTo(growthTarget(quick) * MONSOON_SHARE);
  });

  it('Walking on Wind makes a short road no time at all', () => {
    const g = unity('wind');
    const short = reachable(g.state).find((r) => roadDaysTo(game().state, r.id) * 0.7 <= 1);
    if (short) expect(roadDaysTo(g.state, short.id)).toBe(0);
  });

  it('The Earth\'s Heart frees the first rune of the day only', () => {
    const g = unity('magma');
    expect(daoRefineCost(g.state, 0).stones).toBe(0);
    g.state.daoPowers.magmaDay = localDateKey(Date.now());
    expect(daoRefineCost(g.state, 0).stones).toBeGreaterThan(0);
  });

  it('The Feast makes a dish heal its own amount and a tenth of your health, never to full from one cheap dish', () => {
    const heal = 50; // Steamed Spirit Rice (data/items.ts)
    const eat = (g: Game) => {
      g.state.player.realm = 4; // vitality well past a dish and a tenth
      g.invalidate();
      const max = playerStats(g.state, g.mods()).maxHp;
      g.state.player.hp = 1;
      addItem(g.state, 'steamed_spirit_rice', 1);
      expect(consumeFood(g, 'steamed_spirit_rice', true)).toBe(true);
      return { hp: g.state.player.hp, max };
    };
    const plain = eat(game());
    expect(plain.hp).toBe(1 + heal);
    const feast = eat(unity('cooking'));
    expect(FEAST_HEAL_SHARE).toBe(0.1);
    expect(feast.hp).toBeCloseTo(Math.min(feast.max, 1 + heal + feast.max * 0.1));
    expect(feast.hp).toBeLessThan(feast.max);
    // Capped at full: a dish never heals past your vitality.
    const g = unity('cooking');
    const max = playerStats(g.state, g.mods()).maxHp;
    g.state.player.hp = max - 10;
    addItem(g.state, 'steamed_spirit_rice', 1);
    consumeFood(g, 'steamed_spirit_rice', true);
    expect(g.state.player.hp).toBe(max);
  });

  it('Unbroken keeps a failed rune where it was', () => {
    const g = unity('forging');
    g.state.refinement.weapon = 12;
    addItem(g.state, REFINING_STONE, 1000);
    g.state.spiritStones = 1e15;
    for (let i = 0; i < 40; i++) {
      const before = g.state.refinement.weapon;
      attemptRefine(g, 'weapon');
      expect(g.state.refinement.weapon).toBeGreaterThanOrEqual(before);
      if (g.state.refinement.weapon >= 15) break;
    }
  });

  it('Both Banks steps ahead twice a day', () => {
    const g = unity('spacetime');
    g.state.beasts.incubators[0] = { eggItem: Object.keys(SPECIES_BY_EGG)[0], progressSec: 0 };
    g.state.beasts.incubators[1] = { eggItem: Object.keys(SPECIES_BY_EGG)[0], progressSec: 0 };
    expect(g.stepAhead()).toBe(true);
    expect(g.stepAhead()).toBe(true);
    expect(g.stepAhead()).toBe(false);
  });

  it('The Falling Star gives one fragment a day', () => {
    const g = unity('star');
    tickDaoUtility(g, 1, false);
    tickDaoUtility(g, 1, false);
    expect(itemCount(g.state, 'star_fragment')).toBe(1);
  });

  it('Turning Again adds a tenth to a life\'s imprints', () => {
    const plain = game();
    plain.state.player.realm = 6;
    const g = unity('samsara');
    g.state.player.realm = 6;
    plain.state.daos.samsara.level = MAX_DAO_LEVEL;
    plain.state.legacy.remembered.daos.samsara = 0;
    expect(lifeImprints(g.state, 'voluntary')).toBeGreaterThan(lifeImprints(plain.state, 'voluntary'));
  });

  it('the moon knows a real full moon from a new one', () => {
    expect(isFullMoon(Date.UTC(2024, 0, 25, 18))).toBe(true);
    expect(isFullMoon(Date.UTC(2024, 0, 11, 12))).toBe(false);
  });
});

describe('a beast past level 99', () => {
  it('grows with a tamer past 99, and can be fed', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 25;
    s.skills.beastTaming.xp = xpForLevel(107);
    expect(beastLevelCap(s)).toBe(107);
    const species = BEAST_SPECIES[0];
    s.beasts.owned.push({ uid: 999, species: species.id, xp: beastXpForLevel(99) } as never);
    const food = Object.keys(FEED_XP)[0];
    addItem(s, food, 5);
    expect(feedBeast(g, 999, food, 5)).toBeGreaterThan(0);
    s.beasts.owned[s.beasts.owned.length - 1].xp = beastXpForLevel(110);
    expect(beastLevel(s, s.beasts.owned[s.beasts.owned.length - 1])).toBe(107);
  });
});

describe('Held Whole', () => {
  it('quickens the epoch by the share its timer shows', () => {
    const g = game();
    slot(g, 'world', ABILITY_LEVEL + 2);
    expect(shapingSpeed(g.state)).toBeCloseTo(1.15);
    expect(shapingSpeed(game().state)).toBe(1);
    const s = g.state;
    s.player.realm = UNIVERSE_REALM;
    s.legacy.universe.begun = true;
    s.legacy.universe.hours = 0;
    tickUniverse(g, 3600);
    expect(s.legacy.universe.hours).toBeCloseTo(1.15);
  });
});

describe('Daos kept from life to life', () => {
  function nextLife(g: Game) {
    endLife(g, 'oldAge');
    return rebirthState(g.state)!;
  }

  it('wake a realm later than they could first be learned, then the rest as it rises', () => {
    const g = game();
    g.state.player.realm = 8;
    g.state.daos.fire.level = 9;
    const next = nextLife(g);
    // Fire's first two levels are open from the start, so remembered they wake at the first realm up.
    expect(next.daos.fire.level).toBe(0);
    expect(next.daos.fire.percent).toBe(100);
    next.player.realm = 1;
    awakenDaos(next);
    expect(next.daos.fire.level).toBe(2);
    next.player.realm = 5;
    awakenDaos(next);
    expect(next.daos.fire.level).toBe(7);
    // Unity would wake at the seventh, but the realm that asks for it is the seventh: it wakes in time.
    next.player.realm = 6;
    awakenDaos(next);
    expect(next.daos.fire.level).toBe(9);
  });

  it('a Dao still waking pays what has woken, cannot be broken, and sends its insight elsewhere', () => {
    const g = game();
    const s = g.state;
    s.legacy.remembered.daos.fire = 9;
    s.player.realm = 1;
    awakenDaos(s);
    expect(s.daos.fire.level).toBe(2);
    expect(daoPower(s, 'fire')).toBe(2);
    expect(isDaoReady(s, 'fire')).toBe(false);
    expect(daoRealmBlocker(s, 'fire')).toMatch(/past life/);
    const before = s.daos.water.percent;
    gainInsight(g, 'fire', 10);
    expect(s.daos.fire.banked).toBe(0);
    expect(s.daos.fire.percent).toBe(100);
    expect(Object.values(s.daos).some((d) => d !== s.daos.fire && d.percent > 0) || s.daos.water.percent > before).toBe(true);
  });

  it('never leave a realm gate out of reach: a Dao wakes before the realm that asks for it', () => {
    for (const r of REALMS) {
      if (!r.daoRequirement) continue;
      expect(daoWakeRealm('fire', r.daoRequirement), r.name).toBeLessThanOrEqual(r.index - 1);
    }
  });

  it('keep how far into the level they were', () => {
    const g = game();
    g.state.daos.fire.level = 2;
    g.state.daos.fire.percent = 40;
    const next = nextLife(g);
    next.player.realm = 1;
    awakenDaos(next);
    expect(next.daos.fire).toMatchObject({ level: 2, percent: 40 });
  });

  it('keep the build, which waits for its Dao to wake', () => {
    const g = game();
    slot(g, 'fire');
    const next = nextLife(g);
    expect(next.legacy.daoBuild.combat).toEqual(['fire']);
    expect(abilityAwake(next, 'fire')).toBe(next.daos.fire.level >= ABILITY_LEVEL);
  });

  it('pay imprints in full only for levels this life added', () => {
    const g = game();
    g.state.daos.fire.level = 2;
    g.state.legacy.remembered.daos.fire = 2;
    g.state.daos.water.level = 2;
    const parts = lifeImprintBreakdown(g.state);
    expect(parts.find((p) => p.label.startsWith('New Dao levels'))?.value).toBe(1);
    expect(parts.find((p) => p.label.startsWith('Dao levels kept'))?.value).toBe(0.25);
  });

  it('an old save gets back what its past lives reached, as far as its realm holds', () => {
    const g = game();
    const raw = JSON.parse(JSON.stringify(g.state));
    raw.version = 96;
    raw.player.realm = 2;
    raw.legacy.remembered = { skills: {}, daos: { fire: 9 } };
    delete raw.legacy.daoBuild;
    delete raw.daoPowers;
    const loaded = upgradeRaw(raw);
    expect(loaded.daos.fire.level).toBe(3);
    expect(loaded.legacy.daoBuild.combat).toEqual([]);
    expect(loaded.daoPowers.stormBolts).toBe(0);
  });
});

describe('the second way through the own-Dao gate', () => {
  it('takes three Daos at Unity for the first level, eleven for the ninth', () => {
    expect(unityInPlaceOfOwn(1)).toBe(3);
    expect(unityInPlaceOfOwn(9)).toBe(11);
    const g = game();
    const s = g.state;
    expect(ownDaoGateMet(s, 1)).toBe(false);
    s.daos.fire.level = s.daos.water.level = MAX_DAO_LEVEL;
    expect(ownDaoGateMet(s, 1)).toBe(false);
    s.daos.wood.level = MAX_DAO_LEVEL;
    expect(ownDaoGateMet(s, 1)).toBe(true);
    expect(ownDaoGateMet(s, 2)).toBe(false);
  });

  it('still opens to your own Dao', () => {
    const g = game();
    g.state.uniqueDao.id = 'ashRebirth';
    g.state.uniqueDao.level = 4;
    expect(ownDaoGateMet(g.state, 4)).toBe(true);
    expect(ownDaoGateMet(g.state, 5)).toBe(false);
  });
});

describe('the three thousand small Daos', () => {
  it('holds the owner\'s list: every small Dao named once, none of them one of the game\'s own', () => {
    const names = Array.from({ length: SMALL_DAOS_TOTAL }, (_, i) => smallDaoAt(i).name);
    expect(SMALL_DAO_THEMES.flatMap((t) => t.daos)).toHaveLength(SMALL_DAOS_TOTAL);
    expect(new Set(names).size).toBe(SMALL_DAOS_TOTAL);
    expect(names[0]).toBe('Eternal Ember Dao');
    expect(names[SMALL_DAOS_TOTAL - 1]).toBe('Taboo Unfathomed Deep Dao');
    expect(smallDaoAt(100).theme).toBe('Water & Oceans');
    expect(SMALL_DAOS_TOTAL + ALL_DAO_ORDER.length).toBe(MYRIAD_DAOS_TOTAL);
  });

  it('starts with the first epoch, and comes to exactly three thousand when everything is done', () => {
    const g = game();
    const s = g.state;
    expect(myriadDaos(s)).toBe(0);
    for (const id of ALL_DAO_ORDER) s.daos[id].level = MAX_DAO_LEVEL;
    expect(myriadDaos(s)).toBe(0);
    s.legacy.universe.epoch = EPOCHS.length;
    s.legacy.universe2.epoch = SECOND_EPOCHS.length;
    s.legacy.highestRealm = FINAL_REALM;
    expect(smallDaos(s)).toBe(SMALL_DAOS_TOTAL);
    expect(myriadDaos(s)).toBe(MYRIAD_DAOS_TOTAL);
  });

  it('adds half a percent for every hundred', () => {
    const g = game();
    g.state.legacy.universe.epoch = 1;
    const src = universeSources(g.state).find((x) => x.source.startsWith('The small Daos'));
    expect(src?.modifiers.map((m) => m.value)).toEqual([0.5, 0.5, 0.5]);
  });
});

// The Whip and the Fan, Daos of the game's own from roadmap stage 42 (release 2).
describe('the Dao of the Whip and the Dao of the Fan', () => {
  const struck = (g: Game) => {
    const c = g.state.combat!;
    c.enemyHp = 1e15;
    const start = c.enemyHp;
    for (let i = 0; i < 400; i++) {
      g.state.player.hp = 1e9;
      tickCombat(g, 0.25);
    }
    return start - g.state.combat!.enemyHp;
  };

  it('the whip and fan paths feed them', async () => {
    const { pathDaos } = await import('./systems/combat');
    expect(pathDaos('bian')).toEqual(['whip']);
    expect(pathDaos('shan')).toEqual(['fan']);
  });

  it('The Crack at the End: a crit brings the next strike sooner, so more of them come', () => {
    const swings = (whip: boolean) => {
      const g = game();
      if (whip) slot(g, 'whip', ABILITY_LEVEL + 2);
      fight(g, someMonster);
      let n = 0;
      g.blow = (b) => {
        if ((b.kind === 'strike' || b.kind === 'miss') && b.by === 'you') n++;
      };
      g.state.combat!.enemyHp = 1e15;
      for (let i = 0; i < 4000; i++) {
        g.state.player.hp = 1e9;
        tickCombat(g, 0.25);
      }
      return n;
    };
    expect(swings(true)).toBeGreaterThan(swings(false));
  });

  it('No Line to Block: at Unity, a plain strike cannot miss', () => {
    const m = MONSTERS[someMonster];
    m.evasion *= 1e6;
    try {
      const g = game();
      slot(g, 'whip', MAX_DAO_LEVEL - 1);
      fight(g, someMonster);
      const before = struck(g);
      g.state.combat = null;
      slot(g, 'whip', MAX_DAO_LEVEL);
      fight(g, someMonster);
      expect(atUnity(g.state, 'whip')).toBe(true);
      expect(struck(g)).toBeGreaterThan(before * 10 + 1);
    } finally {
      m.evasion /= 1e6;
    }
  });

  it('A Breath of Air gives back qi for a blow that misses, and The Wind Sent Back returns it', () => {
    const m = MONSTERS[someMonster];
    m.accuracy /= 1e6;
    try {
      const qiAfterMiss = (level: number) => {
        const g = game();
        if (level) slot(g, 'fan', level);
        fight(g, someMonster);
        const c = g.state.combat!;
        c.enemyHp = 1e15;
        c.playerAttackTimer = 1e9;
        g.state.player.qi = 0;
        c.enemyAttackTimer = 0;
        tickCombat(g, 0.001);
        return { qi: g.state.player.qi, dealt: 1e15 - c.enemyHp };
      };
      const none = qiAfterMiss(0);
      const fan = qiAfterMiss(ABILITY_LEVEL);
      expect(fan.qi).toBeGreaterThan(none.qi);
      expect(fan.dealt).toBe(0);
      expect(qiAfterMiss(MAX_DAO_LEVEL).dealt).toBeGreaterThan(0);
    } finally {
      m.accuracy *= 1e6;
    }
  });

  it('a save from before has both, not yet begun', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(7, 0)));
    delete raw.daos.whip;
    delete raw.daos.fan;
    raw.version = 115;
    const up = upgradeRaw(raw);
    expect(up.daos.whip).toMatchObject({ level: 0, percent: 0, epiphany: false, confusionSec: 0 });
    expect(up.daos.fan.level).toBe(0);
  });
});

describe('combat Daos retuned from the Dao simulation (docs/COMBAT-DAO-SIM.md, 2026-12-10)', () => {
  const sourceOf = (g: Game, name: string) => daoAbilitySources(g.state).find((x) => x.source === name);

  it('Nothing Between counts the fist path\'s own weapons as an empty hand, and nothing else', () => {
    const g = game();
    slot(g, 'fist');
    g.state.equipment.weapon = null;
    expect(sourceOf(g, 'Nothing Between')).toBeDefined();
    g.state.equipment.weapon = 'iron_knuckles';
    expect(sourceOf(g, 'Nothing Between')).toBeDefined();
    g.state.equipment.weapon = 'iron_sword';
    expect(sourceOf(g, 'Nothing Between')).toBeUndefined();
  });

  it('The River Inside brings lifesteal of its own, so its heal works on any path', () => {
    const g = game();
    const before = playerStats(g.state, g.mods()).lifesteal;
    slot(g, 'blood');
    expect(playerStats(g.state, g.mods()).lifesteal).toBeCloseTo(before + DAO_ABILITY_BY_DAO.blood!.extra![0]);
  });
});

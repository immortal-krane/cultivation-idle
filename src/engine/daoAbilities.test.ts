import { describe, expect, it } from 'vitest';
import { ABILITY_LEVEL, DAO_ABILITIES, DAO_ABILITY_BY_DAO } from '../data/daoAbilities';
import { ALL_DAO_ORDER, DAOS, MAX_DAO_LEVEL, unityInPlaceOfOwn, type DaoId } from '../data/daos';
import { FINAL_REALM, REALMS } from '../data/realms';
import { SMALL_DAO_THEMES, smallDaoAt } from '../data/smallDaos';
import { EPOCHS, MYRIAD_DAOS_TOTAL, SECOND_EPOCHS, SMALL_DAOS_TOTAL } from '../data/universe';
import { MONSTERS } from '../data/combat';
import { PATHS } from '../data/combat';
import type { PathId } from '../data/types';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { abilityAwake, abilitySlotBlocker, abilitySlotCount, abilityTier, abilityValue } from './systems/daoAbilities';
import { endLife, lifeImprintBreakdown, rebirthState } from './systems/legacy';
import { awakenDaos, daoWakeRealm } from './systems/memory';
import { daoPower, daoRealmBlocker, gainInsight, isDaoReady, ownDaoGateMet } from './systems/dao';
import { myriadDaos, smallDaos, universeSources } from './systems/universe';
import { newCombatState, tickCombat } from './systems/combat';

function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.state.created = true;
  return g;
}

function slot(g: Game, id: DaoId, level = ABILITY_LEVEL): void {
  g.state.daos[id].level = level;
  g.state.legacy.daoBuild.combat = [id];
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

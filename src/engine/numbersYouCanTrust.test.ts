import { describe, expect, it } from 'vitest';
import { DAOS, DAO_PERCENT_MAX, daoOpen, type DaoId } from '../data/daos';
import { ITEMS } from '../data/items';
import { PHYSIQUES } from '../data/roots';
import { DAY_REAL_SEC } from '../data/time';
import { devourOnlyRank, RANKED_TREASURES } from '../data/treasures';
import { awakenInnate, bornGenius } from './systems/ascent';
import { daoRealmBlocker, isDaoAtBottleneck, isDaoReady } from './systems/dao';
import { finalStatChanges } from './systems/gearCompare';
import { journeyDays, reachable, travelTo } from './systems/map';
import { inSeclusion, tickSeclusion } from './systems/seclusion';
import { abandonMission, acceptMission, missionProgress, PERIL_HOURS } from './systems/sect';
import { grantTreasure, temperBlocker } from './systems/treasures';
import { LIFE_BURNS, burnYears } from '../data/lifespan';
import { SECRET_REALMS, sealItemId } from '../data/secretRealms';
import { WORLD_BOSS_RESPAWN_HOURS } from '../data/worldBosses';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, type MissionState, type PastLife } from './state';
import { newCombatState } from './systems/combat';
import { gainInsight } from './systems/dao';
import { addItem } from './systems/inventory';
import { burnBlocker, effectiveLifespan, endLife, lifeImprintBreakdown, rebirthState, wheelTurnings, yearsLeft } from './systems/legacy';
import { enterWithSeal } from './systems/secretRealm';
import { tickWorldBoss } from './systems/worldBoss';

// Roadmap stage 36, "Numbers you can trust": the outside review of 2026-11-12 (docs/reviews/2026-11-12),
// findings F29, F31, F35, F36, F37, F47 and F51, each reproduced before it was fixed.

const HOUR = 3_600_000;

function made(seed = 4): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

describe('burning years (F37)', () => {
  it('costs exactly the years it names, whatever share of lifespan you have', () => {
    const g = made();
    const s = g.state;
    s.player.realm = 4;
    s.legacy.perks.ageless = 1;
    g.invalidate();
    const burn = LIFE_BURNS[0];
    const years = burnYears(burn, s.player.realm);
    const before = yearsLeft(s, g.mods());
    expect(burnBlocker(s, g.mods(), burn.id)).toBeNull();
    expect(g.burnLife(burn.id)).toBe(true);
    expect(before - yearsLeft(s, g.mods())).toBeCloseTo(years, 6);
  });
});

describe('the Vow of Few Years (F29)', () => {
  it('really shortens the life it pays for', () => {
    const g = made();
    const s = g.state;
    s.player.realm = 4;
    const full = effectiveLifespan(s, g.mods());
    s.legacy.vow = 'fewYears';
    g.invalidate();
    expect(effectiveLifespan(s, g.mods())).toBeCloseTo(full * 0.6, 6);
  });

  it('leaves a life already sworn to it before the change as it was', () => {
    const raw = JSON.parse(JSON.stringify(made().state)) as { version: number; legacy: Record<string, unknown>; player: Record<string, unknown> };
    raw.version = 109;
    raw.legacy.vow = 'fewYears';
    delete raw.legacy.lifetime;
    const up = upgradeRaw(raw);
    expect(up.player.lifespanCutWaived).toBe(true);
    const g = new Game(up, 'test');
    g.save = () => {};
    up.legacy.vow = null;
    g.invalidate();
    const without = effectiveLifespan(up, g.mods());
    up.legacy.vow = 'fewYears';
    g.invalidate();
    expect(effectiveLifespan(up, g.mods())).toBeCloseTo(without, 6);
    // And the next life sworn to it pays in full.
    up.player.realm = 3;
    endLife(g, 'voluntary');
    expect(rebirthState(up)!.player.lifespanCutWaived).toBeUndefined();
  });
});

describe('every life counts, not only the last fifty (F31)', () => {
  const life = (realm: number): PastLife => ({ life: 1, name: 'x', realm, stage: 0, cause: 'voluntary', imprints: 1, ageYears: 20, endedAt: 0, breakdown: [] });

  it('keeps the wheel and the best climb when early lives drop off the list', () => {
    let g = made();
    // One great life, then sixty short ones: the great one falls out of the list of fifty.
    for (const realm of [8, ...Array.from({ length: 60 }, () => 1)]) {
      g.state.player.realm = realm;
      endLife(g, 'voluntary');
      const next = new Game(rebirthState(g.state)!, 'test');
      next.save = () => {};
      g = next;
    }
    expect(g.state.legacy.pastLives.length).toBe(50);
    expect(g.state.legacy.pastLives.some((l) => l.realm === 8)).toBe(false);
    expect(wheelTurnings(g.state)).toBe(1);
    // Reaching realm 8 again is ground walked before: a quarter, not paid again in full.
    g.state.player.realm = 8;
    expect(lifeImprintBreakdown(g.state).some((p) => /^Reached/.test(p.label))).toBe(false);
  });

  it('counts an old save’s wheel from the lives it has on record', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as { version: number; legacy: Record<string, unknown> };
    raw.version = 109;
    raw.legacy.pastLives = [life(2), life(5), life(4), life(1), life(3), life(6)];
    delete raw.legacy.lifetime;
    const up = upgradeRaw(raw);
    expect(up.legacy.lifetime.turned).toBe(3);
    expect(up.legacy.lifetime.furthest).toBe(6);
    expect(wheelTurnings(up)).toBe(3);
  });
});

describe('a world boss returns on time (F36)', () => {
  it('whether or not the last was claimed, and pays an unclaimed share as it goes', () => {
    for (const share of [0, 0.2]) {
      const g = made();
      const s = g.state;
      s.player.realm = 1;
      tickWorldBoss(g, 0);
      const wb = s.worldBoss;
      wb.playerDamage = wb.maxHp * share;
      wb.hp = 0;
      wb.slainAt = HOUR;
      const stones = s.spiritStones;
      tickWorldBoss(g, HOUR + WORLD_BOSS_RESPAWN_HOURS * HOUR);
      expect(wb.slainAt, `share ${share}`).toBeNull();
      expect(wb.hp).toBe(wb.maxHp);
      if (share > 0) expect(s.spiritStones).toBeGreaterThan(stones);
    }
  });
});

describe('a secret realm and a hunt never run at once (F35)', () => {
  it('breaks off the hunt at the door, and no fight starts while inside', () => {
    const g = made();
    const s = g.state;
    const first = SECRET_REALMS[0];
    s.player.realm = first.maxRealm + 3;
    s.player.hp = 1e12;
    s.action = { type: 'combat', regionId: 'azureFoothills', monsterId: 'spiritRabbit' };
    s.combat = newCombatState('spiritRabbit');
    addItem(s, sealItemId(first.id), 1);
    expect(enterWithSeal(g, first.id, new Date(2026, 10, 1, 15).getTime())).toBe(true);
    expect(s.action).toBeNull();
    expect(s.combat).toBeNull();
    g.startCombat('azureFoothills', 'spiritRabbit');
    expect(s.action).toBeNull();
  });
});

describe('Seek the Dao counts the insight a full Dao banks (F47)', () => {
  it('counts what the bank took', () => {
    const g = made();
    const s = g.state;
    s.player.realm = 6;
    const id = (Object.keys(DAOS) as DaoId[]).find((d) => daoOpen(s.player.realm, d) && s.daos[d])!;
    s.daos[id].percent = DAO_PERCENT_MAX;
    const before = s.stats.insightGained ?? 0;
    gainInsight(g, id, 50);
    expect(s.daos[id].banked ?? 0).toBeGreaterThan(0);
    expect((s.stats.insightGained ?? 0) - before).toBeGreaterThan(0);
  });
});

// ── Release 2 ────────────────────────────────────────────────────────────────────────────────

describe('a Dao is ready only when an attempt can be made (F09)', () => {
  it('waits on a catalyst at a Dao Barrier', () => {
    const g = made();
    const s = g.state;
    s.player.realm = 12;
    const id = (Object.keys(DAOS) as DaoId[]).find((d) => daoOpen(s.player.realm, d) && s.daos[d])!;
    s.daos[id].level = 2;
    s.daos[id].percent = DAO_PERCENT_MAX;
    if (!isDaoAtBottleneck(s, id) || daoRealmBlocker(s, id)) return;
    expect(isDaoReady(s, id)).toBe(false);
    addItem(s, 'dao_enlightenment_tea', 1);
    expect(isDaoReady(s, id)).toBe(true);
  });
});

describe('gear compared by the numbers combat uses (F10)', () => {
  it('shows attack rising when a weapon fills an empty hand', () => {
    const g = made();
    g.state.equipment.weapon = null;
    const weapon = Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && (i.equip.modifiers ?? []).some((m) => m.key === 'attackFlat'))!;
    const changes = finalStatChanges(g.state, weapon.id);
    expect(changes.find((c) => c.id === 'attack')?.after).toBeGreaterThan(changes.find((c) => c.id === 'attack')?.before ?? Infinity);
  });
});

describe('an awakened body counts as heaven’s (F17)', () => {
  it('as genius talent at the Heavenly Gates', () => {
    const g = made();
    expect(bornGenius(g.state)).toBe(false);
    expect(awakenInnate(g, PHYSIQUES[0].id)).toBe(true);
    expect(bornGenius(g.state)).toBe(true);
  });
});

describe('treasures keep to their Ranking’s rules (F19)', () => {
  it('tempering stops where only devouring goes', () => {
    const g = made();
    const top = RANKED_TREASURES.find((t) => t.rank === devourOnlyRank(t) + 1)!;
    const inst = grantTreasure(g, top.id, 0)!;
    inst.subdued = true;
    expect(temperBlocker(g.state, inst.uid)).toMatch(/Only devouring/);
  });
});

describe('a journey keeps the length it began with (F13)', () => {
  it('when a breakthrough on the road shortens the roads', () => {
    const g = made();
    const s = g.state;
    s.action = null;
    s.spiritStones = 1e9;
    s.player.realm = 30;
    const to = reachable(s).find((r) => r.realmReq <= s.player.realm)!;
    s.player.realm = to.realmReq;
    expect(travelTo(g, to.id)).toBe(true);
    const before = journeyDays(s);
    s.player.realm = 30;
    expect(journeyDays(s)).toBeCloseTo(before, 6);
  });
});

describe('a perilous mission’s day starts when you accept it (F22)', () => {
  it('posted while you are away, it waits; declined, it costs nothing', () => {
    const g = made();
    const s = g.state;
    s.sect.id = 'azureCloud';
    const m: MissionState = { uid: 99, type: 'hunt', target: 'x', qty: 10, stat: 'kill_x', base: 0, contribution: 100, stones: 10, perilous: true };
    s.sect.missions = [m];
    s.stats.kill_x = 50;
    expect(missionProgress(s, m).value).toBe(0);
    s.lastUpdate += 48 * HOUR;
    g.update(s.lastUpdate);
    expect(s.sect.missions.some((x) => x.uid === 99)).toBe(true);
    const contribution = s.sect.contribution;
    expect(acceptMission(g, 99)).toBe(true);
    expect(m.deadline).toBe(s.lastUpdate + PERIL_HOURS * HOUR);
    expect(m.base).toBe(50);
    s.sect.missions = [{ ...m, uid: 100, deadline: undefined }];
    abandonMission(g, 100);
    expect(s.sect.contribution).toBe(contribution);
  });
});

describe('seclusion runs its length and reports what was taken (F32-F34)', () => {
  it('a term sealed mid-day runs its full length', () => {
    const g = made();
    const s = g.state;
    s.action = null;
    s.player.realm = 3;
    s.player.ageYears = 20;
    s.time.worldSec = DAY_REAL_SEC * 10.5;
    expect(g.beginSeclusion('short', 'qi')).toBe(true);
    s.time.worldSec += DAY_REAL_SEC * 6.9;
    tickSeclusion(g);
    expect(inSeclusion(s)).toBe(true);
    s.time.worldSec += DAY_REAL_SEC * 0.2;
    tickSeclusion(g);
    expect(inSeclusion(s)).toBe(false);
  });

  it('says so when no Dao could take the insight in, and adds up repeated terms', () => {
    const g = made();
    const s = g.state;
    s.action = null;
    s.player.realm = 3;
    s.player.ageYears = 20;
    for (const d of Object.values(s.daos)) d.percent = DAO_PERCENT_MAX;
    g.setSeclusionRepeat(true);
    expect(g.beginSeclusion('short', 'insight')).toBe(true);
    for (let i = 0; i < 2; i++) {
      s.time.worldSec += DAY_REAL_SEC * 8;
      tickSeclusion(g);
    }
    const r = s.seclusion.pendingReport!;
    expect(r.terms).toBe(2);
    expect(r.insight).toBe(0);
    expect(r.insightOffered).toBeGreaterThan(0);
  });
});

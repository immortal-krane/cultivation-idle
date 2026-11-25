import { describe, expect, it } from 'vitest';
import {
  ALL_DAO_ORDER,
  CONCEPT_DAO_REALM,
  DAO_CATEGORIES,
  DAO_ORDER,
  daoInsightBar,
  DAOS,
  daosIn,
  GREAT_DAO_REALM,
  insightToNext,
  masteryBonusPct,
  MAX_DAO_LEVEL,
  ownDaoRequirement,
  UNIQUE_LEVEL_REALM_REQ,
  daoLevelRealmReq,
  type DaoId,
} from '../data/daos';
import { REALMS } from '../data/realms';
import { CROPS } from '../data/farming';
import { harvest } from './systems/farming';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { breakthroughChance } from './systems/cultivation';
import { contemplateBlocker, contemplationGainPerSec, contemplationRate, feedDaos, isDaoAtBottleneck, isDaoReady, masteredDaos, masteryModifierSources, tickContemplation, timeToBottleneck } from './systems/dao';

// The Daos (the owner's list): eighty-four in four kinds, each fed by what it is about; your own Dao
// asked by the immortal realms; Dao Mastery; and the Dao page's pass.

function game(realm = 3): Game {
  const g = new Game(createInitialState(6, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  return g;
}

describe('the eighty-four Daos', () => {
  it('are the owner’s four kinds, every one named and given a bonus', () => {
    expect(ALL_DAO_ORDER).toHaveLength(84);
    expect(daosIn('elemental')).toHaveLength(18);
    expect(daosIn('conceptual')).toHaveLength(20);
    expect(daosIn('cosmological')).toHaveLength(20);
    expect(daosIn('specialized')).toHaveLength(26);
    for (const id of ALL_DAO_ORDER) {
      expect(DAOS[id].perLevel.length, id).toBeGreaterThan(0);
      expect(DAOS[id].passiveSource, id).toBeTruthy();
    }
    expect(new Set(ALL_DAO_ORDER.map((id) => DAOS[id].name)).size).toBe(84);
  });

  it('keep the first eight, so everyone’s progress carries over', () => {
    for (const id of DAO_ORDER) expect(ALL_DAO_ORDER).toContain(id);
    expect(DAOS.strength.name).toBe('Dao of Body Refinement');
  });

  it('open by kind: Elemental and Specialized at once, Conceptual at Spirit Severing, Cosmological at Earth Immortal', () => {
    const g = game(0);
    expect(contemplateBlocker(g.state, 'magma')).toBeNull();
    expect(contemplateBlocker(g.state, 'alchemy')).toBeNull();
    expect(contemplateBlocker(g.state, 'karma')).not.toBeNull();
    g.state.player.realm = CONCEPT_DAO_REALM;
    expect(contemplateBlocker(g.state, 'karma')).toBeNull();
    expect(contemplateBlocker(g.state, 'time')).not.toBeNull();
    g.state.player.realm = GREAT_DAO_REALM;
    expect(contemplateBlocker(g.state, 'time')).toBeNull();
  });

  it('later kinds are slower: a Conceptual level hours, a Cosmological half a day and more', () => {
    expect(daoInsightBar('fire', 2)).toBe(insightToNext(2));
    expect(daoInsightBar('karma', 0)).toBeGreaterThan(insightToNext(3));
    expect(daoInsightBar('time', 0)).toBeGreaterThan(daoInsightBar('karma', 0));
    const g = game(GREAT_DAO_REALM);
    g.state.player.luck = 50;
    expect(timeToBottleneck(g, 'time')! / 3600).toBeGreaterThan(4);
  });
});

describe('fed by what they are about', () => {
  it('a profession feeds its own Dao: alchemy, the Dao of Alchemy', () => {
    const g = game();
    const before = g.state.daos.alchemy.percent;
    feedDaos(g, ['alchemy', 'fire'], 100);
    expect(g.state.daos.alchemy.percent).toBeGreaterThan(before);
  });

  it('a harvest feeds the Dao of Life as well as Wood (auto-farming included)', () => {
    const g = game(8);
    g.state.farming.plots[0] = { crop: CROPS[0].id, growthSec: 1e9, fertilized: false };
    const total = () => g.state.daos.life.level * 100 + g.state.daos.life.percent;
    const before = total();
    expect(harvest(g, 0)).toBe(true);
    expect(total()).toBeGreaterThan(before);
  });

  it('a Dao not yet open takes nothing, and what was meant for it goes to the rest', () => {
    const g = game(0);
    feedDaos(g, ['karma'], 1000);
    expect(g.state.daos.karma.percent).toBe(0);
    feedDaos(g, ['wood', 'life'], 100);
    const woodOnly = g.state.daos.wood.percent;
    const h = game(0);
    feedDaos(h, ['wood'], 100);
    expect(woodOnly).toBeCloseTo(h.state.daos.wood.percent, 5);
  });

  it('meditating in Frostpeak teaches ice and snow', () => {
    const g = game();
    g.state.map.regionId = 'frostpeak';
    g.meditate();
    g.simulate(600, 1);
    expect(g.state.daos.ice.percent + g.state.daos.ice.level).toBeGreaterThan(0);
  });
});

describe('your own Dao, asked by the immortal realms', () => {
  it('asks nothing below Earth Immortal, then one level more each realm, to nine for Dao Ancestor', () => {
    expect(ownDaoRequirement(GREAT_DAO_REALM - 1)).toBe(0);
    expect(ownDaoRequirement(GREAT_DAO_REALM)).toBe(1);
    expect(ownDaoRequirement(REALMS.length - 1)).toBe(MAX_DAO_LEVEL);
    for (let r = GREAT_DAO_REALM; r < REALMS.length; r++) expect(UNIQUE_LEVEL_REALM_REQ[ownDaoRequirement(r)], REALMS[r].name).toBeLessThanOrEqual(r - 1);
  });

  it('stands in the breakthrough to Earth Immortal until your own Dao is there', () => {
    const g = game(GREAT_DAO_REALM - 1);
    const own = () => breakthroughChance(g, []).requirements.find((r) => r.label.includes('own Dao'))!;
    expect(own().met).toBe(false);
    g.state.uniqueDao = { id: 'yinYang', level: 1, percent: 0, epiphany: false, confusionSec: 0 };
    expect(own().met).toBe(true);
  });
});

describe('Dao Mastery', () => {
  it('is gentle: each Dao at Unity a little more than the last', () => {
    expect(masteryBonusPct(1)).toBe(1);
    expect(masteryBonusPct(10)).toBeCloseTo(12.3, 5);
    expect(masteryBonusPct(83)).toBeLessThan(300);
  });

  it('pays only in the immortal realms, and a whole kind mastered adds its own bonus', () => {
    const g = game(GREAT_DAO_REALM - 1);
    for (const id of daosIn('elemental')) g.state.daos[id as DaoId].level = MAX_DAO_LEVEL;
    expect(masteredDaos(g.state)).toBe(18);
    expect(masteryModifierSources(g.state)).toEqual([]);
    g.state.player.realm = GREAT_DAO_REALM;
    const names = masteryModifierSources(g.state).map((x) => x.source);
    expect(names).toContain('Dao Mastery (18 mastered)');
    expect(names).toContain(DAO_CATEGORIES.find((c) => c.id === 'elemental')!.set.name);
  });
});

describe('the contemplation rate the Dao page shows', () => {
  it('counts insight bonuses, as the real gain does (hentaiko)', () => {
    const g = game();
    const real = g.mods();
    g.mods = () => ({ ...real, insightPct: (real.insightPct ?? 0) + 50 });
    expect(contemplationGainPerSec(g)).toBeCloseTo(contemplationRate(g) * (1 + g.mods().insightPct / 100));
    g.contemplate('wood');
    const before = g.state.stats.insightGained ?? 0;
    tickContemplation(g, 1);
    expect((g.state.stats.insightGained ?? 0) - before).toBeCloseTo(contemplationGainPerSec(g));
  });
});

describe('contemplating on into a full Dao', () => {
  it('returns to meditation when the Dao fills, instead of earning nothing', () => {
    const g = game();
    g.contemplate('wood');
    g.state.daos.wood.percent = 100;
    tickContemplation(g, 1);
    expect(g.state.action).toEqual({ type: 'meditate' });
  });

  it('moves on to the first Dao in the queue that can still take insight', () => {
    const g = game();
    g.setDaoQueue(['fire', 'water', 'earth']);
    g.state.daos.fire.percent = 100;
    g.contemplate('wood');
    g.state.daos.wood.confusionSec = 300;
    tickContemplation(g, 1);
    // Fire is full at its bottleneck, so water is next.
    expect(g.state.action).toEqual({ type: 'contemplate', daoId: 'water' });
  });

  it('keeps a queue of at most five, without repeats', () => {
    const g = game();
    g.setDaoQueue(['fire', 'fire', 'water', 'earth', 'metal', 'wood', 'sword']);
    expect(g.state.daoQueue).toEqual(['fire', 'water', 'earth', 'metal', 'wood']);
  });

  it('Dao Confusion clears with time on every Dao, not only the first eight (a player’s Dao of Gu)', () => {
    const g = game();
    g.state.daos.gu.confusionSec = 300;
    g.state.daos.wood.confusionSec = 300;
    g.simulate(400, 1);
    expect(g.state.daos.gu.confusionSec).toBe(0);
    expect(g.state.daos.wood.confusionSec).toBe(0);
  });

  it('Samsara comes faster for every life lived', () => {
    const g = game(CONCEPT_DAO_REALM);
    g.contemplate('samsara');
    tickContemplation(g, 100);
    const once = g.state.daos.samsara.percent;
    const h = game(CONCEPT_DAO_REALM);
    h.state.legacy.lives = 4;
    h.contemplate('samsara');
    tickContemplation(h, 100);
    expect(h.state.daos.samsara.percent).toBeGreaterThan(once * 1.5);
  });
});

describe('a save from before', () => {
  it('has every new Dao not begun, and the Dao of Life and Death becomes the Dao of Life', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 39;
    for (const id of ALL_DAO_ORDER) if (!DAO_ORDER.includes(id)) delete raw.daos[id];
    raw.daos.lifeDeath = { level: 1, percent: 40, epiphany: false, confusionSec: 0 };
    raw.daoNext = 'lifeDeath';
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    for (const id of ALL_DAO_ORDER) expect(up.daos[id], id).toBeDefined();
    expect(up.daos.life.level).toBe(1);
    expect((up.daos as Record<string, unknown>).lifeDeath).toBeUndefined();
    expect(up.daoQueue).toEqual(['life']);
  });
});

describe('a Dao ready to break through', () => {
  it('is full, open to your realm and unclouded: one waiting on a higher realm is full but not ready', () => {
    const g = new Game(createInitialState(6, 0), 'test');
    const s = g.state;
    // A Dao whose next level asks for more than the realm you are at.
    const id = ALL_DAO_ORDER.find((d) => [1, 2, 3, 4, 5, 6, 7, 8].some((lv) => daoLevelRealmReq(d, lv) > 0))!;
    const level = [1, 2, 3, 4, 5, 6, 7, 8].find((lv) => daoLevelRealmReq(id, lv) > 0)! - 1;
    s.daos[id].level = level;
    s.daos[id].percent = 100;
    s.player.realm = daoLevelRealmReq(id, level + 1) - 1;
    // A catalyst in hand, in case the next level is a Dao Barrier: this is about the realm.
    s.bank.dao_enlightenment_tea = 1;
    expect(isDaoAtBottleneck(s, id)).toBe(true);
    expect(isDaoReady(s, id), 'counted ready while the realm holds it back').toBe(false);
    s.player.realm += 1;
    expect(isDaoReady(s, id)).toBe(true);
    s.daos[id].confusionSec = 30;
    expect(isDaoReady(s, id), 'counted ready while clouded').toBe(false);
  });
});

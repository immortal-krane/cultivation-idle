import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER, DAO_ORDER, daoInsightBar, GREAT_BAR_BASE, GREAT_BAR_GROWTH, GREAT_DAO_ORDER, GREAT_DAO_REALM, insightToNext, masteryBonusPct, MAX_DAO_LEVEL, ownDaoRequirement, UNIQUE_LEVEL_REALM_REQ } from '../data/daos';
import { REALMS } from '../data/realms';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { breakthroughChance } from './systems/cultivation';
import { contemplateBlocker, masteredDaos, masteryModifierSource, tickContemplation, timeToBottleneck } from './systems/dao';

// The Dao page's pass (Roadmap stage 4) and the owner's design for the immortal realms: your own
// Dao required, the Great Daos, and Dao Mastery.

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

describe('your own Dao, asked by the immortal realms', () => {
  it('asks nothing below Earth Immortal, then one level more each realm, to nine for Dao Ancestor', () => {
    expect(ownDaoRequirement(GREAT_DAO_REALM - 1)).toBe(0);
    expect(ownDaoRequirement(GREAT_DAO_REALM)).toBe(1);
    expect(ownDaoRequirement(REALMS.length - 1)).toBe(MAX_DAO_LEVEL);
  });

  it('every level asked is already open in the realm below it', () => {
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

describe('the Great Daos', () => {
  it('there are more of them, and each level is a long road: hours at Earth Immortal, days after', () => {
    expect(GREAT_DAO_ORDER.length).toBeGreaterThanOrEqual(8);
    expect(daoInsightBar(GREAT_DAO_ORDER[0], 0)).toBe(GREAT_BAR_BASE);
    expect(daoInsightBar(GREAT_DAO_ORDER[0], 3)).toBeCloseTo(GREAT_BAR_BASE * GREAT_BAR_GROWTH ** 3, 5);
    expect(daoInsightBar(DAO_ORDER[0], 2)).toBe(insightToNext(2));
    // At Earth Immortal, luck 50, no bonus: the first level takes more than a few hours of contemplation.
    const g = game(GREAT_DAO_REALM);
    g.state.player.luck = 50;
    g.contemplate(GREAT_DAO_ORDER[0]);
    expect(timeToBottleneck(g, GREAT_DAO_ORDER[0])! / 3600).toBeGreaterThan(4);
  });

  it('cannot be contemplated before Earth Immortal, and can from it', () => {
    const g = game(GREAT_DAO_REALM - 1);
    const id = GREAT_DAO_ORDER[0];
    expect(contemplateBlocker(g.state, id)).not.toBeNull();
    g.contemplate(id);
    expect(g.state.action?.type).not.toBe('contemplate');
    g.state.player.realm = GREAT_DAO_REALM;
    g.contemplate(id);
    expect(g.state.action).toEqual({ type: 'contemplate', daoId: id });
  });

  it('a save from before them has them, not begun', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 38;
    for (const id of GREAT_DAO_ORDER) delete raw.daos[id];
    delete raw.daoNext;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    for (const id of ALL_DAO_ORDER) expect(up.daos[id].level).toBe(0);
    expect(up.daoNext).toBeNull();
  });
});

describe('Dao Mastery', () => {
  it('each Dao at Unity is worth more than the last', () => {
    expect(masteryBonusPct(1)).toBe(1);
    expect(masteryBonusPct(3)).toBe(6);
    expect(masteryBonusPct(4) - masteryBonusPct(3)).toBeGreaterThan(masteryBonusPct(3) - masteryBonusPct(2));
  });

  it('counts the eight, the Great Daos and your own, and pays only in the immortal realms', () => {
    const g = game(GREAT_DAO_REALM - 1);
    g.state.daos.sword.level = MAX_DAO_LEVEL;
    g.state.daos.fire.level = MAX_DAO_LEVEL;
    g.state.daos.space.level = MAX_DAO_LEVEL;
    g.state.uniqueDao = { id: 'yinYang', level: MAX_DAO_LEVEL, percent: 0, epiphany: false, confusionSec: 0 };
    expect(masteredDaos(g.state)).toBe(4);
    expect(masteryModifierSource(g.state)).toBeNull();
    g.state.player.realm = GREAT_DAO_REALM;
    const src = masteryModifierSource(g.state)!;
    expect(src.modifiers.every((m) => m.value === masteryBonusPct(4))).toBe(true);
    expect(g.mods().attackPct).toBeGreaterThan(0);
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

  it('moves on to the Dao chosen to follow it', () => {
    const g = game();
    g.setDaoNext('water');
    g.contemplate('wood');
    g.state.daos.wood.confusionSec = 300;
    tickContemplation(g, 1);
    expect(g.state.action).toEqual({ type: 'contemplate', daoId: 'water' });
  });

  it('says how long until the bottleneck, less the further along', () => {
    const g = game();
    const empty = timeToBottleneck(g, 'wood')!;
    g.state.daos.wood.percent = 50;
    expect(timeToBottleneck(g, 'wood')!).toBeCloseTo(empty / 2, 5);
  });
});

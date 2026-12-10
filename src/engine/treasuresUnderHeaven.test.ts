import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { titleEarned } from '../data/titles';
import { FOUNDER_TREASURES, HEAVENLY_COLLECTION, IMMORTAL_COLLECTION, IMMORTAL_RANKED, NASCENT_TREASURES, RANKED_TREASURES, TREASURE_BY_ID } from '../data/treasures';
import { Game } from './game';
import { deserialize, serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { checkAchievements } from './systems/achievements';
import { tickAuction } from './systems/auction';
import { addItem } from './systems/inventory';
import { resolveOpportunity } from './systems/opportunities';
import { progressLeads } from './systems/treasureLeads';
import { findTreasure, grantTreasure, heavenlyCollected, immortalCollected, previewFeed, temperBlocker, temperCost, temperTreasure, treasureDef } from './systems/treasures';
import { DAY_REAL_SEC } from '../data/time';

// Treasures Under Heaven: every place of the Heavenly Treasure Ranking held at least once, across
// the lives of one cultivator (systems/treasures.ts, recordHeavenlyTreasure).

const DEED = ACHIEVEMENT_BY_ID.treasuresUnderHeaven;
const byRank = (rank: number) => RANKED_TREASURES.find((t) => t.rank === rank)!;

function game(realm = 4): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.player.realm = realm;
  return g;
}
function own(g: Game, rank: number) {
  const inst = grantTreasure(g, byRank(rank).id, 0)!;
  inst.subdued = true;
  return inst;
}
const seen = (g: Game) => [...g.state.legacy.heavenlyTreasures];

describe('Treasures Under Heaven', () => {
  it('counts exactly the twenty-four places of the Heavenly Ranking, paid 25 Dao Imprints and a title', () => {
    expect(HEAVENLY_COLLECTION).toEqual(RANKED_TREASURES.map((t) => t.id));
    expect(RANKED_TREASURES.map((t) => t.rank)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    expect(DEED).toMatchObject({ imprints: 25, title: 'Bearer of the Twenty-Four', needs: { realm: 2 } });
    expect(DEED.progress(game().state)).toEqual([0, 24]);
  });

  it('counts a treasure from an encounter the moment it arrives, wild', () => {
    const g = game(2);
    g.state.opportunities.inbox = [{ uid: 50, id: 'earthFireVent', foundAt: 0, realm: 2 }];
    g.state.daos.fire.level = 3;
    expect(resolveOpportunity(g, 50, 'study')?.success).toBe(true);
    const got = g.state.treasures.owned.at(-1)!;
    expect(got.subdued).toBe(false);
    expect(seen(g)).toEqual([got.defId]);
  });

  it('counts an auction win and a lead that pays off, and nothing for a duplicate or a lead still open', () => {
    const g = game(2);
    const s = g.state;
    s.auction.lots = [{ uid: 1, kind: 'treasure', defId: 'cold_marrow_ice', qty: 1, bid: 100, leader: 'you', rivals: [], settled: false, outcome: null }];
    s.auction.openedDay = 0;
    s.auction.nextDay = 999;
    s.time.worldSec = 2 * DAY_REAL_SEC;
    s.spiritStones = 1000;
    tickAuction(g);
    expect(seen(g)).toEqual(['cold_marrow_ice']);
    // A second copy is another treasure, not another place.
    grantTreasure(g, 'cold_marrow_ice', 0);
    expect(seen(g)).toEqual(['cold_marrow_ice']);

    s.treasures.leads = [{ defId: 'stone_vein_essence', regionId: 'r', progress: 0, need: 2 }];
    progressLeads(g, 'r');
    expect(seen(g)).toEqual(['cold_marrow_ice']);
    progressLeads(g, 'r');
    expect(seen(g)).toEqual(['cold_marrow_ice', 'stone_vein_essence']);
  });

  it('never counts a treasure made by hand, a founder’s or an Immortal one', () => {
    const g = game(12);
    grantTreasure(g, NASCENT_TREASURES[0].id, 0);
    grantTreasure(g, FOUNDER_TREASURES[0].id, 0);
    for (const t of IMMORTAL_RANKED) grantTreasure(g, t.id, 0);
    expect(seen(g)).toEqual([]);
    expect(TREASURE_BY_ID.no_such_thing).toBeUndefined();
    expect(grantTreasure(g, 'no_such_thing', 0)).toBeNull();
    expect(seen(g)).toEqual([]);
  });

  it('counts each place a feeding climbs into, two in one meal; the preview counts none', () => {
    const g = game(2);
    const eater = own(g, 18);
    const foods = Array.from({ length: 10 }, () => own(g, 18).uid);
    const before = seen(g);
    expect(before).toEqual([byRank(18).id]);
    const p = previewFeed(g.state, eater.uid, foods)!;
    expect(p.rankTo).toBeLessThanOrEqual(16);
    expect(seen(g)).toEqual(before);
    g.devourTreasures(eater.uid, foods);
    expect(treasureDef(findTreasure(g.state, eater.uid)!).rank).toBe(p.rankTo);
    for (let r = 18; r >= p.rankTo; r--) expect(seen(g), `rank ${r}`).toContain(byRank(r).id);
  });

  it('counts the devour-only top four as they are climbed into', () => {
    const g = game(5);
    const eater = own(g, 5);
    for (let i = 0; i < 3; i++) g.devourTreasures(eater.uid, [own(g, 5).uid]);
    expect(treasureDef(eater).rank).toBe(4);
    expect(seen(g)).toContain(byRank(4).id);
  });

  it('counts a place tempered into, and nothing when tempering is refused at the devour-only edge', () => {
    const g = game(5);
    const s = g.state;
    const inst = own(g, 6);
    inst.devourPoints = 2.5;
    const cost = temperCost(s, inst);
    addItem(s, cost.core, cost.cores * 2);
    s.spiritStones = cost.stones * 2;
    expect(temperTreasure(g, inst.uid)?.climbed).toBe(true);
    expect(inst.defId).toBe(byRank(5).id);
    expect(seen(g)).toContain(byRank(5).id);
    s.time.worldSec += DAY_REAL_SEC;
    inst.devourPoints = 2.5;
    expect(temperBlocker(s, inst.uid)).toMatch(/Only devouring/);
    const count = heavenlyCollected(s);
    expect(temperTreasure(g, inst.uid)).toBeNull();
    expect(heavenlyCollected(s)).toBe(count);
    expect(seen(g)).not.toContain(byRank(4).id);
  });

  it('pays once at the twenty-fourth place, and keeps it all through reload and rebirth', () => {
    const g = game(4);
    const s = g.state;
    s.legacy.heavenlyTreasures = HEAVENLY_COLLECTION.filter((id) => id !== 'whisper_wind_pearl');
    expect(checkAchievements(g)).not.toContain(DEED.id);
    const imprints = s.legacy.imprints;
    expect(DEED.progress(s)).toEqual([23, 24]);
    const pearl = grantTreasure(g, 'whisper_wind_pearl', 0)!;
    // The rank 24 pearl is also the last of the twenty that can be found (The Twenty Found, 12).
    expect(checkAchievements(g)).toEqual(expect.arrayContaining([DEED.id, 'twentyFound']));
    expect(s.legacy.imprints).toBe(imprints + 25 + ACHIEVEMENT_BY_ID.twentyFound.imprints);
    expect(titleEarned(s, DEED.id)).toBe(true);
    // Eaten, it stays counted; checked again, nothing more is paid.
    s.treasures.owned = s.treasures.owned.filter((t) => t.uid !== pearl.uid);
    expect(checkAchievements(g)).toEqual([]);
    expect(s.legacy.imprints).toBe(imprints + 25 + ACHIEVEMENT_BY_ID.twentyFound.imprints);

    const loaded = deserialize(serialize(s));
    expect(loaded.legacy.heavenlyTreasures).toHaveLength(24);
    g.endLife();
    g.reincarnate();
    expect(g.state.legacy.lives).toBeGreaterThan(0);
    expect(g.state.treasures.owned).toEqual([]);
    expect(g.state.legacy.heavenlyTreasures).toHaveLength(24);
    expect(g.state.legacy.achievements[DEED.id]).toBeTruthy();
    const after = g.state.legacy.imprints;
    expect(checkAchievements(g)).not.toContain(DEED.id);
    expect(g.state.legacy.imprints).toBe(after);
  });

  it('seeds an older save from the places its vault proves, and no others', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(164);
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    delete raw.legacy.heavenlyTreasures;
    const t = (defId: string, uid: number) => ({ uid, defId, subdued: false, devourPoints: 2.9, devoured: 3, foundAt: 0, temperedDay: -1 });
    // A climber now at rank 7 proves rank 7 only, not the places it passed through.
    raw.treasures.owned = [t('six_paths_reincarnation_flame', 1), t('six_paths_reincarnation_flame', 2), t(IMMORTAL_RANKED[0].id, 3), t(FOUNDER_TREASURES[0].id, 4), t(NASCENT_TREASURES[0].id, 5)];
    raw.version = 162;
    const state = upgradeRaw(raw);
    expect(state.legacy.heavenlyTreasures).toEqual(['six_paths_reincarnation_flame']);
    // A save with no vault starts from nothing.
    const empty = JSON.parse(JSON.stringify(createInitialState(2, 0)));
    delete empty.legacy.heavenlyTreasures;
    empty.version = 162;
    expect(upgradeRaw(empty).legacy.heavenlyTreasures).toEqual([]);
  });

  it('seeds a save stamped 163 by another branch of the cutover, and keeps one that already counted', () => {
    // Written by the player bug batch, say: version 163, and no Heavenly ledger at all.
    const other = JSON.parse(JSON.stringify(createInitialState(3, 0)));
    delete other.legacy.heavenlyTreasures;
    other.treasures.owned = [{ uid: 1, defId: 'whisper_wind_pearl', subdued: true, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1 }];
    other.version = 163;
    expect(upgradeRaw(other).legacy.heavenlyTreasures).toEqual(['whisper_wind_pearl']);
    // Written by this branch: its ledger already holds places the vault no longer proves, and keeps them.
    const mine = JSON.parse(JSON.stringify(createInitialState(4, 0)));
    mine.legacy.heavenlyTreasures = ['void_devouring_flame', 'stone_vein_essence'];
    mine.version = 163;
    expect(upgradeRaw(mine).legacy.heavenlyTreasures).toEqual(['void_devouring_flame', 'stone_vein_essence']);
  });

  it('is kept per cultivator: another cultivator’s save starts empty', () => {
    const a = game(2);
    grantTreasure(a, 'whisper_wind_pearl', 0);
    const b = game(2);
    expect(seen(a)).toEqual(['whisper_wind_pearl']);
    expect(seen(b)).toEqual([]);
  });
});

// Treasures Under Immortal: the same for the Immortal Ranking, in legacy.immortalTreasures (optional).
describe('Treasures Under Immortal', () => {
  const IMM = ACHIEVEMENT_BY_ID.treasuresUnderImmortal;

  it('counts exactly the sixteen places of the Immortal Ranking, paid 25 Dao Imprints and a title', () => {
    expect(IMMORTAL_COLLECTION).toEqual(IMMORTAL_RANKED.map((t) => t.id));
    expect(IMMORTAL_RANKED.map((t) => t.rank)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(IMM).toMatchObject({ imprints: 25, title: 'Bearer of the Sixteen', needs: { realm: Math.min(...IMMORTAL_RANKED.map((t) => t.realmReq)) } });
    expect(IMM.progress(game().state)).toEqual([0, 16]);
  });

  it('counts an Immortal treasure once, apart from the Heavenly ones, and keeps it through rebirth', () => {
    const g = game(12);
    const s = g.state;
    delete s.legacy.immortalTreasures; // a save from before the list began
    const last = IMMORTAL_COLLECTION.at(-1)!;
    grantTreasure(g, last, 0);
    grantTreasure(g, last, 0);
    expect(s.legacy.immortalTreasures).toEqual([last]);
    expect(s.legacy.heavenlyTreasures).toEqual([]);
    expect(immortalCollected(s)).toBe(1);

    s.legacy.immortalTreasures = IMMORTAL_COLLECTION.filter((id) => id !== IMMORTAL_COLLECTION[0]);
    expect(checkAchievements(g)).not.toContain(IMM.id);
    expect(IMM.progress(s)).toEqual([15, 16]);
    const imprints = s.legacy.imprints;
    grantTreasure(g, IMMORTAL_COLLECTION[0], 0);
    expect(checkAchievements(g)).toContain(IMM.id);
    expect(s.legacy.imprints).toBe(imprints + 25);
    expect(titleEarned(s, IMM.id)).toBe(true);

    expect(deserialize(serialize(s)).legacy.immortalTreasures).toHaveLength(16);
    g.endLife();
    g.reincarnate();
    expect(g.state.treasures.owned).toEqual([]);
    expect(g.state.legacy.immortalTreasures).toHaveLength(16);
    expect(IMM.progress(g.state)).toEqual([16, 16]);
  });

  it('counts an Immortal treasure a save from before the list still carries', () => {
    const g = game(12);
    delete g.state.legacy.immortalTreasures;
    g.state.treasures.owned.push({ uid: 99, defId: IMMORTAL_COLLECTION[5], subdued: true, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1 });
    expect(IMM.progress(g.state)).toEqual([1, 16]);
  });
});

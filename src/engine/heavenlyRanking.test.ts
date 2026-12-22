import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../data/achievements';
import { achievementCeiling, killCeiling, KILLS_FREE, KILLS_PER_PLAYED_SEC, powerCeiling, WEALTH_CEILING_BASE, WEALTH_CEILING_GROWTH, wealthCeiling } from '../data/heavenlyRanking';
import { MONSTERS } from '../data/combat';
import { RACES } from '../data/races';
import { REALMS } from '../data/realms';
import { gearUp } from './balance/sim';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { challengeBlocker, challengeCultivator, rankingRow, trustedBuild, type RankingEntry } from './systems/heavenlyRanking';

// The Heavenly Ranking (roadmap stage 9): what is published, what the database will take, and a
// duel against another player's build.

const SQL = readFileSync('supabase/migrations/005_heavenly_ranking.sql', 'utf8');
/** The realms past Dao Ancestor widened the checks (migrations 007 and 011). */
const SQL_BEYOND = readFileSync('supabase/migrations/011_path_beyond.sql', 'utf8');
/** The power ceiling as it stands: ten thousand times a realm's strength (009), a hundred times more from Boundless Transcendent up (048). */
const SQL_CEILING = readFileSync('supabase/migrations/048_top_realm_power_room.sql', 'utf8');
const NOW = new Date(2026, 10, 3, 12).getTime();
const ME = { userId: 'me-uuid', slot: 0 };

function cultivator(realm = 4, seed = 9): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Lin Yuan', gender: 'male', root: { grade: 'earth', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  gearUp(g, realm);
  return g;
}

function entry(g: Game, userId = 'them-uuid'): RankingEntry {
  return { user_id: userId, slot: 0, ...rankingRow(g) };
}

describe('what the database will take', () => {
  it('holds the same power ceilings as the game', () => {
    const block = SQL_CEILING.slice(SQL_CEILING.indexOf('power <= (array['), SQL_CEILING.indexOf(']::numeric[])'));
    const numbers = [...block.matchAll(/\d\.\d+e\d+/g)].map((m) => Number(m[0]));
    expect(numbers).toHaveLength(REALMS.length);
    numbers.forEach((n, r) => expect(Math.abs(n - powerCeiling(r)) / powerCeiling(r), `realm ${r}`).toBeLessThan(1e-9));
  });

  it('accepts every race, realm and achievement count the game can send', () => {
    // The races past the first four were let in by migration 035, which replaced 005's list.
    const races = readFileSync('supabase/migrations/035_more_races.sql', 'utf8').replace(/--.*$/gm, '');
    for (const r of RACES) expect(races).toContain(`'${r.id}'`);
    expect(SQL_BEYOND).toContain(`realm between 0 and ${REALMS.length - 1}`);
    expect(ACHIEVEMENTS.length).toBeLessThanOrEqual(1000);
  });

  it('publishes a row inside every check, at every realm, for a prepared cultivator', () => {
    for (let realm = 0; realm < REALMS.length; realm++) {
      const row = rankingRow(cultivator(realm));
      expect(row.name.length).toBeLessThanOrEqual(24);
      expect(row.stage).toBeLessThanOrEqual(9);
      expect(row.power, `realm ${realm}`).toBeLessThan(powerCeiling(realm) / 20);
      expect(row.build!.realm).toBe(realm);
      expect(JSON.stringify(row.build).length).toBeLessThan(4000);
    }
  });

  it('keeps the owner’s hide switch out of the players’ hands', () => {
    const insert = SQL.slice(SQL.indexOf('grant insert'), SQL.indexOf('on public.cultivators to authenticated;'));
    expect(insert).not.toContain('hidden');
    const update = SQL.slice(SQL.indexOf('grant update'));
    expect(update.slice(0, update.indexOf(';'))).not.toContain('hidden');
  });
});

describe('another player’s build', () => {
  it('is believed when it is what the game would send', () => {
    expect(trustedBuild(entry(cultivator()))).not.toBeNull();
  });

  it('is refused when forged: too strong for its realm, the wrong realm, or not numbers', () => {
    const e = entry(cultivator(1));
    expect(trustedBuild({ ...e, build: { ...e.build!, attack: e.build!.attack * 1e9 } })).toBeNull();
    expect(trustedBuild({ ...e, realm: 2 })).toBeNull();
    expect(trustedBuild({ ...e, build: { ...e.build!, maxHp: Number.NaN } })).toBeNull();
    expect(trustedBuild({ ...e, build: null as unknown as RankingEntry['build'] })).toBeNull();
  });
});

describe('a duel', () => {
  it('needs you signed in and on the ranking, never yourself, and once a day each', () => {
    const g = cultivator();
    const them = entry(cultivator(4, 2));
    expect(challengeBlocker(g.state, them, null, NOW)).toMatch(/Sign in/);
    expect(challengeBlocker(g.state, them, ME, NOW)).toMatch(/Join the ranking/);
    g.state.online.ranked = true;
    expect(challengeBlocker(g.state, { ...them, user_id: ME.userId }, ME, NOW)).toMatch(/That is you/);
    expect(challengeBlocker(g.state, them, ME, NOW)).toBeNull();
    const stones = g.state.spiritStones;
    expect(challengeCultivator(g, them, ME, NOW)).not.toBeNull();
    expect(g.state.stats.playerDuels).toBe(1);
    expect(g.state.spiritStones).toBe(stones);
    expect(challengeCultivator(g, them, ME, NOW)).toBeNull();
    expect(challengeBlocker(g.state, them, ME, NOW + 86_400_000)).toBeNull();
  });

  it('is won more often against a weaker cultivator than a stronger one', () => {
    let vsWeak = 0;
    let vsStrong = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const g = cultivator(4, seed);
      g.state.online.ranked = true;
      if (challengeCultivator(g, { ...entry(cultivator(3, seed + 50)), user_id: 'weak' }, ME, NOW)!.won) vsWeak++;
      if (challengeCultivator(g, { ...entry(cultivator(5, seed + 90)), user_id: 'strong' }, ME, NOW)!.won) vsStrong++;
    }
    expect(vsWeak).toBeGreaterThan(vsStrong);
  });
});

describe('the save', () => {
  it('starts off the ranking, and an old save does too', () => {
    const g = cultivator();
    expect(g.state.online.ranked).toBe(false);
    g.setRanked(true);
    expect(deserialize(serialize(g.state)).online.ranked).toBe(true);
    const old = JSON.parse(serialize(g.state));
    delete old.online;
    old.version = 73;
    expect(deserialize(JSON.stringify(old)).online).toMatchObject({ ranked: false, duels: {} });
  });
});

describe('a board read without its builds', () => {
  const sameRealm = () => {
    const g = new Game(createInitialState(9, 0), 'test');
    g.state.online.ranked = true;
    return g;
  };
  const entry = (g: Game): RankingEntry => ({ ...rankingRow(g), user_id: 'them', slot: 0 });
  const me = { userId: 'me', slot: 0 };

  it('can still be challenged before the build has been fetched', () => {
    const g = sameRealm();
    const { build: _, ...withoutBuild } = entry(g);
    expect(challengeBlocker(g.state, withoutBuild, me, 0)).toBeNull();
  });

  it('refuses a build that came back unreadable, and fights nobody without one', () => {
    const g = sameRealm();
    expect(challengeBlocker(g.state, { ...entry(g), build: null }, me, 0)).toMatch(/cannot be read/);
    const { build: _, ...withoutBuild } = entry(g);
    expect(challengeCultivator(g, withoutBuild, me, 0)).toBeNull();
    expect(g.state.online.duels).toEqual({});
  });
});

describe('the list of who looks wrong', () => {
  it('holds the same power ceilings as the game', () => {
    const sql = readFileSync('supabase/migrations/048_top_realm_power_room.sql', 'utf8');
    const block = sql.slice(sql.indexOf('select (array['), sql.indexOf(']::numeric[])[for_realm'));
    const numbers = [...block.matchAll(/\d\.\d+e\d+/g)].map((m) => Number(m[0]));
    expect(numbers).toHaveLength(REALMS.length);
    numbers.forEach((n, r) => expect(Math.abs(n - powerCeiling(r)) / powerCeiling(r), `realm ${r}`).toBeLessThan(1e-9));
  });
});

describe('the ceiling on wealth', () => {
  it('stays under what the database allows, at every realm', () => {
    for (let realm = 0; realm < REALMS.length; realm++) expect(wealthCeiling(realm)).toBeLessThan(WEALTH_CEILING_BASE * Math.pow(WEALTH_CEILING_GROWTH, realm));
  });

  it('is the number the newest migration writes', () => {
    const sql = readFileSync('supabase/migrations/023_ranking_wealth_keeps_up.sql', 'utf8');
    expect(sql).toContain(`check (wealth <= ${WEALTH_CEILING_BASE} * power(${WEALTH_CEILING_GROWTH}::numeric, realm::numeric))`);
    expect(sql).toContain(`0.9 * ${WEALTH_CEILING_BASE} * power(${WEALTH_CEILING_GROWTH}::numeric, c.realm::numeric)`);
  });

  it('holds what real players hold (2026-11-14)', () => {
    // A first-life Golden Immortal with 271.4 quadrillion was held at 946.7 trillion.
    expect(wealthCeiling(12)).toBeGreaterThan(271.4e15 * 10);
  });

  it('holds a real rich cultivator, and brings an impossible fortune down to it', () => {
    // Far above the richest real rows on the board at the time: 56.6e18 at realm 28, 7.3e24 at 36.
    expect(wealthCeiling(28)).toBeGreaterThan(56.6e18 * 100);
    expect(wealthCeiling(36)).toBeGreaterThan(7.3e24 * 100);
    expect(wealthCeiling(8)).toBeLessThan(1e200);
  });

  it('does not pin the Immortal realms at one number (2026-11-15)', () => {
    // An Immortal King (realm 14) with 1.5 sextillion showed 122.7 quintillion, as did another; a
    // Heaven Immortal and a Golden Immortal sat on their ceilings too.
    expect(wealthCeiling(14)).toBeGreaterThan(1.5e21 * 1000);
    expect(wealthCeiling(10)).toBeGreaterThan(730.5e15 * 1000);
    expect(wealthCeiling(12)).toBeGreaterThan(9.5e18 * 1000);
  });

  it('grows at least as fast as a monster purse, realm to realm', () => {
    const purse: number[] = [];
    for (const m of Object.values(MONSTERS)) purse[m.realm] = Math.max(purse[m.realm] ?? 0, m.spiritStones[1]);
    // Each realm's ceiling stays at least a hundred million of its richest monster's purses.
    purse.forEach((p, r) => p && expect(wealthCeiling(r) / p, `realm ${r}`).toBeGreaterThan(1e8));
  });
});

describe('achievements and kills the game could give (migration 025, Vrekar 2026-11-22)', () => {
  const SQL_COUNTS = readFileSync('supabase/migrations/025_ranking_true_counts.sql', 'utf8');
  // The achievement ceiling as it stands now: 032 raised it for the chaos achievements (stage 61),
  // 038 for the achievement audit, 043 for Treasures Under Immortal and Heavenly Demon, 044 to 047 and
  // 049 for the audit's waiting list.
  const SQL_ACH = readFileSync('supabase/migrations/049_ring_of_seasons_achievement_ceiling.sql', 'utf8');

  /** The migration's achievement ceiling, worked out from the numbers it writes. */
  function sqlCeiling(realm: number, lives: number): number {
    const body = SQL_ACH.slice(SQL_ACH.indexOf('function public.ranking_achievement_ceiling'));
    let n = Number(/select (\d+)/.exec(body)![1]);
    for (const m of body.matchAll(/case when for_lives < (\d+) then (\d+) else 0 end/g)) if (lives < Number(m[1])) n -= Number(m[2]);
    const top = Number(/greatest\(0, (\d+) - for_realm\)/.exec(body)![1]);
    if (lives <= 1) n -= Math.max(0, top - realm);
    for (const m of body.matchAll(/case when for_lives <= 1 and for_realm < (\d+) then (\d+) else 0 end/g)) if (lives <= 1 && realm < Number(m[1])) n -= Number(m[2]);
    return n;
  }

  it('holds the same achievement ceiling as the game, every realm and life', () => {
    for (let lives = 1; lives <= 8; lives++) {
      for (let realm = 0; realm < REALMS.length; realm++) expect(sqlCeiling(realm, lives), `realm ${realm}, life ${lives}`).toBe(achievementCeiling(realm, lives));
    }
    // Every achievement, from the sixth life on: a new one needs a new migration.
    expect(achievementCeiling(REALMS.length - 1, 6)).toBe(ACHIEVEMENTS.length);
  });

  it('refuses every achievement in a third life', () => {
    expect(ACHIEVEMENTS.length).toBe(248);
    expect(achievementCeiling(40, 3)).toBe(245);
    expect(248).toBeGreaterThan(sqlCeiling(40, 3));
  });

  it('marks the achievements that need lives truly: none of them can be earned sooner', () => {
    for (const d of ACHIEVEMENTS.filter((x) => x.needs?.lives)) {
      const g = cultivator(REALMS.length - 1);
      const past = d.needs!.lives! - 2;
      g.state.legacy.lives = past;
      g.state.legacy.pastLives = Array.from({ length: past }, () => ({ ...g.state.legacy.pastLives[0], realm: 41 }) as never);
      const [value, target] = d.progress(g.state);
      expect(value, d.id).toBeLessThan(target);
    }
  });

  it('marks the realms truly: a first life has none above the one it stands on', () => {
    const g = cultivator(12);
    for (const d of ACHIEVEMENTS.filter((x) => x.needs?.realm !== undefined && !x.needs.lives)) {
      const [value, target] = d.progress(g.state);
      // A realm's own achievement is had on reaching it; the others (Treasures Under Heaven) need more.
      if (d.needs!.realm! > 12 || d.id.startsWith('realm')) expect(value >= target, d.id).toBe(d.needs!.realm! <= 12);
    }
  });

  it('holds the same kill ceiling as the game', () => {
    expect(SQL_COUNTS).toContain(`max_kills := ${KILLS_FREE} + ${KILLS_PER_PLAYED_SEC} * new.played;`);
    expect(SQL_COUNTS).toContain(`new.kills > ${KILLS_FREE} + ${KILLS_PER_PLAYED_SEC} * new.played`);
    expect(SQL_COUNTS).toMatch(/grant insert \(played\) on public\.cultivators to authenticated;/);
    expect(SQL_COUNTS).toMatch(/grant update \(played\) on public\.cultivators to authenticated;/);
  });

  it('never sends more than the ceilings, nor achievements the game no longer has', () => {
    const g = cultivator(3);
    for (const d of ACHIEVEMENTS) g.state.legacy.achievements[d.id] = 1;
    g.state.legacy.achievements['an_old_one_since_removed'] = 1;
    g.state.stats.kills = 1_000_000;
    g.state.playSec = 3600;
    const row = rankingRow(g);
    expect(row.achievements).toBe(achievementCeiling(3, 1));
    expect(row.kills).toBe(killCeiling(3600));
    expect(row.played).toBe(3600);
  });

  it('leaves a real player’s numbers as they are', () => {
    const g = cultivator(8);
    g.state.legacy.lives = 2;
    g.state.legacy.achievements = { kills100: 1, realmQi: 1, rebirth: 1, an_old_one_since_removed: 1 };
    // Two hundred hours played, a busy farmer's 60,000 kills.
    g.state.playSec = 200 * 3600;
    g.state.stats.kills = 60_000;
    const row = rankingRow(g);
    expect(row.achievements).toBe(3);
    expect(row.kills).toBe(60_000);
    expect(row.lives).toBe(3);
  });

  it('would need over five days of nonstop killing for Vrekar’s million', () => {
    expect(killCeiling(5 * 86_400)).toBeLessThan(1_000_000);
  });
});

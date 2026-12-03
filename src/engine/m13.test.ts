import { describe, expect, it } from 'vitest';
import { FOUND_COST } from '../data/ownSect';
import { potency, RESISTANCE_CAP, RESISTANCE_DECAY_PER_DAY, RESISTANCE_PER_DOSE } from '../data/resistance';
import { DAY_REAL_SEC } from '../data/time';
import { RECLAIM_INTERVAL_DAYS, VEINS } from '../data/veins';
import { Game } from './game';
import { createInitialState } from './state';
import { runTrial, summonDemons, trialDifficulty, trialResolve } from './systems/heartDemon';
import { consumePill } from './systems/inventory';
import { purge, purgeBlocker, resistanceOf, resistedPills, tickResistance } from './systems/resistance';
import { playerRank, stele } from './systems/stele';
import { assaultBlocker, holderOf, isYours, sectMight, tickVeins, yourVeins } from './systems/veins';

// M13 Tier 2. See docs/SPEC.md (M13).

function newGame(seed = 21): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Contender',
    root: {
      grade: 'human',
      elements: [
        { element: 'wood', purity: 50 },
        { element: 'fire', purity: 50 },
        { element: 'earth', purity: 50 },
      ],
    },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian',
  });
  game.state.player.realm = 2;
  game.state.spiritStones = 5_000_000;
  return game;
}

describe('pill resistance', () => {
  it('a pill dulls as you lean on it, and never below a tenth', () => {
    expect(potency(0)).toBe(1);
    expect(potency(50)).toBeCloseTo(0.5);
    expect(potency(RESISTANCE_CAP)).toBeGreaterThanOrEqual(0.1);
    expect(potency(999)).toBeGreaterThanOrEqual(0.1);
  });

  it('taking the same pill raises resistance to that pill only', () => {
    const game = newGame();
    game.state.bank.qi_gathering_pill = 10;
    game.state.bank.minor_healing_pill = 10;

    consumePill(game, 'qi_gathering_pill', true);
    expect(resistanceOf(game.state, 'qi_gathering_pill')).toBe(RESISTANCE_PER_DOSE);
    // A different medicine is unaffected.
    expect(resistanceOf(game.state, 'minor_healing_pill')).toBe(0);

    consumePill(game, 'qi_gathering_pill', true);
    expect(resistanceOf(game.state, 'qi_gathering_pill')).toBe(RESISTANCE_PER_DOSE * 2);
  });

  it('resistance is capped, so a pill never becomes worthless', () => {
    const game = newGame();
    game.state.bank.qi_gathering_pill = 100;
    for (let i = 0; i < 40; i++) consumePill(game, 'qi_gathering_pill', true);
    expect(resistanceOf(game.state, 'qi_gathering_pill')).toBe(RESISTANCE_CAP);
  });

  it('leaving a pill alone lets the resistance fade', () => {
    const game = newGame();
    game.state.bank.qi_gathering_pill = 10;
    consumePill(game, 'qi_gathering_pill', true);
    consumePill(game, 'qi_gathering_pill', true);
    const before = resistanceOf(game.state, 'qi_gathering_pill');

    tickResistance(game);
    game.state.time.worldSec += DAY_REAL_SEC * 5;
    tickResistance(game);

    expect(resistanceOf(game.state, 'qi_gathering_pill')).toBeCloseTo(before - RESISTANCE_DECAY_PER_DAY * 5, 1);
  });

  it('a purge clears everything and charges real progress for it', () => {
    const game = newGame();
    game.state.bank.qi_gathering_pill = 10;
    for (let i = 0; i < 5; i++) consumePill(game, 'qi_gathering_pill', true);
    game.state.player.cultivation = 1000;
    game.state.circulation.purity = 50;
    expect(resistedPills(game.state).length).toBe(1);

    const stones = game.state.spiritStones;
    expect(purge(game)).toBeTruthy();

    expect(resistedPills(game.state)).toHaveLength(0);
    expect(game.state.spiritStones).toBeLessThan(stones);
    expect(game.state.player.cultivation).toBeLessThan(1000);
    expect(game.state.circulation.purity).toBeLessThan(50);
  });

  it('there is nothing to purge when nothing is dulled', () => {
    const game = newGame();
    expect(purgeBlocker(game.state)).toMatch(/Nothing to purge/);
    expect(purge(game)).toBeNull();
  });
});

describe('the ranking stele', () => {
  it('lists you alongside every rival, in order, with no ties in rank', () => {
    const game = newGame();
    const board = stele(game.state);
    expect(board.length).toBeGreaterThan(1);
    expect(board.filter((e) => e.isPlayer)).toHaveLength(1);
    expect(board.map((e) => e.rank)).toEqual(board.map((_, i) => i + 1));
    // Every name once.
    expect(new Set(board.map((e) => e.id)).size).toBe(board.length);
  });

  it('cultivating moves you up the slab', () => {
    const game = newGame();
    const before = playerRank(game.state);
    game.state.player.realm = 5;
    game.state.player.stage = 3;
    game.invalidate();
    expect(playerRank(game.state)).toBeLessThanOrEqual(before);
  });

  it('a wager you cannot cover is refused rather than overdrawn', () => {
    const game = newGame();
    game.state.spiritStones = 0;
    const rivalId = stele(game.state).find((e) => !e.isPlayer)!.id;
    expect(game.challengeRival(rivalId, 'stones')).toBeNull();
    expect(game.state.spiritStones).toBe(0);
  });

  it('a friendly bout costs no karma; demanding blood does', () => {
    const friendly = newGame();
    const rivalId = stele(friendly.state).find((e) => !e.isPlayer)!.id;
    const karmaBefore = friendly.state.player.karma;
    friendly.challengeRival(rivalId, 'nothing');
    expect(friendly.state.player.karma).toBe(karmaBefore);

    const bloody = newGame();
    bloody.challengeRival(rivalId, 'setback');
    expect(bloody.state.player.karma).toBeLessThan(karmaBefore);
  });

  it('refusing a challenge is allowed, and remembered', () => {
    const game = newGame();
    game.state.stele.pending = { rivalId: stele(game.state).find((e) => !e.isPlayer)!.id, stake: 'stones', atDay: 0 };
    const karma = game.state.player.karma;

    const r = game.answerSteleChallenge(false);
    expect(typeof r).toBe('string');
    expect(game.state.stele.pending).toBeNull();
    expect(game.state.stele.refused).toBe(1);
    expect(game.state.player.karma).toBeLessThan(karma);
  });
});

describe('heart demon trials', () => {
  it('a clean history summons only the mirror', () => {
    const game = newGame();
    const demons = summonDemons(game.state);
    expect(demons).toHaveLength(1);
    expect(demons[0].id).toBe('baseline');
  });

  it('what you did summons what accuses you', () => {
    const game = newGame();
    game.state.player.karma = -80;
    game.state.lineage.formerMasters.push('swordHermit');
    game.state.stele.refused = 2;

    const ids = summonDemons(game.state).map((d) => d.id);
    expect(ids).toContain('karmaDark');
    expect(ids).toContain('abandonedMaster');
    expect(ids).toContain('refusedChallenges');
    // The count is quoted back at you.
    expect(summonDemons(game.state).find((d) => d.id === 'refusedChallenges')!.accusation).toContain('2');
  });

  it('a master you left with their blessing does not summon the Empty Seat', () => {
    const game = newGame();
    game.state.lineage.formerMasters.push('swordHermit');
    game.state.lineage.lessons.push('swordHermit');
    expect(summonDemons(game.state).map((d) => d.id)).not.toContain('abandonedMaster');
    game.state.lineage.formerMasters.push('otherMaster');
    expect(summonDemons(game.state).map((d) => d.id)).toContain('abandonedMaster');
  });

  it('a heavier history is a harder trial', () => {
    const clean = newGame();
    const dirty = newGame();
    dirty.state.player.karma = -80;
    dirty.state.lineage.formerMasters.push('swordHermit');
    expect(trialDifficulty(dirty.state)).toBeGreaterThan(trialDifficulty(clean.state));
  });

  it('Dao Heart and Dao level are what answer it, not attack power', () => {
    const game = newGame();
    const weak = trialResolve(game.state, 0);
    game.state.player.daoHeart = 100;
    Object.values(game.state.daos)[0].level = 9;
    expect(trialResolve(game.state, 0)).toBeGreaterThan(weak);
  });

  it('passing steadies the Dao Heart and leaves a report to read', () => {
    const game = newGame();
    game.state.player.daoHeart = 100;
    Object.values(game.state.daos)[0].level = 9;
    game.state.heartDemon.seen = true;

    const report = runTrial(game, 3);
    expect(report.passed).toBe(true);
    expect(report.demons.length).toBeGreaterThan(0);
    expect(game.state.heartDemon.trials).toBe(1);
    expect(game.state.heartDemon.failures).toBe(0);
    // The player must be told, so the report is marked unread.
    expect(game.state.heartDemon.seen).toBe(false);
    expect(game.state.player.daoHeart).toBe(100); // already at the ceiling
  });

  it('failing costs Dao Heart and leaves the demon on you', () => {
    const game = newGame();
    game.state.player.daoHeart = 20;
    game.state.player.karma = -90;
    game.state.lineage.formerMasters.push('swordHermit');
    game.state.companions.exes.push('someone');

    const report = runTrial(game, 3);
    expect(report.passed).toBe(false);
    expect(game.state.player.daoHeart).toBeLessThan(20);
    expect(game.state.heartDemon.failures).toBe(1);
    expect(game.state.buffs.some((b) => b.id === 'heartDemon')).toBe(true);
  });
});

describe('spirit vein territory', () => {
  function withSect(): Game {
    const game = newGame();
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST + 5_000_000;
    game.foundOwnSect('Vein Holders', 'neutral', 'body');
    game.state.ownSect.halls = { discipleHall: 5, guardianFormation: 5 };
    return game;
  }

  it('every vein starts held by one of the old sects', () => {
    const game = newGame();
    for (const v of VEINS) {
      expect(holderOf(game.state, v.id)).toBe(v.heldBy);
      expect(isYours(game.state, v.id)).toBe(false);
    }
  });

  it('you cannot hold ground without a sect', () => {
    const game = newGame();
    expect(assaultBlocker(game.state, game, VEINS[0].id)).toMatch(/sect of your own/);
  });

  it('might comes from the sect, and holding ground ties it down', () => {
    const game = withSect();
    const free = sectMight(game.state, game);
    expect(free).toBeGreaterThan(0);

    game.state.veins.held[VEINS[0].id] = 'you';
    game.invalidate();
    // A garrison is might you cannot spend twice.
    expect(sectMight(game.state, game)).toBeLessThan(free);
  });

  it('a held vein pays daily and lifts your own cultivation', () => {
    const game = withSect();
    game.state.veins.held[VEINS[0].id] = 'you';
    game.invalidate();
    expect(game.mods().cultivationPct).toBeGreaterThan(0);

    tickVeins(game);
    const stones = game.state.spiritStones;
    game.state.time.worldSec += DAY_REAL_SEC * 3;
    tickVeins(game);
    expect(game.state.spiritStones).toBeGreaterThan(stones);
  });

  it('income catch-up is capped, so a year away is not a year of tribute', () => {
    const game = withSect();
    game.state.veins.held[VEINS[0].id] = 'you';
    tickVeins(game);
    const stones = game.state.spiritStones;

    game.state.time.worldSec += DAY_REAL_SEC * 5000;
    tickVeins(game);
    expect(game.state.spiritStones - stones).toBeLessThan(VEINS[0].stonesPerDay * 121);
  });

  it('the old sects come back for what you took', () => {
    const game = withSect();
    game.state.veins.held[VEINS[5].id] = 'you'; // the richest, and hardest to hold
    game.state.ownSect.halls = { guardianFormation: 1 };
    tickVeins(game);

    game.state.time.worldSec += DAY_REAL_SEC * (RECLAIM_INTERVAL_DAYS + 1);
    tickVeins(game);
    // Either they took it back or you held it, but the attempt happened.
    expect(game.state.veins.lost + game.state.veins.defended).toBeGreaterThan(0);
    if (game.state.veins.lost > 0) expect(yourVeins(game.state)).toHaveLength(0);
  });
});

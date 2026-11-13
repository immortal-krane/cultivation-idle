import { REALMS } from '../data/realms';
import { describe, expect, it } from 'vitest';
import { MONSTERS, PATHS } from '../data/combat';
import { npcEdge, npcTraining, RIVAL_BY_ID, rivalLag, RIVALS } from '../data/rivals';
import { geniusEdge } from '../data/cast';
import type { PathId } from '../data/types';
import { BROKEN_DAYS, DUEL_COOLDOWN_DAYS, PURSE_REFILL_PER_DAY } from '../data/stele';
import { DAY_REAL_SEC, YEAR_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { serialize, upgradeRaw } from './save';
import { climbImprints, lifeImprintBreakdown, recordLife, REPEAT_CLIMB_SHARE } from './systems/legacy';
import { duelPower, matchupNotes, matchupPower, monsterPower } from './systems/power';
import { CHASE_REALMS_PER_DAY, duelOdds, duelOddsAgainst, playerDuelStats, playerProgress, rivalProgress, rivalStats, rivalStatsAt, statsAtProgress, tickRivalChase } from './systems/rivals';
import { companionProgress, companionStats } from './systems/companions';
import { COMPANION_BY_ID } from '../data/companions';
import { gearUp, newSimGame } from './balance/sim';
import { giftCheck, giftOnStage, giveGift, isPeaceOffering, RIVAL_GIFT_RELATION, RIVAL_LOVED_GIFT_RELATION } from './systems/companions';
import { addItem } from './systems/inventory';
import { CHALLENGER_REACH, challenge, duelBlocker, FRIENDLY_BOUT_RELATION, playerRank, rivalPurse, steleOrder, tickStele, wagerAgainst } from './systems/stele';

// The Martial Stage, fixed (docs/SPEC.md, "The Martial Stage, fixed"): the stele moves by duels,
// every fight has limits, and strength is a number you can read.

function newGame(): Game {
  const game = new Game(createInitialState(21, 0), 'test');
  game.createCharacter({
    name: 'Duelist',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }, { element: 'earth', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  game.state.action = null;
  game.state.player.realm = 3;
  game.state.spiritStones = 1e12;
  return game;
}

/** Make the player overwhelmingly strong, so a duel is decided. */
function titan(g: Game) {
  g.state.player.realm = 9;
  // Rivals keep within a realm of you now, armed as rivals: a titan has to hit like one too.
  g.state.buffs.push({ id: 'titan', name: 'Titan', kind: 'state', remainingSec: 1e12, modifiers: [{ key: 'attackPct', value: 100000 }, { key: 'maxHpPct', value: 100000 }] });
  g.invalidate();
  g.state.player.hp = 1e18;
}

const today = (g: Game) => Math.floor(g.state.time.worldSec / DAY_REAL_SEC);

describe('the stele is ordered by duels', () => {
  it('starts ordered by strength, and your cultivation alone does not move you', () => {
    const g = newGame();
    const order = steleOrder(g.state, g);
    expect(order).toContain('you');
    g.state.stele.order = order;
    const rank = playerRank(g.state);
    g.state.player.realm = 8;
    g.invalidate();
    expect(playerRank(g.state)).toBe(rank);
  });

  it('beat someone above you and you take their place; they drop one', () => {
    const g = newGame();
    g.state.stele.order = steleOrder(g.state, g);
    // Put yourself last, then beat the one at the top.
    g.state.stele.order = [...g.state.stele.order.filter((x) => x !== 'you'), 'you'];
    const top = g.state.stele.order[0];
    titan(g);
    const r = challenge(g, top, 'nothing')!;
    expect(r.won).toBe(true);
    expect(g.state.stele.order[0]).toBe('you');
    expect(g.state.stele.order[1]).toBe(top);
  });
});

describe('winning a rival round', () => {
  it('a friendly bout earns a little respect whether you win or lose; a wager costs it', () => {
    const g = newGame();
    titan(g);
    g.state.rivals.guYan.relation = -80;
    challenge(g, 'guYan', 'nothing');
    expect(g.state.rivals.guYan.relation).toBe(-80 + FRIENDLY_BOUT_RELATION);

    const lose = newGame();
    lose.state.player.realm = 0;
    lose.state.time.worldSec += DAY_REAL_SEC * 2000;
    lose.state.rivals.guYan.relation = -80;
    expect(challenge(lose, 'guYan', 'nothing')!.won).toBe(false);
    expect(lose.state.rivals.guYan.relation).toBe(-80 + FRIENDLY_BOUT_RELATION);

    const rob = newGame();
    titan(rob);
    rob.state.time.worldSec += DAY_REAL_SEC * 720;
    rob.state.rivals.guYan.relation = 0;
    challenge(rob, 'guYan', 'stones');
    expect(rob.state.rivals.guYan.relation).toBe(-8);
  });

  it('a sworn enemy still takes a peace offering once a day, which mends the rivalry but courts nobody', () => {
    const g = newGame();
    g.state.rivals.guYan.relation = -90;
    expect(isPeaceOffering(g.state, 'guYan')).toBe(true);
    expect(giftOnStage(g.state, 'guYan')).toBe(true);
    addItem(g.state, 'jade_ginseng_soup', 2);
    expect(giveGift(g, 'guYan', 'jade_ginseng_soup', 0)).toBe(0);
    expect(g.state.rivals.guYan.relation).toBe(-90 + RIVAL_LOVED_GIFT_RELATION);
    expect(g.state.companions.affinity.guYan ?? 0).toBe(0);
    expect(giftCheck(g.state, 'guYan', 0).reason).toMatch(/today/);
    // A day later, an ordinary gift is worth a little less.
    addItem(g.state, 'spirit_grass', 1);
    giveGift(g, 'guYan', 'spirit_grass', DAY_MS);
    expect(g.state.rivals.guYan.relation).toBe(-90 + RIVAL_LOVED_GIFT_RELATION + RIVAL_GIFT_RELATION);
  });
});

const DAY_MS = 86_400_000;

describe('every duel has limits', () => {
  it('a rival cannot be challenged again for ten days', () => {
    const g = newGame();
    titan(g);
    challenge(g, 'guYan', 'nothing');
    expect(duelBlocker(g.state, 'guYan', 'nothing')).toMatch(/lately/);
    g.state.time.worldSec += DAY_REAL_SEC * DUEL_COOLDOWN_DAYS;
    expect(duelBlocker(g.state, 'guYan', 'nothing')).toBeNull();
  });

  it('a stone wager comes out of their purse, so the same rival cannot be robbed twice in a row', () => {
    const g = newGame();
    // Two years in, so Gu Yan is past the early realms and a day does not carry him into a richer one.
    g.state.time.worldSec += DAY_REAL_SEC * 720;
    titan(g);
    const full = rivalPurse(g.state, 'guYan');
    const wager = wagerAgainst(g.state, 'guYan');
    expect(wager).toBeLessThanOrEqual(full);
    const before = g.state.spiritStones;
    challenge(g, 'guYan', 'stones');
    expect(g.state.spiritStones - before).toBe(wager);
    expect(rivalPurse(g.state, 'guYan')).toBe(full - wager);
    // A day's refill is a tenth of a full purse.
    g.state.time.worldSec += DAY_REAL_SEC;
    expect(rivalPurse(g.state, 'guYan')).toBeLessThanOrEqual(full - wager + Math.ceil(full * PURSE_REFILL_PER_DAY));
  });

  it('someone broken in a life-and-death duel fights nobody until they mend', () => {
    const g = newGame();
    titan(g);
    challenge(g, 'guYan', 'setback');
    g.state.time.worldSec += DAY_REAL_SEC * DUEL_COOLDOWN_DAYS;
    expect(duelBlocker(g.state, 'guYan', 'nothing')).toMatch(/mending/);
    g.state.time.worldSec += DAY_REAL_SEC * BROKEN_DAYS;
    expect(duelBlocker(g.state, 'guYan', 'nothing')).toBeNull();
    expect(g.state.rivals.guYan.brokenUntilDay).toBeGreaterThan(0);
    expect(today(g)).toBeGreaterThan(g.state.rivals.guYan.brokenUntilDay);
  });

  it('the rivals fight among themselves while you are away', () => {
    const g = newGame();
    g.state.stele.lastChallengeDay = 0;
    g.state.stele.order = steleOrder(g.state, g);
    const start = [...g.state.stele.order];
    let moved = false;
    for (let i = 0; i < 40 && !moved; i++) {
      g.state.time.worldSec += DAY_REAL_SEC * 10;
      g.state.stele.pending = null;
      tickStele(g);
      moved = g.state.stele.order.join() !== start.join();
    }
    expect(moved).toBe(true);
  });
});

describe('combat power', () => {
  it('is one number for you, a rival and a monster, and grows with strength', () => {
    const g = newGame();
    const mine = duelPower(playerDuelStats(g)).power;
    expect(mine).toBeGreaterThan(0);
    expect(duelPower(rivalStats(g.state, RIVAL_BY_ID.linTian)).power).toBeGreaterThan(0);
    const weak = monsterPower(MONSTERS.spiritRabbit).power;
    const boss = monsterPower(MONSTERS.moonshadowWolfKing).power;
    expect(boss).toBeGreaterThan(weak);
    g.state.player.realm = 6;
    g.invalidate();
    expect(duelPower(playerDuelStats(g)).power).toBeGreaterThan(mine);
  });

  // The owner beat nobody with more combat power: the general number knew nothing of elements, root
  // mastery or which guard a blow meets, and named the wrong favourite in about one duel in ten.
  it('in a duel, the higher of the two numbers is the favourite, for every path, realm and rival', () => {
    const wrong: string[] = [];
    let clear = 0;
    for (const path of Object.keys(PATHS)) {
      for (const [realm, stage, days] of [[2, 3, 3], [3, 2, 20], [3, 7, 60], [4, 5, 120]]) {
        const g = newGame();
        g.state.player.activePath = path as PathId;
        g.state.player.realm = realm;
        g.state.player.stage = stage;
        g.state.time.worldSec += days * DAY_REAL_SEC;
        g.invalidate();
        const me = playerDuelStats(g);
        for (const r of RIVALS) {
          const m = matchupPower(me, rivalStats(g.state, r));
          const ratio = m.mine / m.theirs;
          // Within 5% it is a coin toss either way, and luck on the day decides it.
          if (ratio > 0.95 && ratio < 1.05) continue;
          clear++;
          const odds = duelOdds(g, r.id, 300);
          if (ratio > 1 !== odds > 0.5) wrong.push(`${path} at ${realm}: ${m.mine} against ${r.name}'s ${m.theirs}, odds ${Math.round(odds * 100)}%`);
        }
      }
    }
    expect(clear).toBeGreaterThan(100);
    expect(wrong).toEqual([]);
  });

  it('says why a duel leans away from the general numbers', () => {
    const g = newGame();
    const me = { ...playerDuelStats(g), element: 'wood' as const };
    const them = { ...rivalStats(g.state, RIVAL_BY_ID.linTian), element: 'metal' as const };
    expect(matchupNotes(me, them)).toContain('their Metal overcomes your Wood');
  });
});

describe('rebirth cannot be farmed', () => {
  it('a climb an earlier life already made pays a quarter', () => {
    const g = newGame();
    g.state.player.realm = 2;
    g.state.player.stage = 0;
    const firstTime = lifeImprintBreakdown(g.state).find((x) => x.label.startsWith('Reached'))!.value;
    expect(firstTime).toBeCloseTo(climbImprints(2, 0));
    g.state.legacy.pastLives.push({ life: 1, name: 'x', realm: 2, stage: 0, cause: 'voluntary', imprints: 0, ageYears: 20, endedAt: 0, breakdown: [] });
    g.state.legacy.lifetime = recordLife(g.state.legacy.lifetime, 2, 0);
    const parts = lifeImprintBreakdown(g.state);
    expect(parts.find((x) => x.label.startsWith('Reached'))).toBeUndefined();
    expect(parts.find((x) => x.label.startsWith('Ground'))!.value).toBeCloseTo(climbImprints(2, 0) * REPEAT_CLIMB_SHARE);
  });
});

describe('imprints for the whole ladder', () => {
  it('every realm pays more than the one below it, up to Dao Ancestor', () => {
    // It stopped at Spirit Severing: ending at Dao Ancestor paid the same as ending there.
    for (let r = 1; r < REALMS.length; r++) expect(climbImprints(r, 0), `realm ${r}`).toBeGreaterThan(climbImprints(r - 1, 0));
  });
});

describe('what a life can carry into the next', () => {
  // Carry-over perks only work if they are owned when the old life is handed over, and a life's
  // imprints used to arrive only after that: a first life's abode and skills were always lost.
  it('a life’s imprints are spendable on the end-of-life screen, and carry its abode over', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.createCharacter({ name: 'Elder', gender: 'male', root: { grade: 'human', elements: [{ element: 'earth', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.state.player.realm = 6;
    g.state.abode = { ...g.state.abode, location: 'dragonVein', rooms: { spiritVein: 5 } };
    g.endLife();
    expect(g.state.legacy.imprints).toBeGreaterThan(60);
    // The abode is the end of the Life branch of the imprint tree: the way there first.
    g.state.legacy.imprints += 100;
    for (const id of ['longLife', 'inheritedWealth', 'pillTolerance', 'soulBoundAbode']) g.buyPerk(id);
    expect(g.state.legacy.perks.soulBoundAbode).toBe(1);
    const after = g.state.legacy.imprints;
    g.reincarnate();
    expect(g.state.abode.location).toBe('dragonVein');
    // And nothing is paid twice.
    expect(g.state.legacy.imprints).toBe(after);
  });

  it('a save waiting on the end-of-life screen is credited when it loads', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.createCharacter({ name: 'Elder', gender: 'male', root: { grade: 'human', elements: [{ element: 'earth', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.state.player.realm = 3;
    g.endLife();
    const raw = JSON.parse(serialize(g.state));
    raw.legacy.imprints -= raw.legacy.ending.imprints;
    raw.version = 25;
    expect(upgradeRaw(raw).legacy.imprints).toBe(g.state.legacy.imprints);
  });
});

describe('rivals worth the name (rockinroll39, inirlan)', () => {
  it('a prepared cultivator and an average rival of the same rank are a real contest, not a walkover', () => {
    for (const realm of [4]) {
      const g = newSimGame(7);
      g.state.player.realm = realm;
      g.state.player.stage = REALMS[realm].stageNames.length - 1;
      gearUp(g, realm);
      // Mo Qingyu: middling talent (1.1), the plain middle of the slab, matched to your rank.
      const them = rivalStatsAt(playerProgress(g.state), RIVAL_BY_ID.moQingyu);
      const odds = duelOddsAgainst(g, 'moQingyu', them, 120);
      expect(odds, `realm ${realm}`).toBeGreaterThan(0.15);
      expect(odds, `realm ${realm}`).toBeLessThan(0.97);
      // And as she actually stands, behind you: the work you put in shows (inirlan).
      expect(duelOddsAgainst(g, 'moQingyu', rivalStats(g.state, RIVAL_BY_ID.moQingyu), 120), `realm ${realm}`).toBeGreaterThan(odds - 0.01);
    }
  });

  // The middle cultivator of each realm on the Heavenly Ranking on 2026-11-09 (realm: stage, power),
  // where three or more stood: a player with their Daos, bodies and past lives, which the balance bot
  // does not have. El [FATE]: past the early realms the Martial Stage "becomes too easy over time".
  const RANKED_MIDDLE: Record<number, [number, number]> = {
    6: [3, 1.63e6], 7: [2, 1.85e6], 8: [0, 1.6e7], 9: [0, 1.03e8], 10: [0, 4.57e8], 11: [3, 5.39e9],
    12: [0, 6.36e9], 13: [2, 3.28e10], 15: [3, 1.16e12], 17: [3, 1.15e13], 18: [1, 1.89e14],
  };

  /** A geared cultivator at this realm and stage, raised to this power with the rest of a build. */
  function ranked(realm: number, stage: number, power: number): Game {
    const g = newSimGame(7);
    g.state.player.realm = realm;
    g.state.player.stage = stage;
    gearUp(g, realm);
    const m = power / duelPower(playerDuelStats(g)).power;
    g.state.buffs.push({ id: 'build', name: 'The rest of a build', kind: 'state', remainingSec: 1e12, modifiers: [{ key: 'attackPct', value: (m - 1) * 100 }, { key: 'maxHpPct', value: (m - 1) * 100 }] });
    g.invalidate();
    g.state.player.hp = 1e30;
    return g;
  }

  it('past the early realms, the middle cultivator of the ranking is favoured against an average rival, but not by a mile', () => {
    for (const [r, [stage, power]] of Object.entries(RANKED_MIDDLE)) {
      const realm = Number(r);
      const g = ranked(realm, stage, power);
      const at = playerProgress(g.state);
      const average = rivalStatsAt(at, RIVAL_BY_ID.moQingyu);
      expect(duelOddsAgainst(g, 'moQingyu', average, 120), `realm ${realm}, odds`).toBeGreaterThan(0.5);
      // It was 10 to 250 times the average rival's power from Great Ascension up.
      const times = power / duelPower(average).power;
      expect(times, `realm ${realm}, times the average rival`).toBeGreaterThan(1.2);
      expect(times, `realm ${realm}, times the average rival`).toBeLessThan(8);
    }
  });

  it('a rival is the same person on every page: the Martial Stage and the Dao Companion agree', () => {
    const g = newSimGame(7);
    g.state.player.realm = 9;
    for (const r of RIVALS.filter((x) => COMPANION_BY_ID[x.id])) {
      expect(companionStats(g.state, r.id), r.id).toEqual(rivalStats(g.state, r));
      expect(companionProgress(g.state, r.id), r.id).toBe(rivalProgress(g.state, r));
    }
  });

  it('a wandering companion trains as the rivals do, from Void Refinement up (El [FATE])', () => {
    const g = newSimGame(7);
    const def = COMPANION_BY_ID.yunQingxuan;
    // Years into a life, so she stands well up the climb.
    g.state.time.worldSec = 40 * YEAR_REAL_SEC;
    const progress = companionProgress(g.state, def.id);
    const plain = statsAtProgress(progress + geniusEdge(def.id), def.talent, def.element, PATHS[def.path].damageType, def.root);
    expect(plain.realm).toBeGreaterThanOrEqual(6);
    const st = companionStats(g.state, def.id);
    expect(st.attack).toBeCloseTo(plain.attack * npcTraining(plain.realm), 0);
    expect(st.defense.physical).toBeCloseTo(plain.defense.physical * npcTraining(plain.realm), 0);
    expect(npcTraining(plain.realm)).toBeGreaterThan(1);
    // Rivals past Dao Ancestor are armed as well as trained: there was no edge there at all.
    expect(npcEdge(19)).toBeGreaterThan(npcEdge(17));
  });

  it('a fast climb pulls clear of them, and they close the gap in a few days (Mostnongenericname)', () => {
    const g = newGame();
    g.state.player.realm = 8;
    const lin = RIVAL_BY_ID.linTian;
    tickRivalChase(g);
    const start = rivalProgress(g.state, lin);
    expect(start).toBeGreaterThan(playerProgress(g.state) - 1);
    // Great Ascension to True Immortal in a day: three realms, and the rivals are left far behind.
    g.state.player.realm = 11;
    g.state.time.worldSec += YEAR_REAL_SEC;
    tickRivalChase(g);
    const after = rivalProgress(g.state, lin);
    expect(after).toBeCloseTo(start + CHASE_REALMS_PER_DAY, 5);
    expect(after).toBeLessThan(playerProgress(g.state) - CHALLENGER_REACH);
    // Rest, and within a week they are back on your heels, and no further.
    for (let d = 0; d < 7; d++) {
      g.state.time.worldSec += YEAR_REAL_SEC;
      tickRivalChase(g);
    }
    expect(rivalProgress(g.state, lin)).toBeCloseTo(playerProgress(g.state) - rivalLag(lin.talent), 5);
  });

  it('a save from before keeps its rivals where they were, then chases', () => {
    const g = newGame();
    const raw = JSON.parse(serialize(g.state));
    raw.version = 69;
    for (const r of Object.values(raw.rivals) as { chase?: number; chaseAt?: number }[]) {
      delete r.chase;
      delete r.chaseAt;
    }
    const up = upgradeRaw(raw);
    expect(up.rivals.linTian).toMatchObject({ chase: 0, chaseAt: -1 });
  });

  it('nobody far below you comes up the hill to challenge you', () => {
    const g = newGame();
    titan(g);
    g.state.stele.order = [...steleOrder(g.state, g).filter((x) => x !== 'you')];
    g.state.stele.order.unshift('you');
    // Break the far-behind ones away from you by hand: everybody more than a realm below.
    for (const r of RIVALS) g.state.rivals[r.id].setback = 0.5;
    for (let i = 0; i < 40; i++) {
      g.state.stele.pending = null;
      g.state.time.worldSec += DAY_REAL_SEC * 10;
      tickStele(g);
      const p = g.state.stele.pending as { rivalId: string } | null;
      if (p) expect(rivalProgress(g.state, RIVAL_BY_ID[p.rivalId])).toBeGreaterThanOrEqual(playerProgress(g.state) - CHALLENGER_REACH);
    }
  });
});

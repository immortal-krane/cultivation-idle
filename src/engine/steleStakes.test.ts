import { beforeEach, describe, expect, it } from 'vitest';
import { RIVALS, relationLabel } from '../data/rivals';
import { CHALLENGE_INTERVAL_DAYS, SETBACK_FRACTION } from '../data/stele';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { applyStanding, steleKey } from './systems/standing';
import { challenge, challengeAll, duelCooldown, hostileRival, REFUSE_KARMA, REFUSE_RELATION, refusalCost, tickStele } from './systems/stele';

// Rival challenges and friendship (Zacksterkills, 2026-11-25): a Sworn Friend at +100 cut a
// life-and-death challenge, and winning a challenge a rival had made dropped them from +27 to -3.
// Stakes now follow the relationship tier, the one who named lethal terms is not owed a grudge for
// losing them, and a lethal challenge can be answered with a friendly bout instead.

// The duel itself is a dice roll; each test settles it by how strong the two sides are made.
const outcome = { won: true };
function game(): Game {
  const g = new Game(createInitialState(71, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 8;
  g.state.time.worldSec = DAY_REAL_SEC * 365 * 40;
  g.state.stele.order = ['you', ...RIVALS.map((r) => r.id)];
  for (const r of RIVALS) {
    g.state.rivals[r.id].brokenUntilDay = -1;
    g.state.rivals[r.id].purse = 1e15;
  }
  g.state.spiritStones = 1e15;
  return g;
}

const rivalBelow = (g: Game) => g.state.stele.order[1];

/** Tilt the bout: a rival set back almost to nothing loses; one far ahead of a mortal wins. */
function tilt(g: Game, id: string) {
  if (outcome.won) {
    g.state.rivals[id].setback = 0.99;
    g.state.player.realm = 14;
  } else {
    g.state.rivals[id].setback = 0;
    g.state.player.realm = 1;
  }
}

beforeEach(() => {
  outcome.won = true;
});

describe('who brings which stakes', () => {
  it('the hostile tier starts at Grudge: -30 is hostile, -29 is not, nor are +27 and +100', () => {
    const g = game();
    const id = rivalBelow(g);
    const at = (relation: number) => {
      g.state.rivals[id].relation = relation;
      return hostileRival(g.state, id);
    };
    expect(relationLabel(-30).name).toBe('Grudge');
    expect(at(-30)).toBe(true);
    expect(at(-100)).toBe(true);
    expect(at(-29)).toBe(false);
    expect(at(27)).toBe(false);
    expect(at(100)).toBe(false);
  });

  // The same rounds with everyone a friend, then everyone an enemy: who comes and how often is the
  // same, only the stakes differ.
  const rounds = (relation: number) => {
    const g = game();
    for (const r of RIVALS) g.state.rivals[r.id].relation = relation;
    g.state.stele.lastChallengeDay = 0;
    const stakes: string[] = [];
    for (let round = 0; round < 120; round++) {
      g.state.time.worldSec += DAY_REAL_SEC * CHALLENGE_INTERVAL_DAYS;
      g.state.stele.order = ['you', ...g.state.stele.order.filter((x) => x !== 'you')];
      for (const r of RIVALS) {
        g.state.rivals[r.id].relation = relation;
        g.state.rivals[r.id].brokenUntilDay = -1;
        g.state.rivals[r.id].surgeUntilDay = -1;
      }
      g.state.stele.pending = null;
      tickStele(g);
      const cut = g.state.stele.pending as { stake: string } | null;
      if (cut) stakes.push(cut.stake);
    }
    return stakes;
  };

  it('a Sworn Friend never demands blood, and friends still come for your place', () => {
    const stakes = rounds(100);
    expect(stakes.length).toBeGreaterThan(20);
    expect(stakes).not.toContain('setback');
    expect(stakes.some((x) => x === 'stones' || x === 'nothing')).toBe(true);
  });

  it('a rival at +27 does not either', () => {
    expect(rounds(27)).not.toContain('setback');
  });

  it('an enemy sometimes does, and challenges come as often as from friends', () => {
    const enemy = rounds(-80);
    expect(enemy).toContain('setback');
    expect(enemy.length).toBe(rounds(100).length);
  });
});

describe('answering lethal terms a rival named', () => {
  const lethal = (g: Game, relation: number) => {
    const id = rivalBelow(g);
    g.state.rivals[id].relation = relation;
    g.state.stele.pending = { rivalId: id, stake: 'setback', atDay: 0 };
    tilt(g, id);
    return id;
  };

  it('winning costs no favour, and they are still broken', () => {
    const g = game();
    const id = lethal(g, -50);
    const setback = g.state.rivals[id].setback;
    const r = g.answerSteleChallenge('accept');
    expect(r && typeof r !== 'string' && r.won).toBe(true);
    expect(g.state.rivals[id].relation).toBe(-50);
    expect(g.state.rivals[id].setback).toBeCloseTo(setback + SETBACK_FRACTION);
    expect(g.state.rivals[id].brokenUntilDay).toBeGreaterThan(0);
  });

  it('losing sets you back and injures you, and they take your place', () => {
    const g = game();
    outcome.won = false;
    const id = lethal(g, -50);
    g.state.player.cultivation = 1000;
    g.answerSteleChallenge('accept');
    expect(g.state.player.cultivation).toBeCloseTo(1000 * (1 - SETBACK_FRACTION));
    expect(g.state.buffs.some((b) => b.id === 'duelInjury')).toBe(true);
    expect(g.state.stele.order.indexOf(id)).toBeLessThan(g.state.stele.order.indexOf('you'));
  });

  it('demanding blood yourself still costs the -30 and the karma', () => {
    const g = game();
    const id = rivalBelow(g);
    g.state.rivals[id].relation = 27;
    tilt(g, id);
    const karma = g.state.player.karma;
    challenge(g, id, 'setback');
    expect(g.state.rivals[id].relation).toBe(-3);
    expect(g.state.player.karma).toBeLessThan(karma);
  });

  it('a friendly bout instead defends the rank with nobody broken, and earns a little respect', () => {
    const g = game();
    const id = lethal(g, -50);
    g.state.player.cultivation = 1000;
    const r = g.answerSteleChallenge('friendly');
    expect(r && typeof r !== 'string' && r.won).toBe(true);
    expect(g.state.rivals[id].brokenUntilDay).toBeLessThan(0);
    expect(g.state.player.cultivation).toBe(1000);
    expect(g.state.rivals[id].relation).toBe(-47);
    expect(g.state.stele.order.indexOf('you')).toBe(0);
    expect(g.state.stele.pending).toBeNull();
  });

  it('a friendly bout lost costs the rank and nothing else', () => {
    const g = game();
    outcome.won = false;
    const id = lethal(g, -50);
    g.state.player.cultivation = 1000;
    g.answerSteleChallenge('friendly');
    expect(g.state.player.cultivation).toBe(1000);
    expect(g.state.buffs.some((b) => b.id === 'duelInjury')).toBe(false);
    expect(g.state.stele.order.indexOf(id)).toBe(0);
  });

  it('refusing costs exactly what its button says', () => {
    const g = game();
    const id = lethal(g, -50);
    const cost = refusalCost(g.state)!;
    expect(cost).toEqual({ rankNow: 1, rankAfter: 2, relation: REFUSE_RELATION, karma: REFUSE_KARMA });
    const karma = g.state.player.karma;
    g.answerSteleChallenge('refuse');
    expect(g.state.stele.order.indexOf('you') + 1).toBe(cost.rankAfter);
    expect(g.state.rivals[id].relation).toBe(-50 + REFUSE_RELATION);
    expect(g.state.player.karma).toBe(karma + REFUSE_KARMA);
  });

  it('a standing answer never takes lethal terms for you', () => {
    const g = game();
    lethal(g, -50);
    g.state.standing[steleKey] = 'accept';
    applyStanding(g);
    expect(g.state.stele.pending?.stake).toBe('setback');
  });
});

describe('lethal challenges already waiting', () => {
  it('one from a rival who is now a friend stands as a wager instead, through a save and load', () => {
    const g = game();
    const id = rivalBelow(g);
    g.state.rivals[id].relation = 100;
    g.state.stele.pending = { rivalId: id, stake: 'setback', atDay: 0 };
    const loaded = new Game(deserialize(serialize(g.state)), 'test');
    expect(loaded.state.stele.pending?.stake).toBe('setback');
    tickStele(loaded);
    expect(loaded.state.stele.pending).toEqual({ rivalId: id, stake: 'stones', atDay: 0 });
    expect(loaded.state.log.some((l) => /wants no blood/.test(l.text))).toBe(true);
  });

  it('one answered before the game ticks is settled the same way', () => {
    const g = game();
    const id = rivalBelow(g);
    g.state.rivals[id].relation = 50;
    g.state.stele.pending = { rivalId: id, stake: 'setback', atDay: 0 };
    g.state.player.cultivation = 1000;
    outcome.won = false;
    tilt(g, id);
    g.answerSteleChallenge('accept');
    // A wager lost, not a life: no setback, no injury.
    expect(g.state.player.cultivation).toBe(1000);
    expect(g.state.buffs.some((b) => b.id === 'duelInjury')).toBe(false);
  });

  it('one from a rival still hostile keeps its terms', () => {
    const g = game();
    const id = rivalBelow(g);
    g.state.rivals[id].relation = -30;
    g.state.stele.pending = { rivalId: id, stake: 'setback', atDay: 0 };
    tickStele(g);
    expect(g.state.stele.pending?.stake).toBe('setback');
  });
});

describe('challenge all', () => {
  it('starts from the weakest, stops at the first loss and fights nobody after', () => {
    const g = game();
    for (const r of RIVALS) g.state.rivals[r.id].setback = 0;
    g.state.player.realm = 1;
    const [b, a] = g.state.stele.order.slice(-2);
    const r = challengeAll(g, 'nothing')!;
    expect(r.won).toEqual([]);
    expect(r.lostTo).toBe(a);
    expect(duelCooldown(g.state, a)).toBeGreaterThan(0);
    expect(duelCooldown(g.state, b)).toBe(0);
  });

  it('beats everyone when all are broken, and skips those on cooldown', () => {
    const g = game();
    for (const r of RIVALS) g.state.rivals[r.id].setback = 0.99;
    g.state.player.realm = 14;
    const first = g.state.stele.order[1];
    g.state.rivals[first].lastDuelDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    const r = challengeAll(g, 'nothing')!;
    expect(r.lostTo).toBeNull();
    expect(r.skipped).toBe(1);
    expect(r.won).not.toContain(first);
    expect(r.won.length).toBeGreaterThan(0);
  });
});

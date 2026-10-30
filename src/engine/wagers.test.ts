import { describe, expect, it } from 'vitest';
import { DAY_REAL_SEC } from '../data/time';
import { CHALLENGE_INTERVAL_DAYS } from '../data/stele';
import { Game } from './game';
import { createInitialState } from './state';
import { betBlocker, betLimit, betReturn, BET_MAX_RETURN, boutOdds, tickStele } from './systems/stele';

// Wagers on the rivals' own bouts (a player's ask): the round is drawn ahead, a stake pays its odds.

function newGame(): Game {
  const g = new Game(createInitialState(33, 0), 'test');
  g.createCharacter({
    name: 'Gambler',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 4;
  g.state.spiritStones = 1e9;
  // The stele starts its clock, then draws the round.
  tickStele(g);
  g.state.time.worldSec += DAY_REAL_SEC;
  tickStele(g);
  return g;
}

function round(g: Game) {
  g.state.time.worldSec += DAY_REAL_SEC * CHALLENGE_INTERVAL_DAYS;
  tickStele(g);
}

describe('wagers on the rivals’ bouts', () => {
  it('draws the round ahead, each rival in one bout at most', () => {
    const g = newGame();
    const card = g.state.stele.card;
    expect(card.length).toBeGreaterThan(0);
    const names = card.flat();
    expect(new Set(names).size).toBe(names.length);
    expect(names).not.toContain('you');
  });

  it('pays the odds less a tenth of the winnings on a win, keeps the stake on a loss, over many rounds', () => {
    const g = newGame();
    let won = 0;
    let lost = 0;
    for (let i = 0; i < 30; i++) {
      const [a, b] = g.state.stele.card[0];
      const stake = 1000;
      const odds = boutOdds(g.state, a, b);
      const logged = g.state.log.length ? g.state.log[g.state.log.length - 1].id : 0;
      expect(g.betOnBout(a, b, a, stake)).toBe(true);
      round(g);
      // Read from the Chronicle: the stele's monthly purse comes in on the same days.
      const said = g.state.log.filter((e) => e.id > logged).map((e) => e.text).join(' / ');
      if (/loses the bout/.test(said)) lost++;
      else if (/wins, and so do you/.test(said)) {
        won++;
        expect(said).toContain(`${betReturn(stake, odds).toLocaleString()} spirit stones`);
      }
    }
    expect(won + lost).toBeGreaterThan(20);
    expect(g.state.stele.bet).toBeNull();
  });

  it('has limits: one stake a round, no more than the realm’s wager, only stones you have', () => {
    const g = newGame();
    const [a, b] = g.state.stele.card[0];
    expect(betBlocker(g.state, a, b, a, betLimit(g.state) + 1)).toMatch(/No more than/);
    expect(betBlocker(g.state, a, b, 'you', 10)).toMatch(/Back one/);
    g.state.spiritStones = 5;
    expect(betBlocker(g.state, a, b, a, 10)).toMatch(/do not have/);
    g.state.spiritStones = 1e9;
    g.betOnBout(a, b, b, 10);
    expect(betBlocker(g.state, a, b, a, 10)).toMatch(/already/);
    // Taken back before the round, it comes back whole.
    const before = g.state.spiritStones;
    expect(g.withdrawBet()).toBe(true);
    expect(g.state.spiritStones).toBe(before + 10);
  });

  it('a win always pays more than the stake, a long shot at most ten times, and nobody beats the keeper', () => {
    expect(betReturn(100, 0.01)).toBe(100 * BET_MAX_RETURN);
    for (const p of [0.98, 0.9, 0.5, 0.2]) {
      expect(betReturn(1000, p), `${p}`).toBeGreaterThan(1000);
      expect(p * betReturn(1000, p), `${p}`).toBeLessThan(1000);
    }
  });
});

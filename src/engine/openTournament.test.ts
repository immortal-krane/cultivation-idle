import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import { Game } from './game';
import { createInitialState } from './state';
import { openPrize, openTournamentBlocker, runOpenTournament } from './systems/openTournament';

// The Open Tournament: once a week, a bracket of eight, sect or none.

const WEEK = 7 * 24 * 3600 * 1000;

function newGame(realm = 4): Game {
  const g = new Game(createInitialState(44, 0), 'test');
  g.createCharacter({
    name: 'Entrant',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  return g;
}

describe('the Open Tournament', () => {
  it('opens at Foundation, to the sectless too, once a week', () => {
    const now = Date.UTC(2026, 9, 29);
    expect(openTournamentBlocker(newGame(1).state, now)).toMatch(/Foundation/);
    const g = newGame();
    expect(g.state.sect.id).toBeNull();
    expect(openTournamentBlocker(g.state, now)).toBeNull();
    expect(runOpenTournament(g, now)).not.toBeNull();
    expect(openTournamentBlocker(g.state, now)).toMatch(/this week/);
    expect(openTournamentBlocker(g.state, now + WEEK)).toBeNull();
  });

  it('you fight until you lose or win three, and are paid for how far you went', () => {
    let champions = 0;
    for (let week = 0; week < 40; week++) {
      // A prepared cultivator at the peak of their realm, as the rival tests use (balance/sim.ts),
      // with the rest of a build: the middle of the Heavenly Ranking at Void Refinement (2026-11-09)
      // was well past the bot's gear alone, and rivals now train to match (data/rivals.ts).
      const g = newSimGame(week + 1);
      g.state.player.realm = 6;
      g.state.player.stage = REALMS[6].stageNames.length - 1;
      gearUp(g, 6);
      g.state.buffs.push({ id: 'build', name: 'The rest of a build', kind: 'state', remainingSec: 1e12, modifiers: [{ key: 'attackPct', value: 40 }, { key: 'maxHpPct', value: 40 }] });
      g.invalidate();
      const before = g.state.spiritStones;
      const r = runOpenTournament(g, Date.UTC(2026, 9, 29) + week * WEEK)!;
      expect(r.rounds.length).toBe(Math.min(3, r.finish + 1));
      expect(r.rounds.slice(0, r.finish).every((x) => x.won)).toBe(true);
      expect(r.winner === 'you').toBe(r.finish === 3);
      expect(g.state.spiritStones - before).toBe(openPrize(g.state, r.finish));
      if (r.finish === 3) champions++;
    }
    // Neither a certainty nor out of reach: about one week in eight, as a fair bracket of eight.
    expect(champions).toBeGreaterThan(2);
    expect(champions).toBeLessThan(30);
  });
});

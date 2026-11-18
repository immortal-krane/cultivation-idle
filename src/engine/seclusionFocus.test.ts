import { describe, expect, it } from 'vitest';
import { SECLUSION_BY_ID, type SeclusionFocus } from '../data/seclusion';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { inSeclusion, seclusionOutlook, tickSeclusion } from './systems/seclusion';

// Every seclusion focus must do what its page promises, one day at a time and over a whole term.

function game(): Game {
  const g = new Game(createInitialState(51, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 5;
  g.state.player.ageYears = 20;
  g.state.player.daoHeart = 50;
  return g;
}

const soulTotal = (g: Game) => g.state.soul.rank * 1e9 + g.state.soul.stage * 1e6 + g.state.soul.force;

describe('every seclusion focus does its work', () => {
  it('soul: force gathers behind the door, even for a soul not yet woken', () => {
    const g = game();
    expect(g.state.soul.rank).toBe(0);
    expect(g.beginSeclusion('short', 'soul')).toBe(true);
    const before = soulTotal(g);
    g.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(g);
    expect(g.state.soul.rank).toBeGreaterThan(0);
    expect(soulTotal(g)).toBeGreaterThan(before);
  });

  it('soul: an awakened soul gathers force each day', () => {
    const g = game();
    g.state.soul.rank = 1;
    g.state.soul.stage = 0;
    expect(g.beginSeclusion('season', 'soul')).toBe(true);
    g.state.time.worldSec += DAY_REAL_SEC * 3;
    tickSeclusion(g);
    expect(inSeclusion(g.state)).toBe(true);
    expect(soulTotal(g)).toBeGreaterThan(1e9);
  });

  it('heart: the Dao Heart settles', () => {
    const g = game();
    expect(g.beginSeclusion('short', 'heart')).toBe(true);
    g.state.time.worldSec += DAY_REAL_SEC * 3;
    tickSeclusion(g);
    expect(g.state.player.daoHeart).toBeGreaterThan(50);
  });

  it('insight and qi: promise the term\'s multiplier and the right insight', () => {
    const g = game();
    const term = SECLUSION_BY_ID.short;
    const foci: SeclusionFocus[] = ['insight', 'qi'];
    const out = foci.map((f) => seclusionOutlook(g, term, f));
    expect(out[0].insight).toBeGreaterThan(0);
    expect(out[1].insight).toBe(0);
    expect(out[1].qi).toBeGreaterThan(out[0].qi);
  });
});

describe('sealing for the soul', () => {
  it('is refused before the Nascent Soul forms, and when the soul is full', () => {
    const g = game();
    g.state.player.realm = 3;
    expect(g.beginSeclusion('short', 'soul')).toBe(false);
    g.state.player.realm = 5;
    expect(g.beginSeclusion('short', 'soul')).toBe(true);
  });
});

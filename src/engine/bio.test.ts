import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { BIO_MAX, createInitialState } from './state';

// The cultivator's story in the player's own words (the Character page; a player asked for it).

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  return g;
}

describe('your story', () => {
  it('is kept as written, to a page at most, and survives a save', () => {
    const g = game();
    expect(g.state.player.bio).toBe('');
    g.setBio('Born in the foothills.\r\nRaised by wolves, mostly.   ');
    expect(g.state.player.bio).toBe('Born in the foothills.\nRaised by wolves, mostly.');
    g.setBio('x'.repeat(BIO_MAX + 50));
    expect(g.state.player.bio).toHaveLength(BIO_MAX);
    const back = Game.fromState(upgradeRaw(JSON.parse(serialize(g.state))), 'test', g.state.lastUpdate);
    expect(back.state.player.bio).toHaveLength(BIO_MAX);
  });

  it('a save from before has an empty one', () => {
    const raw = JSON.parse(serialize(game().state));
    raw.version = 67;
    delete raw.player.bio;
    expect(upgradeRaw(raw).player.bio).toBe('');
  });
});

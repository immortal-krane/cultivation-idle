import { describe, expect, it } from 'vitest';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import { isTurnOf, noticesUp } from './noticeTurn';

describe('one thing at a time on coming back', () => {
  const game = new Game(createInitialState(1, 0), 'test');
  game.state.tutorial.opened = true;
  const up = (away: null | 'quiet' | 'full', drawn: boolean) => {
    game.state.daily.drawn = drawn;
    return noticesUp({ state: game.state, offlineSummary: away && ({ quiet: away === 'quiet' } as unknown as Game['offlineSummary']) });
  };

  it('the report comes first, then the fortune, then the question about statistics', () => {
    expect(isTurnOf('fortune', up('full', false))).toBe(false);
    expect(isTurnOf('fortune', up(null, false))).toBe(true);
    expect(isTurnOf('statistics', up(null, false))).toBe(false);
    expect(isTurnOf('statistics', up(null, true))).toBe(true);
  });

  it('a quiet absence holds nothing back, nor does a fortune this page does not show', () => {
    expect(isTurnOf('fortune', up('quiet', false))).toBe(true);
    expect(isTurnOf('shortcut', up(null, false), ['away'])).toBe(true);
    expect(isTurnOf('shortcut', up('full', false), ['away'])).toBe(false);
  });
});

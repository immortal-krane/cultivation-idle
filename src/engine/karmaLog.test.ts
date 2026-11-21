import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { addKarma, KARMA_LOG_MAX } from './systems/karma';

// Mui, 2026-11-20: karma went below zero with nothing to say what did it.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  return g;
}

describe('the history of your karma', () => {
  it('keeps each change with what caused it, and only the last few', () => {
    const g = game();
    addKarma(g, -8, 'Seized a spirit vein from the Azure Cloud Sect');
    addKarma(g, 2, 'A mission for the Azure Cloud Sect');
    expect(g.state.player.karma).toBe(-6);
    expect(g.state.player.karmaLog.map((k) => [k.delta, k.why])).toEqual([
      [-8, 'Seized a spirit vein from the Azure Cloud Sect'],
      [2, 'A mission for the Azure Cloud Sect'],
    ]);
    for (let i = 0; i < KARMA_LOG_MAX + 5; i++) addKarma(g, 1, `deed ${i}`);
    expect(g.state.player.karmaLog).toHaveLength(KARMA_LOG_MAX);
    expect(g.state.player.karmaLog.at(-1)!.why).toBe(`deed ${KARMA_LOG_MAX + 4}`);
  });

  it('records only what really moved it: nothing past the limit', () => {
    const g = game();
    g.state.player.karma = 100;
    const before = g.state.player.karmaLog.length;
    addKarma(g, 5, 'More good');
    expect(g.state.player.karmaLog).toHaveLength(before);
  });

  it('starts empty in a save from before it was kept', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(5, 0)));
    delete raw.player.karmaLog;
    raw.version = SAVE_VERSION - 1;
    const up = upgradeRaw(raw);
    expect(up.player.karmaLog).toEqual([]);
  });
});

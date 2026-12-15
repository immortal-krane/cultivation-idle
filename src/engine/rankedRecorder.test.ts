import { describe, expect, it } from 'vitest';
import { deserialize, serialize } from './save';
import { Game } from './game';
import { commandBlocker, newRankedCharacter, replaySegment, SEASON_HELD } from './rankedAscent';
import { recordCommands } from './rankedRecorder';

// Ranked Ascent, step 3: the page writes down what the player does, and the server's replay of those
// notes does what the player did.

const START = Date.UTC(2026, 11, 6, 12, 0, 0);
const choice = { name: 'Season', gender: 'female' as const, path: 'jian' as const };

describe('the ranked recorder', () => {
  it('notes the player’s actions with their time, not the game’s own calls or blocked ones, and the replay does them', () => {
    const born = newRankedCharacter(9, START, choice);
    const game = new Game(deserialize(born.json), 'ranked-test');
    let now = START;
    const rec = recordCommands(game, () => now);
    now = START + 1_000;
    game.meditate();
    now = START + 5_000;
    game.guide();
    game.mods();
    game.saveNow();
    expect(rec.waiting().map((c) => [c.op, c.at])).toEqual([
      ['meditate', START + 1_000],
      ['guide', START + 5_000],
    ]);
    // Taken up to a time: later ones stay.
    expect(rec.take(START + 2_000).map((c) => c.op)).toEqual(['meditate']);
    expect(rec.waiting()).toHaveLength(1);
    rec.stop();
    game.meditate();
    expect(rec.waiting()).toHaveLength(1);
    expect(Object.prototype.hasOwnProperty.call(game, 'meditate')).toBe(false);
    game.dispose();
  });

  it('the game’s own tick is not noted: nothing it calls inside update reaches the server (onko342, 2026-12-05)', () => {
    const born = newRankedCharacter(9, START, choice);
    const game = new Game(deserialize(born.json), 'ranked-test');
    let now = START;
    const rec = recordCommands(game, () => now, () => START);
    game.meditate();
    for (let i = 1; i <= 8; i++) game.update((now = START + i * 250));
    // Only what the player did: the tick's guard('queue', run) once came through as guard('queue', null).
    expect(rec.waiting().map((c) => c.op)).toEqual(['meditate']);
    const r = replaySegment(born.json, START, { id: 'seg-tick-0001', base: 0, endAt: now, commands: rec.take(now), hash: '' });
    expect(deserialize(r.json).log.some((l) => /Something went wrong/.test(l.text))).toBe(false);
    rec.stop();
    game.dispose();
  });

  it('every gamble left to the server is one the server will replay', () => {
    for (const op of SEASON_HELD.keys()) expect([op, commandBlocker({ at: 0, op, args: [] })]).toEqual([op, null]);
  });

  it('a call carrying a function is not noted; a setting left empty travels as left out', () => {
    const game = new Game(deserialize(newRankedCharacter(9, START, choice).json), 'ranked-test');
    const rec = recordCommands(game, () => START);
    (game as unknown as { meditate: (...a: unknown[]) => void }).meditate(() => 1);
    expect(rec.waiting()).toEqual([]);
    // What the pages do on every dungeon entry and Gauntlet: an empty setting is no reason to drop it.
    (game as unknown as { meditate: (...a: unknown[]) => void }).meditate(undefined);
    game.runArena('gauntlet', undefined);
    game.startDungeon('nowhere', undefined, { until: undefined, keepHeal: undefined, chaos: true });
    expect(rec.waiting().map((c) => [c.op, c.args])).toEqual([
      ['meditate', []],
      ['runArena', ['gauntlet']],
      ['startDungeon', ['nowhere', null, { chaos: true }]],
    ]);
    rec.stop();
    game.dispose();
  });

  it('a story choice reaches the server, so it is asked once (a player asked to wash the scar over and over, 2026-12-12)', () => {
    const born = deserialize(newRankedCharacter(9, START, choice).json);
    born.story.origin = 'stolenRoot';
    born.story.seen = ['p0', 'stolenRoot_1', 'stolenRoot_2', 'stolenRoot_3'];
    born.story.queue = ['stolenRoot_4'];
    const json = serialize(born);
    const purity = born.player.root.elements.map((e) => e.purity);
    const game = new Game(deserialize(json), 'ranked-test');
    const rec = recordCommands(game, () => START);
    // As the story window calls it: no route taken is an empty second setting.
    game.chooseStory('heal', undefined);
    game.dismissStoryBeat();
    const r = replaySegment(json, START, { id: 'seg-story-0001', base: 0, endAt: START, commands: rec.take(START), hash: '' });
    const server = deserialize(r.json);
    expect(server.story.choices.stolenRoot_4).toBe('heal');
    expect(server.story.queue).not.toContain('stolenRoot_4');
    expect(server.player.root.elements.map((e) => e.purity)).toEqual(purity.map((p) => p - 5));
    rec.stop();
    game.dispose();
  });

  it('a page that records its play gets that play back from the server’s replay', () => {
    const born = newRankedCharacter(9, START, choice);
    const game = new Game(deserialize(born.json), 'ranked-test');
    let now = START;
    const rec = recordCommands(game, () => now, () => START);
    now = START + 2_000;
    game.meditate();
    const r = replaySegment(born.json, START, { id: 'seg-recorded-1', base: 0, endAt: START + 90_000, commands: rec.take(START + 90_000), hash: '' });
    expect(r.refused).toEqual([]);
    expect(deserialize(r.json).action?.type).toBe(game.state.action?.type);
    rec.stop();
    game.dispose();
  });
});

describe('a season takes the player\u2019s own presets and refuses closed choices when pressed', () => {
  it('a preset is noted and replayed; a closed choice is not done at all', () => {
    const born = newRankedCharacter(9, START, choice);
    const game = new Game(deserialize(born.json), 'ranked-test');
    const rec = recordCommands(game, () => START);
    game.saveRoutine('Mine');
    game.awakenNamedRoot('magma' as never);
    expect(rec.waiting().map((c) => c.op)).toEqual(['saveRoutine']);
    expect(game.state.log.some((l) => l.text === 'A ranked season does not take this choice.')).toBe(true);
    const r = replaySegment(born.json, START, { id: 'seg-own-0001', base: 0, endAt: START, commands: rec.take(START), hash: '' });
    expect(r.refused).toEqual([]);
    rec.stop();
    game.dispose();
  });
});

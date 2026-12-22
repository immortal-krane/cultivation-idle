import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: a build script, plain JS without types.
import { OUT, rankedArgs } from '../../scripts/ranked-args.mjs';
import { Game } from './game';
import { commandBlocker, newRankedCharacter, opBlocker, replaySegment, segmentShapeBlocker } from './rankedAscent';
import { deserialize, serialize } from './save';

// What a ranked season's server takes from a page (security audit, 2026-12-22): only what a page can
// send, holding only what the game's own types say it holds.

const START = Date.UTC(2026, 9, 1, 12);
const born = () => newRankedCharacter(5, START, { name: 'Season', gender: 'female', path: 'jian' });
const play = (json: string, commands: { op: string; args: unknown[] }[], seed?: number) =>
  replaySegment(json, START, { id: 'segment-1', base: 0, endAt: START + 60_000, hash: '', commands: commands.map((c, i) => ({ ...c, at: START + 1000 + i })) }, Infinity, undefined, seed);

describe('what a season takes from a page', () => {
  it('the list is the one the game’s types make now (npm run ranked-args)', () => {
    const lf = (s: string) => s.replace(/\r\n/g, '\n');
    expect(lf(fs.readFileSync(OUT as string, 'utf8'))).toBe(lf(rankedArgs() as string));
  }, 60_000);

  it('the game’s own workings cannot be sent', () => {
    for (const op of ['stepOnce', 'commit', 'commitAndSave', 'stopCombat', 'afterQueued', 'loadJobs', 'carryOnQueue', 'wearSet', 'did', 'blow', 'simulate', 'clockSteps', 'maskShuts', 'inSecretRealm', 'bringBackShape', 'fightSectBout', 'setHallLevel'])
      expect(opBlocker(op), op).toMatch(/not allowed|not a command/);
    const open = Object.getOwnPropertyNames(Game.prototype).filter((op) => !opBlocker(op));
    expect(open.length).toBeGreaterThan(400);
  });

  it('an argument of another kind is refused, and the ones pages send are taken', () => {
    const why = (op: string, ...args: unknown[]) => commandBlocker({ at: 0, op, args });
    expect(why('claimSecret', ['azureCairn'])).toBe('bad arguments');
    expect(why('claimSecret', 'constructor')).toBe('bad arguments');
    expect(why('buyFromOwnShelf', 'iron_ore', -5)).toBe('bad arguments');
    expect(why('buyFromOwnShelf', 'iron_ore', 0.5)).toBe('bad arguments');
    expect(why('buyPerk', 'toString')).toBe('bad arguments');
    expect(why('gatherSpot', 'azureFoothills', '00')).toBe('bad arguments');
    expect(why('refine', 'constructor')).toBe('bad arguments');
    expect(why('claimTrial', '3')).toBe('bad arguments');
    expect(why('requeue', [{ index: 0, job: { kind: 'made up' } }])).toBe('bad arguments');
    expect(why('meditate', 1)).toBe('bad arguments');
    expect(why('claimSecret', 'azureCairn')).toBeNull();
    expect(why('refine', 'weapon')).toBeNull();
    // Left out, or sent as null, as JSON writes a missing one.
    expect(why('buyGoods', 'iron_ore')).toBeNull();
    expect(why('startDungeon', 'wolfDen', null)).toBeNull();
    expect(why('queueFight', 'azureFoothills', 'grayWolf', 5, { until: null })).toBeNull();
  });

  it('one bad answer says nothing of the engine, and no more than twenty are named', () => {
    const r = play(born().json, Array.from({ length: 30 }, () => ({ op: 'stepOnce', args: [3600] })));
    expect(r.refused).toHaveLength(20);
    expect(deserialize(r.json).playSec).toBeLessThan(120);
  });

  it('the hash says nothing of the dice, and the dice are the request’s own', () => {
    const { json } = born();
    const other = deserialize(json);
    other.rng = { seed: 999 };
    expect(play(json, []).hash).toBe(play(serialize(other), []).hash);
    expect(deserialize(play(json, [], 77).json).rng.seed).not.toBe(deserialize(play(json, [], 78).json).rng.seed);
  });

  it('a name nobody can read, and an id that is not one, are refused', () => {
    for (const name of ['\u200b\u200b', '\u202eevil', 'a\u0000b', '\u3164']) expect(() => newRankedCharacter(5, START, { name, gender: 'male', path: 'jian' }), JSON.stringify(name)).toThrow();
    for (const name of ['\u674e \u6e05', 'Ünal', "O'Brien 7", '\u5251\u4ed9']) expect(() => newRankedCharacter(5, START, { name, gender: 'male', path: 'jian' }), name).not.toThrow();
    expect(segmentShapeBlocker({ id: 'segment 1!', base: 0, endAt: START, commands: [], hash: '' })).toMatch(/id/);
  });
});

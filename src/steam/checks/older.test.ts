// Saves of the three versions that players have, 170, 171 and 172, opened in the Steam world: once, with nothing lost, and nothing
// given for it. 171 brought `known`, 172 brought `kept`; a save from before has neither, and gets both empty.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deserialize, serialize } from '../../engine/save';
import { SAVE_VERSION, type GameState } from '../../engine/state';
import { newWorld } from '../../engine/systems/world/state';
import * as steam from '../engine';
import { setClock, state } from '../tasks/playing';

type Raw = Record<string, unknown> & { version: number };
const LATE = (JSON.parse(readFileSync('shared/fixtures/late-game-two-lives.json', 'utf8')) as { data: Raw }).data;
// More to lose than it has of its own: goods, places looked into, an order at a smith and a friend.
Object.assign(LATE.bank as object, { spirit_wood: 40, iron_sword: 1, spirit_grass: 7, spirit_rice: 12 });
Object.assign(LATE.known as object, { steps: { 'willowmere:hoofmarshStud.calf': 1 } });
Object.assign((LATE.kept as { world: object }).world, { orders: [{ maker: 'redDust:yard.smith', what: 'iron_sword', n: 1, since: 0, hours: 6, fine: false }], bonds: { 'redDust:yard.wu': { p: 3, day: 1, today: 1 } } });
/** The same cultivator as an older version would have written them. */
const as = (version: number): Raw => {
  const raw = structuredClone(LATE);
  raw.version = version;
  if (version < 172) delete raw.kept;
  if (version < 171) delete raw.known;
  // The seal over the save is made anew by whoever writes it.
  return JSON.parse(serialize(raw as unknown as GameState)) as Raw;
};
/** All that somebody would miss. */
const holds = (s: GameState) => ({
  player: s.player, stones: s.spiritStones, bank: s.bank, equipment: s.equipment, skills: s.skills, daos: s.daos, sect: s.sect, abode: s.abode,
  beasts: s.beasts, legacy: s.legacy, map: s.map, codex: s.codex, edited: (s as { edited?: unknown }).edited,
});

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { vi.useRealTimers(); });

describe('a save from before the expansion', () => {
  it('is read by a game of version 172, and the save to test with is one of it, with something in all that is looked at', () => {
    expect([SAVE_VERSION, LATE.version]).toEqual([172, 172]);
    const { edited, ...rest } = holds(LATE as unknown as GameState);
    expect(edited).toBeFalsy();
    for (const [what, held] of Object.entries(rest)) expect(held, what).toBeDefined();
    expect(Object.keys(rest.bank).length).toBeGreaterThan(5);
    expect(rest.stones).toBeGreaterThan(0);
  });

  it.each([170, 171, 172])('of version %i holds all that it held, and becomes 172', (version) => {
    const today = deserialize(JSON.stringify(as(172))), s = deserialize(JSON.stringify(as(version)));
    expect(s.version).toBe(172);
    expect(holds(s)).toEqual(holds(today));
    if (version < 172) expect(s.kept.world).toEqual(newWorld());
    else expect([s.kept.world.orders, s.kept.world.bonds]).toEqual([(LATE.kept as GameState['kept']).world.orders, (LATE.kept as GameState['kept']).world.bonds]);
    if (version < 171) expect(s.known.steps).toEqual({});
    else expect(s.known).toEqual(LATE.known);
  });

  it.each([170, 171, 172])('of version %i opened, saved and opened again in the Steam game changes no more', (version) => {
    const raw = as(version);
    raw.lastUpdate = Date.now();
    steam.open(JSON.stringify(raw));
    while (steam.catchUp(1000) < 1);
    const once = state();
    expect(once.version).toBe(172);
    expect(once.spiritStones).toBe(LATE.spiritStones);
    expect(once.bank).toEqual(LATE.bank);
    steam.open(JSON.stringify(once));
    while (steam.catchUp(1000) < 1);
    expect(holds(state())).toEqual(holds(once));
    expect([state().known, state().kept]).toEqual([once.known, once.kept]);
  });
});

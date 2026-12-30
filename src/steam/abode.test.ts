import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DECOR_BY_KIND, ROOM_LAYOUT } from '../data/abodeRooms';
import { deserialize } from '../engine/save';
import type { GameState } from '../engine/state';
import { roomPieces } from '../engine/systems/furniture';
import { addItem, itemCount } from '../engine/systems/inventory';
import * as steam from './engine';

// The player's home in the Steam game: arranged there, it is the website's own room. Text in, text out.

const guqin = DECOR_BY_KIND.guqin!.itemId;
interface Told { why: string; x: number; z: number; rot: number; done: boolean }
interface Home { lock: string; pieces: { kind: string; x: number; z: number; rot: number; own: boolean }[]; ring: { item: string; have: number }[]; cut: string[] }
const home = () => JSON.parse(steam.home('hall')) as Home;
const ask = (what: object, commit = true) => JSON.parse(steam.arrange(JSON.stringify({ room: 'hall', ...what }), commit)) as Told;
const state = () => JSON.parse(steam.stateJson()) as GameState;
/** The save as the account keeps it, opened as the website opens it. */
const onTheSite = () => deserialize(steam.row(''))!;

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
  steam.takeWantsSave();
}
/** A free spot for a piece, as a player finds one: the first the rules allow. */
function spot(what: object): { x: number; z: number } {
  for (let z = 3; z >= -3; z -= 0.5) for (let x = -5; x <= 5; x += 0.5) if (!ask({ ...what, x, z }, false).why) return { x, z };
  throw new Error('no room');
}

describe("the player's home in the Steam game", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-22T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('shows the room as it was built, and changes nothing by looking', () => {
    open();
    expect(home().pieces.map((p) => p.kind)).toEqual(ROOM_LAYOUT.hall.map((p) => p.kind));
    const lantern = home().pieces.findIndex((p) => p.kind === 'lantern');
    ask({ do: 'move', index: lantern, kind: 'lantern', x: 0, z: 0 }, false);
    expect(state().abode.placed?.hall).toBeUndefined();
    expect(steam.takeWantsSave()).toBe(false);
  });

  it('a new cultivator has no home to go to yet, and is told when', () => {
    open();
    expect(home().lock).not.toBe('');
    open((s) => { s.player.realm = 3; });
    expect(home().lock).toBe('');
  });

  it('a piece moved and turned here stands there on the website, on its own grid', () => {
    open();
    const index = home().pieces.findIndex((p) => p.kind === 'lantern');
    const what = { do: 'move', index, kind: 'lantern', turns: 1 };
    const to = spot(what);
    const told = ask({ ...what, x: to.x + 0.07, z: to.z - 0.04 });
    expect(told).toMatchObject({ why: '', done: true, ...to });
    expect(steam.takeWantsSave()).toBe(true);
    const there = roomPieces(onTheSite(), 'hall')[index];
    expect(there).toMatchObject({ kind: 'lantern', ...to });
    expect(there.rot).toBe((ROOM_LAYOUT.hall[index].rot + Math.PI / 2) % (Math.PI * 2));
  });

  it('a piece of the Storage Ring is set down once, and comes back when put away', () => {
    open((s) => addItem(s, guqin, 1));
    const what = { do: 'place', item: guqin };
    expect(ask({ ...what, ...spot(what) }).done).toBe(true);
    let site = onTheSite();
    expect(itemCount(site, guqin)).toBe(0);
    const index = roomPieces(site, 'hall').findIndex((p) => p.kind === 'guqin' && p.own);
    expect(index).toBeGreaterThan(-1);
    expect(ask({ ...what, x: 0, z: 0 }).why).toContain('You have no');
    expect(ask({ do: 'store', index, kind: 'guqin' }).done).toBe(true);
    site = onTheSite();
    expect(itemCount(site, guqin)).toBe(1);
    expect(roomPieces(site, 'hall').some((p) => p.kind === 'guqin')).toBe(false);
  });

  it('refuses in words what the website refuses, and leaves the room alone', () => {
    open();
    const p = home().pieces;
    const table = p.findIndex((q) => q.kind === 'lowTable');
    const lantern = p.findIndex((q) => q.kind === 'lantern');
    expect(ask({ do: 'move', index: lantern, kind: 'lantern', x: p[table].x, z: p[table].z }).why).not.toBe('');
    expect(ask({ do: 'move', index: lantern, kind: 'lantern', x: 40, z: 0 }).why).not.toBe('');
    expect(ask({ do: 'store', index: lantern, kind: 'lantern' }).why).toContain('belongs to the room');
    // The room changed since the client looked.
    expect(ask({ do: 'move', index: lantern, kind: 'bed', x: 0, z: 0 }).why).toContain('not there any more');
    expect(ask({ do: 'move', index: lantern, kind: 'lantern', x: null, z: Number.NaN }).done).toBe(false);
    expect(ask({ room: 'forge', do: 'move', index: 0, kind: 'hearth', x: 0, z: 0 }).why).toBe('That room is not built.');
    expect(steam.home('forge')).toBe('');
    expect(state().abode.placed?.hall).toBeUndefined();
  });

  it('an error in arranging is undone and said, and the engine goes on', () => {
    open();
    const loud = vi.spyOn(console, 'error').mockImplementation(() => {});
    const before = state().abode;
    const told = JSON.parse(steam.arrange('{"room":', true)) as Told;
    expect(told.done).toBe(false);
    expect(told.why).toContain('nothing was changed');
    expect(loud).toHaveBeenCalledOnce();
    loud.mockRestore();
    expect(state().abode).toEqual(before);
    expect(steam.takeWantsSave()).toBe(false);
    expect(home().pieces.length).toBeGreaterThan(0);
  });

  it('a room arranged on the website opens here as it was left', () => {
    const left = ROOM_LAYOUT.hall.map((p) => ({ ...p }));
    left.push({ kind: 'guqin', x: 2.25, z: -2, rot: Math.PI, own: true });
    open((s) => { s.abode.placed = { hall: left }; });
    expect(home().pieces.map(({ kind, x, z, rot }) => ({ kind, x, z, rot }))).toEqual(left.map(({ kind, x, z, rot }) => ({ kind, x, z, rot })));
  });
});

import { withClock } from '../engine/clock';
import { Game } from '../engine/game';
import { deserialize, upgradeRaw } from '../engine/save';
import { createInitialState, earnStones } from '../engine/state';
import { rebirthState } from '../engine/systems/legacy';

/** The moment the shared vectors were written at (scripts/export-shared.test.ts). */
const THEN = Date.parse('2026-12-04T10:00:00Z');

/** A short stable hash of a whole state (FNV-1a over its JSON), to compare two machines' results. */
function hashState(state: unknown): string {
  const json = JSON.stringify(state);
  let h = 0x811c9dc5;
  for (let i = 0; i < json.length; i++) h = Math.imul(h ^ json.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

interface Vector {
  name: string;
  save?: string;
  start?: number;
  add?: number[];
  expect: Record<string, unknown>;
}

/** Run one of shared/vectors/engine.json with the engine in hand, and give what it came to. */
function answer(v: Vector): Record<string, unknown> {
  if (v.name === 'large currency') {
    const l = deserialize(JSON.stringify(createInitialState(5, THEN)));
    l.spiritStones = v.start!;
    for (const n of v.add!) earnStones(l, n, 'Test');
    return { spiritStones: l.spiritStones, json: JSON.stringify(l.spiritStones) };
  }
  const state = deserialize(v.save!);
  if (v.name === 'reincarnation') {
    const next = rebirthState(state)!;
    return { lives: next.legacy.lives, realm: next.player.realm, createdAt: next.createdAt, imprints: next.legacy.imprints };
  }
  const g = new Game(state, 'check');
  g.save = () => {};
  const p = g.state.player;
  if (v.name === 'breakthrough') {
    const o = g.attemptBreakthrough([]);
    return { ok: !!o?.success, outcome: o ? Object.keys(o) : null, realm: p.realm, stage: p.stage, cultivation: p.cultivation };
  }
  if (v.name.startsWith('offline')) {
    g.catchUp(THEN);
    return { offlineSec: g.state.time.offlineSec, realm: p.realm, stage: p.stage, cultivation: p.cultivation, lastUpdate: g.state.lastUpdate };
  }
  throw new Error(`No check is written for the vector “${v.name}”.`);
}

/**
 * The shared engine vectors (shared/vectors/engine.json), run by the engine where it really runs: on
 * Steam, inside Unity. One line for each, "ok name" or "FAIL name: what came out".
 */
export function selfCheck(vectors: string): string {
  return (JSON.parse(vectors) as Vector[])
    .map((v) => {
      try {
        const got = JSON.stringify(withClock(() => THEN, () => answer(v)));
        return got === JSON.stringify(v.expect) ? `ok ${v.name}` : `FAIL ${v.name}: ${got}, wanted ${JSON.stringify(v.expect)}`;
      } catch (e) {
        return `FAIL ${v.name}: ${e instanceof Error ? e.message : String(e)}`;
      }
    })
    .join('\n');
}

/**
 * A save carried through the migrations and then through `hours` away, on a clock that stands still:
 * the hash of every value it ends with. The website and Steam must come to the same one.
 */
export function replay(data: string, hours: number): string {
  return withClock(() => THEN, () => {
    const state = upgradeRaw(JSON.parse(data), 'cloud');
    const migrated = hashState(state);
    state.lastUpdate = THEN - hours * 3_600_000;
    const g = Game.fromState(state, 'check', THEN);
    return `${migrated} ${hashState(g.state)} ${g.state.version}`;
  });
}

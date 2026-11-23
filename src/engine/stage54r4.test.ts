import { describe, expect, it } from 'vitest';
import { COMPANION_BY_ID } from '../data/companions';
import { ALL_DAO_ORDER, type DaoId } from '../data/daos';
import { newSimGame } from './balance/sim';
import { deserialize } from './save';
import { SAVE_VERSION } from './state';
import { tearDownBlocker } from './systems/cultivation';
import { affinity } from './systems/companions';
import { beginRiddle, debaterGuesses, guessRiddle, RIDDLE_GUESSES, RIDDLE_PLACES, RIDDLE_TILES, riddleBlocker, sharesDao } from './systems/daoRiddle';

// Stage 54, Release 4 (docs/STAGE-54-BODIES-DAOS-PLAN.md): riddles of the Dao, debates, tearing a path down.

const DAY = Date.UTC(2026, 10, 23, 12);

/** The right answer, read from the riddle itself. */
function answer(g: ReturnType<typeof newSimGame>): number[] {
  const r = g.state.daoRiddle!;
  return r.secret.map((idea) => r.tiles.findIndex((t) => t.dao === r.dao && t.idea === idea));
}

describe('a Riddle of the Dao', () => {
  it('asks a glimpsed Dao, sets twelve tiles with its five ideas, and is the same all day', () => {
    const g = newSimGame(1);
    const s = g.state;
    expect(riddleBlocker(s, 'fire', null, DAY)).toMatch(/glimpsed/);
    s.daos.fire.level = 1;
    expect(beginRiddle(g, 'fire', null, DAY)).toBe(true);
    const r = s.daoRiddle!;
    expect(r.tiles).toHaveLength(RIDDLE_TILES);
    expect(r.tiles.filter((t) => t.dao === 'fire')).toHaveLength(RIDDLE_PLACES);
    const again = newSimGame(1);
    again.state.daos.fire.level = 1;
    beginRiddle(again, 'fire', null, DAY);
    expect(again.state.daoRiddle!.secret).toEqual(r.secret);
  });

  it('marks each place, gives insight when solved, and waits until tomorrow', () => {
    const g = newSimGame(2);
    const s = g.state;
    s.daos.fire.level = 1;
    beginRiddle(g, 'fire', null, DAY);
    const right = answer(g);
    const swapped = [right[1], right[0], ...right.slice(2)];
    expect(guessRiddle(g, swapped)).toEqual(['dao', 'dao', 'right', 'right', 'right']);
    const before = s.daos.fire.percent + s.daos.fire.level * 100;
    expect(guessRiddle(g, right)).toEqual(Array(RIDDLE_PLACES).fill('right'));
    expect(s.daoRiddle!.done).toBe('solved');
    expect(s.daos.fire.percent + s.daos.fire.level * 100).toBeGreaterThan(before);
    expect(riddleBlocker(s, 'fire', null, DAY)).toMatch(/tomorrow/);
    expect(riddleBlocker(s, 'fire', null, DAY + 86_400_000)).toBeNull();
  });

  it('fails after six wrong guesses', () => {
    const g = newSimGame(3);
    g.state.daos.water.level = 1;
    beginRiddle(g, 'water', null, DAY);
    const wrong = g.state.daoRiddle!.tiles.map((t, i) => (t.dao === 'water' ? -1 : i)).filter((i) => i >= 0).slice(0, RIDDLE_PLACES);
    for (let i = 0; i < RIDDLE_GUESSES; i++) guessRiddle(g, wrong);
    expect(g.state.daoRiddle!.done).toBe('failed');
    expect(guessRiddle(g, wrong)).toBeNull();
  });
});

describe('a Dao debate', () => {
  it('is with someone met who shares the Dao, and a quick win raises their regard', () => {
    const g = newSimGame(4);
    const s = g.state;
    let pair: [string, DaoId] | null = null;
    for (const id of Object.keys(COMPANION_BY_ID)) {
      const dao = ALL_DAO_ORDER.find((d) => sharesDao(id, d));
      if (dao) {
        pair = [id, dao];
        break;
      }
    }
    expect(pair).not.toBeNull();
    const [id, dao] = pair!;
    s.daos[dao].level = 1;
    expect(riddleBlocker(s, dao, id, DAY)).toMatch(/do not walk/);
    s.companions.met.push(id);
    expect(debaterGuesses(id)).toBeGreaterThanOrEqual(3);
    const before = affinity(s, id);
    expect(beginRiddle(g, dao, id, DAY)).toBe(true);
    guessRiddle(g, answer(g));
    expect(affinity(s, id)).toBeGreaterThan(before);
    expect(riddleBlocker(s, dao, id, DAY)).toMatch(/today/);
  });
});

describe('tearing a path down', () => {
  it('once a life, only with flaws: back to the first stage, every flaw gone', () => {
    const g = newSimGame(5);
    const s = g.state;
    s.player.realm = 2;
    s.player.stage = 4;
    s.player.cultivation = 500;
    expect(tearDownBlocker(s)).toMatch(/no flaws/);
    s.circulation.flaws = 3;
    expect(g.tearDownPath()).toBe(true);
    expect(s.player.stage).toBe(0);
    expect(s.player.cultivation).toBe(0);
    expect(s.circulation.flaws).toBe(0);
    s.circulation.flaws = 1;
    expect(tearDownBlocker(s)).toMatch(/once this life/);
  });
});

describe('save 136', () => {
  it('a 135 save loads with no riddle, no debates and no path torn down', () => {
    const raw = newSimGame(1).state as unknown as { version: number; player: Record<string, unknown> } & Record<string, unknown>;
    delete raw.daoRiddle;
    delete raw.daoRiddleDate;
    delete raw.debated;
    delete raw.player.toreDown;
    raw.version = 135;
    const back = deserialize(JSON.stringify(raw));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.daoRiddle).toBeNull();
    expect(back.debated).toEqual({});
    expect(back.player.toreDown).toBe(false);
  });
});

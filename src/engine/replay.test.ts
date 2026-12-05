import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { withClock } from './clock';
import { Game } from './game';
import { createInitialState, type GameState } from './state';

// A played session replays exactly (docs/VERIFIED-RANKING-PLAN.md, "Order of work" step 1): the same
// seed, start and commands at the same times give the same state, whatever the device's own clock
// and Math.random say. This is the gate a server would rely on to check a ranked climb.

const SEED = 20261205;
const START = Date.UTC(2026, 11, 5, 9, 0, 0);
const chop = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'woodcutting' && a.level <= 1 && a.inputs.length === 0)!;

/** One thing the player did, at a game time in ms after the session began. */
interface Command {
  at: number;
  run: (g: Game) => void;
}

// What was clicked, in order, with when: a breath of meditation and guiding qi, some woodcutting,
// a hunt, a long absence (the offline catch-up) and play again after it.
const SESSION: Command[] = [
  { at: 0, run: (g) => g.createCharacter({ name: 'Replay', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 55 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' }) },
  { at: 2_000, run: (g) => g.meditate() },
  { at: 5_000, run: (g) => g.guide() },
  { at: 5_400, run: (g) => g.guide(true) },
  { at: 30_000, run: (g) => g.startSkill(chop.id) },
  { at: 95_000, run: (g) => g.startCombat('azureFoothills', 'spiritRabbit') },
  { at: 160_000, run: (g) => g.stopAction() },
  { at: 161_000, run: (g) => g.meditate() },
  // Away for two hours: the next tick catches it up.
  { at: 161_000 + 2 * 3_600_000, run: (g) => g.guide() },
  { at: 161_000 + 2 * 3_600_000 + 20_000, run: (g) => g.startSkill(chop.id) },
];
const END = SESSION[SESSION.length - 1].at + 60_000;
/** How often the page's loop ticks, while the player is there. */
const FRAME_MS = 250;

/** A stable hash of the whole state (FNV-1a over its JSON). */
function hashState(state: GameState): string {
  const json = JSON.stringify(state);
  let h = 0x811c9dc5;
  for (let i = 0; i < json.length; i++) {
    h ^= json.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Play the session from the seed: commands at their times, the loop ticking between them, an absence skipped over. */
function replay(): { hash: string; state: GameState } {
  let now = START;
  return withClock(() => now, () => {
    const game = new Game(createInitialState(SEED, START), 'replay-test');
    for (const cmd of SESSION) {
      const target = START + cmd.at;
      // Ticks while present; a gap longer than a minute is time away, caught up in one update.
      if (target - now > 60_000) now = target;
      while (now < target) {
        now = Math.min(target, now + FRAME_MS);
        game.update(now);
      }
      cmd.run(game);
      game.update(now);
    }
    while (now < START + END) {
      now += FRAME_MS;
      game.update(now);
    }
    return { hash: hashState(game.state), state: game.state };
  });
}

describe('a recorded session replays exactly', () => {
  afterEach(() => vi.restoreAllMocks());

  it('gives the same state hash twice from the same seed, whatever the device clock says', () => {
    // The device's clock and Math.random say different things each time: the engine must not listen.
    vi.spyOn(Date, 'now').mockReturnValue(0);
    vi.spyOn(Math, 'random').mockReturnValue(0.11);
    const first = replay();
    vi.spyOn(Date, 'now').mockReturnValue(9_999_999_999_999);
    vi.spyOn(Math, 'random').mockReturnValue(0.97);
    const second = replay();

    expect(second.hash).toBe(first.hash);
    // A session that did nothing would match trivially: this one cultivated, cut wood and was away.
    expect(first.state.created).toBe(true);
    expect(first.state.stats.qiCultivated ?? 0).toBeGreaterThan(0);
    expect(first.state.skills.woodcutting.xp).toBeGreaterThan(0);
    expect(first.state.lastUpdate).toBe(START + END);
    expect(first.state.log.some((e) => e.time === START)).toBe(true);
  });

  it('reads the wall clock and Math.random nowhere in the engine but its clock and seed picker', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (path.endsWith('.ts') && !path.endsWith('.test.ts')) files.push(path);
      }
    };
    walk('src/engine');
    const allowed: Record<string, RegExp> = {
      [join('src', 'engine', 'clock.ts')]: /Date\.now\(\)/,
      [join('src', 'engine', 'rng.ts')]: /Math\.random\(\)/,
    };
    const offenders = files.flatMap((f) =>
      readFileSync(f, 'utf8')
        .split('\n')
        .map((line, i) => ({ f, i: i + 1, line }))
        .filter(({ line }) => !line.trim().startsWith('//') && !line.trim().startsWith('*'))
        .filter(({ line }) => /Date\.now\(|Math\.random\(|new Date\(\s*\)/.test(line) && !allowed[f]?.test(line))
        .map(({ f, i, line }) => `${f}:${i}: ${line.trim()}`),
    );
    expect(offenders).toEqual([]);
  });
});

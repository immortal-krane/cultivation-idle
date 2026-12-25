// Whoever sits across: the same thoughts for the same game, in pieces of a counted size, and better the further they see.
import { describe, expect, it } from 'vitest';
import { MORE } from '../../spots/more/mirageSands';
import { begin, endOf, legal, parse, play, read, START, write, type Played } from './rules';
import { answerTo, mindOf, STEP_NODES, tried } from './run';
import { decideNow, MATE, think, type Mind } from './think';

const board = MORE.flatMap((m) => m.boards ?? [])[0], minds = Object.fromEntries(board.players.map((p) => [p.id, mindOf(p)]));
const start = (w = START): Played => begin(parse(w)!);
/** A game between two of them; `one` has red. Who won, 0 for a draw or for none of them within 200 moves. */
function match(one: Mind, two: Mind, seed: string): number {
  const p = start();
  while (p.moves.length < 200) { const e = endOf(p); if (e) return e.won; play(p, decideNow(p, p.board.side === 1 ? one : two, seed).move); }
  return 0;
}

describe('whoever sits across', () => {
  it('sees what ends the game, and what would take their wagon', () => {
    expect(decideNow(start('3k5/8R/9/9/9/9/9/9/9/R3K4 w'), { depth: 1, nodes: 500 }, 'a')).toMatchObject({ score: MATE });
    expect(write(decideNow(start('3k5/9/9/9/r7R/9/9/9/9/5K3 b'), { depth: 2, nodes: 4000 }, 'a').move)).toBe('a5i5');
  });
  it('makes the same move in the same game, however it is cut into pieces, and another one in another game', () => {
    const p = start(); for (const m of ['h2e2', 'h9g7']) play(p, read(m));
    const whole = decideNow(p, minds.girl, 'one'), t = think(p, minds.girl, 'one');
    let r = null, times = 0; while (!(r = t.step(500))) times++;
    expect(r).toEqual(whole); expect(times).toBeGreaterThan(3);
    expect(new Set(Array.from({ length: 12 }, (_, i) => decideNow(start(), minds.peng, `g${i}`).move)).size).toBeGreaterThan(2);
  });
  it('never looks at more than its share before the client is answered, nor at more in all than a person may', () => {
    let worst = 0;
    for (const [id, mind] of Object.entries(minds)) {
      const p = start();
      for (let i = 0; i < 16 && !endOf(p); i++) {
        const t = think(p, mind, id); let was = 0, r = null;
        while (!r) { r = t.step(STEP_NODES); worst = Math.max(worst, t.nodes - was); was = t.nodes; }
        expect(t.nodes, id).toBeLessThan(mind.nodes + 6000); expect(legal(p.board)).toContain(r.move);
        play(p, r.move);
      }
    }
    // What is only taking and taking back is finished first, so a piece may be somewhat longer than it should.
    expect(worst).toBeLessThan(STEP_NODES * 2);
  }, 120000);
  it('grows stronger along the table: each of these beats the one before in most of four games', () => {
    for (const [weak, strong] of [['driver', 'peng'], ['peng', 'girl'], ['girl', 'dong']]) {
      const won = [0, 1, 2, 3].reduce((n, i) => n + (i % 2 ? match(minds[strong], minds[weak], `${i}`) : -match(minds[weak], minds[strong], `${i}`)), 0);
      expect(won, `${strong} against ${weak}`).toBeGreaterThanOrEqual(2);
    }
  }, 300000);
});

describe('the games that somebody left standing', () => {
  /** Whether red can get through it, whatever `answerTo` finds, by these moves. */
  const through = (d: (typeof board.studies & {})[number], moves: string): 'done' | 'not' => {
    const t = tried(d, moves)!;
    if (t.end) return t.end;
    if (t.yours) return legal(t.p.board).some((m) => through(d, moves + write(m)) === 'done') ? 'done' : 'not';
    let r = null; while (!r) r = answerTo(d, t.p);
    return through(d, moves + write(r.move));
  };
  const first = (d: (typeof board.studies & {})[number]) => legal(parse(d.at)!).map(write).filter((m) => through(d, m) === 'done');
  const of = (id: string) => board.studies!.find((d) => d.id === id)!;
  it('are won by one move only where they are to be won', () => {
    expect(first(of('race'))).toEqual(['c7d7']);
    expect(first(of('screen'))).toEqual(['b4e4']);
    expect(first(of('blocked'))).toEqual(['e7g8']);
    expect(first(of('behind'))).toEqual(['g8f8']);
  }, 300000);
  it('and are lost by the move that they are about where they are to be held', () => {
    const held = first(of('humming')); expect(held).not.toContain('b4b5'); expect(held.length).toBeGreaterThan(3);
    expect(first(of('late')).sort()).toEqual(['d0e1', 'f0e1']);
  }, 300000);
});

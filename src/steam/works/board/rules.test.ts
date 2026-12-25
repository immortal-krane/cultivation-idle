// The rules of the board. The counts are the published ones (Chess Programming Wiki, "Chinese Chess Perft Results"): a move
// generator that is wrong anywhere, a horse's leg, a screen, two generals who see each other, does not come to them.
import { describe, expect, it } from 'vitest';
import { BLACK, begin, endOf, inCheck, legal, make, parse, perft, play, read, RED, replay, START, unmake, words, write, type Board } from './rules';

const at = (w: string): Board => { const b = parse(w); if (!b) throw new Error(w); return b; };
const from = (b: Board, sq: string): string[] => legal(b).map(write).filter((m) => m.startsWith(sq)).map((m) => m.slice(2)).sort();
const game = (w: string, moves: string) => { const p = begin(at(w)); for (const m of moves.split(' ').filter(Boolean)) { expect(legal(p.board).map(write), m).toContain(m); play(p, read(m)); } return p; };

describe('the moves', () => {
  it('are as many as are published, from the beginning and from three other positions', () => {
    expect([1, 2, 3].map((d) => perft(at(START), d))).toEqual([44, 1920, 79666]);
    expect([1, 2, 3].map((d) => perft(at('r1ba1a3/4kn3/2n1b4/pNp1p1p1p/4c4/6P2/P1P2R2P/1CcC5/9/2BAKAB2 w'), d))).toEqual([38, 1128, 43929]);
    expect([1, 2, 3].map((d) => perft(at('1cbak4/9/n2a5/2p1p3p/5cp2/2n2N3/6PCP/3AB4/2C6/3A1K1N1 w'), d))).toEqual([7, 281, 8620]);
    expect([1, 2, 3].map((d) => perft(at('5a3/3k5/3aR4/9/5r3/5n3/9/3A1A3/5K3/2BC2B2 w'), d))).toEqual([25, 424, 9850]);
  });
  it('keep a general in his palace, an elephant on its side of the river, and a horse behind what stands at its leg', () => {
    expect(from(at('3k5/9/9/9/9/9/9/9/9/5K3 w'), 'f0')).toEqual(['e0', 'f1']);
    expect(from(at('3k5/9/9/9/9/2B6/9/9/9/5K3 w'), 'c4')).toEqual(['a2', 'e2']);
    expect(from(at('3k5/9/9/9/9/9/9/3P5/2B6/5K3 w'), 'c1')).toEqual(['a3']);
    expect(from(at('3k5/9/9/9/4p4/4N4/9/9/9/5K3 w'), 'e4')).toEqual(['c3', 'c5', 'd2', 'f2', 'g3', 'g5']);
  });
  it('let a cannon take over exactly one piece, and a soldier go sideways only over the river', () => {
    expect(from(at('3kr4/9/4p4/9/4p4/9/9/4C4/9/5K3 w'), 'e2').filter((s) => s.startsWith('e'))).toEqual(['e0', 'e1', 'e3', 'e4', 'e7']);
    expect(from(at('3k5/9/9/9/9/4P4/9/9/9/5K3 w'), 'e4')).toEqual(['e5']);
    expect(from(at('3k5/9/9/9/4P4/9/9/9/9/5K3 w'), 'e5')).toEqual(['d5', 'e6', 'f5']);
  });
  it('never let the two generals see each other', () => {
    const b = at('4k4/9/9/9/4P4/9/9/9/9/4K4 w');
    expect(from(b, 'e5')).toEqual(['e6']);
    expect(inCheck(at('4k4/9/9/9/9/9/9/9/9/4K4 w'), RED)).toBe(true);
  });
  it('can be taken back to the letter, and a position comes back out of its words', () => {
    const b = at(START), was = [b.a, b.b, words(b)];
    for (const m of legal(b)) { const took = make(b, m); expect(at(words(b))).toMatchObject({ a: b.a, b: b.b, side: BLACK }); unmake(b, m, took); }
    expect([b.a, b.b, words(b)]).toEqual(was);
    for (const no of ['', 'x', '9/9/9/9/9/9/9/9/9/9 w', START.replace('K', 'P'), '4k4/9/9/9/9/9/9/9/K8/9 w']) expect(parse(no), no).toBeNull();
  });
});

describe('the end of a game', () => {
  it('is a general who cannot get out of check, and just as well one who cannot move', () => {
    expect(endOf(game('3k5/8R/9/9/9/9/9/9/9/R3K4 w', 'a0a9'))).toEqual({ by: 'mate', won: RED });
    expect(endOf(game('3k5/9/4P4/9/9/9/9/9/9/4K4 w', 'e7e8'))).toEqual({ by: 'stuck', won: RED });
  });
  it('is lost by whoever gives the same check for the third time, and a draw when nobody does', () => {
    const round = 'e5d5 d9e9 d5e5 e9d9 ';
    const p = game('3k5/9/9/9/4R4/9/p8/9/9/5K3 w', (round + round).trim());
    expect(endOf(p)).toEqual({ by: 'chased', won: BLACK });
    expect(endOf(game('3k5/9/9/9/8R/9/r8/9/9/5K3 w', 'i5i6 a3a4 i6i5 a4a3 i5i6 a3a4 i6i5 a4a3'))).toEqual({ by: 'again', won: 0 });
  });
  it('is a draw after fifty moves with nothing taken, or with nothing left to cross the river', () => {
    const p = begin(at('3k5/9/9/9/8R/9/r8/9/9/5K3 w'));
    p.quiet = 99; expect(endOf(p)).toBeNull(); p.quiet = 100;
    expect(endOf(p)).toEqual({ by: 'fifty', won: 0 });
    expect(endOf(begin(at('3kba3/9/9/9/9/9/9/9/9/2B2K3 w')))).toEqual({ by: 'bare', won: 0 });
  });
});

it('a game that was written down is played again to where it was, and one that no rule allows is none', () => {
  expect(words(replay(START, 'h2e2h9g7')!.board)).toBe('rnbakab1r/9/1c4nc1/p1p1p1p1p/9/9/P1P1P1P1P/1C2C4/9/RNBAKABNR w');
  for (const no of ['h2e', 'h2h9h9g7'.slice(0, 7), 'a0a5', 'e0e5']) expect(replay(START, no), no).toBeNull();
});

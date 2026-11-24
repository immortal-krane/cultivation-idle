import { describe, expect, it } from 'vitest';
import { ASK_LINES, ASK_LINES_IF, ASK_THANKS, ASK_THANKS_IF, type AskCtx } from '../data/companionAsks';
import { DAY_REAL_SEC } from '../data/time';
import { fitting, pickLine, type Line } from '../data/linePicker';
import { RIVAL_BY_ID, RIVAL_LINES, RIVAL_VOICE, RIVALS } from '../data/rivals';
import { TRAVELLER_BY_ID, TRAVELLER_LINES, TRAVELLERS } from '../data/travellers';
import { Game } from './game';
import { createInitialState } from './state';
import { rivalLine } from './systems/rivals';
import { travellerLine } from './systems/travellers';

function newGame(): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  return game;
}

const plain = (texts: string[]): Line<{ n: number }>[] => texts.map((text) => ({ text }));

describe('the line picker', () => {
  const lines: Line<{ n: number }>[] = [...plain(['a', 'b', 'c']), { text: 'big', when: (c) => c.n > 5 }, { text: 'huge', when: (c) => c.n > 50 }];

  it('prefers a line whose condition holds, and falls back to the plain ones otherwise', () => {
    expect(fitting(lines, { n: 1 }).map((l) => l.text)).toEqual(['a', 'b', 'c']);
    expect(fitting(lines, { n: 10 }).map((l) => l.text)).toEqual(['big']);
    expect(fitting(lines, { n: 99 }).map((l) => l.text)).toEqual(['big', 'huge']);
    expect(pickLine(lines, { n: 10 }, 6)).toBe('big');
    expect(pickLine(lines, { n: 99 }, 6)).toBe('big');
    expect(pickLine(lines, { n: 99 }, 7)).toBe('huge');
    expect(['a', 'b', 'c']).toContain(pickLine(lines, { n: 1 }, 7));
    expect(pickLine([], { n: 1 }, 0)).toBeNull();
  });

  it('never says the same line twice in a row while two or more fit', () => {
    for (const n of [1, 99]) {
      let last = '';
      for (let turn = 0; turn < 40; turn++) {
        const said = pickLine(lines, { n }, turn, 3)!;
        expect(said).not.toBe(last);
        last = said;
      }
    }
  });
});

describe('lines that remember', () => {
  it('a traveller says a line for what you did together, and the plain rotation otherwise', () => {
    const g = newGame();
    const s = g.state;
    const lin = TRAVELLER_BY_ID.linTian;
    s.story.seen.push('a4_lin_choice');
    s.story.choices.a4_lin_choice = 'spare';
    s.player.realm = 1;
    s.rivals.linTian.wins = 0;
    s.rivals.linTian.losses = 0;
    s.rivals.linTian.grudge = 0;
    const plainSet = new Set(lin.talk);
    for (let turn = 0; turn < 8; turn++) expect(plainSet.has(travellerLine(s, lin, turn))).toBe(true);
    // A road almost over: its line leads, with the plain ones between.
    s.player.realm = lin.leaveAt - 1;
    const said = new Set<string>();
    for (let turn = 0; turn < 8; turn++) said.add(travellerLine(s, lin, turn));
    expect([...said].some((t) => t.includes('not much road left'))).toBe(true);
    expect(said.size).toBeGreaterThan(1);
    // Duels you won since they last won: that line joins the ones that fit.
    s.rivals.linTian.wins = 2;
    s.rivals.linTian.grudge = 2;
    const after = new Set<string>();
    for (let turn = 0; turn < 8; turn++) after.add(travellerLine(s, lin, turn));
    expect([...after].some((t) => t.includes('Again'))).toBe(true);
  });

  it('a traveller never repeats a line on consecutive turns', () => {
    const g = newGame();
    for (const t of TRAVELLERS) {
      let last = '';
      for (let turn = 0; turn < 30; turn++) {
        const said = travellerLine(g.state, t, turn);
        expect(said, t.id).not.toBe(last);
        last = said;
      }
    }
  });

  it('a rival says what you did to them, and a plain line when nothing fits', () => {
    const g = newGame();
    const s = g.state;
    const rival = RIVAL_BY_ID.linTian;
    const plainOnes = new Set(RIVAL_LINES.proud.filter((l) => !l.when).map((l) => l.text.replaceAll('{name}', rival.name)));
    expect(plainOnes.size).toBeGreaterThan(1);
    const rec = s.rivals.linTian;
    rec.relation = 0;
    rec.wins = 1;
    rec.losses = 1;
    rec.grudge = 1;
    rec.lastDuelDay = -1;
    s.time.worldSec = 0;
    // Pick a rival that is not ahead of you so only the duel history speaks: grudge 1 fits nothing.
    const ahead = rivalLine(s, rival);
    if (!ahead.includes('step higher')) expect(plainOnes.has(ahead)).toBe(true);
    rec.grudge = 3;
    const streak = rivalLine(s, rival);
    expect(streak.includes('luck') || streak.includes('step higher')).toBe(true);
    rec.grudge = 0;
    const lost = rivalLine(s, rival);
    expect(lost.includes('last duel') || lost.includes('step higher')).toBe(true);
  });

  it('a rival does not repeat itself from one day to the next', () => {
    const g = newGame();
    const s = g.state;
    // Far ahead of everyone, so who stands above you stays the same from day to day.
    s.player.realm = 12;
    for (const r of RIVALS) {
      let last = '';
      for (let day = 0; day < 20; day++) {
        s.time.worldSec = day * DAY_REAL_SEC;
        const said = rivalLine(s, r);
        expect(said, r.id).not.toBe('');
        expect(said, `${r.id} day ${day}`).not.toBe(last);
        last = said;
      }
    }
  });
});

describe('copy of every remembering line', () => {
  const all: { where: string; text: string }[] = [];
  for (const [id, ls] of Object.entries(TRAVELLER_LINES)) ls.forEach((l) => all.push({ where: `traveller ${id}`, text: l.text }));
  for (const [v, ls] of Object.entries(RIVAL_LINES)) ls.forEach((l) => all.push({ where: `rival voice ${v}`, text: l.text }));
  for (const k of ['gift', 'foe', 'meet'] as const) {
    ASK_LINES_IF[k].forEach((l) => all.push({ where: `ask ${k}`, text: l.text }));
    ASK_THANKS_IF[k].forEach((l) => all.push({ where: `thanks ${k}`, text: l.text }));
  }

  it('has no em dash and no exclamation mark', () => {
    expect(all.length).toBeGreaterThan(80);
    for (const { where, text } of all) {
      expect(text, where).not.toMatch(/—|!/);
      expect(text.length, where).toBeLessThan(260);
    }
  });

  it('gives every traveller 3 to 5 lines, every rival voice at least 3, and covers every rival', () => {
    for (const t of TRAVELLERS) {
      const n = (TRAVELLER_LINES[t.id] ?? []).length;
      expect(n, t.id).toBeGreaterThanOrEqual(3);
      expect(n, t.id).toBeLessThanOrEqual(5);
    }
    for (const v of new Set(Object.values(RIVAL_VOICE))) expect(RIVAL_LINES[v].filter((l) => l.when).length).toBeGreaterThanOrEqual(3);
    for (const r of RIVALS) expect(RIVAL_VOICE[r.id], r.id).toBeTruthy();
  });

  it('companion lines pick by affinity, and use only placeholders the fill step knows', () => {
    const ctx = (over: Partial<AskCtx>): AskCtx => ({ affinity: 10, partner: false, bondLevel: 0, outings: false, ...over });
    const thanks = [...ASK_THANKS.gift.map((text) => ({ text })), ...ASK_THANKS_IF.gift];
    expect(fitting(thanks, ctx({ affinity: 90 })).map((l) => l.text)[0]).toContain('looked at you');
    expect(fitting(thanks, ctx({ affinity: 10 })).map((l) => l.text)[0]).toContain('both hands');
    expect(fitting(thanks, ctx({ affinity: 50 })).map((l) => l.text)).toEqual(ASK_THANKS.gift);
    const asks = [...ASK_LINES.meet.map((text) => ({ text })), ...ASK_LINES_IF.meet];
    expect(fitting(asks, ctx({ affinity: 50 })).length).toBe(ASK_LINES.meet.length);
    for (const { where, text } of all) expect(text.replace(/\{(name|item|qty|monster|region|c:(they|them|their|themself))\}/g, ''), where).not.toMatch(/[{}]/);
  });
});

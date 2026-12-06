import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { levelFromXp, xpForLevel } from './xp';
import { carriesOn, carryWords, endLife, rebirthState, type CarryThing } from './systems/legacy';

// The "This life" / "Carries on" tags must agree with what rebirthState really hands over.

describe('what carries on to the next life', () => {
  it('agrees with rebirthState for every tagged effect', () => {
    const g = new Game(createInitialState(4, 0), 'test');
    g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.save = () => {};
    const s = g.state;
    s.divination.mansions = { somewhere: 3 };
    s.daily.fortune = 7;
    s.buffs.push({ id: 'reading', name: 'A reading', kind: 'pill', modifiers: [], remainingSec: 999 });
    s.legacy.perks.cultivationMemory = 2;
    s.legacy.lifetime.turned = 2;
    s.legacy.echo = 'someEcho';
    s.legacy.vow = 'someVow';
    s.legacy.discipline = 'noStar';
    s.legacy.disciplinesKept = { bareHands: 1 };
    endLife(g, 'voluntary');
    const next = rebirthState(s)!;
    const actual: Record<CarryThing, boolean> = {
      mansions: next.divination.mansions.somewhere === 3,
      fortune: next.daily.fortune === 7,
      readingEffect: next.buffs.some((b) => b.id === 'reading'),
      engraved: next.legacy.perks.cultivationMemory === 2,
      wheel: next.legacy.lifetime.turned >= 2,
      echo: next.legacy.echo === 'someEcho',
      vow: next.legacy.vow === 'someVow',
      discipline: next.legacy.discipline === 'noStar',
      disciplineKept: next.legacy.disciplinesKept.bareHands === 1,
    };
    for (const k of Object.keys(actual) as CarryThing[]) expect(carriesOn(k), k).toBe(actual[k]);
    expect(carryWords('mansions')).toBe('Carries on');
    expect(carryWords('readingEffect')).toBe('This life');
  });
});

// El (2026-12-01): up to two crafts kept in hand begin the next life at half their best level.
describe('hands that remember', () => {
  it('two crafts begin the next life at half their best level, and no more than two', () => {
    const g = new Game(createInitialState(5, 0), 'test');
    g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.save = () => {};
    const s = g.state;
    s.skills.alchemy.xp = xpForLevel(80);
    s.skills.forging.xp = xpForLevel(60);
    s.skills.mining.xp = xpForLevel(40);
    g.chooseHandsKept('alchemy', true);
    g.chooseHandsKept('forging', true);
    g.chooseHandsKept('mining', true);
    expect(s.legacy.handsKept).toEqual(['alchemy', 'forging']);
    endLife(g, 'voluntary');
    const next = rebirthState(s)!;
    expect(levelFromXp(next.skills.alchemy.xp)).toBe(40);
    expect(levelFromXp(next.skills.forging.xp)).toBe(30);
    expect(levelFromXp(next.skills.mining.xp)).toBe(1);
    expect(next.legacy.handsKept).toEqual(['alchemy', 'forging']);
  });
});

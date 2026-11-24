import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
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
    };
    for (const k of Object.keys(actual) as CarryThing[]) expect(carriesOn(k), k).toBe(actual[k]);
    expect(carryWords('mansions')).toBe('Carries on');
    expect(carryWords('readingEffect')).toBe('This life');
  });
});

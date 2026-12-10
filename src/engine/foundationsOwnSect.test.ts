// My Sect said plainly (the Foundations audit, 8 Dec 2026): the founder's first order, the roster
// at a glance, and what a dispatch leaves at the gate (systems/sectFirstStep.ts).
import { describe, expect, it } from 'vitest';
import type { Duty } from '../data/ownSect';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type DiscipleState } from './state';
import { dispatchLine, dispatchOutlook, fieldLine, rosterGroups, sectFirstStep } from './systems/sectFirstStep';

function withSect(): Game {
  const g = new Game(createInitialState(21, 0), 'test');
  g.createCharacter({ name: 'Founder', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = 6;
  g.state.ownSect.founded = true;
  g.state.ownSect.name = 'Test Sect';
  g.state.ownSect.halls = { discipleHall: 1 };
  return g;
}

function disciple(g: Game, name: string, duty: Duty, more: Partial<DiscipleState> = {}): DiscipleState {
  const d: DiscipleState = {
    uid: g.state.ownSect.nextDiscipleUid++,
    name,
    gender: 'male',
    grade: 'human',
    realm: 2,
    progress: 0,
    loyalty: 60,
    duty,
    joinedAt: 0,
    trait: 'diligent',
    story: [],
    away: null,
    bond: null,
    ...more,
  };
  g.state.ownSect.disciples.push(d);
  return d;
}

describe('the Foundations audit: My Sect', () => {
  it('gives the founder one concrete first order, then steps aside', () => {
    const g = withSect();
    expect(sectFirstStep(g.state)?.text).toMatch(/^First: your first disciple comes up the mountain in \d+ days?\. Set them to gathering/);

    const wen = disciple(g, 'Wen Li', 'cultivating');
    const step = sectFirstStep(g.state)!;
    expect(step).toMatchObject({ uid: wen.uid, duty: 'gathering' });
    expect(step.text).toBe('First: set Wen Li to gathering herbs and ore. Your sect has no stores coming in yet.');

    g.setDiscipleDuty(wen.uid, 'gathering');
    expect(sectFirstStep(g.state)).toBeNull();

    // Raids begin and nobody guards: the next order names the one doing least for the stores.
    const mo = disciple(g, 'Mo Chen', 'cultivating');
    g.state.ownSect.reputation = 200;
    expect(sectFirstStep(g.state)).toMatchObject({ uid: mo.uid, duty: 'guarding' });
  });

  it('sums the roster up by duty, by who is away, and by who needs you', () => {
    const g = withSect();
    const day = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    disciple(g, 'Wen Li', 'gathering');
    disciple(g, 'Mo Chen', 'guarding');
    disciple(g, 'Lan Yu', 'guarding', { loyalty: 12 });
    disciple(g, 'Su Qing', 'smithing');
    disciple(g, 'Hu Tie', 'gathering', { away: { kind: 'hunt', regionId: 'x', untilDay: day + 99 } });
    const groups = rosterGroups(g.state);
    expect(groups.find((x) => x.label === 'At home')?.line).toBe('1 gathering, 2 guarding, 1 smithing.');
    expect(groups.find((x) => x.label === 'Away')?.line).toMatch(/^1 on errands\./);
    const needs = groups.find((x) => x.label === 'Needs you')!;
    expect(needs.warn).toBe(true);
    expect(needs.line).toContain('Lan Yu (loyalty 12, may leave)');
    expect(needs.line).toContain('Su Qing (the Forge Hall is not built');
  });

  it('says what a dispatch commits and what is left on the gate, and changes nothing', () => {
    const g = withSect();
    g.state.ownSect.reputation = 400;
    const a = disciple(g, 'Mo Chen', 'guarding');
    disciple(g, 'Lan Yu', 'guarding');
    const c = disciple(g, 'Wen Li', 'gathering');
    const before = JSON.stringify(g.state.ownSect);

    const o = dispatchOutlook(g.state, [a.uid, c.uid], 'hunt');
    expect(o).toMatchObject({ sent: 2, guardsSent: 1, guardsLeft: 1 });
    expect(o.gateAfter).toBeLessThan(o.gateNow);
    expect(o.raidRange!.low).toBeLessThan(o.raidRange!.high);
    expect(dispatchLine(o)).toMatch(/^Sends 2 disciples for \d+ days, 1 of them off the gate\. 1 guard stays; the gate falls from [\d,]+ to [\d,]+\. Raids come at [\d,]+ to [\d,]+/);

    const safe = dispatchOutlook(g.state, [c.uid], 'hunt');
    expect(safe.gateAfter).toBe(safe.gateNow);
    expect(dispatchLine(safe)).toContain('none from the gate. It stays at');

    expect(fieldLine(g.state, 'assault')).toMatch(/^Fields your 2 guards, the formation and you\. They are back the same day, so the gate stays at [\d,]+\. If it fails, one guard may not come back\.$/);
    expect(JSON.stringify(g.state.ownSect)).toBe(before);
  });
});

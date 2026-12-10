// The realm's exit line: last safe point, time left, what leaving now gives up (the Foundations audit, 8 Dec 2026).
import { describe, expect, it } from 'vitest';
import { SECRET_REALMS } from '../data/secretRealms';
import { Game } from './game';
import { createInitialState, type FloorEvent } from './state';
import { realmExit, realmExitLines } from './systems/realmExit';

const NOW = Date.UTC(2026, 10, 20, 12);
const def = SECRET_REALMS[0];
const span = (sec: number) => `${Math.round(sec / 60)}m`;

function inside(floor: number, event: FloorEvent, bag: Record<string, number> = {}): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.secretRealms.run = {
    realmId: def.id, openingId: 1, closesAt: NOW + 20 * 60_000, floor, hp: 1e9, supplies: 5,
    bag, secured: {}, bagStones: 0, securedStones: 0, steleUsed: false, event,
  };
  return g;
}

const open = (type: FloorEvent['type'], resolved: boolean): FloorEvent => ({ type, resolved, result: null, success: null });

describe('the secret realm exit line', () => {
  it('says the last safe point, the time left and that a settled floor can be left keeping the bag', () => {
    const g = inside(4, open('herbs', true), { herb: 2 });
    const x = realmExit(g.state, NOW)!;
    expect(x.lastSafeFloor).toBe(3);
    expect(x.nextSafeFloor).toBe(6);
    expect(x.secondsLeft).toBe(1200);
    expect(x.canLeaveNow).toBe(true);
    expect(x.floorsLeft).toBe(def.floors - 4);
    const lines = realmExitLines(g.state, NOW, span).map((l) => l.text);
    expect(lines[0]).toContain('Time left: 20m');
    expect(lines[1]).toContain('Last safe point: floor 3');
    expect(lines[2]).toContain('Leave now and you keep your bag');
    expect(lines[2]).toContain('the guardian');
  });

  it('a safe point counts only once its floor is settled, and an unsettled floor warns of the bag', () => {
    const g = inside(3, open('beast', false), { herb: 1 });
    expect(realmExit(g.state, NOW)!.lastSafeFloor).toBe(0);
    const last = realmExitLines(g.state, NOW, span).at(-1)!;
    expect(last.text).toContain('Settle this floor before you can leave');
    expect(last.text).toContain('1 find');
    expect(last.tone).toBe('warning');
  });

  it('never names what an unseen floor or a fork passage holds', () => {
    const fork: FloorEvent = { ...open('fork', false), routes: [open('treasure', false), open('spring', false)], seen: [false, false] };
    const text = realmExitLines(inside(2, fork).state, NOW, span).map((l) => l.text).join(' ').toLowerCase();
    for (const word of ['treasure', 'spring', 'herb', 'beast', 'trap', 'stele', 'rival']) expect(text).not.toContain(word);
  });
});

import { describe, expect, it } from 'vitest';
import { MAX_DAO_LEVEL } from '../data/daos';
import { newSimGame } from './balance/sim';

// Without End (the Dao of Eternity, mastered and slotted): a pill waits out your absence. It once kept
// working with its clock stopped, so an hour's pill fed every hour away and closing the game was the
// best way to play (hentaiko, Chaim, allhailgingging, 2026-12-05).

function setup(mastered: boolean) {
  const g = newSimGame(4);
  const s = g.state;
  s.daos.eternity.level = mastered ? MAX_DAO_LEVEL : 0;
  s.legacy.daoBuild.utility = mastered ? ['eternity'] : [];
  s.buffs.push({ id: 'testPill', name: 'Test Pill', kind: 'pill', modifiers: [{ key: 'cultivationPct', value: 50 }], remainingSec: 600 });
  g.invalidate();
  return g;
}
const pill = (g: ReturnType<typeof setup>) => g.state.buffs.find((b) => b.id === 'testPill');

describe('Without End', () => {
  it('away, the pill neither runs down nor gives anything; back, it does both again', () => {
    const g = setup(true);
    const awake = g.mods().cultivationPct;
    g.step(60, true);
    expect(pill(g)!.remainingSec).toBe(600);
    expect(g.mods().cultivationPct).toBe(awake - 50);
    g.step(1, false);
    expect(pill(g)!.remainingSec).toBe(599);
    expect(g.mods().cultivationPct).toBe(awake);
  });

  it('without the Dao a pill works away and runs down, as ever', () => {
    const g = setup(false);
    const awake = g.mods().cultivationPct;
    g.step(60, true);
    expect(pill(g)!.remainingSec).toBe(540);
    expect(g.mods().cultivationPct).toBe(awake);
  });
});

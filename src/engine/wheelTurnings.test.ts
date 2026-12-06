import { describe, expect, it } from 'vitest';
import { TURNING_CAP, TURNING_PCT, VOW_BY_ID } from '../data/legacy';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, type PastLife } from './state';
import { computeTotals } from './modifiers';
import { chooseEcho, chooseVow, endLife, lifeImprints, rebirthLedger, rebirthState, recordLife, wheelTurnings } from './systems/legacy';

const life = (realm: number): PastLife => ({ life: 1, name: 'x', realm, stage: 0, cause: 'voluntary', imprints: 1, ageYears: 20, endedAt: 0, breakdown: [] });

/** Lives already lived: the record of them, and the list the Legacy page shows. */
function lived(g: Game, realms: number[]): void {
  g.state.legacy.pastLives = realms.map(life);
  g.state.legacy.lifetime = realms.reduce((r, realm) => recordLife(r, realm, 0), { turned: 0, furthest: 0, bestClimb: 0 });
}

function made(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

describe('the wheel turning', () => {
  it('counts lives that climbed near the furthest, and not short ones', () => {
    const g = made();
    lived(g, [2, 5, 4, 1, 3, 6]);
    // 2: too low. 5: yes. 4: one short, yes. 1: no. 3: two short of 5, no. 6: yes.
    expect(wheelTurnings(g.state)).toBe(3);
  });

  it('stops at its cap, and speeds cultivation and skills', () => {
    const g = made();
    const before = computeTotals(g.state).cultivationPct;
    lived(g, Array.from({ length: 30 }, () => 5));
    expect(wheelTurnings(g.state)).toBe(TURNING_CAP);
    const after = computeTotals(g.state);
    expect(after.cultivationPct).toBeCloseTo(((1 + before / 100) * (1 + (TURNING_CAP * TURNING_PCT) / 100) - 1) * 100, 5);
    expect(after.skillXpPct).toBeGreaterThan(0);
  });
});

describe('echoes and vows', () => {
  it('open at the third and fifth lives, on the end-of-life screen', () => {
    const g = made();
    g.state.player.realm = 3;
    expect(chooseEcho(g, 'recluse')).toBe(false);
    endLife(g, 'voluntary');
    // The first life has ended; the next is only the second.
    expect(chooseEcho(g, 'recluse')).toBe(false);
    g.state.legacy.lives = 1;
    expect(chooseEcho(g, 'recluse')).toBe(true);
    expect(chooseVow(g, 'slowRoad')).toBe(false);
    g.state.legacy.lives = 3;
    expect(chooseVow(g, 'slowRoad')).toBe(true);
    expect(chooseEcho(g, 'nonsense')).toBe(false);
  });

  it('carry into the next life, and a vow costs exactly what it says', () => {
    const g = made();
    g.state.player.realm = 3;
    endLife(g, 'voluntary');
    g.state.legacy.lives = 3;
    chooseEcho(g, 'recluse');
    chooseVow(g, 'slowRoad');
    const next = rebirthState(g.state)!;
    expect(next.legacy.echo).toBe('recluse');
    expect(next.legacy.vow).toBe('slowRoad');
    const sworn = computeTotals(next).cultivationPct;
    expect(1 + sworn / 100).toBeCloseTo(0.8 * (1 + computeTotals({ ...next, legacy: { ...next.legacy, vow: null } }).cultivationPct / 100), 5);
  });

  it('a vow pays only at the furthest realm, and is gone when the life ends', () => {
    const g = made();
    g.state.player.realm = 5;
    g.state.legacy.highestRealm = 5;
    const plain = lifeImprints(g.state, 'voluntary');
    g.state.legacy.vow = 'slowRoad';
    expect(lifeImprints(g.state, 'voluntary')).toBe(Math.floor(plain * (1 + VOW_BY_ID.slowRoad.imprintPct / 100)));
    g.state.player.realm = 4;
    const short = lifeImprints(g.state, 'voluntary');
    g.state.legacy.vow = null;
    expect(short).toBe(lifeImprints(g.state, 'voluntary'));
    g.state.legacy.vow = 'slowRoad';
    endLife(g, 'voluntary');
    expect(g.state.legacy.vow).toBeNull();
  });
});

describe('the ledger says what the wheel does', () => {
  it('names your own sect among what is lost, and rebirth does lose it (lan0306)', () => {
    const g = made();
    g.state.player.realm = 4;
    expect(rebirthLedger(g.state).lose.join()).not.toMatch(/sect you founded/);
    g.state.ownSect.founded = true;
    g.state.ownSect.name = 'Azure Peak Sect';
    expect(rebirthLedger(g.state).lose.join()).toMatch(/Azure Peak Sect, the sect you founded/);
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.ownSect.founded).toBe(false);
  });

  it('moves the abode, manuals and arts to "keep" only with their perks, as rebirth does', () => {
    const g = made();
    g.state.player.realm = 4;
    g.state.player.learnedTechniques = ['cloudPiercingThrust'];
    const without = rebirthLedger(g.state);
    expect(without.lose.join()).toMatch(/cave abode/);
    expect(without.lose.join()).toMatch(/combat technique/);
    g.state.legacy.perks.soulBoundAbode = 1;
    g.state.legacy.perks.rememberedTechniques = 1;
    const withPerks = rebirthLedger(g.state);
    expect(withPerks.keep.join()).toMatch(/cave abode/);
    expect(withPerks.keep.join()).toMatch(/combat technique/);
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.player.learnedTechniques).toContain('cloudPiercingThrust');
  });

  it('carries the town below the abode and the world inside you with the Soul-Bound Abode', () => {
    const g = made();
    g.state.player.realm = 4;
    g.state.arcs.town = { level: 3, taxDay: 2 };
    g.state.arcs.inner = { wood: 2, fire: 1, earth: 0, metal: 0, water: 0 };
    expect(rebirthLedger(g.state).lose.join()).toMatch(/world inside you/);
    g.state.legacy.perks.soulBoundAbode = 1;
    const ledger = rebirthLedger(g.state);
    expect(ledger.keep.join()).toMatch(/town below it/);
    expect(ledger.keep.join()).toMatch(/world inside you/);
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(next.arcs.town?.level).toBe(3);
    expect(next.arcs.inner.wood).toBe(2);
  });

  it('lists star mansions and the day as kept, and Gu as lost, as rebirth does', () => {
    const g = made();
    g.state.player.realm = 4;
    expect(rebirthLedger(g.state).keep.join()).not.toMatch(/star mansion/);
    expect(rebirthLedger(g.state).keep.join()).toMatch(/Today's fortune/);
    expect(rebirthLedger(g.state).lose.join()).not.toMatch(/Gu/);
    g.state.divination.mansions = { a: 3, b: 1, c: 0 };
    g.state.gu.held = [{ uid: 1 }, { uid: 2 }] as never;
    const ledger = rebirthLedger(g.state);
    expect(ledger.keep.join()).toMatch(/2 star mansions/);
    expect(ledger.lose.join()).toMatch(/2 Gu/);
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(Object.keys(next.divination.mansions).length).toBe(3);
    expect(next.gu.held).toEqual([]);
  });

  it('says soul cultivation is lost, because it is', () => {
    const g = made();
    g.state.player.realm = 4;
    g.state.soul.rank = 3;
    expect(rebirthLedger(g.state).lose.join()).toMatch(/Soul cultivation/);
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.soul.rank).toBe(0);
  });

  it('tells a short life it will not turn the wheel', () => {
    const g = made();
    g.state.player.realm = 2;
    expect(rebirthLedger(g.state).gain.join()).toMatch(/will not turn/);
    g.state.player.realm = 3;
    expect(rebirthLedger(g.state).gain.join()).toMatch(/The wheel turns/);
  });
});

it('an old save gains no echo or vow', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as { version: number; legacy: Record<string, unknown> };
  raw.version = 102;
  delete raw.legacy.echo;
  delete raw.legacy.vow;
  const up = upgradeRaw(raw);
  expect(up.legacy.echo).toBeNull();
  expect(up.legacy.vow).toBeNull();
});

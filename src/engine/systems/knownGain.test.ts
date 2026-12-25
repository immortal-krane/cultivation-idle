import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TECHNIQUES } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { STARTER_MANUALS } from '../../data/manuals';
import { TEMPER_SESSION_SEC } from '../../data/physiques';
import { marketStock, SETTLEMENTS } from '../../data/settlements';
import { setClock } from '../clock';
import { Game } from '../game';
import { createInitialState } from '../state';
import { roadStageTarget } from './bodyRoad';
import { CODEX_ITEMS } from './codex';
import { itemCount } from './inventory';
import { lastStamp, noteStamp, PEOPLE_MOST } from './known';
import { daoInsightBar } from '../../data/daos';
import { contemplationGainPerSec } from './dao';
import { fairGain, hadLesson, INSIGHT_MOST_SEC, type Gain } from './knownGain';
import { progressPerSession } from './physique';

const DAY = 86_400_000;
let now = Date.UTC(2026, 9, 6, 12);
let g: Game;
const open = (realm = 1): Game => {
  g?.dispose();
  g = new Game(createInitialState(7, now), 'gain-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  g.state.player.realm = realm;
  g.invalidate();
  return g;
};
beforeEach(() => { now = Date.UTC(2026, 9, 6, 12); setClock(() => now); open(); });
afterEach(() => { g.dispose(); setClock(null); });

const STAFF = 'cat_gun_travelingMonksStaff';
const BAMBOO = 'cat_gun_bambooInTheWind';

describe('what a place of the Steam world gives', () => {
  it('gives one body lesson on a real day, wherever it is asked for, worth ten minutes of tempering', () => {
    const was = g.state.bodyRoad.progress;
    const worth = (600 / TEMPER_SESSION_SEC) * progressPerSession(g);
    const bank = JSON.stringify(g.state.bank);
    expect(g.gainAt('hall.posts', { body: true }).join()).toContain('day’s body lesson');
    expect(g.state.bodyRoad.progress).toBeCloseTo(was + Math.min(worth, roadStageTarget(g.state)), 5);
    const then = g.state.bodyRoad.progress;
    expect(g.gainAt('pool.wash', { body: true }).join()).toContain('had its lesson');
    // The walk's own day goes by many times in a real one.
    g.state.time.worldSec += 1440 * 5;
    g.gainAt('hall.posts', { body: true });
    expect(g.state.bodyRoad.progress).toBe(then);
    now += DAY;
    expect(hadLesson(g.state)).toBe(false);
    g.gainAt('hall.posts', { body: true });
    expect([g.state.bodyRoad.stage, g.state.bodyRoad.progress]).not.toEqual([0, then]);
    expect(JSON.stringify(g.state.bank)).toBe(bank);
  });

  it('gives no second one for a clock set back and forth, nor when there is no room to write the day down', () => {
    g.gainAt('hall.posts', { body: true });
    const then = [g.state.bodyRoad.stage, g.state.bodyRoad.progress];
    now -= DAY;
    expect(g.gainAt('hall.posts', { body: true }).join()).toContain('had its lesson');
    now += DAY;
    g.gainAt('hall.posts', { body: true });
    expect([g.state.bodyRoad.stage, g.state.bodyRoad.progress]).toEqual(then);
    open();
    g.state.known.people = Object.fromEntries(Array.from({ length: PEOPLE_MOST }, (_, i) => [`p${i}`, { met: 1, day: 0 }]));
    const was = g.state.bodyRoad.progress;
    g.gainAt('hall.posts', { body: true });
    expect([g.state.bodyRoad.stage, g.state.bodyRoad.progress]).toEqual([0, was]);
  });

  it('does not use the day up when the body can take nothing in, and never passes a trial or a bath', () => {
    open(0);
    expect(g.gainAt('hall.posts', { body: true }).join()).toContain('learns nothing');
    expect(hadLesson(g.state)).toBe(false);
    open(1);
    for (let i = 0; i < 40; i++) { now += DAY; g.gainAt('hall.posts', { body: true }); }
    expect([g.state.bodyRoad.realm, g.state.bodyRoad.stage]).toEqual([0, 3]);
    open(2);
    Object.assign(g.state.bodyRoad, { realm: 1, stage: 0, progress: 0, bath: false });
    now += DAY;
    expect(g.gainAt('hall.posts', { body: true }).join()).toContain('bath');
    expect(g.state.bodyRoad.progress).toBe(0);
  });

  it('gives insight and a plain thing once ever at a place, through a next life too', () => {
    const had = () => { const d = g.state.daos.staff; return d.level * 1000 + d.percent; };
    const was = had();
    const words = g.gainAt('hall.week', { insight: 'staff', item: 'willow_staff' });
    expect(words).toHaveLength(2);
    expect([itemCount(g.state, 'willow_staff'), had() > was]).toEqual([1, true]);
    const then = had();
    expect(g.gainAt('hall.week', { insight: 'staff', item: 'willow_staff' })).toEqual([]);
    expect([itemCount(g.state, 'willow_staff'), had()]).toEqual([1, then]);
  });

  it('gives a tenth of a Dao level to a beginner, and never more than an hour of contemplation to somebody far along', () => {
    const learned = (level: number): number => { open(6); Object.assign(g.state.daos.water, { level, percent: 0 }); g.invalidate(); g.gainAt('ford.week', { insight: 'water' }); return (g.state.daos.water.percent / 100) * daoInsightBar('water', level); };
    expect(learned(1)).toBeGreaterThanOrEqual(daoInsightBar('water', 1) / 10);
    const far = learned(8), most = contemplationGainPerSec(g) * INSIGHT_MOST_SEC;
    expect(far).toBeGreaterThan(0);
    expect(far).toBeLessThanOrEqual(most * 1.001);
    expect(most).toBeLessThan(daoInsightBar('water', 8) / 10);
  });

  it('shows an art to whoever does not know it, if their realm can hold it and no vow forbids it', () => {
    expect(g.gainAt('hall.form', { art: STAFF }).join()).toContain(TECHNIQUES[STAFF].name);
    expect(g.state.player.learnedTechniques.filter((x) => x === STAFF)).toHaveLength(1);
    expect(g.gainAt('hall.form', { art: STAFF })).toEqual([]);
    expect(g.state.player.learnedTechniques.filter((x) => x === STAFF)).toHaveLength(1);
    open(0);
    expect(g.gainAt('hall.form', { art: BAMBOO }).join()).toContain('Qi Refining');
    expect(g.state.player.learnedTechniques).not.toContain(BAMBOO);
  });

  it('gives a Ranked Ascent cultivator nothing', () => {
    g.state.legacy.seasonal = true;
    const was = JSON.stringify([g.state.bank, g.state.daos, g.state.bodyRoad, g.state.player.learnedTechniques]);
    expect(g.gainAt('hall.all', { body: true, insight: 'staff', art: STAFF, item: 'willow_staff' })).toEqual([]);
    expect(JSON.stringify([g.state.bank, g.state.daos, g.state.bodyRoad, g.state.player.learnedTechniques])).toBe(was);
  });

  it('refuses what no place may give', () => {
    const strong = Object.values(TECHNIQUES).find((t) => (t.realm ?? 0) > 3 && !t.innate)!.id;
    for (const bad of [{}, { art: strong }, { art: 'constructor' }, { item: 'heaven_propping_pillar' }, { item: 'nothing' }, { insight: 'toString' }]) expect(fairGain(bad as Gain), JSON.stringify(bad)).toBe(false);
    expect(g.gainAt('hall.x', { art: strong })).toEqual([]);
  });

  it('counts a day, a year or another number of the caller’s once each', () => {
    const s = g.state;
    expect([lastStamp(s, 'hall.year'), noteStamp(s, 'hall.year', 1), noteStamp(s, 'hall.year', 1), noteStamp(s, 'hall.year', 2), lastStamp(s, 'hall.year')]).toEqual([-1, true, false, true, 2]);
    for (const bad of [-1, 1.5, NaN]) expect(noteStamp(s, 'hall.year', bad)).toBe(false);
  });

  it('the willow staff is no stronger than the plain wooden one, is on no shelf, and is not missing from the website’s codex', () => {
    expect(ITEMS.willow_staff.equip).toEqual(ITEMS.hardwood_staff.equip);
    expect(ITEMS.willow_staff.sellPrice).toBe(1);
    for (const t of SETTLEMENTS) expect(marketStock(t).some((e) => e.itemId === 'willow_staff'), t.regionId).toBe(false);
    expect(CODEX_ITEMS.some((i) => i.id === 'willow_staff')).toBe(false);
  });
});

describe('a bout among friends', () => {
  const wins = (n: number, who: Parameters<Game['friendlyBout']>[0], footing = 1) => { let w = 0; for (let i = 0; i < n; i++) if (g.friendlyBout(who, footing).won) w++; return w / n; };

  it('hurts nobody, pays nothing and is counted by nothing', () => {
    const of = () => { const s = g.state; return JSON.stringify([s.spiritStones, s.bank, s.stats, s.combat, s.bodyRoad, s.player.karma, s.rivals, s.stele]); };
    const was = of();
    for (let i = 0; i < 20; i++) expect(g.friendlyBout({ edge: 1 }).blows!.length).toBeGreaterThan(0);
    expect(of()).toBe(was);
  });

  it('is an even one at any realm, and choosing how to meet somebody matters more than luck', () => {
    for (const realm of [0, 1, 4, 9]) {
      open(realm);
      expect(wins(120, { edge: 1 }), `realm ${realm}`).toBeGreaterThan(0.3);
      expect(wins(120, { edge: 1 }), `realm ${realm}`).toBeLessThan(0.7);
      expect(wins(120, { edge: 1 }, 1.2) - wins(120, { edge: 1 }, 0.85), `realm ${realm}`).toBeGreaterThan(0.4);
    }
  });

  it('is never lent more than half as much again, or less than half', () => {
    const at = (f: number) => { g.state.rng = { seed: 5 }; const r = g.friendlyBout({ edge: 1 }, f); return JSON.stringify(r.blows!.slice(0, 5)); };
    expect(at(99)).toBe(at(1.5));
    expect(at(0)).toBe(at(0.5));
  });
});

import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import type { TribulationReport } from '../engine/systems/tribulation';
import { heldCueSound } from './fx/soundCues';
import { forgetTribulation, pendingTribulation, rememberTribulation } from './tribulationPending';
import { boltInterval, FASTEST_BOLT_MS, LAST_BUILD_MS, LAST_HOLD_MS, mayFlash, once, planStorm, strikeCaption, strikeView, VERDICT_SOUNDS, type Beat } from './tribulationTiming';

const storms = REALMS.filter((r) => r.tribulation).map((r) => ({ name: r.name, bolts: r.tribulation!.bolts }));

const bolt = (index: number, damage: number, hpAfter: number, extra: Record<string, unknown> = {}) => ({ index, damage, talisman: false, healed: 0, hpAfter, ...extra });

/** Five bolts, a talisman, a pill (beyond the 3% a bolt gives back on its own), a companion and a heart demon. */
const VICTORY: TribulationReport = {
  realmName: 'Core Formation',
  maxHp: 2000,
  startHp: 2000,
  bolts: [bolt(0, 300, 1760, { talisman: true, healed: 60 }), bolt(1, 420, 1600, { healed: 260 }), bolt(2, 500, 1160, { healed: 60 }), bolt(3, 560, 660, { healed: 60 }), bolt(4, 380, 280)],
  totalBolts: 5,
  survivedLightning: true,
  heartDemon: { resolve: 64, demon: 51, passed: true },
  success: true,
  companion: { name: 'Yun Qingxuan', absorbPct: 0.2 },
};

/** Struck down at the second of five. */
const DEFEAT: TribulationReport = { ...VICTORY, bolts: [bolt(0, 900, 1100), bolt(1, 1200, 0)], survivedLightning: false, heartDemon: null, success: false, companion: null };

const sounds = (b: Beat) => (b.sound ?? []).map((c) => c.id);
const at = (beats: Beat[], kind: Beat['kind']) => beats.filter((b) => b.kind === kind);

describe('the pace of a tribulation', () => {
  it('covers every realm that has one', () => {
    expect(storms.length).toBeGreaterThan(10);
  });

  it('lets a short storm be watched and keeps a long one short', () => {
    for (const { name, bolts } of storms) {
      const total = bolts * boltInterval(bolts);
      expect(total, `${name}: ${bolts} bolts go by too fast to see`).toBeGreaterThanOrEqual(5_000);
      expect(total, `${name}: ${bolts} bolts take too long to sit through`).toBeLessThanOrEqual(22_000);
    }
  });

  it('never flashes the whole screen more than three times in any second', () => {
    // Every realm's storm, planned as the scene plays it: count the flashes in every one-second window.
    for (const { name, bolts } of storms) {
      const r: TribulationReport = { ...VICTORY, bolts: Array.from({ length: bolts }, (_, i) => bolt(i, 10, 1900)), totalBolts: bolts, heartDemon: null };
      const flashes = planStorm(r).beats.filter((b) => b.flash).map((b) => b.at);
      const worst = Math.max(...flashes.map((t) => flashes.filter((u) => u >= t && u < t + 1000).length));
      expect(worst, `${name}: ${worst} flashes in one second`).toBeLessThanOrEqual(3);
    }
    // The rule itself bites: at the fastest pace, flashing on every bolt would break the limit.
    expect(1000 / FASTEST_BOLT_MS).toBeGreaterThan(3);
    expect(mayFlash(400, 0)).toBe(false);
  });
});

describe('the order of the scene', () => {
  for (const [name, r] of [['a victory', VICTORY], ['a defeat', DEFEAT]] as const) {
    it(`${name}: gather, every bolt, then the verdict last, and nothing tells it sooner`, () => {
      const { beats, total } = planStorm(r);
      expect(beats[0].kind).toBe('gather');
      const verdict = beats[beats.length - 1];
      expect(verdict.kind).toBe('verdict');
      expect(verdict.at).toBe(total);
      // Times only move forward.
      for (let i = 1; i < beats.length; i++) expect(beats[i].at).toBeGreaterThanOrEqual(beats[i - 1].at);
      // Each reported bolt lands once, in order, after its build-up.
      const strikes = at(beats, 'strike');
      expect(strikes.map((b) => b.strike)).toEqual(r.bolts.map((_, i) => i));
      for (const s of strikes) {
        const build = beats.find((b) => b.kind === 'build' && b.strike === s.strike)!;
        expect(s.at - build.at).toBe(build.build);
      }
      // The gong and the knell belong to the verdict alone.
      for (const b of beats.slice(0, -1)) for (const id of sounds(b)) expect(VERDICT_SOUNDS).not.toContain(id);
      expect(sounds(verdict)).toEqual([r.success ? 'gong' : 'danger']);
      // A quiet beat, with no sound, right before it.
      const quiet = beats[beats.length - 2];
      expect(quiet.kind).toBe('quiet');
      expect(quiet.sound).toBeUndefined();
      expect(verdict.at - quiet.at).toBeGreaterThanOrEqual(500);
      // The last impact is left to be read, then settles, before anything else happens.
      const settle = beats[beats.length - 2 - (r.heartDemon ? 1 : 0) - 1];
      expect(settle.kind).toBe('settle');
      expect(settle.at - strikes[strikes.length - 1].at).toBe(LAST_HOLD_MS);
    });
  }

  it('brings the heart demon after the lightning and before the verdict, only when there is one', () => {
    const v = planStorm(VICTORY).beats.map((b) => b.kind);
    expect(v.indexOf('demon')).toBeGreaterThan(v.lastIndexOf('strike'));
    expect(v.indexOf('demon')).toBeLessThan(v.indexOf('verdict'));
    expect(planStorm(DEFEAT).beats.some((b) => b.kind === 'demon')).toBe(false);
  });

  it('gives the stormâ€™s own last bolt a longer build-up, and never an early fatal one', () => {
    const builds = at(planStorm(VICTORY).beats, 'build');
    expect(builds[builds.length - 1].build).toBe(LAST_BUILD_MS);
    for (const b of builds.slice(0, -1)) expect(b.build!).toBeLessThan(LAST_BUILD_MS);
    // Struck down at bolt 2 of 5: a long build-up there would say it was the end.
    for (const b of at(planStorm(DEFEAT).beats, 'build')) expect(b.build!).toBeLessThan(LAST_BUILD_MS);
  });

  it('shows a pill only where one was taken, not the little every bolt gives back', () => {
    const heals = at(planStorm(VICTORY).beats, 'heal');
    expect(heals.map((b) => b.strike)).toEqual([1]);
    expect(strikeView(VICTORY, 1).pill).toBe(200);
    expect(strikeView(VICTORY, 0).pill).toBe(0);
  });

  it('draws a ward differently from a hit, and says which', () => {
    expect(strikeView(VICTORY, 0).kind).toBe('talisman');
    expect(strikeView(VICTORY, 2).kind).toBe('hit');
    const fmt = (n: number) => String(n);
    expect(strikeCaption(strikeView(VICTORY, 0), fmt)).toContain('a talisman burns');
    expect(strikeCaption(strikeView(VICTORY, 1), fmt)).toContain('A pill restores 200');
    // In person: what you did is in the bolt.
    const met: TribulationReport = { ...VICTORY, bolts: [bolt(0, 0, 2000, { companion: true }), bolt(1, 0, 2000, { treasure: 'Thunder Bell' }), bolt(2, 120, 1880, { graze: true, inArray: true })], totalBolts: 3 };
    expect(strikeView(met, 0).kind).toBe('companion');
    expect(strikeView(met, 1).kind).toBe('treasure');
    expect(strikeView(met, 2).kind).toBe('graze');
    expect(strikeCaption(strikeView(met, 2), fmt)).toContain('Your array takes some of it');
  });

  it('plays shorter with reduced motion, in the same order', () => {
    const full = planStorm(VICTORY);
    const calm = planStorm(VICTORY, { reduced: true });
    expect(calm.total).toBeLessThan(full.total * 0.75);
    expect(calm.beats.map((b) => b.kind)).toEqual(full.beats.map((b) => b.kind));
  });
});

describe('a storm met in person', () => {
  it('shows only the bolts that fell after you left', () => {
    const plan = planStorm({ ...VICTORY, inPerson: true, inPersonBolts: 3 });
    expect(plan.from).toBe(3);
    expect(at(plan.beats, 'strike').map((b) => b.strike)).toEqual([3, 4]);
  });

  it('met to the last bolt by hand, goes straight to what is left: the demon and the verdict', () => {
    const plan = planStorm({ ...VICTORY, inPerson: true, inPersonBolts: 5 });
    expect(at(plan.beats, 'strike')).toEqual([]);
    expect(plan.beats.map((b) => b.kind)).toEqual(['gather', 'demon', 'quiet', 'verdict']);
    // No thunder for a storm already spent.
    expect(plan.beats[0].sound).toBeUndefined();
  });
});

describe('Skip, and what waits behind the scene', () => {
  it('reveals the verdict once, however many ways it is asked for', () => {
    const reveal = once();
    expect([reveal(), reveal(), reveal()]).toEqual([true, false, false]);
  });

  it('lets the Chronicleâ€™s held sounds through after Continue, but never rings the verdict twice', () => {
    expect(heldCueSound('breakthrough', 'gong', {})).toBeNull();
    expect(heldCueSound('danger', 'danger', {})).toBeNull();
    expect(heldCueSound('achievement', 'levelUp', {})).toBe('levelUp');
    expect(heldCueSound('achievement', 'levelUp', { achievement: 'none' })).toBeNull();
  });

  it('keeps a report through a reload, for the same life only, until Continue', () => {
    const mem = new Map<string, string>();
    const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
    rememberTribulation('life-a:3', VICTORY, store);
    expect(pendingTribulation('life-a:3', store)?.realmName).toBe('Core Formation');
    // Another save, or a later attempt, does not get it, and does not throw it away either.
    expect(pendingTribulation('life-b:1', store)).toBeNull();
    expect(pendingTribulation('life-a:3', store)).not.toBeNull();
    forgetTribulation(store);
    expect(pendingTribulation('life-a:3', store)).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { siteFor } from './site';
import { GRIP_SEC, inHand } from './sword';
import { clipSec, CUTS, DEFAULT_TIMING, eventSec, FINISH_HOLD, hasClip, hitsSec, moonClip, NEEDED, RECOVERS, timingFor } from './swordClips';
import { figureAtRest, hitAfter, strikeSec, swordWant } from './swordPlay';
import { GUARD_COOLDOWN, PARRY_WINDOW, Walker } from './walker';
import { FORM_LOOK, formFx } from './swordForms';
import { STRIKE_SEC } from '../data/hunt';

const swordsman = () => {
  const w = new Walker(siteFor('azureFoothills'));
  w.swordsman = true;
  return w;
};
const tick = (w: Walker, sec: number) => {
  for (let t = 0; t < sec - 1e-9; t += 1 / 60) w.tick(1 / 60);
};
const want = (w: Walker, speed = 0) => swordWant({ sword: w.sword, move: w.move, speed, riding: false, guard: w.guard, clock: w.clock });
const drawn = () => {
  const w = swordsman();
  w.toggleSword();
  tick(w, clipSec('SwordDraw') + 0.1);
  return w;
};

describe('the sword clips', () => {
  it('are all in the timing the models were built with, the hand taking the hilt before the blade moves', () => {
    for (const c of NEEDED) expect(clipSec(c), c).toBeGreaterThan(0.15);
    expect(eventSec('SwordDraw', 'grip')).toBeLessThan(eventSec('SwordDraw', 'clear'));
    expect(eventSec('SwordDraw', 'clear') - eventSec('SwordDraw', 'grip')).toBeGreaterThan(0.3);
    expect(eventSec('SwordSheathe', 'release')).toBeGreaterThan(eventSec('SwordSheathe', 'mouth'));
  });
});

describe('Four Currents Sword', () => {
  it('runs chop, cut, rise, thrust: one move, and one blow, for each press', () => {
    const w = drawn();
    const seen: { combo: number; seq: number; clip: string }[] = [];
    for (let i = 0; i < 5; i++) {
      w.strike(null);
      seen.push({ combo: w.move!.combo, seq: w.move!.seq, clip: want(w).body.clip });
      tick(w, 0.62);
    }
    expect(seen.map((s) => s.combo)).toEqual([0, 1, 2, 3, 0]);
    expect(seen.map((s) => s.clip)).toEqual(['SwordCut1', 'SwordCut2', 'SwordCut3', 'SwordCut4', 'SwordCut1']);
    // Each press is exactly one new move.
    for (let i = 1; i < seen.length; i++) expect(seen[i].seq).toBe(seen[i - 1].seq + 1);
  });

  it('keeps a fist to its three strikes', () => {
    const w = new Walker(siteFor('azureFoothills'));
    const combos = [];
    for (let i = 0; i < 4; i++) {
      w.strike(null);
      combos.push(w.move!.combo);
      tick(w, 0.6);
    }
    expect(combos).toEqual([0, 1, 2, 0]);
  });

  it('starts each cut from the last one\'s finish, held while the next may come', () => {
    for (let n = 0; n < 3; n++) {
      const w = drawn();
      for (let i = 0; i <= n; i++) {
        w.strike(null);
        if (i < n) tick(w, 0.62);
      }
      // The game's own wait between blows (STRIKE_SEC, 0.6 s) lands inside the held finish.
      tick(w, 0.6);
      const now = want(w);
      expect(now.body.clip).toBe(CUTS[n]);
      expect(now.body.t).toBeCloseTo(clipSec(CUTS[n]), 3);
    }
    expect(clipSec('SwordCut1') + FINISH_HOLD).toBeGreaterThan(0.6);
  });

  it('can stop after any beat and goes back to ready by that beat\'s own way, then stands ready', () => {
    for (let n = 0; n < 4; n++) {
      const w = drawn();
      for (let i = 0; i <= n; i++) {
        w.strike(null);
        if (i < n) tick(w, 0.62);
      }
      const clips = new Set<string>();
      for (let t = 0; t < strikeSec(n, false) + 0.3; t += 1 / 30) {
        clips.add(want(w).body.clip);
        tick(w, 1 / 30);
      }
      expect([...clips]).toEqual([CUTS[n], RECOVERS[n], 'SwordReady']);
    }
  });

  it('draws from the sheath with the first cut itself, the sword in the hand from the grip', () => {
    const w = swordsman();
    w.strike(null);
    expect(w.move!.fromSheath).toBe(true);
    expect(want(w).body.clip).toBe('SwordDrawCut');
    expect(inHand(w.sword)).toBe(false);
    tick(w, GRIP_SEC.cut + 0.05);
    expect(inHand(w.sword)).toBe(true);
    expect(want(w).held).toBe(true);
    // And the next press goes on to the second cut from the chop's finish.
    tick(w, 0.6 - GRIP_SEC.cut - 0.05);
    w.strike(null);
    expect(want(w).body.clip).toBe('SwordCut2');
  });
});

describe('Drawing Moon and Cloud-Piercing Thrust', () => {
  it('Drawing Moon draws and sweeps in one clip from the sheath, and sweeps from ready when drawn', () => {
    const a = swordsman();
    a.cast(null, 'crescent');
    expect(want(a).body.clip).toBe(moonClip(true));
    expect(inHand(a.sword)).toBe(false);
    tick(a, GRIP_SEC.moon + 0.05);
    expect(inHand(a.sword)).toBe(true);
    const b = drawn();
    b.cast(null, 'crescent');
    expect(want(b).body.clip).toBe(moonClip(false));
    expect(hitAfter(b.move)).toBeLessThan(hitAfter(a.move));
  });

  it('the thrust gathers standing, then lunges its distance once, as the clip steps', () => {
    const w = drawn();
    const from = { ...w.mover };
    w.cast(null, 'thrust');
    expect(want(w).body.clip).toBe('SwordThrust');
    tick(w, eventSec('SwordThrust', 'lunge_from') - 0.02);
    expect(Math.hypot(w.mover.x - from.x, w.mover.z - from.z)).toBeLessThan(0.05);
    tick(w, clipSec('SwordThrust'));
    const went = Math.hypot(w.mover.x - from.x, w.mover.z - from.z);
    expect(went).toBeGreaterThan(FORM_LOOK.thrust.lunge * 0.9);
    expect(went).toBeLessThan(FORM_LOOK.thrust.lunge * 1.1);
  });

  it('draws the light of each move when its blade gets there, inside the move', () => {
    const w = drawn();
    for (const go of [() => w.strike(null), () => w.cast(null, 'thrust'), () => w.cast(null, 'crescent')]) {
      go();
      const at = hitAfter(w.move);
      expect(at).toBeGreaterThan(0.1);
      expect(at).toBeLessThan(w.move!.total);
      tick(w, 2);
    }
  });
});

describe('Returning Mirror', () => {
  it('raises a guard, parries a blow that lands as it rises, and answers a Strike with the riposte', () => {
    const w = drawn();
    w.guardDown();
    expect(w.guard.up).toBe(true);
    tick(w, PARRY_WINDOW * 0.5);
    expect(want(w).body.clip).toBe('SwordGuard');
    expect(w.meetBlow()).toBe('parried');
    expect(want(w).body.clip).toBe('SwordParry');
    expect(w.riposteOpen).toBe(true);
    const seq = w.move!.seq;
    w.strike(null);
    expect(w.move!.kind).toBe('riposte');
    expect(w.move!.seq).toBe(seq + 1);
    expect(want(w).body.clip).toBe('SwordRiposte');
    expect(w.riposteOpen).toBe(false);
  });

  it('is beaten down by a blow when raised too early, and cannot go straight back up', () => {
    const w = drawn();
    w.guardDown();
    tick(w, PARRY_WINDOW + 0.2);
    expect(w.meetBlow()).toBe('beaten');
    expect(w.guard.up).toBe(false);
    w.guardDown();
    expect(w.guard.up).toBe(false);
    tick(w, GUARD_COOLDOWN + 0.05);
    expect(w.guard.up).toBe(true);
  });

  it('meets nothing without a guard: the blow lands as ever', () => {
    expect(drawn().meetBlow()).toBe('open');
  });

  it('when let go plays the way down, and cannot be pressed over and over as a shield', () => {
    const w = drawn();
    w.guardDown();
    tick(w, 0.1);
    w.guardUp();
    expect(w.guard.up).toBe(false);
    expect(want(w).body.clip).toBe('SwordGuardEnd');
    // Pressed again at once: not yet. Let go, and once it is ready a press raises it.
    w.guardDown();
    expect(w.guard.up).toBe(false);
    w.guardUp();
    tick(w, GUARD_COOLDOWN);
    w.guardDown();
    expect(w.guard.up).toBe(true);
    // Held through the wait instead, it rises by itself the moment it can.
    const h = drawn();
    h.guardDown();
    tick(h, 0.1);
    h.guardUp();
    h.guardDown();
    tick(h, GUARD_COOLDOWN);
    expect(h.guard.up).toBe(true);
  });

  it('from the sheath draws first and rises as soon as the hand has the hilt', () => {
    const w = swordsman();
    w.guardDown();
    expect(w.guard.up).toBe(false);
    expect(w.sword.state).toBe('drawing');
    tick(w, GRIP_SEC.draw + 0.05);
    expect(w.guard.up).toBe(true);
    expect(want(w).held).toBe(true);
  });
});

describe('interruptions never leave the sword floating or doubled', () => {
  it('a roll before the hand has the hilt leaves it on the belt; after, in the hand', () => {
    const a = swordsman();
    a.toggleSword();
    tick(a, GRIP_SEC.draw * 0.5);
    a.dodge();
    expect(a.sword.state).toBe('sheathed');
    expect(want(a).held).toBe(false);
    const b = swordsman();
    b.toggleSword();
    tick(b, GRIP_SEC.draw + 0.05);
    b.dodge();
    expect(b.sword.state).toBe('drawn');
    expect(want(b).held).toBe(true);
  });

  it('a strike during the draw keeps the sword where the hand has it', () => {
    const a = swordsman();
    a.toggleSword();
    tick(a, GRIP_SEC.draw * 0.5);
    a.strike(null);
    expect(want(a).body.clip).toBe('SwordDrawCut');
    expect(want(a).held).toBe(false);
    const b = swordsman();
    b.toggleSword();
    tick(b, GRIP_SEC.draw + 0.05);
    b.strike(null);
    expect(want(b).body.clip).toBe('SwordCut1');
    expect(want(b).held).toBe(true);
  });

  it('walking during a cut plays it on the upper body over the walk', () => {
    const w = drawn();
    w.strike(null);
    expect(want(w, 4).legs).toBe('walk');
    expect(want(w, 9).legs).toBe('run');
    w.cast(null, 'thrust');
    expect(want(w, 4).legs).toBeUndefined();
  });
});

describe('one press, one blow, landing only from the hand', () => {
  /** Presses Strike as WalkMode does: refused while the last blow is still on its way. */
  const press = (w: Walker, at: unknown = { x: 0, z: 0 }) => {
    if (w.pending) return false;
    w.strike(null);
    w.schedule('strike', at);
    return true;
  };
  const landings = (w: Walker) => {
    const got: { kind: string; seq: number; held: boolean; clip: string }[] = [];
    w.landBlow = (b) => got.push({ kind: b.kind, seq: b.seq, held: inHand(w.sword), clip: want(w).body.clip });
    return got;
  };

  it('a first Strike from the sheath reaches, closes, draws, and lands once, with the sword in the hand', () => {
    const w = swordsman();
    const got = landings(w);
    expect(press(w)).toBe(true);
    expect(want(w).body.clip).toBe('SwordDrawCut');
    expect(inHand(w.sword)).toBe(false);
    // Nothing lands while the hand is still on its way to the hilt or drawing.
    tick(w, hitAfter(w.move) - 0.05);
    expect(got).toHaveLength(0);
    tick(w, 0.1);
    expect(got).toHaveLength(1);
    expect(got[0].held).toBe(true);
    expect(hitAfter(w.move)).toBeGreaterThan(GRIP_SEC.cut + 0.2);
    tick(w, 2);
    expect(got).toHaveLength(1);
  });

  it('Drawing Moon from the sheath lands only once the blade is out of the scabbard', () => {
    const w = swordsman();
    const got = landings(w);
    w.cast(null, 'crescent');
    w.schedule('art', null, 1);
    tick(w, 3);
    expect(got).toHaveLength(1);
    expect(got[0].held).toBe(true);
    expect(hitAfter({ kind: 'cast', form: 'crescent', fromSheath: true, combo: 0, seq: 0, left: 0, total: 0 })).toBeGreaterThanOrEqual(eventSec(moonClip(true), 'clear'));
  });

  it('four presses are the four cuts in order, the fourth the thrust, each landing once', () => {
    const w = drawn();
    const got = landings(w);
    for (let i = 0; i < 4; i++) {
      expect(press(w)).toBe(true);
      tick(w, 0.62);
    }
    tick(w, 1);
    expect(got.map((g) => g.clip)).toEqual(['SwordCut1', 'SwordCut2', 'SwordCut3', 'SwordCut4']);
    expect(new Set(got.map((g) => g.seq)).size).toBe(4);
    expect(got.every((g) => g.held)).toBe(true);
  });

  it('mashing Strike every frame never doubles a blow or skips ahead to the finisher', () => {
    const w = drawn();
    const got = landings(w);
    let accepted = 0;
    const combos: number[] = [];
    // The hunt's own wait between blows (hunting.ts, hold): from the press, at least STRIKE_SEC and
    // no sooner than the blow lands.
    let gate = 0;
    for (let f = 0; f < 60 * 4; f++) {
      if (w.clock >= gate && press(w)) {
        accepted++;
        combos.push(w.move!.combo);
        gate = w.clock + Math.max(STRIKE_SEC, hitAfter(w.move) + 0.02);
      }
      w.tick(1 / 60);
    }
    expect(accepted).toBeGreaterThan(4);
    tick(w, 1);
    expect(got).toHaveLength(accepted);
    expect(new Set(got.map((g) => g.seq)).size).toBe(got.length);
    // In order: never a jump past a cut.
    for (let i = 1; i < combos.length; i++) expect([(combos[i - 1] + 1) % 4, 0]).toContain(combos[i]);
  });

  it('a swing that meets nothing still lands its one blow, at nothing', () => {
    const w = drawn();
    const got = landings(w);
    press(w, null);
    tick(w, 1);
    expect(got).toHaveLength(1);
  });

  it('a roll, a flinch, the guard or going inside before the blade arrives lands nothing', () => {
    for (const cut of [(w: Walker) => w.dodge(), (w: Walker) => w.flinch(), (w: Walker) => w.sheatheNow(), (w: Walker) => w.toggleSword()]) {
      const w = drawn();
      const got = landings(w);
      press(w);
      tick(w, 0.05);
      cut(w);
      tick(w, 2);
      expect(got).toHaveLength(0);
    }
    // Going inside mid-draw: the sword is at the belt at once, and nothing lands.
    const w = swordsman();
    const got = landings(w);
    press(w);
    tick(w, GRIP_SEC.cut + 0.05);
    expect(inHand(w.sword)).toBe(true);
    w.sheatheNow();
    expect(inHand(w.sword)).toBe(false);
    expect(want(w).held).toBe(false);
    tick(w, 2);
    expect(got).toHaveLength(0);
  });

  it('a parry opens one riposte: the next Strike is it, and the one after is a cut again', () => {
    const w = drawn();
    const got = landings(w);
    w.guardDown();
    expect(w.meetBlow()).toBe('parried');
    w.guardUp();
    expect(press(w)).toBe(true);
    expect(w.move!.kind).toBe('riposte');
    expect(w.riposteOpen).toBe(false);
    tick(w, 0.62);
    expect(press(w)).toBe(true);
    expect(w.move!.kind).toBe('strike');
    tick(w, 1.5);
    expect(got.map((g) => g.clip)).toEqual(['SwordRiposte', 'SwordCut1']);
  });

  it('an opening left unused closes, and a Strike after it is an ordinary cut', () => {
    const w = drawn();
    w.guardDown();
    w.meetBlow();
    w.guardUp();
    tick(w, 1.0);
    expect(w.riposteOpen).toBe(false);
    press(w);
    expect(w.move!.kind).toBe('strike');
  });
});

describe('a figure indoors', () => {
  it('has everything the model reads each frame, so walking in a room plays (Dammian and Kyrie, 2026-12-06)', () => {
    const f = figureAtRest();
    for (const speed of [0, 2, 9]) {
      const w = swordWant({ sword: f.sword, move: f.move, speed, riding: !!f.riding, guard: f.guard, clock: f.clock });
      expect(w.held).toBe(false);
    }
  });
});

describe.each(['player-male', 'player-female'])("%s's own clips (the owner's Mixamo sword clips)", (model) => {
  const T = timingFor(model);
  const his = () => {
    const w = swordsman();
    w.timing = T;
    return w;
  };
  const hisWant = (w: Walker) => swordWant({ sword: w.sword, move: w.move, speed: 0, riding: false, guard: w.guard, clock: w.clock, timing: w.timing });

  it('has every sword clip, its own arts, and a timing of its own; everyone else keeps the shared one', () => {
    for (const c of NEEDED) expect(hasClip(c, T), c).toBe(true);
    for (const c of ['SwordPlum', 'SwordFlowing', 'SwordMyriad'] as const) expect(hasClip(c, T), c).toBe(true);
    expect(T).not.toBe(DEFAULT_TIMING);
    expect(timingFor('discipleMale')).toBe(DEFAULT_TIMING);
    expect(eventSec('SwordDraw', 'grip', 0, T)).toBeLessThan(clipSec('SwordDraw', T));
  });

  it("lands each basic cut inside the game's wait between blows, so fights keep their pace", () => {
    for (const c of CUTS) expect(eventSec(c, 'hit', 0, T), c).toBeLessThanOrEqual(STRIKE_SEC);
  });

  it("plays the arts with clips of their own whole, Plum Blossom's petals where its five cuts land", () => {
    const w = his();
    w.toggleSword();
    tick(w, clipSec('SwordDraw', T) + 0.1);
    w.cast(null, 'plum');
    expect(w.move?.total).toBeCloseTo(clipSec('SwordPlum', T));
    expect(hisWant(w).body.clip).toBe('SwordPlum');
    expect(formFx('plum', true, T).map((f) => f.after)).toEqual(hitsSec('SwordPlum', T));
    expect(hitsSec('SwordPlum', T)).toHaveLength(5);
    expect(hitsSec('SwordMyriad', T)).toHaveLength(10);
    // A model without them plays the art as it always has.
    const old = drawn();
    old.cast(null, 'plum');
    expect(want(old).body.clip).toBe('SwordCut4');
  });

  it("takes the sword into the hand at the player's own draw's grip", () => {
    const w = his();
    w.toggleSword();
    tick(w, eventSec('SwordDraw', 'grip', 0, T) - 0.05);
    expect(inHand(w.sword, T)).toBe(false);
    tick(w, 0.1);
    expect(inHand(w.sword, T)).toBe(true);
  });
});

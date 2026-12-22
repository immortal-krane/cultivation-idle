import { describe, expect, it } from 'vitest';
import { FESTIVALS, RACE_STROKES } from '../data/festivals';
import { REALMS, stageRequirement } from '../data/realms';
import { bodyRealmDef } from '../data/bodyRoad';
import { newSimGame, gearUp } from './balance/sim';
import { withClock } from './clock';
import { TECHNIQUES } from '../data/combat';
import { artBlocker, artCooldown, castByHand } from './systems/hunt';
import type { Game } from './game';
import { forPlayer, LATE_AFTER_MS, LATE_PLAY, LATE_PLAY_MS, newRankedCharacter, replaySegment, type RankedSegment } from './rankedAscent';
import { deserialize, serialize } from './save';
import { playerStats } from './stats';
import { stormBolt } from './systems/cultivation';
import { rowRace } from './systems/festivals';
import { handQuality, tendByHand } from './systems/handcraft';
import { playScene, sceneScore } from './systems/peak';
import { playStoryCraft } from './systems/storyPlay';
import { rebirthState } from './systems/legacy';
import { beginStorm } from './systems/tribulation';

// A season is a race, and its server cannot see a hand at work: it was told how well the hand did, and
// took play days old as if it had just been done. Neither may be worth anything to say (2026-12-22).

const HOUR = 3_600_000;
const MIN = 60_000;
const START = Date.UTC(2026, 11, 7, 12, 0, 0);

function cultivator(seasonal: boolean, realm = 2): Game {
  const g = newSimGame(7);
  const s = g.state;
  s.player.realm = realm;
  s.player.stage = REALMS[realm].stageNames.length - 1;
  s.player.cultivation = stageRequirement(realm, s.player.stage);
  gearUp(g, realm);
  s.bank.lightning_warding_talisman = 0;
  s.legacy.seasonal = seasonal;
  g.invalidate();
  s.player.hp = playerStats(s, g.mods()).maxHp;
  return g;
}

/** What a hand gives, claimed badly and claimed perfectly, by two of the same cultivator. */
function claims<T>(seasonal: boolean, give: (g: Game, perfect: boolean) => T): [T, T] {
  return [give(cultivator(seasonal), false), give(cultivator(seasonal), true)];
}

const HANDS: Record<string, (g: Game, perfect: boolean) => unknown> = {
  'a bolt stepped out from under': (g, perfect) => {
    beginStorm(g, 3, 0.9);
    return stormBolt(g, perfect)!.bolt.damage;
  },
  'a bolt taken inside your array': (g, perfect) => {
    beginStorm(g, 3, 0.9);
    g.state.storm!.array = { x: 0, z: 0 };
    return stormBolt(g, true, perfect ? { x: 0, z: 0 } : { x: 40, z: 0 })!.bolt.damage;
  },
  'a guard in the body trial': (g, perfect) => {
    const run = { realm: 1, forces: [100], dodges: [false], heavy: [false], index: 0, hp: 5000, maxHp: 5000, pills: 0, pill: null, stance: null, blows: [], gifts: {}, played: true };
    g.state.bodyRoad.trial = { ...run, forces: [100, 100] } as unknown as typeof g.state.bodyRoad.trial;
    g.bodyTrialGuard(perfect ? 'perfect' : 'miss');
    return g.state.bodyRoad.trial!.blows[0].taken;
  },
  'a breakthrough scene': (g, perfect) => {
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    expect(playScene(g, perfect ? 5 : 0)).toBe(true);
    return sceneScore(g.state);
  },
  'a batch worked by hand': (g, perfect) => {
    g.state.action = { type: 'skill', actionId: 'brew_qi_gathering', progressSec: 0 } as unknown as typeof g.state.action;
    return tendByHand(g, 'alchemy', perfect ? 1 : 0);
  },
  'the Dragon Boat race': (g, perfect) => {
    g.state.map.regionId = 'azureFoothills';
    const day = new Date(2027, 5, 9, 12).getTime();
    expect(FESTIVALS.some((f) => f.rite.kind === 'race')).toBe(true);
    return rowRace(g, perfect ? RACE_STROKES : 0, day);
  },
  'a story’s craft': (g, perfect) => {
    g.state.story.queue = ['a1_pill_fox'];
    g.state.story.aside = false;
    return playStoryCraft(g, 'a1_pill_fox', perfect ? 1 : 0);
  },
};

describe('a hand in a season', () => {
  for (const [name, give] of Object.entries(HANDS)) {
    it(`${name}: what the page says it did is worth nothing extra`, () => {
      const [badly, perfectly] = claims(true, give);
      expect(badly).not.toBeNull();
      expect(perfectly).toEqual(badly);
    });
    it(`${name}: outside a season, how well you did still counts`, () => {
      const [badly, perfectly] = claims(false, give);
      expect(perfectly).not.toEqual(badly);
    });
  }

  it('is a good hand: better than none, short of a perfect one', () => {
    const quality = (seasonal: boolean, perfect: boolean) => (HANDS['a batch worked by hand'](cultivator(seasonal), perfect) as { quality: number }).quality;
    expect(quality(true, false)).toBeGreaterThan(handQuality(0.5));
    expect(quality(true, true)).toBeLessThan(quality(false, true));
    const bolt = (seasonal: boolean, graze: boolean) => HANDS['a bolt stepped out from under'](cultivator(seasonal), graze) as number;
    expect(bolt(true, false)).toBeLessThan(bolt(false, false));
    expect(bolt(true, true)).toBeGreaterThan(bolt(false, true));
  });

  it('a storm left unattended still strikes in full', () => {
    const unattended = (seasonal: boolean) => {
      const g = cultivator(seasonal);
      beginStorm(g, 3, 0.9);
      const took: number[] = [];
      g.abandonStorm();
      for (const b of g.tribulationReport!.bolts) took.push(b.damage);
      return took;
    };
    expect(unattended(true)).toEqual(unattended(false));
  });

  it('the body trial’s own strategy still guards as it always did', () => {
    expect(bodyRealmDef(1)).toBeTruthy();
    const run = (seasonal: boolean) => {
      const g = cultivator(seasonal);
      g.state.bodyRoad.trial = { realm: 1, forces: Array(12).fill(10), dodges: Array(12).fill(false), heavy: Array(12).fill(false), index: 0, hp: 5000, maxHp: 5000, pills: 0, pill: null, stance: null, blows: [], gifts: {}, played: true } as unknown as typeof g.state.bodyRoad.trial;
      const blows = g.state.bodyRoad.trial!.blows;
      g.bodyTrialAuto();
      return blows.map((b) => b.guard);
    };
    expect(run(true)).toEqual(run(false));
    expect(new Set(run(true)).size).toBeGreaterThan(1);
  });
});

describe('a technique cast by hand in a season', () => {
  const healer = Object.values(TECHNIQUES).find((t) => t.healPctMaxHp && !t.damageMult && !t.flagCost && !t.hpCostPct && !t.ammo)!;
  const other = Object.values(TECHNIQUES).find((t) => t.id !== healer.id && t.healPctMaxHp && !t.damageMult && !t.flagCost && !t.hpCostPct && !t.ammo)!;
  const caster = (seasonal: boolean) => {
    const g = cultivator(seasonal, 5);
    g.state.player.loadout = [healer.id, other.id, healer.id, null];
    g.state.player.qi = 1e12;
    return g;
  };
  /** Cast at each of these moments (seconds), and say which went. */
  const castAt = (g: Game, slot: number, secs: number[]) => secs.map((sec) => withClock(() => START + sec * 1000, () => !!castByHand(g, slot, null)));

  it('waits out its cooldown: a thousand casts in a breath are one', () => {
    const g = caster(true);
    expect(castAt(g, 0, Array(1000).fill(0)).filter(Boolean)).toHaveLength(1);
    expect(withClock(() => START, () => artBlocker(g, 0, null))).toMatch(/is ready again in \d+s\./);
    // The same technique from another slot is the same technique; another one is its own.
    expect(castAt(g, 2, [0])).toEqual([false]);
    expect(castAt(g, 1, [0])).toEqual([true]);
  });

  it('cast as soon as it is ready, over and over, is never refused; a moment early is lent, not given', () => {
    const g = caster(true);
    let at = 0;
    for (let i = 0; i < 50; i++) {
      expect(castAt(g, 0, [at])).toEqual([true]);
      // A page's clock and the server's differ by a little, either way.
      at += artCooldown(g.state, healer) + (i % 2 ? 0.8 : -0.8);
    }
    const quick = caster(true);
    const cd = artCooldown(quick.state, healer);
    const span = cd * 40;
    const went = castAt(quick, 0, Array.from({ length: Math.floor(span * 4) }, (_, i) => i / 4)).filter(Boolean).length;
    expect(went).toBeLessThanOrEqual(Math.ceil(span / artCooldown(quick.state, healer)) + 1);
  });

  it('outside a season nothing is asked: the walk keeps its own time', () => {
    expect(castAt(caster(false), 0, [0, 0, 0])).toEqual([true, true, true]);
  });

  it('a save and a load does not forget what is still waiting', () => {
    const g = caster(true);
    castAt(g, 0, [0]);
    expect(deserialize(serialize(g.state)).handArtAt).toEqual(g.state.handArtAt);
    // And only what still waits is kept.
    castAt(g, 1, [100_000]);
    expect(Object.keys(g.state.handArtAt!)).toEqual([other.id]);
  });
});

describe('play sent late in a season', () => {
  /** A command every half minute from `from` for `forMs`, ending there. */
  const play = (from: number, forMs: number, op = 'guide'): RankedSegment => ({
    id: 'seg-late-0001',
    base: 0,
    endAt: from + forMs,
    commands: Array.from({ length: Math.floor(forMs / 30_000) }, (_, i) => ({ at: from + (i + 1) * 30_000, op, args: [] })),
    hash: '',
  });
  const born = () => newRankedCharacter(5, START, { name: 'Late', gender: 'female', path: 'jian' }).json;
  const late = (r: { refused: { why: string }[] }) => r.refused.filter((x) => x.why === LATE_PLAY).length;

  it('play that arrives as it is played is all taken, and costs none of the allowance', () => {
    const seg = play(START, 5 * MIN);
    const r = replaySegment(born(), START, seg, undefined, undefined, undefined, seg.endAt + 2_000);
    expect(late(r)).toBe(0);
    expect(deserialize(r.json).seasonLate).toBeUndefined();
  });

  it('play held up by an outage of a few hours is all taken', () => {
    let json = born();
    let at = START;
    const back = START + 3.5 * HOUR;
    // The page sends a backlog in pieces; here each has a little play and a pause of a few minutes.
    while (at < back) {
      const seg = { ...play(at, 2 * MIN), endAt: at + 10 * MIN };
      const r = replaySegment(json, at, seg, undefined, undefined, undefined, back + MIN);
      expect(late(r)).toBe(0);
      json = r.json;
      at = seg.endAt;
    }
  });

  it('a day made up afterwards is taken only as far as the allowance goes, and the rest is time away', () => {
    // An action every 25 minutes, so the case is quick: each stands for the time since the one before.
    const every = 25 * MIN;
    const commands = Array.from({ length: 40 }, (_, i) => ({ at: START + (i + 1) * every, op: 'guide', args: [] }));
    const r = replaySegment(born(), START, { id: 'seg-late-0002', base: 0, endAt: START + 20 * HOUR, commands, hash: '' }, undefined, undefined, undefined, START + 26 * HOUR);
    const firstLeft = r.refused.find((x) => x.why === LATE_PLAY)!.index;
    expect(firstLeft * every).toBeGreaterThanOrEqual(LATE_PLAY_MS - every);
    expect(firstLeft * every).toBeLessThanOrEqual(LATE_PLAY_MS + every);
    // Once it is gone it is gone, however the page asks; and the hours themselves are still counted.
    expect(late(r)).toBe(20);
    expect(deserialize(r.json).lastUpdate).toBe(START + 20 * HOUR);
  });

  it('looking in once an hour through a day away cannot be made up either', () => {
    const now = START + 24 * HOUR;
    const seg = { ...play(START, HOUR), endAt: START + 23 * HOUR, commands: Array.from({ length: 22 }, (_, i) => ({ at: START + (i + 1) * HOUR, op: 'guide', args: [] })) };
    const r = replaySegment(born(), START, seg, undefined, undefined, undefined, now);
    expect(late(r)).toBeGreaterThan(12);
  });

  it('the allowance comes back with time, never past its full size, and a new life does not refill it', () => {
    const spend = (json: string, at: number, now: number) => replaySegment(json, at, play(at, 10 * MIN), undefined, undefined, undefined, now).json;
    const once = spend(born(), START, START + HOUR);
    const left = deserialize(once).seasonLate!;
    expect(left.leftMs).toBe(LATE_PLAY_MS - 10 * MIN);
    const later = deserialize(spend(once, START + 10 * MIN, START + 200 * HOUR)).seasonLate!;
    expect(later.leftMs).toBe(LATE_PLAY_MS - 10 * MIN);
    const s = deserialize(once);
    s.legacy.ending = { cause: 'chosen' } as unknown as typeof s.legacy.ending;
    expect(rebirthState(s)!.seasonLate).toEqual(left);
  });

  it('what the page sees and stores carries the allowance, so it cannot be forgotten by sending again', () => {
    const r = replaySegment(born(), START, play(START, 10 * MIN), undefined, undefined, undefined, START + HOUR);
    expect(deserialize(forPlayer(r.json)).seasonLate).toEqual(deserialize(serialize(deserialize(r.json))).seasonLate);
    expect(LATE_AFTER_MS).toBeGreaterThanOrEqual(10 * MIN);
  });
});

import { describe, expect, it } from 'vitest';
import { ARRAY_LENGTH, ARRAY_POINTS, ARRAY_WAIT, COOK_LIMIT, FIRE_SECONDS, FORGE_BEATS, FORGE_WINDOW, INK_SECONDS, INK_STROKES, WIND_JOINTS, WIND_LIMIT, arrayDone, arrayLit, arrayScore, arrayStep, arrayTouch, arrayYourTurn, cookDone, cookNeedle, cookScore, cookStep, cookTake, cookZone, fireBand, fireDone, fireScore, fireStep, forgeDone, forgeScore, forgeStep, forgeStrike, inkAt, inkDone, inkScore, inkStep, startArray, startCook, startFire, startForge, startInk, startWind, windDone, windMark, windScore, windStep, GLYPH_NODES, GLYPH_SECONDS, GLYPH_WINDOW, glyphDone, glyphNode, glyphPress, glyphScore, glyphStep, startGlyph, type GlyphGame } from './handGames';

// The games of crafting by hand (handGames.ts): a steady hand scores near full marks, a careless or
// idle one little, at the cauldron's fire and at the anvil alike.

const play = (stoke: (g: ReturnType<typeof startFire>) => boolean, dt = 1 / 60) => {
  let g = startFire();
  while (!fireDone(g)) g = fireStep(g, stoke(g), dt);
  return g;
};

describe('the fire under the cauldron', () => {
  it('ends after the refining, however it is played', () => {
    const g = play(() => false);
    expect(g.t).toBeCloseTo(FIRE_SECONDS, 5);
    expect(fireStep(g, true, 1)).toBe(g);
  });

  it('scores a steady hand near full marks', () => {
    const g = play((g) => g.heat < (fireBand(g.t).lo + fireBand(g.t).hi) / 2);
    expect(fireScore(g)).toBeGreaterThan(0.8);
  });

  it('scores little for leaving the fire, or never letting it go', () => {
    expect(fireScore(play(() => false))).toBeLessThan(0.2);
    expect(fireScore(play(() => true))).toBeLessThan(0.3);
  });

  it('moves the band through three stages, never past the ends of the fire', () => {
    const stages = new Set<number>();
    for (let t = 0; t < FIRE_SECONDS; t += 0.05) {
      const b = fireBand(t);
      stages.add(b.stage);
      expect(b.lo).toBeGreaterThan(0);
      expect(b.hi).toBeLessThan(1);
    }
    expect([...stages]).toEqual([0, 1, 2]);
  });

  it('plays the same at a slow frame rate as a fast one', () => {
    const steady = (g: ReturnType<typeof startFire>) => g.heat < (fireBand(g.t).lo + fireBand(g.t).hi) / 2;
    expect(Math.abs(fireScore(play(steady, 1 / 20)) - fireScore(play(steady, 1 / 120)))).toBeLessThan(0.1);
  });
});

describe('the blade on the anvil', () => {
  const run = (strikeAt: (beat: number) => number[]) => {
    let g = startForge();
    const strikes = g.beats.flatMap(strikeAt).sort((a, b) => a - b);
    const dt = 1 / 60;
    while (!forgeDone(g)) {
      const next = forgeStep(g, dt);
      g = next;
      while (strikes.length && strikes[0] <= g.t) {
        strikes.shift();
        g = forgeStrike(g);
      }
    }
    return g;
  };

  it('scores striking on every beat near full marks', () => {
    expect(forgeScore(run((b) => [b]))).toBeGreaterThan(0.9);
  });

  it('scores nothing for no strikes, and little for striking all the time', () => {
    expect(forgeScore(run(() => []))).toBe(0);
    const mash = startForge();
    let g = mash;
    while (!forgeDone(g)) {
      g = forgeStrike(forgeStep(g, 0.08));
    }
    expect(forgeScore(g)).toBeLessThan(0.3);
  });

  it('counts a strike late in the window for less than one on the beat', () => {
    const clean = forgeScore(run((b) => [b]));
    const late = forgeScore(run((b) => [b + FORGE_WINDOW * 0.9]));
    expect(late).toBeGreaterThan(0.3);
    expect(late).toBeLessThan(clean);
  });

  it('quickens: the gaps between beats shrink, and there are eight of them', () => {
    const { beats } = startForge();
    expect(beats).toHaveLength(FORGE_BEATS);
    expect(beats[beats.length - 1] - beats[beats.length - 2]).toBeLessThan(beats[1] - beats[0]);
  });
});

describe('the brush on the talisman', () => {
  const brush = (press: (p: number) => boolean) => {
    let g = startInk();
    while (!inkDone(g)) g = inkStep(g, press(inkAt(g)), 1 / 60);
    return g;
  };
  const onStroke = (p: number) => INK_STROKES.some(([a, b]) => p >= a && p <= b);

  it('scores inking every stroke and no gap near full marks', () => {
    expect(inkScore(brush(onStroke))).toBeGreaterThan(0.9);
  });

  it('scores nothing for no ink, or ink everywhere', () => {
    expect(inkScore(brush(() => false))).toBe(0);
    expect(inkScore(brush(() => true))).toBeLessThan(0.2);
  });

  it('forgives a hand a moment late onto each stroke', () => {
    const late = (p: number) => INK_STROKES.some(([a, b]) => p >= a + 0.1 / INK_SECONDS && p <= b);
    expect(inkScore(brush(late))).toBeGreaterThan(0.85);
  });
});

describe('the dish off the heat', () => {
  const cook = (take: (g: ReturnType<typeof startCook>) => boolean) => {
    let g = startCook();
    while (!cookDone(g)) {
      g = cookStep(g, 1 / 60);
      if (!cookDone(g) && take(g)) g = cookTake(g);
    }
    return g;
  };

  it('scores taking each off just as the needle crosses the middle near full marks', () => {
    const g = cook((g) => Math.abs(cookNeedle(g) - cookZone(g).mid) < 0.01);
    expect(cookScore(g)).toBeGreaterThan(0.9);
  });

  it('burns what is left on, and spoils what is snatched off raw', () => {
    expect(cookScore(cook(() => false))).toBe(0);
    expect(cookScore(cook((g) => g.on > 0.05))).toBeLessThan(0.2);
  });

  it('gives up an ingredient left on the heat too long', () => {
    let g = startCook();
    g = cookStep(g, COOK_LIMIT + 0.01);
    expect(g.item).toBe(1);
    expect(g.results).toEqual([0]);
  });
});

describe('the array, point by point', () => {
  const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const run = (lay: (g: ReturnType<typeof startArray>) => number | null) => {
    let g = startArray(seeded(9));
    while (!arrayDone(g)) {
      g = arrayStep(g, 0.1);
      const p = lay(g);
      if (p !== null) g = arrayTouch(g, p);
    }
    return g;
  };

  it('shows five of its eight points, none twice running, then waits for you', () => {
    const g = startArray(seeded(3));
    expect(g.order).toHaveLength(ARRAY_LENGTH);
    g.order.forEach((p, i) => {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(ARRAY_POINTS);
      if (i) expect(p).not.toBe(g.order[i - 1]);
    });
    expect(arrayLit(g)).toBe(g.order[0]);
    expect(arrayYourTurn(g)).toBe(false);
    expect(arrayTouch(g, g.order[0]), 'touched while it was still showing').toBe(g);
  });

  it('scores laying the points in order full marks, and wrong points less', () => {
    expect(arrayScore(run((g) => (arrayYourTurn(g) ? g.order[g.laid] : null)))).toBe(1);
    let slips = 0;
    const careless = run((g) => {
      if (!arrayYourTurn(g)) return null;
      if (slips < 2) {
        slips++;
        return (g.order[g.laid] + 1) % ARRAY_POINTS;
      }
      return g.order[g.laid];
    });
    expect(arrayScore(careless)).toBeLessThan(1);
    expect(arrayScore(careless)).toBeGreaterThan(0.5);
  });

  it('gives up when nothing is laid in time', () => {
    const g = run(() => null);
    expect(g.t).toBeGreaterThanOrEqual(ARRAY_WAIT);
    expect(arrayScore(g)).toBe(0);
  });
});

describe('the puppet’s joints', () => {
  const wind = (holdUntil: (g: ReturnType<typeof startWind>) => boolean) => {
    let g = startWind();
    while (!windDone(g)) g = windStep(g, holdUntil(g), 1 / 60);
    return g;
  };

  it('scores letting go in the middle of each mark near full marks', () => {
    expect(windScore(wind((g) => g.tension < windMark(g).mid))).toBeGreaterThan(0.85);
  });

  it('snaps a spring wound too far, and lets a joint left alone go slack', () => {
    const snapped = wind(() => true);
    expect(snapped.results).toEqual([0, 0, 0, 0]);
    expect(snapped.last).toBe('snapped');
    const idle = wind(() => false);
    expect(windScore(idle)).toBe(0);
    expect(idle.t).toBeGreaterThanOrEqual(WIND_JOINTS * WIND_LIMIT - 0.1);
  });

  it('counts letting go short of the mark as loose', () => {
    const g = wind((g) => g.tension < windMark(g).mid - windMark(g).half * 2);
    expect(windScore(g)).toBe(0);
    expect(g.last).toBe('loose');
  });
});

describe('the glyph’s nodes (enchanting, roadmap stage 58)', () => {
  const run = (press: (g: GlyphGame) => boolean, dt = 1 / 60) => {
    let g = startGlyph();
    while (!glyphDone(g)) {
      g = glyphStep(g, dt);
      if (press(g)) g = glyphPress(g);
    }
    return g;
  };
  const onUnsealed = (g: GlyphGame) =>
    g.sealed.some((done, i) => {
      const d = Math.abs((g.at % 1) - glyphNode(i));
      return !done && Math.min(d, 1 - d) < GLYPH_WINDOW / 2;
    });

  it('a steady hand seals every node for full marks, well before the light stops', () => {
    const g = run(onUnsealed);
    expect(g.sealed.every(Boolean)).toBe(true);
    expect(glyphScore(g)).toBe(1);
    expect(g.t).toBeLessThan(GLYPH_SECONDS);
  });

  it('an idle hand seals nothing, and pressing everywhere slips', () => {
    expect(glyphScore(run(() => false))).toBe(0);
    let g = startGlyph();
    for (let i = 0; i < 30; i++) g = glyphPress(glyphStep(g, 0.07));
    expect(g.slips).toBeGreaterThan(0);
    expect(glyphScore(g)).toBeLessThan(0.5);
  });

  it('a node is sealed once', () => {
    let g = startGlyph();
    while (!onUnsealed(g)) g = glyphStep(g, 1 / 60);
    g = glyphPress(g);
    const after = glyphPress(g);
    expect(after.sealed.filter(Boolean).length).toBe(1);
    expect(after.slips).toBe(1);
    expect(GLYPH_NODES).toBe(after.sealed.length);
  });
});

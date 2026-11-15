import { describe, expect, it } from 'vitest';
import { ACUPOINTS, MAJOR_ACUPOINTS, ROUTES } from '../data/cycles';
import { ART_CENTRE_X, ART_VIEW, CHART, pointOnRoute, toArt } from './bodyArt';

/**
 * The acupoints land on the painted body.
 *
 * The landmarks in bodyArt.ts were measured off art/scenes/meridians.png from its silhouette, row by
 * row, and every point was drawn back onto it to check by eye. This holds the result: every point inside the window the
 * body map shows, on the body's side of the centre line it started on, and the body's parts in the
 * right order top to bottom. If the chart is repainted and these fail, re-measure the landmarks.
 */

const all = [
  ...Object.entries(ACUPOINTS).map(([id, p]) => ({ id, p })),
  ...MAJOR_ACUPOINTS.flatMap((g) => g.positions.map((p, i) => ({ id: `${g.id}#${i}`, p }))),
];

describe('qi following the painted route', () => {
  it('stays on each drawn segment instead of bending through the nonlinear body mapping', () => {
    for (const route of ROUTES) {
      const points = route.points.map((id) => toArt(ACUPOINTS[id]));
      points.forEach((a, i) => {
        const b = points[(i + 1) % points.length];
        const p = pointOnRoute(points, (i + 0.5) / points.length);
        expect(p.x, `${route.id}, segment ${i}`).toBeCloseTo((a.x + b.x) / 2);
        expect(p.y, `${route.id}, segment ${i}`).toBeCloseTo((a.y + b.y) / 2);
      });
    }
  });

  it('reaches a blockage and returns along the same segments, including a blocked start', () => {
    const points = [toArt(ACUPOINTS.qihai), toArt(ACUPOINTS.laogong_r), toArt(ACUPOINTS.baihui)];
    expect(pointOnRoute(points, 0.5, 2)).toEqual(points[2]);
    for (const t of [0.05, 0.2, 0.4]) {
      const out = pointOnRoute(points, t, 2);
      const back = pointOnRoute(points, 1 - t, 2);
      expect(back.x).toBeCloseTo(out.x);
      expect(back.y).toBeCloseTo(out.y);
    }
    expect(pointOnRoute(points, 0.4, 0)).toEqual(points[0]);
    expect(pointOnRoute(points, 1)).toEqual(points[0]);
  });
});

describe('acupoints on the painted chart', () => {
  it('maps every point into the window the body map shows', () => {
    const out = all
      .map(({ id, p }) => ({ id, a: toArt(p) }))
      .filter(({ a }) => a.x < ART_VIEW.x || a.x > ART_VIEW.x + ART_VIEW.width || a.y < ART_VIEW.y || a.y > ART_VIEW.y + ART_VIEW.height)
      .map(({ id, a }) => `${id} at (${Math.round(a.x)}, ${Math.round(a.y)})`);
    expect(out, 'acupoints drawn outside the visible part of the chart').toEqual([]);
  });

  it('keeps every point on its own side of the body', () => {
    for (const { id, p } of all) {
      const a = toArt(p);
      if (p.x === 100) expect(Math.abs(a.x - ART_CENTRE_X), `${id} left the centre line`).toBeLessThan(1);
      else expect(Math.sign(a.x - ART_CENTRE_X), `${id} crossed to the other side`).toBe(Math.sign(p.x - 100));
    }
  });

  it('keeps the body in order: head, shoulders, dantian, knees, feet', () => {
    const y = (x: number, yy: number) => toArt({ x, y: yy }).y;
    const head = y(100, 20);
    const shoulders = y(64, 92);
    const dantian = y(100, 196);
    const knees = y(82, 300);
    const feet = y(80, 350);
    expect(head).toBeLessThan(shoulders);
    expect(shoulders).toBeLessThan(dantian);
    expect(dantian).toBeLessThan(knees);
    expect(knees).toBeLessThan(feet);
    // And the measured landmarks themselves, within a few pixels.
    expect(Math.abs(shoulders - 310)).toBeLessThan(6);
    expect(Math.abs(dantian - 615)).toBeLessThan(6);
    expect(Math.abs(knees - 1060)).toBeLessThan(6);
  });

  it('puts the hands at the ends of the arms, below the hips as the painting has them', () => {
    const palm = toArt({ x: 166, y: 238 });
    const hips = toArt({ x: 100, y: 250 });
    expect(palm.y, 'the palm floats above the hips, as the drawn figure had it').toBeGreaterThan(hips.y);
    expect(palm.x - ART_CENTRE_X).toBeGreaterThan(240);
  });
});

describe('the chart the landmarks belong to', () => {
  // The landmarks above were measured off one painting. When art/scenes/meridians.png is replaced,
  // the build stops shipping it (the game draws its own figure meanwhile) and this fails, so the
  // new chart gets measured instead of quietly never appearing.
  it('is the chart in art/scenes, or the new one still needs measuring', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    const { createHash } = await import('node:crypto');
    const path = 'art/scenes/meridians.png';
    if (!existsSync(path)) return; // no masters on this machine
    const sha = createHash('sha256').update(readFileSync(path)).digest('hex');
    const measured = JSON.parse(readFileSync('src/ui/meridianChart.json', 'utf8')).sha256;
    expect(sha, 'art/scenes/meridians.png is a new chart: re-measure src/ui/bodyArt.ts on it, then update src/ui/meridianChart.json').toBe(measured);
  });
});

describe('the painted body the game ships', () => {
  // Written by `npm run art` (scripts/build-art.mjs) from the painting above, on a transparent
  // ground. Read back as shipped, at its shipped size, so a resize or a bad export is caught too.
  async function shipped() {
    const { existsSync } = await import('node:fs');
    const path = 'src/assets/art/scenes/meridians-figure.webp';
    if (!existsSync(path)) return null; // art not built on this machine: nothing to check
    const sharp = (await import('sharp')).default;
    const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const k = info.width / CHART.width;
    return (x: number, y: number) => data[(Math.round(y * k) * info.width + Math.round(x * k)) * 4 + 3];
  }

  it('puts every acupoint on the painted body itself, not beside it', async () => {
    const alpha = await shipped();
    if (!alpha) return;
    const off = all
      .map(({ id, p }) => ({ id, a: toArt(p) }))
      .filter(({ a }) => alpha(a.x, a.y) < 230)
      .map(({ id, a }) => `${id} at (${Math.round(a.x)}, ${Math.round(a.y)})`);
    expect(off, 'acupoints drawn in the empty space around the body').toEqual([]);
  });

  it('is transparent around the body and solid on it, head to foot', async () => {
    const alpha = await shipped();
    if (!alpha) return;
    // The corners, the gaps between each arm and the torso, and between the ankles.
    for (const [x, y] of [[40, 40], [980, 40], [40, 1500], [980, 1500], [375, 600], [645, 600], [509, 1420]]) {
      expect(alpha(x, y), `background left at (${x}, ${y})`).toBeLessThan(20);
    }
    const body: [string, number, number][] = [
      ['head', 509, 110],
      ['dantian', 509, 615],
      ['left palm', 250, 800],
      ['right palm', 768, 800],
      ['left knee', 411, 1030],
      ['left foot', 361, 1480],
      ['right foot', 657, 1480],
    ];
    for (const [part, x, y] of body) expect(alpha(x, y), `no body at the ${part}`).toBeGreaterThan(230);
  });
});

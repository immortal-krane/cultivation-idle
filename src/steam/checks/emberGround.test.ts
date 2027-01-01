import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

type At = [number, number];
interface Climb { id: string; steps: { model: string; at: At; y: number }[]; bed: { from: number[]; to: number[] }[] }
interface Place { run: { stops?: Record<string, { at: At; turn: number }>; changed?: { id: string; stop?: string; model?: string; at: At }[] }; entries: { climbs?: Climb[] } }
const places = (JSON.parse(readFileSync('shared/world/spots/emberWastes.json', 'utf8')) as { places: Record<string, Place> }).places;
const far = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const FORD: At = [4640, 118]; // Cooling Ford lays its fields up to 150 m from here, and one is up to 25 m wide

it('the wanderers’ camp by the river stands outside Cooling Ford’s fields, and all of it went along', () => {
  const run = places.ashenWanderersFire.run, river = run.stops!.river.at, own = run.changed!.filter((c) => c.stop === 'river' || c.id.startsWith('stop:river+'));
  expect(own.length).toBe(15);
  for (const c of own) { expect(far(c.at, river)).toBeLessThan(26); expect(far(c.at, FORD)).toBeGreaterThan(175); }
  expect(far(river, run.stops!.ford.at)).toBeGreaterThan(60);
});

it('steps lead from the lower floor of the Warm Snow Hermitage to the upper one, without a gap', () => {
  const climb = places.warmSnowHermitage.entries.climbs!.find((c) => c.id === 'warmSnowHermitageSteps2')!, pads = climb.steps.filter((s) => s.model.endsWith('Pad'));
  expect([pads[0].y, pads[pads.length - 1].y]).toEqual([180.5, 168.5]);
  for (let i = 1; i < pads.length; i++) {
    const rise = pads[i - 1].y - pads[i].y, flight = climb.steps[i * 2 - 1];
    expect(flight.model).toBe(`stepsStone${rise * 10}`); expect(flight.y).toBe(pads[i].y);
    expect(far(pads[i - 1].at, pads[i].at)).toBeCloseTo(rise * 1.5 + 1.8, 1);
  }
  expect(climb.bed.length).toBe(climb.steps.length);
});

it('steps join the floors of the Twin Basin Baths where a bank stood between them', () => {
  const climbs = places.twinBasinBaths.entries.climbs!, ends = (id: string) => { const p = climbs.find((c) => c.id === id)!.steps.filter((s) => s.model.endsWith('Pad')); return [p[p.length - 1], p[0]]; };
  const [foot, top] = ends('twinBasinBathsSteps12'), [low, high] = ends('twinBasinBathsSteps13'), before = ends('twinBasinBathsSteps1')[1];
  expect([foot.y, top.y, low.y, high.y]).toEqual([166.5, 171.5, 172, 176]);
  expect([foot.at, foot.y]).toEqual([before.at, before.y]); // it goes straight on from the steps that are there
  expect(Math.abs(high.at[1] - 290.25)).toBeLessThan(0.1); // the gap between the wall and the pool is narrow
});

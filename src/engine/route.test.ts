import { describe, expect, it } from 'vitest';
import { neighboursOf, REGION_MAP_BY_ID, roadSupplies } from '../data/map';
import { createInitialState } from './state';
import { planRoute, roadDaysTo, roadsBetween } from './systems/map';

// Show the road (a review, 2026-11-18): a place with no road straight there gets the quickest way.

function at(regionId: string, realm: number) {
  const s = createInitialState(41, 0);
  s.player.realm = realm;
  s.map.regionId = regionId;
  return s;
}

const start = 'azureFoothills';
// A place two roads away: a neighbour's neighbour that is not a neighbour.
const two = neighboursOf(start).flatMap((n) => neighboursOf(n)).find((id) => id !== start && !neighboursOf(start).includes(id))!;

describe('the road over several', () => {
  it('goes stop by stop to a place with no road straight there, adding up the days and supplies', () => {
    const s = at(start, 40);
    const route = planRoute(s, two)!;
    expect(route.stops.at(-1)).toBe(two);
    expect(neighboursOf(start)).toContain(route.stops[0]);
    for (let i = 1; i < route.stops.length; i++) expect(neighboursOf(route.stops[i - 1])).toContain(route.stops[i]);
    expect(route.stops.length).toBeGreaterThanOrEqual(roadsBetween(start, two));
    expect(route.days).toBeCloseTo(route.stops.reduce((n, id) => n + roadDaysTo(s, id), 0));
    expect(route.supplies).toBe(route.stops.reduce((n, id) => n + roadSupplies(roadDaysTo(s, id)), 0));
  });

  it('never leads through a place that would kill you, though the last stop may want more', () => {
    const s = at(start, 0);
    for (const id of Object.keys(REGION_MAP_BY_ID)) {
      const route = planRoute(s, id);
      if (!route) continue;
      for (const stop of route.stops.slice(0, -1)) expect(REGION_MAP_BY_ID[stop].realmReq, `${id} through ${stop}`).toBeLessThanOrEqual(0);
    }
  });

  it('has nothing to show for where you stand or a place that is not there', () => {
    const s = at(start, 40);
    expect(planRoute(s, start)).toBeNull();
    expect(planRoute(s, 'nowhere')).toBeNull();
  });
});

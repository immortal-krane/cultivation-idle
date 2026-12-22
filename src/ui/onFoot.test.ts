import { describe, expect, it } from 'vitest';
import { CACHES_PER_REGION } from '../data/caches';
import { LANDMARKS, SECRETS, SPOTS_PER_REGION } from '../data/explore';
import { newSimGame } from '../engine/balance/sim';
import { arriveAt, FOOT_SEC, placesOnFoot } from './onFoot';

const HOME = 'azureFoothills';

describe('walking a land by list', () => {
  it('lists every place the walk holds, and each pays once', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.player.realm = 5;
    for (const k of Object.keys(s.skills)) s.skills[k as keyof typeof s.skills].xp = 1e7;
    const kinds = () => placesOnFoot(s, HOME);
    expect(kinds().filter((p) => p.kind === 'landmark')).toHaveLength(LANDMARKS.filter((l) => l.regionId === HOME).length);
    expect(kinds().filter((p) => p.kind === 'secret')).toHaveLength(SECRETS.filter((x) => x.regionId === HOME).length);
    // Go to everything until nothing is left: as many finds as the land has, and no more.
    const paid = { spot: 0, cache: 0, glint: 0, wanderer: 0, landmark: 0, hidden: 0, secret: 0 };
    for (let n = 0; n < 200; n++) {
      const next = placesOnFoot(s, HOME).find((p) => !p.blocker);
      if (!next) break;
      expect(arriveAt(g, HOME, next), next.key).not.toBeNull();
      paid[next.kind]++;
    }
    expect(paid.spot).toBeGreaterThan(0);
    expect(paid.spot).toBeLessThanOrEqual(SPOTS_PER_REGION);
    expect(paid.cache).toBe(CACHES_PER_REGION);
    expect(kinds().every((p) => p.blocker)).toBe(true);
    expect(s.stats.spotsGathered).toBe(paid.spot);
    expect(s.walk.secrets).toHaveLength(paid.secret);
  });

  it('nothing is paid in a land you are not standing in, and no place is quicker than the run to it', () => {
    const g = newSimGame(1);
    const far = placesOnFoot(g.state, 'willowmere').filter((p) => p.kind !== 'spot');
    for (const p of far) expect(arriveAt(g, 'willowmere', p), p.key).toBeNull();
    // About 50 paces between spots and 60 to 150 to the rest, at a run of ten a second (world3d/controller.ts).
    expect(FOOT_SEC.spot).toBeGreaterThan(5);
    for (const k of ['cache', 'glint', 'wanderer', 'landmark', 'hidden', 'secret'] as const) expect(FOOT_SEC[k]).toBeGreaterThan(8);
  });
});

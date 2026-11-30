import { describe, expect, it } from 'vitest';
import { CHANNEL, FOOTBRIDGE_RISE, inChannel } from './channels';
import { siteFor } from './site';
import { baseHeight, heightAt } from './terrain';
import { standHeight } from './walker';

const site = siteFor('azureFoothills');
// The streams across the shelf to Twin Falls have water of their own too, and are not channels.
const channels = (site.land.rivers ?? []).filter((r) => r.surface !== undefined && !r.stream);

describe('the terraces\' channels', () => {
  it('run along the foothills\' terraces, a fair length each, and nowhere else', () => {
    expect(channels.length).toBeGreaterThanOrEqual(4);
    for (const c of channels) expect((c.pts.length - 1) * 2).toBeGreaterThanOrEqual(24);
    expect((siteFor('blackwindMarsh').land.rivers ?? []).some((r) => r.surface !== undefined)).toBe(false);
  });

  it('hold their water: the field stands above it on both sides, the bed below it', () => {
    const land = site.land;
    for (const c of channels) {
      for (const p of c.pts.slice(1, -1)) {
        expect(heightAt(land, p.x, p.z)).toBeLessThan(c.surface!);
        // The field the channel waters is level with the channel's field height, a hand above its water.
        const field = c.surface! + CHANNEL.water;
        expect(Math.abs(baseHeight(land, p.x, p.z) - field)).toBeLessThan(0.3);
      }
    }
  });

  it('keep clear of the ponds, the farmhouses and the landmarks', () => {
    for (const l of site.land.lakes ?? []) expect(inChannel(channels, l.x, l.z, l.r)).toBe(false);
    for (const p of site.places.filter((x) => x.name === 'A terrace farmhouse')) expect(inChannel(channels, p.x, p.z, 4)).toBe(false);
    for (const l of site.landmarks) expect(inChannel(channels, l.x, l.z, 2)).toBe(false);
  });

  it('can each be crossed dry-shod, on a footbridge above the water', () => {
    const bridges = site.pieces.filter((p) => p.kind === 'footbridge');
    for (const c of channels) expect(bridges.some((b) => inChannel([c], b.x, b.z, 1))).toBe(true);
    for (const b of bridges) {
      expect(b.top!).toBeGreaterThan(b.water!);
      // You stand on the deck, not in the channel under it: at its hump in the middle, at the field's
      // height at each end.
      expect(standHeight(site, b.x, b.z)).toBeCloseTo(b.top! + FOOTBRIDGE_RISE, 5);
      const end = b.d / 2 - 0.05;
      expect(standHeight(site, b.x + Math.sin(b.rot) * end, b.z + Math.cos(b.rot) * end)).toBeLessThan(b.top! + 0.05);
    }
  });
});

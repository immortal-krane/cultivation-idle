import { describe, expect, it } from 'vitest';
import { siteFor } from './site';
import { hasStreets, maskOf, streetAt, strokesOf } from './streets';
import { piecePatches } from './contact';

/** A town's worn ground (streets.ts) and the contact shading under what stands on it (contact.ts). */

const cloudrest = siteFor('azureFoothills');
const mask = maskOf(strokesOf(cloudrest));

describe("Cloudrest's market street", () => {
  it('is paved down the main lane, through the market', () => {
    for (const z of [-30, -10, 0, 10, 30]) expect(streetAt(mask, 0, z).pave).toBeGreaterThan(0.9);
  });

  it('leads to every door that opens, and to the teleportation array', () => {
    const doors = cloudrest.doors.filter((d) => d.venue !== 'market' && Math.hypot(d.x, d.z) < 60);
    expect(doors.length).toBeGreaterThan(3);
    for (const d of doors) expect(streetAt(mask, d.x, d.z).pave, d.name).toBeGreaterThan(0.6);
  });

  it('wears the earth bare in front of each stall', () => {
    const stalls = cloudrest.pieces.filter((p) => p.kind === 'stall');
    expect(stalls.length).toBe(4);
    for (const p of stalls) {
      const f = { x: p.x + Math.sin(p.rot) * (p.d / 2 + 0.7), z: p.z + Math.cos(p.rot) * (p.d / 2 + 0.7) };
      const at = streetAt(mask, f.x, f.z);
      expect(Math.max(at.pave, at.earth)).toBeGreaterThan(0.6);
    }
  });

  it('leaves grass out on the edge of town, and paves nothing under a house', () => {
    expect(streetAt(mask, 60, 60)).toEqual({ pave: 0, earth: 0 });
    const houses = cloudrest.pieces.filter((p) => p.kind === 'house' && !p.model);
    for (const h of houses) expect(streetAt(mask, h.x, h.z).pave).toBeLessThan(0.2);
  });

  it('is only laid in towns drawn from the map, so other regions keep their ground', () => {
    expect(hasStreets(cloudrest)).toBe(true);
    expect(strokesOf(siteFor('blackwindMarsh'))).toEqual([]);
  });
});

describe('contact shading', () => {
  it('sits under each building, stall and lantern of the town, a little beyond its walls', () => {
    const patches = piecePatches(cloudrest.pieces);
    const lanterns = cloudrest.pieces.filter((p) => p.kind === 'lantern').length;
    expect(patches.filter((p) => p.rx === 0.45).length).toBe(lanterns);
    const restaurant = cloudrest.pieces.find((p) => p.venue === 'restaurant')!;
    const under = patches.find((p) => p.x === restaurant.x && p.z === restaurant.z)!;
    expect(under.rx).toBeGreaterThan(restaurant.w / 2);
    expect(under.dark).toBeLessThan(0.5);
  });
});

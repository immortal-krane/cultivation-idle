import { describe, expect, it } from 'vitest';
import { paintParts, paintZones, recolour } from './paintPixels';
import { repaint } from './paintJob';
import { TOWN_STYLE } from './site';

/** The paint worker's job (paintJob.ts) repaints exactly as the page did before it moved there. */
describe('repainting a building in the paint worker', () => {
  // A square of two triangles, a little roof-red paint and a little wall-white, 4 by 4 pixels.
  const position = [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0];
  const uv = [0, 0, 1, 0, 1, 1, 0, 1];
  const index = [0, 1, 2, 0, 2, 3];
  const paint = () => {
    const p = new Uint8ClampedArray(4 * 4 * 4);
    for (let i = 0; i < 16; i++) p.set(i < 8 ? [150, 60, 50, 255] : [220, 215, 200, 255], i * 4);
    return p;
  };
  const from = TOWN_STYLE.azureFoothills;
  const to = Object.values(TOWN_STYLE).find((s) => s.roof !== from.roof)!;

  it('gives the same pixels, parts and zones', () => {
    const before = paint();
    const parts = paintParts(position, uv, index, before, 4, 4, from, 0.2, true);
    const zones = paintZones(position, uv, index, 4, 4, 0.2);
    recolour(before, from, to, paint(), zones, true, [], parts);
    const done = repaint({ pixels: paint(), guide: paint(), width: 4, height: 4, from, to, gilt: true, keep: [], plinth: 0.2, mesh: { position, uv, index }, parts: undefined, zones: undefined });
    expect(done.changed).toBe(true);
    expect([...done.pixels]).toEqual([...before]);
    expect([...done.parts!]).toEqual([...parts]);
    expect([...done.zones!]).toEqual([...zones]);
  });

  it('reuses the parts and zones it worked out before', () => {
    const first = repaint({ pixels: paint(), guide: paint(), width: 4, height: 4, from, to, gilt: true, keep: [], plinth: 0.2, mesh: { position, uv, index }, parts: undefined, zones: undefined });
    const again = repaint({ pixels: paint(), guide: paint(), width: 4, height: 4, from, to, gilt: true, keep: [], plinth: 0.2, mesh: null, parts: first.parts, zones: first.zones });
    expect([...again.pixels]).toEqual([...first.pixels]);
  });
});

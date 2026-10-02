import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
// @ts-expect-error - a plain .mjs build script, with no type declarations
import { readGlb, shrinkGlb, writeGlb } from './shrink-glb.mjs';

/**
 * Shrinking a model's textures for `npm run art` (scripts/shrink-glb.mjs): a picture too large is
 * scaled down to fit, and everything else in the file (the mesh, the bones, the clips) comes
 * through byte for byte.
 */

const picture = (w: number, h: number, format: 'jpeg' | 'png') =>
  sharp({ create: { width: w, height: h, channels: 3, background: { r: 47, g: 138, b: 104 } } })[format]().toBuffer();

/** A small .glb: some mesh data, then a picture, then more mesh data, in one binary chunk. */
async function model(image: Buffer, mimeType: string) {
  const before = Buffer.from([1, 2, 3, 4, 5, 6, 7]);
  const after = Buffer.from(Array.from({ length: 24 }, (_, i) => i * 3));
  const offsets = [0, 8, 8 + ((image.length + 3) & ~3)];
  const bin = Buffer.alloc(offsets[2] + after.length);
  before.copy(bin, offsets[0]);
  image.copy(bin, offsets[1]);
  after.copy(bin, offsets[2]);
  const json = {
    asset: { version: '2.0' },
    buffers: [{ byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteOffset: offsets[0], byteLength: before.length },
      { buffer: 0, byteOffset: offsets[1], byteLength: image.length },
      { buffer: 0, byteOffset: offsets[2], byteLength: after.length },
    ],
    images: [{ bufferView: 1, mimeType }],
  };
  return { glb: writeGlb(json, bin) as Buffer, before, after };
}

const view = (glb: Buffer, i: number) => {
  const { json, bin } = readGlb(glb);
  const v = json.bufferViews[i];
  return { bytes: bin.subarray(v.byteOffset, v.byteOffset + v.byteLength) as Buffer, offset: v.byteOffset as number, json };
};

describe('shrinking a model', () => {
  it('scales a picture larger than the limit down to fit, keeping its shape and format', async () => {
    const { glb } = await model(await picture(2048, 1024, 'jpeg'), 'image/jpeg');
    const { glb: out, shrunk } = await shrinkGlb(glb, { max: 1024 });
    expect(shrunk).toBe(1);
    const meta = await sharp(view(out, 1).bytes).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([1024, 512, 'jpeg']);
    expect(out.length).toBeLessThan(glb.length);
  });

  it('copies the mesh data through unchanged, each piece still four-byte aligned', async () => {
    const { glb, before, after } = await model(await picture(2048, 2048, 'png'), 'image/png');
    const { glb: out } = await shrinkGlb(glb, { max: 512 });
    expect(view(out, 0).bytes.equals(before)).toBe(true);
    expect(view(out, 2).bytes.equals(after)).toBe(true);
    for (const i of [0, 1, 2]) expect(view(out, i).offset % 4).toBe(0);
    const { json, bin } = readGlb(out);
    expect(json.buffers[0].byteLength).toBe(bin.length);
    expect((await sharp(view(out, 1).bytes).metadata()).format).toBe('png');
  });

  it('leaves a model whose pictures already fit exactly as it was', async () => {
    const { glb } = await model(await picture(512, 512, 'jpeg'), 'image/jpeg');
    const { glb: out, shrunk } = await shrinkGlb(glb, { max: 1024 });
    expect(shrunk).toBe(0);
    expect(out.equals(glb)).toBe(true);
  });
});

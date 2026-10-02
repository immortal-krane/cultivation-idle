// Shrinks the textures inside a binary glTF (.glb), for `npm run art`.
//
// A generated model's size is nearly all texture: Meshy paints a 2048 px picture, 3.5 MB of a 4.5 MB
// file, for a figure the walk shows a few hundred pixels tall. Every picture wider or taller than
// `max` is scaled down to fit and saved again in its own format; the mesh, the bones and the clips
// are copied byte for byte, and the master in art/models/ is left as it was.
import sharp from 'sharp';

const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;
const pad4 = (n) => (n + 3) & ~3;

/** Splits a .glb into its JSON and its binary chunk. */
export function readGlb(buf) {
  if (buf.length < 20 || buf.toString('latin1', 0, 4) !== 'glTF' || buf.readUInt32LE(4) !== 2) throw new Error('not a binary glTF 2.0 file');
  const jsonLen = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== JSON_CHUNK) throw new Error('the first chunk is not JSON');
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));
  const at = 20 + jsonLen;
  const bin = at + 8 <= buf.length && buf.readUInt32LE(at + 4) === BIN_CHUNK ? buf.subarray(at + 8, at + 8 + buf.readUInt32LE(at)) : Buffer.alloc(0);
  return { json, bin };
}

/** Puts a .glb back together. */
export function writeGlb(json, bin) {
  const text = Buffer.from(JSON.stringify(json), 'utf8');
  const jsonChunk = Buffer.concat([text, Buffer.alloc(pad4(text.length) - text.length, 0x20)]);
  const binChunk = Buffer.concat([bin, Buffer.alloc(pad4(bin.length) - bin.length)]);
  const head = Buffer.alloc(12);
  head.write('glTF', 0, 'latin1');
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + jsonChunk.length + (binChunk.length ? 8 + binChunk.length : 0), 8);
  const chunk = (type, data) => {
    const h = Buffer.alloc(8);
    h.writeUInt32LE(data.length, 0);
    h.writeUInt32LE(type, 4);
    return [h, data];
  };
  return Buffer.concat([head, ...chunk(JSON_CHUNK, jsonChunk), ...(binChunk.length ? chunk(BIN_CHUNK, binChunk) : [])]);
}

/** The .glb with every picture larger than `max` px scaled down to fit; `shrunk` counts them. */
export async function shrinkGlb(buf, { max = 1024, quality = 85 } = {}) {
  const { json, bin } = readGlb(buf);
  const views = json.bufferViews ?? [];
  // Everything must live in the file's own binary chunk; anything pointing elsewhere is left alone.
  if (views.some((v) => (v.buffer ?? 0) !== 0)) return { glb: buf, shrunk: 0 };
  const replaced = new Map();
  for (const image of json.images ?? []) {
    if (image.bufferView === undefined) continue;
    const view = views[image.bufferView];
    const bytes = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const { width = 0, height = 0 } = await sharp(bytes).metadata();
    if (width <= max && height <= max) continue;
    const resized = sharp(bytes).resize(max, max, { fit: 'inside' });
    const out = image.mimeType === 'image/png' ? await resized.png({ compressionLevel: 9 }).toBuffer() : await resized.jpeg({ quality, mozjpeg: true }).toBuffer();
    replaced.set(image.bufferView, out);
  }
  if (!replaced.size) return { glb: buf, shrunk: 0 };
  // Lay the binary chunk out again, view by view, as the new sizes need.
  const parts = [];
  let offset = 0;
  views.forEach((view, i) => {
    const data = replaced.get(i) ?? bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const start = pad4(offset);
    if (start > offset) parts.push(Buffer.alloc(start - offset));
    parts.push(data);
    view.byteOffset = start;
    view.byteLength = data.length;
    offset = start + data.length;
  });
  const out = Buffer.concat(parts);
  json.buffers[0].byteLength = out.length;
  return { glb: writeGlb(json, out), shrunk: replaced.size };
}

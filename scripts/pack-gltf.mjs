// Packs a glTF of separate files (.gltf, .bin and its .png pictures) into one binary glTF (.glb),
// for the CC0 nature models (art/models/nature/LICENSE.txt). `npm run art` ships only .glb files, and
// the walk draws its own toon light and ink, so a model's normal maps would be weight for nothing:
// they are left out, and only the colour pictures go in. A picture no material cuts out (a rock, the
// bark of a dead tree) has no use for a see-through layer and goes in as a JPEG, a fraction of a PNG.
//
// A kit's tree is drawn hundreds of times in a forest, and came at three to ten times the triangles
// of the painted ones, so a budget can be given: each part is simplified (meshoptimizer, the copy
// three.js ships) toward it, its texture coordinates held so the paint stays where it was.
//
// A model's leaves can be painted with another of the kit's pictures (the twisted tree's are red,
// which suits the Kunlun highlands and nowhere green): `swap` as from.png=to.png.
//
//   node scripts/pack-gltf.mjs <in.gltf> <out.glb> [triangles] [from.png=to.png]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { writeGlb } from './shrink-glb.mjs';

const pad4 = (n) => (n + 3) & ~3;

export async function packGltf(path, triangles = Infinity, swap = null) {
  const json = JSON.parse(readFileSync(path, 'utf8'));
  const dir = dirname(path);
  // Only the pictures a material paints with: base colour, never normals or the rest.
  for (const m of json.materials ?? []) {
    delete m.normalTexture;
    delete m.occlusionTexture;
    delete m.emissiveTexture;
    if (m.pbrMetallicRoughness) delete m.pbrMetallicRoughness.metallicRoughnessTexture;
  }
  const usedTextures = new Set((json.materials ?? []).map((m) => m.pbrMetallicRoughness?.baseColorTexture?.index).filter((i) => i !== undefined));
  const textures = (json.textures ?? []).filter((_, i) => usedTextures.has(i));
  const textureIndex = new Map((json.textures ?? []).map((t, i) => [i, textures.indexOf(t)]));
  for (const m of json.materials ?? []) {
    const t = m.pbrMetallicRoughness?.baseColorTexture;
    if (t) t.index = textureIndex.get(t.index);
  }
  const usedImages = [...new Set(textures.map((t) => t.source))];
  // The pictures some material cuts its shape out of: those keep their PNG's transparency.
  const cutOut = new Set(
    (json.materials ?? []).filter((m) => m.alphaMode === 'MASK' || m.alphaMode === 'BLEND').map((m) => textures[m.pbrMetallicRoughness?.baseColorTexture?.index]?.source),
  );
  const images = usedImages.map((i) => ({ ...json.images[i], opaque: !cutOut.has(i) }));
  for (const t of textures) t.source = usedImages.indexOf(t.source);

  // One binary chunk: the geometry's buffers first, then each picture, every piece 4-byte aligned.
  const parts = [];
  let length = 0;
  const add = (bytes) => {
    const at = length;
    parts.push(bytes, Buffer.alloc(pad4(bytes.length) - bytes.length));
    length += pad4(bytes.length);
    return at;
  };
  const buffers = (json.buffers ?? []).map((b) => readFileSync(join(dir, decodeURIComponent(b.uri))));
  if (Number.isFinite(triangles)) await simplifyAll(json, buffers, triangles);
  const bufferStart = buffers.map((b) => add(b));
  for (const v of json.bufferViews ?? []) {
    v.byteOffset = (v.byteOffset ?? 0) + bufferStart[v.buffer ?? 0];
    v.buffer = 0;
  }
  for (const image of images) {
    const [from, to] = swap ? swap.split('=') : [];
    const raw = readFileSync(join(dir, decodeURIComponent(image.uri) === from ? to : decodeURIComponent(image.uri)));
    const jpeg = image.opaque || !image.uri.toLowerCase().endsWith('.png');
    const bytes = jpeg ? await sharp(raw).flatten().jpeg({ quality: 88, mozjpeg: true }).toBuffer() : raw;
    const at = add(bytes);
    json.bufferViews.push({ buffer: 0, byteOffset: at, byteLength: bytes.length });
    image.bufferView = json.bufferViews.length - 1;
    image.mimeType = jpeg ? 'image/jpeg' : 'image/png';
    delete image.uri;
    delete image.opaque;
  }
  json.textures = textures;
  json.images = images;
  if (!images.length) delete json.images;
  if (!textures.length) delete json.textures;
  const bin = Buffer.concat(parts);
  json.buffers = [{ byteLength: bin.length }];
  return writeGlb(json, bin);
}

/** An accessor's numbers, read from the buffers (tightly packed floats or indices only). */
function read(json, buffers, index) {
  const a = json.accessors[index];
  const v = json.bufferViews[a.bufferView];
  const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const Type = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType];
  if (v.byteStride && v.byteStride !== size * Type.BYTES_PER_ELEMENT) throw new Error('interleaved buffers are not handled');
  const buf = buffers[v.buffer ?? 0];
  const start = buf.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  return new Type(buf.buffer.slice(start, start + a.count * size * Type.BYTES_PER_ELEMENT));
}

/**
 * Each primitive simplified toward `triangles` in all; new indices go in a buffer of their own. The
 * leaves (a material cut out of its picture) are what a crown looks like and keep up to sixty per
 * cent of the budget; the bark, most of a kit tree's triangles and seen from far off, has the rest.
 */
async function simplifyAll(json, buffers, triangles) {
  await MeshoptSimplifier.ready;
  const prims = (json.meshes ?? []).flatMap((m) => m.primitives).filter((p) => p.indices !== undefined);
  const tris = (p) => json.accessors[p.indices].count / 3;
  const total = prims.reduce((n, p) => n + tris(p), 0);
  if (total <= triangles) return;
  const isCut = (p) => ['MASK', 'BLEND'].includes(json.materials?.[p.material]?.alphaMode);
  const leafTotal = prims.filter(isCut).reduce((n, p) => n + tris(p), 0);
  const leafBudget = Math.min(leafTotal, triangles * 0.6);
  const solidTotal = total - leafTotal;
  const ratio = (p) => (isCut(p) ? leafBudget / Math.max(1, leafTotal) : Math.max(0, triangles - leafBudget) / Math.max(1, solidTotal));
  const extra = [];
  let at = 0;
  for (const p of prims) {
    const keep = Math.min(1, ratio(p));
    if (keep >= 1) continue;
    const indices = new Uint32Array(read(json, buffers, p.indices));
    const positions = read(json, buffers, p.attributes.POSITION);
    const uv = p.attributes.TEXCOORD_0 !== undefined ? read(json, buffers, p.attributes.TEXCOORD_0) : new Float32Array((positions.length / 3) * 2);
    const target = Math.max(3, Math.floor((indices.length * keep) / 3) * 3);
    // Leaves may lose whole cards (Prune), and finely; bark may move further to reach its share.
    const [out] = MeshoptSimplifier.simplifyWithAttributes(indices, positions, 3, uv, 2, [0.5, 0.5], null, target, isCut(p) ? 0.1 : 0.5, isCut(p) ? ['Prune'] : ['Permissive', 'Prune']);
    const bytes = Buffer.from(out.buffer, out.byteOffset, out.byteLength);
    json.bufferViews.push({ buffer: buffers.length, byteOffset: at, byteLength: bytes.length, target: 34963 });
    json.accessors.push({ bufferView: json.bufferViews.length - 1, componentType: 5125, count: out.length, type: 'SCALAR' });
    p.indices = json.accessors.length - 1;
    extra.push(bytes);
    at += bytes.length;
  }
  if (!extra.length) return;
  buffers.push(Buffer.concat(extra));
  json.buffers.push({ byteLength: at });
}

if (process.argv[1]?.endsWith('pack-gltf.mjs')) {
  const [, , input, output, budget, swap] = process.argv;
  if (!input || !output) throw new Error('usage: node scripts/pack-gltf.mjs <in.gltf> <out.glb> [triangles] [from.png=to.png]');
  writeFileSync(output, await packGltf(input, budget ? Number(budget) : Infinity, swap ?? null));
}

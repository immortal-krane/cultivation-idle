// Compresses a binary glTF (.glb) for the game, for `npm run art` (the owner's 3D pass, 2026-11-17).
//
//   - Textures are scaled to fit `max` and stored as WebP (EXT_texture_webp), which the browser
//     decodes itself, like any picture on the page. (KTX2 was tried first, 2026-11-17, and broke
//     every model on the live site: three.js's Basis transcoder builds code from text as it starts,
//     which the site's security policy forbids, and its worker then waited forever. A player found
//     it the same day. See docs/SPEC.md, M19.)
//   - A lighter copy of the mesh is added for distance, as a second mesh named "<mesh>_far" on the
//     same node's parent, with the same material and (for a rigged figure) the same skin, so the
//     game can swap one for the other by distance (world3d/farModels.ts) and the clips play on both.
//   - The geometry is quantized and meshopt-compressed (EXT_meshopt_compression), which three.js
//     decodes with the decoder it ships.
//
// The master in art/models/ is left as it was.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, simplifyPrimitive, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { prepareCharacter } from './character-rig.mjs';

/** Changed whenever the settings below change, so `npm run art` encodes every model again. */
export const COMPRESS_VERSION = 3;

/** How much of the mesh the far copy keeps, and how far its shape may drift (a share of its size). */
export const FAR_RATIO = 0.3;
const FAR_ERROR = 0.01;

let io;
async function getIO() {
  if (io) return io;
  await MeshoptEncoder.ready;
  await MeshoptSimplifier.ready;
  io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  return io;
}

/**
 * No model is bare metal: with no reflections in the scenes to show, metal draws black (one Meshy
 * model came that way). Every model stays two-sided: Blender's check (2026-11-17) found Meshy's
 * shells open, most with over 1% of their edges bordering one face, so one side would show holes.
 * (A bump map made from the paint was tried the same day and dropped: Meshy's pictures are cut into
 * hundreds of small pieces, and the bumps drew seams across roofs and patches on cloth.)
 */
function finishMaterials(doc) {
  for (const mat of doc.getRoot().listMaterials())
    if (mat.getMetallicFactor() > 0.2 && !mat.getMetallicRoughnessTexture()) mat.setMetallicFactor(0);
}

/**
 * Scale every texture to fit within `max` px; with `webp`, store it as WebP (lossless for a
 * picture with see-through parts, so leaves and hair keep clean edges), otherwise keep its format.
 */
async function fitTextures(doc, max, webp) {
  for (const tex of doc.getRoot().listTextures()) {
    const img = tex.getImage();
    if (!img) continue;
    const meta = await sharp(img).metadata();
    const fits = (meta.width ?? 0) <= max && (meta.height ?? 0) <= max;
    if (fits && !webp) continue;
    const out = fits ? sharp(img) : sharp(img).resize(max, max, { fit: 'inside' });
    if (webp) {
      const cut = meta.hasAlpha && !(await sharp(img).stats()).isOpaque;
      tex.setImage(new Uint8Array(await out.webp(cut ? { nearLossless: true, quality: 80 } : { quality: 86 }).toBuffer())).setMimeType('image/webp');
      const uri = tex.getURI();
      if (uri) tex.setURI(uri.replace(/.w+$/, '.webp'));
    } else {
      tex.setImage(new Uint8Array(tex.getMimeType() === 'image/png' ? await out.png().toBuffer() : await out.jpeg({ quality: 92 }).toBuffer()));
    }
  }
}

/** A far copy of every mesh, beside it under the same parent, sharing its material and skin. */
function addFarCopies(doc) {
  const root = doc.getRoot();
  const made = [];
  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh || mesh.getName().endsWith('_far')) continue;
    // Something the figure carries (the sword and its scabbard, world3d/sword.ts) is small, and the
    // game shows or hides it by name: one copy, never two.
    if (node.getExtras()?.carried) continue;
    // The game pairs the copy with its mesh by name (world3d/gltf.ts, farSwitch): an unnamed node is named first.
    if (!node.getName()) node.setName(mesh.getName() || 'model');
    const far = doc.createMesh(`${mesh.getName() || node.getName()}_far`);
    for (const prim of mesh.listPrimitives()) far.addPrimitive(prim.clone());
    const farNode = doc
      .createNode(`${node.getName() || 'node'}_far`)
      .setMesh(far)
      .setTranslation(node.getTranslation())
      .setRotation(node.getRotation())
      .setScale(node.getScale());
    if (node.getSkin()) farNode.setSkin(node.getSkin());
    const parent = node.getParentNode();
    if (parent) parent.addChild(farNode);
    else for (const scene of root.listScenes()) if (scene.listChildren().includes(node)) scene.addChild(farNode);
    made.push(far);
  }
  return made;
}

/**
 * The game's copy of a model. `max` is the texture size (1024, or 2048 for the players); `far` adds
 * the distance copy; `webp` stores the textures as WebP (off for the buildings, whose paint is read).
 */
export async function compressGlb(buf, { max = 1024, far = true, webp = true, character } = {}) {
  const io = await getIO();
  const doc = await io.readBinary(new Uint8Array(buf));
  if (character) prepareCharacter(doc, character);
  await doc.transform(dedup(), weld());
  if (far) {
    // Only the far copies are simplified: the near mesh stays exactly as it was made.
    for (const m of addFarCopies(doc))
      for (const prim of m.listPrimitives()) simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: FAR_RATIO, error: FAR_ERROR, lockBorder: false });
  }
  finishMaterials(doc);
  await fitTextures(doc, max, webp);
  // A model whose paint the game reads pixel by pixel (the buildings, recoloured for each land in
  // world3d/BuildingScene.tsx) keeps its pictures as they came.
  if (webp && doc.getRoot().listTextures().length) doc.createExtension(EXTTextureWebP).setRequired(true);
  await doc.transform(
    prune(),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  doc.createExtension(EXTMeshoptCompression).setRequired(true);
  return Buffer.from(await io.writeBinary(doc));
}

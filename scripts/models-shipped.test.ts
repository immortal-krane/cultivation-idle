import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every model `npm run art` shipped (src/assets/models) asks only for what the game's loader can read
// (world3d/gltf.ts: three.js's GLTFLoader with the meshopt decoder, nothing else).
//
// The first build of the 3D pass shipped KTX2 textures, whose decoder the live site's security policy
// blocks: every model waited forever and players saw stand-ins (docs/SPEC.md, "The models that never
// arrived"). A model that needs a decoder the game does not wire up fails here, not on the live site.

const READABLE = new Set(['EXT_meshopt_compression', 'EXT_texture_webp', 'KHR_mesh_quantization', 'KHR_texture_transform']);

function glbs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const path = join(dir, f);
    return statSync(path).isDirectory() ? glbs(path) : f.endsWith('.glb') ? [path] : [];
  });
}

/** The JSON chunk of a binary glTF. */
function gltfJson(file: string): { extensionsRequired?: string[]; extensionsUsed?: string[] } {
  const buf = readFileSync(file);
  const length = buf.readUInt32LE(12);
  return JSON.parse(buf.toString('utf8', 20, 20 + length));
}

describe('the shipped 3D models', () => {
  const files = glbs('src/assets/models');

  it.skipIf(!files.length)('need nothing the game’s loader cannot read (no KTX2: its decoder is blocked on the live site)', () => {
    const wrong = files.flatMap((f) => {
      const json = gltfJson(f);
      const needs = (json.extensionsRequired ?? []).filter((e) => !READABLE.has(e) && !e.startsWith('KHR_materials_'));
      const ktx = (json.extensionsUsed ?? []).includes('KHR_texture_basisu') ? ['KHR_texture_basisu'] : [];
      return [...new Set([...needs, ...ktx])].map((e) => `${f}: ${e}`);
    });
    expect(wrong, 'run `npm run art` again: these models need a decoder the game does not have').toEqual([]);
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The texture transcoder the game's models need (world3d/gltf.ts) is three.js's own, copied into
// public/basis/ so it is served beside the game. A three.js upgrade must bring a fresh copy: the
// transcoder and the loader talk to each other and must be the same version.
describe('the Basis transcoder in public/basis', () => {
  it('is the copy that ships with the installed three.js', () => {
    for (const file of ['basis_transcoder.js', 'basis_transcoder.wasm']) {
      const ours = readFileSync(`public/basis/${file}`);
      const theirs = readFileSync(`node_modules/three/examples/jsm/libs/basis/${file}`);
      expect(ours.equals(theirs), `${file}: copy it again from node_modules/three/examples/jsm/libs/basis/`).toBe(true);
    }
  });
});

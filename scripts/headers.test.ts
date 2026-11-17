// The live site's security headers (public/_headers) against what the game actually loads. The
// local servers the other tests run on send none of these headers, so a policy that blocks part of
// the game passes every other test and only shows on the live site. It happened: the 3D models'
// paint is handed to the browser as blob: addresses, the policy refused them, and every model on
// ascendantdao.com was drawn white.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const policy = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy:\s*(.+)/)?.[1] ?? '';
const directive = (name: string) => policy.split(';').map((d) => d.trim().split(/\s+/)).find(([n]) => n === name)?.slice(1) ?? [];

describe('the content security policy', () => {
  it('lets the 3D models’ paint through: GLTFLoader loads it from blob: addresses', () => {
    expect(directive('img-src')).toContain('blob:');
    expect(directive('connect-src')).toContain('blob:');
  });

  it('lets the models’ decoders run: WebAssembly, and the texture transcoder’s worker from a blob: address', () => {
    // The owner's 3D pass (2026-11-17): three.js's meshopt and Basis decoders (world3d/gltf.ts).
    // 'wasm-unsafe-eval' lets WebAssembly compile; it does not let JavaScript eval run.
    expect(directive('script-src')).toContain("'wasm-unsafe-eval'");
    expect(directive('script-src')).not.toContain("'unsafe-eval'");
    expect(directive('worker-src')).toEqual(["'self'", 'blob:']);
  });

  it('still lets no script, frame or object in from anywhere else', () => {
    expect(directive('script-src')).toEqual(["'self'", "'wasm-unsafe-eval'"]);
    expect(directive('frame-src')).toEqual(["'none'"]);
    expect(directive('object-src')).toEqual(["'none'"]);
  });
});

import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { unpacked } from './unpacked';

describe('a packed model shape', () => {
  it('is read as plain numbers, so code sees the paint coordinates the GPU does', () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Int16Array([32767, 0, -32767]), 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array([65535, 32768]), 2, true));
    const u = unpacked(g);
    expect(u.attributes.uv.array).toBeInstanceOf(Float32Array);
    expect(u.attributes.uv.array[0]).toBeCloseTo(1, 3);
    expect(u.attributes.uv.array[1]).toBeCloseTo(0.5, 3);
    // Moved into place, a packed shape is no longer clipped to the packing's bounds.
    u.applyMatrix4(new THREE.Matrix4().makeScale(5, 5, 5));
    expect(u.attributes.position.array[0]).toBeCloseTo(5, 3);
    expect(g.attributes.position.array).toBeInstanceOf(Int16Array);
  });
});

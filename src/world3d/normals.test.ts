import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { mendNormals } from './normals';

describe('corners that face no way', () => {
  it('are turned to face up, and the rest are left as they were', () => {
    const n = new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, NaN, 0, 0, 0, 0, 1]), 3);
    expect(mendNormals(n)).toBe(2);
    expect([n.getX(0), n.getY(0), n.getZ(0)]).toEqual([0, 1, 0]);
    expect([n.getX(1), n.getY(1), n.getZ(1)]).toEqual([1, 0, 0]);
    expect([n.getX(2), n.getY(2), n.getZ(2)]).toEqual([0, 1, 0]);
    expect([n.getX(3), n.getY(3), n.getZ(3)]).toEqual([0, 0, 1]);
  });

  it('mends packed normals too', () => {
    const n = new THREE.BufferAttribute(new Int8Array([0, 0, 0, 127, 0, 0]), 3, true);
    expect(mendNormals(n)).toBe(1);
    expect(n.getY(0)).toBeCloseTo(1);
  });
});

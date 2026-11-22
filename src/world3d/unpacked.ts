import * as THREE from 'three';

/**
 * A copy of a model's shape with every attribute in plain numbers. The art build packs positions and
 * paint coordinates into small integers (meshopt), which the GPU unpacks but code reading the arrays
 * does not: the repaint read them as they were and found every triangle off its paint, and moving
 * packed positions into place clipped them at the packing's bounds.
 */
export function unpacked(source: THREE.BufferGeometry): THREE.BufferGeometry {
  const geometry = source.clone();
  for (const [key, attr] of Object.entries(geometry.attributes)) {
    if (attr.array instanceof Float32Array && !(attr as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) continue;
    const plain = new Float32Array(attr.count * attr.itemSize);
    for (let i = 0; i < attr.count; i++) for (let c = 0; c < attr.itemSize; c++) plain[i * attr.itemSize + c] = attr.getComponent(i, c);
    geometry.setAttribute(key, new THREE.BufferAttribute(plain, attr.itemSize));
  }
  return geometry;
}

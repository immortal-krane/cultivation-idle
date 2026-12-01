import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { koiAt, type Koi } from './koi';
import { NO_INK_LAYER } from './InkPass';

/**
 * The koi (koi.ts), drawn: one instanced mesh for every fish in the place.
 *
 * The water is drawn opaque (its mirror is a picture of the scene), so a fish under it could not be
 * seen at all. Each is drawn instead as its shape seen through the water: flat, a breath above the
 * surface, its colour washed toward the water's by how deep it swims. The body's wave is the
 * graphics card's: it grows toward the tail and runs faster than the fish moves, as a fish swims.
 * Still under Reduced motion.
 */

/** A fish's body and tail, nose along +z, one metre long, flat. */
function fishGeometry(): THREE.BufferGeometry {
  const body = new THREE.SphereGeometry(0.5, 10, 6);
  body.scale(0.26, 0.05, 1);
  body.translate(0, 0, 0.05);
  const tail = new THREE.BufferGeometry();
  // A forked fin behind the body: two triangles from the root out to the tips.
  tail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.38, -0.2, 0, -0.7, 0, 0, -0.55, 0, 0, -0.38, 0, 0, -0.55, 0.2, 0, -0.7], 3));
  tail.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  const b = body.toNonIndexed();
  b.deleteAttribute('uv');
  return mergeGeometries([b, tail])!;
}

export function KoiScene({ koi, waterColour, still, ramp }: { koi: Koi[]; waterColour: string; still: boolean; ramp: THREE.Texture }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const time = useRef({ value: 0 });
  const geometry = useMemo(() => {
    const g = fishGeometry();
    // A per-fish offset for the wave, so the shoal does not beat in time.
    g.setAttribute('aPhase', new THREE.InstancedBufferAttribute(new Float32Array(koi.map((k) => k.phase)), 1));
    return g;
  }, [koi]);
  const material = useMemo(() => {
    // In the scene's own banded light, so a koi dims at dusk with everything else.
    const m = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: ramp, side: THREE.DoubleSide, depthWrite: false });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time.current;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nattribute float aPhase;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
  // The body bends side to side, from nothing at the nose to most at the tail.
  float tailward = clamp((0.35 - position.z) / 1.05, 0.0, 1.0);
  transformed.x += sin(uTime * 7.0 + aPhase * 6.0 - position.z * 6.0) * 0.09 * tailward * tailward;`,
        );
    };
    m.customProgramCacheKey = () => 'koi';
    return m;
  }, [ramp]);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    m.layers.set(NO_INK_LAYER);
    const water = new THREE.Color(waterColour);
    const c = new THREE.Color();
    koi.forEach((k, i) => {
      // Deeper is fainter: more of the water's colour over it.
      c.set(k.colour).lerp(water, Math.min(0.45, 0.1 + k.depth * 0.45));
      m.setColorAt(i, c);
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [koi, waterColour]);

  // Made once and reused every frame, rather than new each frame.
  const scratch = useMemo(() => ({ mat: new THREE.Matrix4(), q: new THREE.Quaternion(), up: new THREE.Vector3(0, 1, 0), p: new THREE.Vector3(), s: new THREE.Vector3() }), []);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m || !koi.length) return;
    const t = still ? 0 : clock.elapsedTime;
    time.current.value = t;
    const { mat, q, up, p, s } = scratch;
    koi.forEach((k, i) => {
      const at = koiAt(k, t);
      q.setFromAxisAngle(up, at.heading);
      // A breath above the surface, the deeper a hair lower, so a deep fish is drawn under a shallow one.
      p.set(at.x, k.surface + 0.03 - at.depth * 0.02, at.z);
      s.setScalar(k.length);
      m.setMatrixAt(i, mat.compose(p, q, s));
    });
    m.instanceMatrix.needsUpdate = true;
  });

  if (!koi.length) return null;
  // Drawn after the water, which it lies on.
  return <instancedMesh ref={mesh} args={[geometry, material, koi.length]} frustumCulled={false} renderOrder={2} />;
}

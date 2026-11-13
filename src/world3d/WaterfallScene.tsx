import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Fall } from './wilds';

/**
 * A waterfall down the mountains at the edge of the region (docs/SPEC.md (M19), M19.7): a ribbon of
 * falling water laid down the rim's face, streaked and running, with spray at its foot. In the
 * wastes it runs with lava, and glows. In the valley where qi runs the wrong way, it runs up.
 *
 * Reduced motion stills it: the water is there, not running.
 */

const WIDTH_TOP = 3.2;
const WIDTH_FOOT = 6.5;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  #include <fog_pars_vertex>
  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec2 flow;
  uniform vec3 deep;
  uniform vec3 foam;
  uniform float opacity;
  varying vec2 vUv;
  #include <fog_pars_fragment>
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    // Streaks running down the fall: columns of noise, sliding with time.
    float col = floor(vUv.x * 18.0);
    float speed = 0.9 + hash(vec2(col, 1.0)) * 0.6;
    float time = flow.x;
    float streak = hash(vec2(col, floor(vUv.y * 40.0 + time * speed * 6.0)));
    // Soft at both sides. The right side is 1 - smoothstep rather than smoothstep(1.0, 0.88): GLSL
    // leaves reversed edges undefined, and some drivers draw them as a hard cut or not at all.
    float edge = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
    vec3 c = mix(deep, foam, smoothstep(0.55, 1.0, streak) * 0.8 + (1.0 - vUv.y) * 0.15);
    gl_FragColor = vec4(c, opacity * edge);
    #include <fog_fragment>
  }
`;

export function WaterfallScene({ fall, still, water }: { fall: Fall; still: boolean; water: string }) {
  const geometry = useMemo(() => {
    const n = fall.path.length;
    const pos = new Float32Array(n * 2 * 3);
    const uv = new Float32Array(n * 2 * 2);
    const index: number[] = [];
    // Across the fall: at right angles to its bearing.
    const ax = Math.cos(fall.bearing);
    const az = -Math.sin(fall.bearing);
    fall.path.forEach((p, i) => {
      const t = i / (n - 1);
      const w = (WIDTH_TOP + (WIDTH_FOOT - WIDTH_TOP) * t) / 2;
      pos.set([p.x - ax * w, p.y, p.z - az * w, p.x + ax * w, p.y, p.z + az * w], i * 6);
      // v runs from the top (1) to the foot (0) by distance along it.
      uv.set([0, 1 - t, 1, 1 - t], i * 4);
      if (i < n - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(index);
    return g;
  }, [fall]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
          // x: how far the water has run (a vector, so it is set rather than reassigned).
          flow: { value: new THREE.Vector2() },
          deep: { value: new THREE.Color(fall.lava ? '#ff5a10' : water) },
          foam: { value: new THREE.Color(fall.lava ? '#ffd27a' : fall.up ? '#e8d8ff' : '#f4fbff') },
          opacity: { value: fall.lava ? 1 : 0.85 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: true,
        // Lava is a light: not tone-mapped, as the lava on the ground is not.
        toneMapped: !fall.lava,
      }),
    [fall, water],
  );
  const foot = fall.path[fall.path.length - 1];
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  useFrame((_, dt) => {
    if (still) return;
    // Downhill, as water goes; in the valley, up.
    const flow = material.uniforms.flow.value as THREE.Vector2;
    flow.setX(flow.x + (fall.up ? -1 : 1) * dt * (fall.lava ? 0.35 : 1));
  });
  return (
    <>
      <mesh geometry={geometry} material={material} renderOrder={2} />
      {/* The pool it falls into, and the spray over it. */}
      <mesh position={[foot.x, foot.y - 0.2, foot.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[WIDTH_FOOT * 0.9, 24]} />
        <meshBasicMaterial color={fall.lava ? '#ff6a1a' : water} transparent opacity={fall.lava ? 1 : 0.8} toneMapped={!fall.lava} />
      </mesh>
      {!fall.lava && (
        <mesh position={[foot.x, foot.y + 1.2, foot.z]}>
          <sphereGeometry args={[WIDTH_FOOT * 0.7, 12, 8]} />
          <meshBasicMaterial color="#f4fbff" transparent opacity={0.16} depthWrite={false} />
        </mesh>
      )}
    </>
  );
}

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { NO_INK_LAYER } from './glow';
import { GRASS_BOX as BOX, GRASS_REACH as REACH, staleTufts, tuftAxis, tuftRecord, type GrassLook } from './grass';
import type { Walker } from './walker';

/**
 * The grass round you (the rules are grass.ts): tufts laid on a grid fixed to the world, in a square
 * that follows the figure, so a tuft that falls off one side comes back on the other, and the grass
 * never swims as you walk. Only the tufts that move to a new spot are worked out again. They lean
 * in the wind (harder in a storm) and shrink away toward the edge of the square, so it has no edge
 * to see. Kept out of the ink: an outline round every blade is noise.
 *
 * Reduced motion holds it still.
 */

/** How many tufts a frame moves to a new spot, at most, while walking. */
const PER_FRAME = 40;

/** One tuft, a metre tall: blades fanned about its root, each a thin triangle, dark at the root. */
function tuft(root: string, tip: string, reeds: boolean): THREE.BufferGeometry {
  const blades = reeds ? 5 : 6;
  const pos: number[] = [];
  const col: number[] = [];
  const a = new THREE.Color(root);
  const b = new THREE.Color(tip);
  for (let i = 0; i < blades; i++) {
    const turn = (i / blades) * Math.PI * 2 + i * 0.7;
    const out = reeds ? 0.05 : 0.12 + (i % 3) * 0.05;
    const tall = (reeds ? 0.85 : 0.6) + ((i * 37) % 10) / 25;
    const w = 0.04;
    const cx = Math.cos(turn);
    const cz = Math.sin(turn);
    // Across the blade, at right angles to the way it leans.
    const px = -cz * w;
    const pz = cx * w;
    const bx = cx * 0.06;
    const bz = cz * 0.06;
    pos.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, cx * out, tall, cz * out);
    col.push(a.r, a.g, a.b, a.r, a.g, a.b, b.r, b.g, b.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // Lit as the ground is, not as a blade edge-on: every normal points up.
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

export function GrassScene({ look, colours, walker, ramp, still, light, wind, allowed }: {
  look: GrassLook;
  colours: { root: string; tip: string };
  walker: Walker;
  ramp: THREE.Texture;
  still: boolean;
  /** The lighter drawing: half as much. */
  light: boolean;
  /** How hard the wind blows: 1 on a usual day. */
  wind: number;
  /** Whether grass grows at a spot (grass.ts, grassAt). */
  allowed: (x: number, z: number) => boolean;
}) {
  const geometry = useMemo(() => tuft(colours.root, colours.tip, !!look.reeds), [colours.root, colours.tip, look.reeds]);
  // A jittered grid, so the tufts are spread evenly but not in rows.
  const cells = Math.max(8, Math.round(BOX * Math.sqrt(look.density * (light ? 0.5 : 1))));
  const seeds = useMemo(() => {
    const step = BOX / cells;
    const out: { x: number; z: number; s: number }[] = [];
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        const h1 = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
        const h2 = Math.sin(i * 269.5 + j * 183.3) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const r2 = h2 - Math.floor(h2);
        out.push({ x: (i + r1) * step, z: (j + r2) * step, s: 0.65 + ((r1 + r2) % 1) * 0.7 });
      }
    }
    return out;
  }, [cells]);
  // Fed every frame, so a ref: the shader reads them, React never does.
  const uniforms = useRef({ uTime: { value: 0 }, uAt: { value: new THREE.Vector2() }, uWind: { value: 1 } });
  const material = useMemo(() => {
    const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, side: THREE.DoubleSide });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms.current);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec2 uAt;\nuniform float uWind;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
  vec2 rootAt = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz;
  // Smaller toward the edge of the square, and gone at it.
  transformed *= 1.0 - smoothstep(${(REACH * 0.6).toFixed(1)}, ${(REACH * 0.95).toFixed(1)}, distance(rootAt, uAt));
  // Gusts rolling across the field, the tips moving most.
  float gust = sin(uTime * 1.3 + rootAt.x * 0.21 + rootAt.y * 0.13) * 0.6 + sin(uTime * 2.9 + rootAt.x * 0.7 - rootAt.y * 0.5) * 0.25;
  float bend = position.y * position.y * uWind;
  transformed.x += (0.10 + gust * 0.12) * bend;
  transformed.z += gust * 0.05 * bend;`,
        );
    };
    m.customProgramCacheKey = () => 'grass';
    return m;
  }, [ramp]);
  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  const mesh = useRef<THREE.InstancedMesh>(null);
  // Where each tuft stands now (grass.ts, tuftRecord): unplaced until it has been placed, and again
  // when where grass grows changes.
  const placedAt = useRef(tuftRecord(0));
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  useEffect(() => {
    const m = mesh.current;
    if (m) m.layers.set(NO_INK_LAYER);
    placedAt.current = tuftRecord(seeds.length);
  }, [seeds, allowed]);
  // The mesh the record is of. A new one is made whenever the tuft or its paint changes (the season's
  // colours, the light), with every tuft at the origin: it starts with nothing placed. Until
  // 2026-11-28 every tuft was placed again on every frame, which hid this.
  const placedOn = useRef<THREE.InstancedMesh | null>(null);
  const clock = useRef(0);
  // Where the next frame's share starts, so every tuft gets its turn.
  const turn = useRef(0);
  useFrame((_, raw) => {
    const m = mesh.current;
    if (!m) return;
    if (placedOn.current !== m) {
      placedOn.current = m;
      m.layers.set(NO_INK_LAYER);
      placedAt.current = tuftRecord(seeds.length);
    }
    clock.current += still ? 0 : Math.min(raw, 0.1);
    const u = uniforms.current;
    u.uTime.value = clock.current;
    u.uWind.value = wind;
    const cx = walker.mover.x;
    const cz = walker.mover.z;
    u.uAt.value.set(cx, cz);
    const at = placedAt.current;
    if (at.length !== seeds.length * 2) return;
    let moved = false;
    // Working out where a tuft may grow and how high the ground is costs: walking, a whole row of
    // them crosses the square's edge at once, and doing the row in one frame made every few frames
    // twice as slow (docs/FRAME_TIME_REPORT.md, 2026-11-20). So a frame does a share of them and
    // leaves the rest for the next: they are at the square's far edge, where the grass has shrunk
    // to nothing, so a frame or two late is never seen. All at once only when most are out of
    // place (arriving, or carried somewhere), when the grass round you is wanted now.
    const stale = staleTufts(at, seeds, cx, cz);
    if (!stale) return;
    let budget = stale > seeds.length / 4 ? stale : PER_FRAME;
    const from = turn.current++ % seeds.length;
    for (let n = 0; n < seeds.length && budget > 0; n++) {
      const i = (from + n) % seeds.length;
      const s = seeds[i];
      const x = tuftAxis(s.x, cx);
      const z = tuftAxis(s.z, cz);
      if (at[i * 2] === x && at[i * 2 + 1] === z) continue;
      budget--;
      at[i * 2] = x;
      at[i * 2 + 1] = z;
      const grows = allowed(x, z);
      const k = grows ? s.s : 0;
      m4.makeScale(k, k * look.height, k).setPosition(x, walker.rough(x, z) - 0.04, z);
      m.setMatrixAt(i, m4);
      moved = true;
    }
    if (moved) m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh key={seeds.length} ref={mesh} args={[geometry, material, seeds.length]} frustumCulled={false} />;
}

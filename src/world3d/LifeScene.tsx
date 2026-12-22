import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { NO_INK_LAYER, SHINING } from './glow';
import { LIFE_LOOK, type LifeKind } from './life';

/**
 * The small life of a place, drawn (the rules are life.ts): a box of it round the camera, as the
 * weather is, so it is everywhere you look without being everywhere in the region. Fireflies wander
 * low and blink; embers rise and flicker; ghost lights wander over open water; pollen drifts; butterflies flutter about in loops; blossom
 * and leaves come spinning down. Kept out of the ink; fireflies, embers and pollen shine.
 *
 * Reduced motion holds it all still (it is still there to see).
 */

const BOX = 38;
const HALF = BOX / 2;

function softDot(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

/** Wrapped round the camera, so the box always surrounds it. */
function around(v: number, centre: number): number {
  return centre - HALF + ((((v - centre + HALF) % BOX) + BOX) % BOX);
}

interface Mote {
  x: number;
  z: number;
  h: number;
  phase: number;
  speed: number;
  colour: THREE.Color;
}

function motes(kind: LifeKind, count: number): Mote[] {
  const look = LIFE_LOOK[kind];
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * BOX,
    z: Math.random() * BOX,
    h: Math.random(),
    phase: Math.random() * Math.PI * 2,
    speed: 0.7 + Math.random() * 0.6,
    colour: new THREE.Color(look.colours[i % look.colours.length]),
  }));
}

/** Fireflies, pollen and embers: soft dots, each its own brightness. */
function Dots({ kind, count, still, ground, water }: { kind: LifeKind; count: number; still: boolean; ground: (x: number, z: number) => number; water?: number }) {
  const { camera } = useThree();
  const look = LIFE_LOOK[kind];
  const dot = useMemo(() => softDot(), []);
  const list = useMemo(() => motes(kind, count), [kind, count]);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  useEffect(() => () => {
    geometry.dispose();
    dot.dispose();
  }, [geometry, dot]);
  const clock = useRef(0);
  useFrame((_, raw) => {
    clock.current += still ? 0 : Math.min(raw, 0.1);
    const t = clock.current;
    const pos = geometry.getAttribute('position') as THREE.BufferAttribute;
    const col = geometry.getAttribute('color') as THREE.BufferAttribute;
    const p = pos.array as Float32Array;
    const c = col.array as Float32Array;
    list.forEach((m, i) => {
      let x = around(m.x, camera.position.x);
      let z = around(m.z, camera.position.z);
      let y: number;
      let bright = 1;
      if (kind === 'fireflies') {
        x += Math.sin(t * 0.35 * m.speed + m.phase) * 1.6;
        z += Math.cos(t * 0.28 * m.speed + m.phase * 1.7) * 1.6;
        y = ground(x, z) + 0.5 + m.h * 2.6 + Math.sin(t * 0.8 + m.phase) * 0.35;
        // A slow pulse, dark between: each its own rhythm.
        bright = Math.max(0, Math.sin(t * 1.3 * m.speed + m.phase)) ** 2;
      } else if (kind === 'ghostlights') {
        // Wandering slowly a little over the water, and gone wherever the land rises out of it.
        x += Math.sin(t * 0.09 * m.speed + m.phase) * 4;
        z += Math.cos(t * 0.07 * m.speed + m.phase * 1.3) * 4;
        const level = water ?? ground(x, z);
        y = level + 0.6 + m.h * 1.6 + Math.sin(t * 0.5 + m.phase) * 0.3;
        bright = water !== undefined && ground(x, z) < water - 0.1 ? 0.6 + 0.4 * Math.sin(t * 0.7 * m.speed + m.phase) ** 2 : 0;
      } else if (kind === 'embers') {
        // Rising from the ground and fading as they go, then again from the bottom.
        const rise = (m.h + t * 0.12 * m.speed) % 1;
        x += Math.sin(t * 1.4 + m.phase) * 0.4 * rise;
        y = ground(x, z) + rise * 9;
        bright = (1 - rise) * (0.6 + 0.4 * Math.sin(t * 9 + m.phase));
      } else {
        x += Math.sin(t * 0.15 * m.speed + m.phase) * 3;
        z += Math.cos(t * 0.12 * m.speed + m.phase) * 3;
        y = ground(x, z) + 0.4 + m.h * 5 + Math.sin(t * 0.3 + m.phase) * 0.5;
        bright = 0.55;
      }
      p.set([x, y, z], i * 3);
      c.set([m.colour.r * bright, m.colour.g * bright, m.colour.b * bright], i * 3);
    });
    pos.needsUpdate = true;
    col.needsUpdate = true;
  });
  return (
    <points geometry={geometry} frustumCulled={false} layers={look.glow ? SHINING : undefined}>
      <pointsMaterial size={look.size * 3} map={dot} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation toneMapped={false} />
    </points>
  );
}

/** One wing's outline, out from the body and round: the broad fore wing, then the small hind one. */
const WING = [
  [0, 0.1], [0.3, 0.46], [0.66, 0.66], [0.94, 0.62], [1, 0.42], [0.86, 0.14], [0.62, 0], [0.7, -0.2], [0.62, -0.46], [0.4, -0.56], [0.18, -0.4], [0, -0.1],
] as const;

/**
 * A butterfly's two wings, hinged on the line of its body (local z). Rounded, with a dark rim, and
 * darker again at the body: two bare triangles of one flat colour each, as they were, read as scraps
 * of paper lying on the grass.
 */
function wings(size: number): THREE.BufferGeometry {
  const at: number[] = [];
  const shade: number[] = [];
  const middle = [0.5, 0.12];
  for (const side of [1, -1]) {
    WING.forEach((p, i) => {
      const q = WING[(i + 1) % WING.length];
      for (const [x, z] of [middle, p, q]) {
        at.push(x * size * side, 0, z * size);
        const k = x === middle[0] && z === middle[1] ? 1 : x === 0 ? 0.03 : 0.1;
        shade.push(k, k, k);
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  return g;
}

/** Things with a shape: butterflies flapping in loops, and blossom and leaves spinning down. */
function Fliers({ kind, count, still, ground }: { kind: LifeKind; count: number; still: boolean; ground: (x: number, z: number) => number; water?: number }) {
  const { camera } = useThree();
  const look = LIFE_LOOK[kind];
  const list = useMemo(() => motes(kind, count), [kind, count]);
  const geometry = useMemo(() => (kind === 'butterflies' ? wings(look.size) : new THREE.PlaneGeometry(look.size, look.size * 0.6)), [kind, look.size]);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: kind === 'butterflies', transparent: true, opacity: 0.95, depthWrite: false, forceSinglePass: true }), [kind]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    list.forEach((f, i) => m.setColorAt(i, f.colour));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.layers.set(NO_INK_LAYER);
  }, [list]);
  const clock = useRef(0);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, raw) => {
    clock.current += still ? 0 : Math.min(raw, 0.1);
    const t = clock.current;
    const m = mesh.current;
    if (!m) return;
    list.forEach((f, i) => {
      let x = around(f.x, camera.position.x);
      let z = around(f.z, camera.position.z);
      if (kind === 'butterflies') {
        // Lazy loops a few metres across, bobbing, the wings beating.
        const a = t * 0.5 * f.speed + f.phase;
        x += Math.sin(a) * 2.2;
        z += Math.sin(a * 0.7) * 2.2;
        const y = ground(x, z) + 0.7 + f.h * 1.4 + Math.sin(t * 2.3 + f.phase) * 0.25;
        o.position.set(x, y, z);
        o.rotation.set(0, Math.atan2(Math.cos(a), Math.cos(a * 0.7) * 0.7), 0);
        o.scale.set(0.15 + Math.abs(Math.cos(t * 13 * f.speed + f.phase)), 1, 1);
      } else {
        // Coming down slowly from the top of the box, swaying and turning over as it goes.
        const fall = (f.h + t * 0.05 * f.speed) % 1;
        x += Math.sin(t * 0.9 + f.phase) * 0.8;
        // From a little over head height, so most of it falls where you can see it.
        const y = ground(x, z) + (1 - fall) * 6;
        o.position.set(x, y, z);
        o.rotation.set(t * 1.7 * f.speed + f.phase, t * 1.1 + f.phase, t * 0.6);
        o.scale.setScalar(1);
      }
      // One passing right by the lens would fill the screen: those near it shrink away to nothing.
      const near = o.position.distanceTo(camera.position);
      if (near < 4) o.scale.multiplyScalar(Math.max(0, (near - 2) / 2));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />;
}

/**
 * Mist lying on open water, thickest between dusk and dawn: soft patches on the water nearest you,
 * drifting a little.
 */
function WaterMist({ water, level, strength, colour, still }: { water: { x: number; z: number }[]; level: number; strength: number; colour: string; still: boolean }) {
  const { camera } = useThree();
  const dot = useMemo(() => softDot(), []);
  const group = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const PATCHES = 18;
  useEffect(() => () => dot.dispose(), [dot]);
  useFrame((_, raw) => {
    clock.current += still ? 0 : Math.min(raw, 0.1) * 0.05;
    const g = group.current;
    if (!g) return;
    // The water points nearest you, a few times a second is plenty, but each frame is cheap enough.
    const cx = camera.position.x;
    const cz = camera.position.z;
    const near = water
      .map((w) => ({ w, d: (w.x - cx) ** 2 + (w.z - cz) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, PATCHES);
    g.children.forEach((c, i) => {
      const n = near[i];
      c.visible = !!n && n.d < 90 * 90;
      if (!n) return;
      const a = clock.current + i;
      c.position.set(n.w.x + Math.sin(a) * 2, level + 0.7, n.w.z + Math.cos(a * 0.8) * 2);
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: PATCHES }, (_, i) => (
        <sprite key={i} scale={[16, 3.5, 1]} layers={NO_INK_LAYER}>
          <spriteMaterial map={dot} color={colour} transparent opacity={0.22 * strength} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

export function LifeScene({ life, still, light, ground, water, mist }: {
  life: { kind: LifeKind; strength: number }[];
  still: boolean;
  /** The lighter drawing: half as much of everything. */
  light: boolean;
  ground: (x: number, z: number) => number;
  /** Open water (walkSound.ts, waterPoints) and how thick the mist on it is now. */
  water?: { points: { x: number; z: number }[]; level: number; colour: string };
  mist?: number;
}) {
  return (
    <>
      {water && water.points.length > 0 && (mist ?? 0) > 0.05 && !light && (
        <WaterMist water={water.points} level={water.level} strength={mist!} colour={water.colour} still={still} />
      )}
      {life.map(({ kind, strength }) => {
        // In tenths, so dusk thickening the fireflies rebuilds them a few times, not every frame.
        const count = Math.max(1, Math.round(LIFE_LOOK[kind].count * (Math.round(strength * 10) / 10) * (light ? 0.5 : 1)));
        const Draw = kind === 'butterflies' || kind === 'petals' || kind === 'leaves' ? Fliers : Dots;
        return <Draw key={`${kind}:${count}`} kind={kind} count={count} still={still} ground={ground} water={water?.level} />;
      })}
    </>
  );
}

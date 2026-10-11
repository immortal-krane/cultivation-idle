import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { playSfx } from '../audio/engine';
import { mayFlash } from '../ui/tribulationTiming';
import { NO_INK_LAYER } from './InkPass';
import { SHINING } from './glow';
import { ARRAY_RADIUS } from '../engine/systems/tribulation';
import { newStormClock, tickStorm, warnFor } from './storm';
import type { Walker } from './walker';

/**
 * Heaven's lightning over you in the walk (Roadmap stage 2; the rules are storm.ts): each bolt's mark
 * glows on the ground, following you and then settling, filling in as the strike comes; then the bolt
 * itself, from the clouds to the mark, with thunder.
 *
 * The flash of light that comes with a bolt is held to twice a second at most (WCAG 2.3.1, as in the
 * idle tribulation's scene), and with reduced motion or effects off there is no flash at all: the mark
 * and the counter tell the whole story.
 */

const MARK = '#c4a6ff';
/** The warding array's light: the jade of a formation, not the violet of the bolt's mark. */
const ARRAY_LIGHT = '#8fe3c4';
const BOLT = '#f2ecff';
/** How long a bolt stays drawn: long enough to be seen at a few frames a second. */
const BOLT_SEC = 0.35;

export function StormScene({ walker, firstBolt, total, flashes, array, raised, onStrike }: {
  walker: Walker;
  /** Your Tribulation Warding Array, if planted: a ring of flags on the ground. */
  array: { x: number; z: number } | null;
  /** A treasure held up for the next bolt: a light above your head. */
  raised: boolean;
  /** The storm's next bolt when the scene opened (a storm can be walked back into, mid-way). */
  firstBolt: number;
  total: number;
  /** Whether light may flash with each bolt (effects on, motion not reduced). */
  flashes: boolean;
  onStrike: (graze: boolean, i: number) => void;
}) {
  const clock = useRef(newStormClock(firstBolt));
  const ring = useRef<THREE.Mesh>(null);
  const fill = useRef<THREE.Mesh>(null);
  const bolt = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const boltAge = useRef(99);
  const lastFlash = useRef(0);
  const orb = useRef<THREE.Mesh>(null);
  // Where the mark stood last frame: the bolt lands there (tickStorm clears the mark as it strikes).
  const lastMark = useRef<{ x: number; z: number } | null>(null);
  const ringGeometry = useMemo(() => new THREE.RingGeometry(0.88, 1, 48).rotateX(-Math.PI / 2), []);
  const discGeometry = useMemo(() => new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), []);
  // A jagged bolt, its segments as thin boxes: WebGL draws lines a single pixel wide.
  const segments = useMemo(() => jagged(7), []);

  useFrame((_, raw) => {
    // As the walker does: a slow frame is still the time that passed (a quarter second at most), or
    // on a slow machine the storm crawls while the figure keeps its pace.
    const dt = Math.min(raw, 0.25);
    const me = walker.mover;
    const hit = tickStorm(clock.current, dt, { x: me.x, z: me.z, vx: me.vx, vz: me.vz }, total);
    const m = clock.current.mark;
    const r = ring.current;
    const f = fill.current;
    if (r && f) {
      r.visible = f.visible = !!m;
      if (m) {
        // A little above the ground, so a slope does not cut through the ring.
        const y = walker.rough(m.x, m.z) + 0.18;
        r.position.set(m.x, y, m.z);
        f.position.set(m.x, y + 0.01, m.z);
        r.scale.setScalar(m.r);
        // The disc fills from the middle as the strike comes.
        const done = 1 - Math.max(0, m.left) / warnFor(m.i);
        f.scale.setScalar(m.r * Math.max(0.05, done));
        (f.material as THREE.MeshBasicMaterial).opacity = 0.18 + 0.35 * done;
        (r.material as THREE.MeshBasicMaterial).opacity = m.settled ? 0.95 : 0.6;
      }
    }
    if (hit.struck) {
      const landed = lastMark.current ?? { x: me.x, z: me.z };
      const b = bolt.current;
      if (b) {
        b.position.set(landed.x, walker.rough(landed.x, landed.z), landed.z);
        b.rotation.y = Math.random() * Math.PI * 2;
      }
      boltAge.current = 0;
      playSfx('thunder');
      const now = performance.now();
      if (flashes && light.current && mayFlash(now, lastFlash.current)) {
        lastFlash.current = now;
        light.current.position.set(landed.x, walker.rough(landed.x, landed.z) + 6, landed.z);
        light.current.intensity = 60;
      }
      onStrike(hit.graze, hit.i);
    }
    lastMark.current = m ? { x: m.x, z: m.z } : lastMark.current;
    // The treasure held up: a light above the head, bobbing.
    const o = orb.current;
    if (o) {
      o.visible = raised;
      if (raised) o.position.set(me.x, me.y + 2.9 + Math.sin(performance.now() / 300) * 0.08, me.z);
    }
    boltAge.current += dt;
    if (bolt.current) bolt.current.visible = boltAge.current < BOLT_SEC;
    if (light.current) light.current.intensity *= Math.max(0, 1 - dt * 8);
  });

  return (
    <>
      <mesh ref={ring} geometry={ringGeometry} visible={false} layers={SHINING} renderOrder={2}>
        <meshBasicMaterial color={MARK} transparent opacity={0.6} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={fill} geometry={discGeometry} visible={false} layers={NO_INK_LAYER} renderOrder={1}>
        <meshBasicMaterial color={MARK} transparent opacity={0.2} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={bolt} visible={false}>
        {segments.map((s, k) => (
          <mesh key={k} position={s.mid} quaternion={s.turn} layers={SHINING}>
            <boxGeometry args={[s.width, s.length, s.width]} />
            <meshBasicMaterial color={BOLT} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <pointLight ref={light} color="#cbb8ff" intensity={0} distance={40} decay={1.5} />
      {array && <ArrayRing at={array} walker={walker} />}
      <mesh ref={orb} visible={false} layers={SHINING}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshBasicMaterial color="#fff2b0" toneMapped={false} />
      </mesh>
    </>
  );
}

/** The pieces of a bolt from 40 m up down to the ground, zigzagging, with one fork. */
function jagged(steps: number) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const wobble = i === 0 || i === steps ? 0 : 1.6;
    pts.push(new THREE.Vector3(Math.sin(i * 2.3) * wobble, 40 * (1 - t), Math.cos(i * 1.7) * wobble));
  }
  const pieces: { mid: THREE.Vector3; length: number; width: number; turn: THREE.Quaternion }[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const add = (a: THREE.Vector3, b: THREE.Vector3, width: number) => {
    const d = b.clone().sub(a);
    pieces.push({ mid: a.clone().add(b).multiplyScalar(0.5), length: d.length(), width, turn: new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()) });
  };
  for (let i = 0; i < steps; i++) add(pts[i], pts[i + 1], 0.22);
  // A fork from the third bend.
  const fork = pts[3].clone().add(new THREE.Vector3(3, -6, 1.5));
  add(pts[3], fork, 0.12);
  return pieces;
}

/** The Tribulation Warding Array planted on the ground: a ring of light and eight flags around it. */
function ArrayRing({ at, walker }: { at: { x: number; z: number }; walker: Walker }) {
  const ring = useMemo(() => new THREE.RingGeometry(ARRAY_RADIUS - 0.18, ARRAY_RADIUS, 64).rotateX(-Math.PI / 2), []);
  const y = walker.rough(at.x, at.z) + 0.2;
  const flags = useMemo(
    () =>
      Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2;
        const x = at.x + Math.sin(a) * ARRAY_RADIUS;
        const z = at.z + Math.cos(a) * ARRAY_RADIUS;
        return { x, z, y: walker.rough(x, z) };
      }),
    [at, walker],
  );
  return (
    <>
      <mesh geometry={ring} position={[at.x, y, at.z]} layers={SHINING}>
        <meshBasicMaterial color={ARRAY_LIGHT} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>
      {flags.map((f, k) => (
        <group key={k} position={[f.x, f.y, f.z]}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 1.8, 6]} />
            <meshBasicMaterial color="#5a4630" />
          </mesh>
          <mesh position={[0.22, 1.55, 0]} layers={SHINING}>
            <boxGeometry args={[0.42, 0.3, 0.02]} />
            <meshBasicMaterial color={ARRAY_LIGHT} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

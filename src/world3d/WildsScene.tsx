import { useFrame } from '@react-three/fiber';
import { SHINING_SOLID } from './glow';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { SecretKind } from '../data/explore';
import { bodyMaterial, glowMaterial, inkMaterial, Kit } from './kit';
import type { Site } from './site';
import type { Walker } from './walker';
import { spotTint } from './finds';
import type { GatherSpot } from './wilds';

/**
 * What is out in the wilds to be found (docs/SPEC.md (M19), M19.5), drawn: gathering spots, which
 * look different picked and grown back, and secrets.
 *
 * A spot ready to pick has a mote of qi above it in its own colour, seen from a long way off, so a
 * field is worth crossing to reach. A secret has one too, but faint and small, and only when you are
 * near: it is found by looking, not by walking to a marker.
 */

/** Seen from this far off: a ready spot's mote, and a secret's. */
const SPOT_SEEN = 70;
const SECRET_SEEN = 14;

/** A spot's look, ready or picked. */
function spotGeometry(s: GatherSpot, ready: boolean): THREE.BufferGeometry {
  const k = new Kit();
  const tint = spotTint(s.actionId);
  if (s.kind === 'herb') {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      k.add(new THREE.ConeGeometry(0.12, 0.8, 4).rotateZ(0.5), '#3f7a3a', Kit.at(Math.sin(a) * 0.35, 0.35, Math.cos(a) * 0.35, a));
    }
    if (ready) for (let i = 0; i < 5; i++) k.add(new THREE.SphereGeometry(0.14, 7, 5), tint, Kit.at(Math.sin(i * 2.5) * 0.4, 0.75 + (i % 2) * 0.15, Math.cos(i * 2.5) * 0.4));
  } else if (s.kind === 'ore') {
    k.add(new THREE.DodecahedronGeometry(0.9), '#6a6660', Kit.at(0, 0.45, 0));
    k.add(new THREE.DodecahedronGeometry(0.6), '#7a766e', Kit.at(0.9, 0.3, 0.3, 1));
    k.add(new THREE.DodecahedronGeometry(0.5), '#5e5a54', Kit.at(-0.8, 0.25, -0.4, 2));
    if (ready) {
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7;
        k.add(new THREE.CylinderGeometry(0, 0.16, 0.8, 5).rotateZ(0.4 * Math.sin(a)), tint, Kit.at(Math.sin(a) * 0.55, 1, Math.cos(a) * 0.55));
      }
    }
  } else if (ready) {
    // A spirit tree: slender, pale, its crown in its wood's colour.
    k.cylinder(0.18, 0.3, 3.4, '#cdbfa8', 0, 1.7, 0, 7);
    k.add(new THREE.IcosahedronGeometry(1.4, 0), tint, Kit.at(0, 4, 0));
    k.add(new THREE.IcosahedronGeometry(1, 0), tint, Kit.at(0.8, 3.4, 0.3));
  } else {
    // Cut: a stump, its top pale where the axe went through.
    k.cylinder(0.3, 0.34, 0.6, '#8a7a64', 0, 0.3, 0, 7);
    k.cylinder(0.3, 0.3, 0.04, '#e0d4bc', 0, 0.62, 0, 7);
  }
  return k.build();
}

/** A secret: what it is hidden in. */
function secretGeometry(kind: SecretKind): THREE.BufferGeometry {
  const k = new Kit();
  switch (kind) {
    case 'cairn':
      for (let i = 0; i < 5; i++) k.add(new THREE.SphereGeometry(0.5 - i * 0.07, 7, 5).scale(1.2, 0.55, 1), '#8a857a', Kit.at(0.05 * i, 0.2 + i * 0.42, 0, i));
      break;
    case 'urn':
      k.cylinder(0.35, 0.28, 0.7, '#6a4a34', 0, 0.2, 0, 10);
      k.cylinder(0.2, 0.3, 0.2, '#5a3e2c', 0, 0.62, 0, 10);
      k.cylinder(0.24, 0.24, 0.06, '#c8a860', 0, 0.74, 0, 10);
      break;
    case 'chest':
      k.box(1, 0.55, 0.65, '#6a1e1a', 0, 0.28, 0, 0.3);
      k.box(1.04, 0.08, 0.69, '#c8a04a', 0, 0.4, 0, 0.3);
      break;
    case 'bones':
      k.add(new THREE.SphereGeometry(0.22, 8, 6), '#e0d8c4', Kit.at(0, 0.18, 0));
      for (let i = 0; i < 4; i++) k.add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 5).rotateZ(Math.PI / 2), '#d8cfb8', Kit.at(0.5, 0.06, -0.3 + i * 0.2, 0.3 * i));
      break;
    case 'hollow':
      k.cylinder(0.55, 0.65, 1, '#5a4a3a', 0, 0.5, 0, 9);
      k.cylinder(0.3, 0.3, 0.05, '#120e0a', 0, 1.01, 0, 9);
      break;
  }
  return k.build();
}

const MOTE = new THREE.SphereGeometry(1, 10, 8);

export function WildsScene({ site, walker, ramp, ready, found, still }: {
  site: Site;
  walker: Walker;
  ramp: THREE.Texture;
  /** For each spot, whether it can be picked now. */
  ready: boolean[];
  /** Secrets already found. */
  found: Set<string>;
  still: boolean;
}) {
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.03), glow: glowMaterial() }), [ramp]);
  const spots = useMemo(() => site.spots.map((s) => ({ s, y: walker.ground.height(s.x, s.z), ready: spotGeometry(s, true), picked: spotGeometry(s, false) })), [site, walker]);
  const secrets = useMemo(() => site.secrets.map((s) => ({ s, y: walker.ground.height(s.x, s.z), geo: secretGeometry(s.kind) })), [site, walker]);
  useEffect(
    () => () => {
      for (const x of spots) {
        x.ready.dispose();
        x.picked.dispose();
      }
      for (const x of secrets) x.geo.dispose();
      materials.body.dispose();
      materials.ink.dispose();
      materials.glow.dispose();
    },
    [spots, secrets, materials],
  );
  const spotMotes = useRef<(THREE.Mesh | null)[]>([]);
  const secretMotes = useRef<(THREE.Mesh | null)[]>([]);
  const clock = useRef(0);

  // The motes: bobbing gently, and seen only from as far off as each is meant to be.
  useFrame((_, dt) => {
    clock.current += still ? 0 : dt;
    const t = clock.current;
    const me = walker.mover;
    spots.forEach((x, i) => {
      const m = spotMotes.current[i];
      if (!m) return;
      m.visible = ready[i] && Math.hypot(me.x - x.s.x, me.z - x.s.z) < SPOT_SEEN;
      m.position.y = x.y + (x.s.kind === 'tree' ? 5.8 : 2) + Math.sin(t * 2 + i) * 0.15;
    });
    secrets.forEach((x, i) => {
      const m = secretMotes.current[i];
      if (!m) return;
      const d = Math.hypot(me.x - x.s.x, me.z - x.s.z);
      m.visible = !found.has(x.s.id) && d < SECRET_SEEN;
      m.position.y = x.y + 1.3 + Math.sin(t * 3 + i) * 0.1;
      m.scale.setScalar(0.1 + 0.03 * Math.sin(t * 4 + i));
    });
  });

  return (
    <>
      {spots.map((x, i) => (
        <group key={`spot${x.s.i}`}>
          <group position={[x.s.x, x.y, x.s.z]}>
            <mesh geometry={ready[i] ? x.ready : x.picked} material={materials.body} />
            <mesh geometry={ready[i] ? x.ready : x.picked} material={materials.ink} />
          </group>
          <mesh ref={(el) => { spotMotes.current[i] = el; }} geometry={MOTE} position={[x.s.x, x.y + 2, x.s.z]} scale={0.18} layers={SHINING_SOLID}>
            <meshBasicMaterial color={spotTint(x.s.actionId)} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {secrets.map((x, i) => (
        <group key={x.s.id}>
          <group position={[x.s.x, x.y, x.s.z]}>
            <mesh geometry={x.geo} material={materials.body} />
            <mesh geometry={x.geo} material={materials.ink} />
          </group>
          <mesh ref={(el) => { secretMotes.current[i] = el; }} geometry={MOTE} position={[x.s.x, x.y + 1.3, x.s.z]} scale={0.1} visible={false} layers={SHINING_SOLID}>
            <meshBasicMaterial color="#fff2c0" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

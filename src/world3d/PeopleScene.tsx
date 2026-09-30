import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { angleDelta } from './controller';
import { figureParts } from './figures';
import { bodyMaterial, inkMaterial } from './kit';
import type { Npc } from './people';
import type { Site } from './site';
import { SiteScene } from './SiteScene';
import type { Walker } from './walker';

/**
 * The people of a region, drawn and moving (docs/SPEC.md (M19), M19.4).
 *
 * Walkers go up and down their lane and pause at each end; anybody you walk up to stops what they
 * are doing and turns to face you, which is how you can tell who you are about to talk to;
 * disciples drill their forms. Every frame this tells the walker where everybody is (so you walk
 * round people, not through them) and tells the heads-up display who is near enough to talk to.
 */

/** Near enough to talk to. */
export const TALK_REACH = 2.4;
const WALK_SPEED = 1.3;

interface Live {
  x: number;
  z: number;
  facing: number;
  /** The route point being walked to. */
  leg: number;
  pause: number;
  phase: number;
}

export function PeopleScene({ site, npcs, props, walker, still, ramp, onNear }: { site: Site; npcs: Npc[]; props: Site['pieces']; walker: Walker; still: boolean; ramp: THREE.Texture; onNear: (npc: Npc | null) => void }) {
  const live = useRef<Live[]>(npcs.map((n, i) => ({ x: n.x, z: n.z, facing: n.facing, leg: 1, pause: (i % 3) * 1.3, phase: i * 1.7 })));
  const groups = useRef<(THREE.Group | null)[]>([]);
  const armsL = useRef<(THREE.Group | null)[]>([]);
  const armsR = useRef<(THREE.Group | null)[]>([]);
  const nearRef = useRef<Npc | null>(null);
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.03) }), [ramp]);
  const parts = useMemo(() => npcs.map((n) => figureParts(n.look)), [npcs]);
  const propSite = useMemo(() => ({ ...site, pieces: props }), [site, props]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    const me = walker.mover;
    let near: Npc | null = null;
    let nearest = TALK_REACH;
    const crowd: { x: number; z: number }[] = [];
    npcs.forEach((n, i) => {
      const p = live.current[i];
      const toMe = Math.hypot(me.x - p.x, me.z - p.z);
      const attending = toMe < 3.2;
      let moving = false;
      if (n.route && !attending) {
        if (p.pause > 0) p.pause -= dt;
        else {
          const goal = n.route[p.leg];
          const dx = goal.x - p.x;
          const dz = goal.z - p.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.1) {
            p.leg = (p.leg + 1) % n.route.length;
            p.pause = 2 + ((i * 7) % 3);
          } else {
            const stepLen = Math.min(d, WALK_SPEED * dt);
            p.x += (dx / d) * stepLen;
            p.z += (dz / d) * stepLen;
            p.facing += angleDelta(p.facing, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
            moving = true;
          }
        }
      }
      // Whoever you walk up to turns to face you.
      if (attending) p.facing += angleDelta(p.facing, Math.atan2(me.x - p.x, me.z - p.z)) * Math.min(1, dt * 5);
      else if (!n.route) p.facing += angleDelta(p.facing, n.facing) * Math.min(1, dt * 2);
      p.phase += dt * (moving ? WALK_SPEED * 2.2 : 1);

      const g = groups.current[i];
      if (g) {
        const y = walker.ground.height(p.x, p.z);
        g.position.set(p.x, y + (still || !moving ? 0 : Math.abs(Math.sin(p.phase)) * 0.05), p.z);
        g.rotation.y = p.facing;
        g.scale.setScalar(n.look.height ?? 1);
      }
      // Arms: swinging as they walk, drilling a disciple's form, or at rest.
      let swing = 0;
      if (!still) {
        if (moving) swing = Math.sin(p.phase) * 0.55;
        else if (n.drilling && !attending) swing = Math.max(0, Math.sin(p.phase * 1.8)) * -1.6;
      }
      const l = armsL.current[i];
      const r = armsR.current[i];
      if (l) l.rotation.x = n.drilling && !moving ? swing * 0.4 : swing;
      if (r) r.rotation.x = n.drilling && !moving ? swing : -swing;

      crowd.push({ x: p.x, z: p.z });
      if (toMe < nearest) {
        nearest = toMe;
        near = n;
      }
    });
    walker.setCrowd(crowd);
    if (near !== nearRef.current) {
      nearRef.current = near;
      onNear(near);
    }
  });

  return (
    <>
      {props.length > 0 && <SiteScene site={propSite} ramp={ramp} />}
      {npcs.map((n, i) => (
        <group key={n.id} ref={(el) => { groups.current[i] = el; }} position={[n.x, 0, n.z]}>
          <mesh geometry={parts[i].body} material={materials.body} />
          <mesh geometry={parts[i].body} material={materials.ink} />
          <group ref={(el) => { armsL.current[i] = el; }} position={[-0.36, 1.74, 0]} rotation={[0, 0, 0.12]}>
            <mesh geometry={parts[i].arm} material={materials.body} />
            <mesh geometry={parts[i].arm} material={materials.ink} />
          </group>
          <group ref={(el) => { armsR.current[i] = el; }} position={[0.36, 1.74, 0]} rotation={[0, 0, -0.12]}>
            <mesh geometry={parts[i].arm} material={materials.body} />
            <mesh geometry={parts[i].arm} material={materials.ink} />
          </group>
        </group>
      ))}
    </>
  );
}

import { useFrame } from '@react-three/fiber';
import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { angleDelta } from './controller';
import { figureParts } from './figures';
import { bodyMaterial, inkMaterial } from './kit';
import { playFor, useRiggedModel } from './riggedModel';
import { DAY_REAL_SEC } from '../data/time';
import { drillsAt, presentAt, type Npc } from './people';
import { castModelFor, townsfolkModelFor } from './playerModel';
import type { Site } from './site';
import { SiteScene } from './SiteScene';
import type { Walker } from './walker';

/**
 * The people of a region, drawn and moving (docs/SPEC.md (M19), M19.4).
 *
 * Walkers go up and down their lane and pause at each end; anybody you walk up to stops what they
 * are doing and turns to face you, which is how you can tell who you are about to talk to;
 * disciples drill their forms. The town keeps the game's day (people.ts gives each their hours):
 * busiest at noon, quiet at night, and nobody comes or goes while you are near enough to see it. Every frame this tells the walker where everybody is (so you walk
 * round people, not through them) and tells the heads-up display who is near enough to talk to.
 *
 * Anybody with a 3D model (the cast's art/models/cast/<id>.glb, everyone else's
 * art/models/townsfolk/<model>.glb) is drawn from it, standing and walking as the drawn figure
 * would; until it arrives, or if it will not load, the drawn figure.
 */

/** Near enough to talk to. */
export const TALK_REACH = 2.4;
/** Somebody comes out or goes home only while you are at least this far away, so nobody vanishes before your eyes. */
export const OUT_OF_SIGHT = 22;
const WALK_SPEED = 1.3;

interface Live {
  x: number;
  z: number;
  facing: number;
  /** The route point being walked to. */
  leg: number;
  pause: number;
  phase: number;
  /** Walking this frame, for a model's clips. */
  moving: boolean;
}

export function PeopleScene({ site, npcs, props, walker, still, ramp, worldSec, onNear }: { site: Site; npcs: Npc[]; props: Site['pieces']; walker: Walker; still: boolean; ramp: THREE.Texture; worldSec: () => number; onNear: (npc: Npc | null) => void }) {
  const live = useRef<Live[]>(npcs.map((n, i) => ({ x: n.x, z: n.z, facing: n.facing, leg: 1, pause: (i % 3) * 1.3, phase: i * 1.7, moving: false })));
  // The cast whose models have arrived (drawn from them), and whose will not (drawn as figures).
  const [modelled, setModelled] = useState<ReadonlyMap<string, boolean>>(new Map());
  const settle = useCallback((id: string, ok: boolean) => setModelled((had) => (had.get(id) === ok ? had : new Map(had).set(id, ok))), []);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const armsL = useRef<(THREE.Group | null)[]>([]);
  const armsR = useRef<(THREE.Group | null)[]>([]);
  const nearRef = useRef<Npc | null>(null);
  // Who is about. Decided outright on the first frame; after that a change waits until you are out of sight.
  const about = useRef<boolean[] | null>(null);
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.03) }), [ramp]);
  const parts = useMemo(() => npcs.map((n) => figureParts(n.look)), [npcs]);
  const propSite = useMemo(() => ({ ...site, pieces: props }), [site, props]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    const me = walker.mover;
    let near: Npc | null = null;
    let nearest = TALK_REACH;
    const crowd: { x: number; z: number }[] = [];
    const hour = (((worldSec() / DAY_REAL_SEC) % 1) + 1) % 1 * 24;
    const first = !about.current;
    const out = (about.current ??= npcs.map(() => true));
    npcs.forEach((n, i) => {
      const p = live.current[i];
      const toMe = Math.hypot(me.x - p.x, me.z - p.z);
      const due = presentAt(n, hour);
      if (due !== out[i] && (first || toMe > OUT_OF_SIGHT)) out[i] = due;
      const g = groups.current[i];
      if (g) g.visible = out[i];
      if (!out[i]) return;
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
      p.moving = moving;

      if (g) {
        const y = walker.rough(p.x, p.z);
        // A model's walk carries its own bob.
        const bob = still || !moving || modelled.get(n.id) ? 0 : Math.abs(Math.sin(p.phase)) * 0.05;
        g.position.set(p.x, y + bob, p.z);
        g.rotation.y = p.facing;
        g.scale.setScalar(n.look.height ?? 1);
      }
      // Arms: swinging as they walk, drilling a disciple's form, or at rest.
      let swing = 0;
      if (!still) {
        if (moving) swing = Math.sin(p.phase) * 0.55;
        else if (drillsAt(n, hour) && !attending) swing = Math.max(0, Math.sin(p.phase * 1.8)) * -1.6;
      }
      const l = armsL.current[i];
      const r = armsR.current[i];
      const drilling = drillsAt(n, hour);
      if (l) l.rotation.x = drilling && !moving ? swing * 0.4 : swing;
      if (r) r.rotation.x = drilling && !moving ? swing : -swing;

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
      {npcs.map((n, i) => {
        const url = n.castId ? castModelFor(n.castId) : n.model ? townsfolkModelFor(n.model) : null;
        const drawn = !url || modelled.get(n.id) !== true;
        return (
          <group key={n.id} ref={(el) => { groups.current[i] = el; }} position={[n.x, 0, n.z]}>
            {url && modelled.get(n.id) !== false && <CastFigure url={url} live={live.current[i]} ramp={ramp} still={still} onReady={() => settle(n.id, true)} onFail={() => settle(n.id, false)} />}
            {drawn && (
              <>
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
              </>
            )}
          </group>
        );
      })}
    </>
  );
}

/** A member of the cast drawn from their model, inside the group the scene stands and turns. */
function CastFigure({ url, live, ramp, still, onReady, onFail }: { url: string; live: Live; ramp: THREE.Texture; still: boolean; onReady: () => void; onFail: () => void }) {
  const loaded = useRiggedModel(url, ramp, onReady, onFail);
  const playing = useRef<string | null>(null);
  useFrame((_, dt) => {
    if (loaded) playFor(loaded, playing, live.moving ? WALK_SPEED : 0, false, still ? 0 : dt);
  });
  return loaded ? <primitive object={loaded.root} /> : null;
}

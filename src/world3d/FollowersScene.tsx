import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { beastPose } from './beastMotion';
import { figureParts } from './figures';
import { followSlot, followStep, nearCameraScale, type Follower, type FollowState } from './followers';
import { foeSize } from './hunting';
import { beastIconTexture } from './portraits';
import { NO_INK_LAYER } from './InkPass';
import { bodyMaterial, inkMaterial } from './kit';
import { beastModelFor, castModelFor, childModelFor, townsfolkModelFor } from './playerModel';
import { feedBend, playFor, useRiggedModel } from './riggedModel';
import { BODY_PLAN, type BodyPlan } from './bodyBend';
import type { Walker } from './walker';
import { beastPatch, figurePatch } from './contact';
import type { FootMarks } from './ContactShadows';
import { useWaited } from './entry';

/**
 * Who walks with you, drawn (followers.ts): your Dao companion from their model (or the drawn figure
 * while it has none), the disciple at your side as a drawn figure, and your beasts as the creature
 * each hatched from, a model or its painted card. A tamed beast is drawn smaller than a wild one,
 * except the one you are riding (riding.ts), which goes under you at its full size. The cave abode's
 * rooms draw the same people and beasts at home (RoomMode.tsx).
 */

const TAME = 0.45;
const at = new THREE.Vector3();

/** How tall a beast is drawn walking beside you (a tamed beast is smaller than a wild one). */
function followHeight(f: Follower): number {
  return (f.monsterId ? foeSize(f.monsterId, false).height : 1.7) * TAME;
}

export function FollowersScene({ followers, walker, still, ramp, marks }: { followers: Follower[]; walker: Walker; still: boolean; ramp: THREE.Texture; /** Their contact shading (ContactShadows.tsx). */ marks?: FootMarks }) {
  const live = useRef<(FollowState & { phase: number; speed: number })[]>([]);
  const groups = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ camera }, raw) => {
    const dt = still ? 0 : Math.min(raw, 0.1);
    const me = walker.mover;
    const speed = Math.hypot(me.vx, me.vz);
    const ride = walker.riding;
    followers.forEach((f, i) => {
      const g = groups.current[i];
      // The beast you ride is under you, going where you go, drawn at its full size.
      if (ride?.key === f.key) {
        const was = live.current[i];
        live.current[i] = { x: me.x, z: me.z, facing: me.facing, moving: speed > 0.3, phase: (was?.phase ?? 0) + dt * (speed > 0.3 ? 3 : 1), speed };
        if (g) {
          g.position.set(me.x, me.y, me.z);
          g.rotation.y = me.facing;
          g.scale.setScalar(ride.height / followHeight(f));
        }
        return;
      }
      const slot = followSlot(i, me, me.facing);
      // First seen: already in place behind you.
      const was = live.current[i] ?? { x: slot.x, z: slot.z, facing: me.facing, moving: false, phase: i * 1.3, speed: 0 };
      const next = followStep(was, slot, { speed, facing: me.facing }, dt);
      const moved = dt > 0 ? Math.hypot(next.x - was.x, next.z - was.z) / dt : 0;
      live.current[i] = { ...next, phase: was.phase + dt * (next.moving ? 3 : 1), speed: moved };
      if (g) {
        g.position.set(next.x, walker.rough(next.x, next.z), next.z);
        g.rotation.y = next.facing;
        const size = nearCameraScale(Math.hypot(next.x - camera.position.x, next.z - camera.position.z));
        g.scale.setScalar(size);
        marks?.put(f.kind === 'beast' ? beastPatch(next.x, next.z, next.facing, followHeight(f) * size) : figurePatch(next.x, next.z, size));
      }
    });
  });

  return (
    <>
      {followers.map((f, i) => (
        <group key={f.key} ref={(el) => { groups.current[i] = el; }}>
          {f.kind === 'beast' ? (
            <BeastFollower follower={f} live={() => live.current[i]} ramp={ramp} />
          ) : (
            <PersonFollower follower={f} live={() => live.current[i]} ramp={ramp} still={still} />
          )}
        </group>
      ))}
    </>
  );
}

/** Where somebody drawn here is now, read each frame: the walk's followers, and the abode's residents (residents.ts). */
export type LiveOf = () => (FollowState & { phase: number; speed: number }) | undefined;

/**
 * In the walk, the walk waits for those who walk with you (entry.ts), so they are there when it is
 * shown; nothing is drawn while their model comes, and the drawn figure or the card only if it
 * will not load.
 */
export function PersonFollower({ follower, live, ramp, still }: { follower: Follower; live: LiveOf; ramp: THREE.Texture; still: boolean }) {
  const { kind, castId, look, model } = follower;
  const child = kind === 'child';
  const url = castId ? castModelFor(castId) : model ? ((child ? childModelFor(model) : null) ?? townsfolkModelFor(model)) : null;
  const w = useWaited(url ? `follower:${follower.key}` : null, follower.name, url, 'need');
  return url && !w.failed ? (
    <ModelPerson key={`${url}:${w.attempt}`} url={url} live={live} ramp={ramp} still={still} height={child ? 2.35 * (look?.height ?? 1) : undefined} onReady={w.onReady} onFail={w.onFail} />
  ) : (
    <DrawnPerson follower={follower} live={live} ramp={ramp} />
  );
}

function ModelPerson({ url, live, ramp, still, height, onReady, onFail }: { url: string; live: LiveOf; ramp: THREE.Texture; still: boolean; height?: number; onReady: () => void; onFail: () => void }) {
  const loaded = useRiggedModel(url, ramp, onReady, onFail, height);
  const playing = useRef<string | null>(null);
  useFrame((_, dt) => {
    const l = live();
    if (loaded && l) playFor(loaded, playing, l.moving ? l.speed : 0, false, still ? 0 : dt);
  });
  return loaded ? <primitive object={loaded.root} /> : null;
}

function DrawnPerson({ follower, live, ramp }: { follower: Follower; live: LiveOf; ramp: THREE.Texture }) {
  const parts = useMemo(() => figureParts(follower.look!), [follower.look]);
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.03) }), [ramp]);
  const body = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  useFrame(() => {
    const l = live();
    if (!l) return;
    const swing = l.moving ? Math.sin(l.phase * 2.2) * 0.55 : 0;
    if (armL.current) armL.current.rotation.x = swing;
    if (armR.current) armR.current.rotation.x = -swing;
    if (body.current) body.current.position.y = l.moving ? Math.abs(Math.sin(l.phase * 2.2)) * 0.05 : 0;
  });
  return (
    <group ref={body} scale={follower.look?.height ?? 1}>
      <mesh geometry={parts.body} material={materials.body} />
      <mesh geometry={parts.body} material={materials.ink} />
      <group ref={armL} position={[-0.36, 1.74, 0]} rotation={[0, 0, 0.12]}>
        <mesh geometry={parts.arm} material={materials.body} />
        <mesh geometry={parts.arm} material={materials.ink} />
      </group>
      <group ref={armR} position={[0.36, 1.74, 0]} rotation={[0, 0, -0.12]}>
        <mesh geometry={parts.arm} material={materials.body} />
        <mesh geometry={parts.arm} material={materials.ink} />
      </group>
    </group>
  );
}

/** A beast; `tallest` caps its height, for the cave abode's pen, where a toad the size of a cart would fill the room. */
export function BeastFollower({ follower, live, ramp, tallest = Infinity }: { follower: Follower; live: LiveOf; ramp: THREE.Texture; tallest?: number }) {
  const url = follower.species ? beastModelFor(follower.species) : null;
  const w = useWaited(url ? `follower:${follower.key}` : null, follower.name, url, 'need');
  const height = Math.min(tallest, followHeight(follower));
  return url && !w.failed ? (
    <ModelBeast key={w.attempt} url={url} plan={follower.species ? BODY_PLAN[follower.species] : undefined} height={height} live={live} ramp={ramp} onReady={w.onReady} onFail={w.onFail} />
  ) : (
    <CardBeast species={follower.species ?? '?'} icon={follower.icon ?? '?'} height={height} />
  );
}

function ModelBeast({ url, plan, height, live, ramp, onReady, onFail }: { url: string; plan?: BodyPlan; height: number; live: LiveOf; ramp: THREE.Texture; onReady: () => void; onFail: () => void }) {
  const loaded = useRiggedModel(url, ramp, onReady, onFail, height, plan);
  const pose = useRef<THREE.Group>(null);
  const playing = useRef<string | null>(null);
  useFrame((_, dt) => {
    const l = live();
    if (!l) return;
    if (loaded?.clips.walk) {
      playFor(loaded, playing, l.moving ? l.speed : 0, false, dt);
      return;
    }
    feedBend(loaded, l.moving ? l.speed : 0, dt);
    const p = beastPose({ mode: 'roam', age: 0, speed: l.moving ? l.speed : 0, windup: 0, falling: 1, t: l.phase, height });
    const g = pose.current;
    if (!g) return;
    g.position.set(0, p.bob, 0);
    g.rotation.set(p.pitch, 0, p.roll);
    g.scale.set(1 / Math.sqrt(p.squash), p.squash, 1 / Math.sqrt(p.squash));
  });
  return loaded ? (
    <group ref={pose}>
      <primitive object={loaded.root} />
    </group>
  ) : null;
}

/** A beast with no model: its icon as a cut-out that turns to face you, as the hunt's cards do. */
function CardBeast({ species, icon, height }: { species: string; icon: string; height: number }) {
  const card = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const texture = beastIconTexture(species, icon);
  useFrame(() => {
    const c = card.current;
    if (!c?.parent) return;
    if (c.layers.mask !== 1 << NO_INK_LAYER) c.layers.set(NO_INK_LAYER);
    // The group turns to where it walks; the card turns back to the camera.
    c.parent.getWorldPosition(at);
    c.rotation.y = Math.atan2(camera.position.x - at.x, camera.position.z - at.z) - c.parent.rotation.y;
  });
  return (
    <mesh ref={card} position={[0, height / 2, 0]}>
      <planeGeometry args={[height, height]} />
      <meshBasicMaterial map={texture} transparent alphaTest={0.3} side={THREE.DoubleSide} toneMapped={false} forceSinglePass />
    </mesh>
  );
}

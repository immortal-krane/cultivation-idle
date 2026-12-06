import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { NO_INK_LAYER } from './InkPass';
import { compileForGlow, glowing } from './glow';
import { GlowPool } from './fxPool';
import { FX_SEC, type FxEvent } from './moves';
import type { Walker } from './walker';

/**
 * The look of a fight (Roadmap: combat moves; what makes them is moves.ts and the walk). A cut
 * leaves an arc of qi in the air in front of you, sweeping the way the cut went; a heavy blow a
 * wider one, and a ring of force along the ground; an art a column of light where it was cast, and
 * a ring at your feet; a blow that lands a burst of sparks; a roll a puff of dust. All in the colour
 * of your element (or the art's), glowing, unlit and outside the ink, and gone in a moment.
 *
 * None of it is drawn with the motion settings off: the walk is the same fight without it.
 */

type Live = { obj: THREE.Object3D; mats: THREE.MeshBasicMaterial[]; event: FxEvent };

// A ring's angle runs from +x toward +y. Laid flat (turned -90° about x), +y becomes -z, so an arc
// centred on -90° lies ahead of you (+z, the way the effect faces). Stood on edge (turned -90° about
// y), +x becomes +z: an arc from just below ahead, up and over, is an overhead blow.
const ARC = new THREE.RingGeometry(1.05, 1.55, 28, 1, -Math.PI / 2 - 1.25, 2.5);
const THRUST = new THREE.PlaneGeometry(0.28, 2.6);
const BIG_ARC = new THREE.RingGeometry(1.5, 2.45, 36, 1, -0.6, 2.4);
const GROUND_RING = new THREE.RingGeometry(0.85, 1, 48);
const COLUMN = new THREE.CylinderGeometry(0.55, 0.75, 4.5, 20, 1, true);
const SPARK = new THREE.PlaneGeometry(0.08, 0.7);
// The sword arts' forms (swordForms.ts): a long thin streak, a crescent stood on its side to be
// thrown, a petal, and a ring of water about you.
const STREAK = new THREE.PlaneGeometry(0.16, 4.2);
const CRESCENT = new THREE.RingGeometry(1.1, 1.6, 32, 1, Math.PI / 2 - 1.1, 2.2);
const PETAL = new THREE.CircleGeometry(0.09, 5);
const RIPPLE = new THREE.TorusGeometry(1.25, 0.06, 6, 40);

/** The effect, built at its place, facing its way. */
function build(e: FxEvent, pool: GlowPool): Live {
  const glow = (color: string, opacity?: number) => pool.take(color, opacity);
  const group = new THREE.Group();
  group.position.set(e.x, e.y, e.z);
  group.rotation.y = e.facing;
  const mats: THREE.MeshBasicMaterial[] = [];
  const add = (geo: THREE.BufferGeometry, mat: THREE.MeshBasicMaterial, at: (m: THREE.Mesh) => void) => {
    const m = new THREE.Mesh(geo, mat);
    at(m);
    mats.push(mat);
    group.add(m);
  };
  switch (e.kind) {
    case 'arc': {
      if (e.combo === 2) {
        // The third cut is a thrust: a streak straight out ahead.
        add(THRUST, glow(e.color), (m) => {
          m.rotation.x = -Math.PI / 2;
          m.position.set(0, 1.2, 1.5);
        });
      } else {
        // The first sweeps one way and the second the other, each tilted as the blade went: the arc
        // lies flat ahead of you, rolled about the line you face.
        const tilt = new THREE.Group();
        tilt.position.set(0, 1.25, 0.2);
        tilt.rotation.z = e.combo === 0 ? 0.45 : -0.45;
        group.add(tilt);
        const mat = glow(e.color);
        const m = new THREE.Mesh(ARC, mat);
        m.rotation.x = -Math.PI / 2;
        tilt.add(m);
        mats.push(mat);
      }
      break;
    }
    case 'heavy': {
      add(BIG_ARC, glow(e.color), (m) => {
        m.rotation.y = -Math.PI / 2;
        m.position.set(0, 0.9, 0.2);
      });
      add(GROUND_RING, glow(e.color, 0.8), (m) => {
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, 0.06, 1.2);
      });
      break;
    }
    case 'cast': {
      add(COLUMN, glow(e.color, 0.55), (m) => {
        m.position.set(0, 2.25, 0);
      });
      add(GROUND_RING, glow(e.color, 0.9), (m) => {
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, 0.06, 0);
      });
      break;
    }
    case 'spark': {
      for (let i = 0; i < 7; i++) {
        add(SPARK, glow(e.color), (m) => {
          m.position.set(0, 0, 0);
          m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
          m.userData.dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.6, Math.random() - 0.5).normalize();
        });
      }
      break;
    }
    case 'streak': {
      // Cloud-Piercing Thrust: straight out ahead at the height of the blade.
      add(STREAK, glow(e.color), (m) => {
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, 1.15, 2.4);
      });
      break;
    }
    case 'crescent': {
      // Sword Qi Crescent: a crescent of light stood upright, thrown ahead.
      add(CRESCENT, glow(e.color), (m) => {
        m.rotation.y = -Math.PI / 2;
        m.position.set(0, 1.1, 0.6);
      });
      break;
    }
    case 'petal': {
      // Plum Blossom Sword: a burst of petals where a point lands.
      for (let i = 0; i < 9; i++) {
        add(PETAL, glow(e.color, 0.95), (m) => {
          m.position.set(0, 1.1, 0.9);
          m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
          m.userData.dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.7, Math.random() - 0.5).normalize();
        });
      }
      break;
    }
    case 'ripple': {
      // Flowing Water Sword: a ring of water circling about you as you flourish.
      add(RIPPLE, glow(e.color, 0.8), (m) => {
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, 0.9, 0);
      });
      break;
    }
    case 'dust': {
      add(GROUND_RING, glow(e.color, 0.45), (m) => {
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, 0.05, 0);
      });
      break;
    }
  }
  group.traverse((o) => o.layers.set(NO_INK_LAYER));
  glowing(group);
  return { obj: group, mats, event: e };
}

/** Moves an effect on to `k` of the way through (0 to 1). */
function animate(l: Live, k: number) {
  const fade = 1 - k;
  const e = l.event;
  l.mats.forEach((m) => {
    m.opacity = (m.userData.base as number) * fade * fade;
  });
  const meshes = l.obj.children as THREE.Mesh[];
  switch (e.kind) {
    case 'arc':
      l.obj.scale.setScalar(1 + k * 0.45);
      break;
    case 'heavy':
      meshes[0].scale.setScalar(1 + k * 0.4);
      meshes[1].scale.setScalar(1 + k * 4.5);
      break;
    case 'cast':
      meshes[0].scale.set(1 - k * 0.6, 1 + k * 0.3, 1 - k * 0.6);
      meshes[1].scale.setScalar(1 + k * 2.5);
      break;
    case 'spark':
      for (const m of meshes) m.position.copy((m.userData.dir as THREE.Vector3).clone().multiplyScalar(k * 1.4));
      break;
    case 'dust':
      meshes[0].scale.setScalar(0.6 + k * 1.8);
      break;
    case 'streak':
      // Shooting out: it reaches its length at once and thins as it goes.
      meshes[0].scale.set(1 - k * 0.7, 0.6 + k * 0.6, 1);
      meshes[0].position.z = 2.4 + k * 1.2;
      break;
    case 'crescent':
      // Thrown: out ahead six metres over its life, widening.
      meshes[0].position.z = 0.6 + k * 6;
      meshes[0].scale.setScalar(1 + k * 0.5);
      break;
    case 'petal':
      for (const m of meshes) {
        m.position.copy((m.userData.dir as THREE.Vector3).clone().multiplyScalar(k * 1.1)).add(new THREE.Vector3(0, 1.1 - k * 0.4, 0.9));
        // Spun by how far through it is, not by frames: the same at 30 frames a second as at 144.
        m.rotation.z = (m.userData.spin ??= m.rotation.z) + k * 6;
      }
      break;
    case 'ripple':
      // Circling about you, rising and opening out.
      meshes[0].rotation.z = k * Math.PI * 2;
      meshes[0].position.y = 0.5 + k * 0.9;
      meshes[0].scale.setScalar(0.7 + k * 0.6);
      break;
  }
}

export function CombatFx({ walker, enabled }: { walker: Walker; enabled: boolean }) {
  const group = useRef<THREE.Group>(null);
  const live = useRef(new Map<number, Live>());
  // Which effects this frame still has, one set reused every frame.
  const seenNow = useRef(new Set<number>());
  const { camera, gl, scene } = useThree();
  const pool = useRef<GlowPool | null>(null);
  pool.current ??= new GlowPool();
  // Compiled as the walk opens, so the first blow does not wait for it: the effect's shader, as the
  // scene will draw it (its fog, its lights' shadows), in the background where the card allows.
  useEffect(() => {
    const p = pool.current!;
    const probe = new THREE.Mesh(SPARK, p.sample());
    probe.layers.set(NO_INK_LAYER);
    glowing(probe);
    void gl.compileAsync(probe, camera, scene).catch(() => {});
    // And as the glow's drawing draws it, where the ink pass is (the full drawing).
    compileForGlow(gl, [probe], camera, scene);
    return () => p.dispose();
  }, [gl, scene, camera]);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const seen = seenNow.current;
    seen.clear();
    if (enabled) {
      for (const e of walker.fx) {
        seen.add(e.id);
        let l = live.current.get(e.id);
        if (!l) {
          l = build(e, pool.current!);
          live.current.set(e.id, l);
          g.add(l.obj);
        }
        // Sparks turn to face you, whatever way the blow came.
        if (e.kind === 'spark') l.obj.quaternion.copy(camera.quaternion);
        animate(l, Math.min(1, (walker.clock - e.born) / FX_SEC[e.kind]));
      }
    }
    for (const [id, l] of live.current) {
      if (seen.has(id)) continue;
      g.remove(l.obj);
      pool.current!.give(l.mats);
      live.current.delete(id);
    }
  });
  return <group ref={group} />;
}

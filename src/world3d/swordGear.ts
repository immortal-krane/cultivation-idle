import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { riggedGltf } from './riggedModel';
import { useWaited } from './entry';
import { hullMaterial } from './kit';

/**
 * The jian and its scabbard, models of their own (scripts/blender/swordplay/gear.py, shipped from
 * art/models/gear/ by `npm run art`), so every swordsman carries the same sword and another sword or
 * scabbard can one day take their place.
 *
 * Each is made in the sword's frame: the jian's origin is the middle of its grip, the blade along
 * +Y; the scabbard's origin is where that grip rests when it is sheathed. A swordsman's model has two
 * sockets in the same frame, SwordHand in the right palm and SwordHip at the belt (swordDriver.ts).
 */

const GEAR = import.meta.glob('../assets/models/gear/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function gearUrl(name: 'jian' | 'scabbard'): string | null {
  return GEAR[`../assets/models/gear/${name}.glb`] ?? null;
}

export interface Gear {
  jian: THREE.Object3D;
  scabbard: THREE.Object3D;
}

/** Redrawn in the walk's banded light with a thin ink outline, as the figures are (riggedModel.ts). */
function ink(root: THREE.Object3D, ramp: THREE.Texture) {
  const hull = hullMaterial(0.0035, 0.02);
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  for (const mesh of meshes) {
    const old = mesh.material as THREE.MeshStandardMaterial;
    mesh.material = new THREE.MeshToonMaterial({ color: old.color ?? new THREE.Color('#ffffff'), map: old.map ?? null, gradientMap: ramp });
    const h = new THREE.Mesh(mesh.geometry, hull);
    h.userData.hullOf = mesh.uuid;
    mesh.add(h);
  }
}

/**
 * The jian and scabbard, once loaded (null until then, or if they are not shipped). One pair per
 * caller, copied from one load a visit (riggedModel.ts, riggedGltf). `waited`: the walk is not shown
 * until they have come (entry.ts), so the player's sword is at the hip from the first frame.
 */
export function useGear(ramp: THREE.Texture, waited = false): Gear | null {
  const [gear, setGear] = useState<Gear | null>(null);
  const j = gearUrl('jian');
  const s = gearUrl('scabbard');
  const w = useWaited(waited && j && s ? 'gear' : null, 'Your sword', j, 'need');
  const { onReady, onFail } = w;
  const ready = useRef(onReady);
  ready.current = onReady;
  const fail = useRef(onFail);
  fail.current = onFail;
  useEffect(() => {
    if (!j || !s) return;
    let alive = true;
    Promise.all([riggedGltf(j), riggedGltf(s)]).then(
      ([a, b]) => {
        if (!alive) return;
        const jian = a.scene.clone(true);
        const scabbard = b.scene.clone(true);
        ink(jian, ramp);
        ink(scabbard, ramp);
        setGear({ jian, scabbard });
        ready.current();
      },
      () => {
        if (alive) fail.current();
      },
    );
    return () => {
      alive = false;
    };
  }, [ramp, j, s, w.attempt]);
  return gear;
}

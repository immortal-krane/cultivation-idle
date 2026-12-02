import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { loadGltf } from './gltf';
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

/** The jian and scabbard, once loaded (null until then, or if they are not shipped). One pair per caller. */
export function useGear(ramp: THREE.Texture): Gear | null {
  const [gear, setGear] = useState<Gear | null>(null);
  useEffect(() => {
    const j = gearUrl('jian');
    const s = gearUrl('scabbard');
    if (!j || !s) return;
    let alive = true;
    Promise.all([loadGltf(j), loadGltf(s)]).then(
      ([a, b]) => {
        if (!alive) return;
        const jian = a.scene.clone(true);
        const scabbard = b.scene.clone(true);
        ink(jian, ramp);
        ink(scabbard, ramp);
        setGear({ jian, scabbard });
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [ramp]);
  return gear;
}

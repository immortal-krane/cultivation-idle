import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildingModelUrl } from './buildingModels';
import { loadGltf } from './gltf';
import { MILL_WHEEL, type Site } from './site';
import { unpacked } from './unpacked';

/**
 * A mill's great waterwheel, turning (docs/map-sheets, Willowmere 1). Its frame is a building like
 * any other (BuildingScene draws `millFrame`); the wheel is one model of its own
 * (art/blender/props/greatWheel.py) spun about its axle, the way the race under it flows.
 *
 * If the model does not arrive, a plain wheel of the same size is drawn in its place, so the
 * village's landmark is never missing and nobody walks into something they cannot see.
 */

/** A turn in about forty seconds: slow enough to be heavy. */
export const WHEEL_SPEED = 0.16;
const WOOD = '#9a5f33';
const R = MILL_WHEEL.across / 2;

interface Loaded { geometry: THREE.BufferGeometry; map: THREE.Texture | null }
let loading: Promise<Loaded> | null = null;

function loadWheel(url: string): Promise<Loaded> {
  loading ??= loadGltf(url).then((gltf) => {
    gltf.scene.updateMatrixWorld(true);
    let found: THREE.Mesh | null = null;
    gltf.scene.traverse((o) => {
      if (!found && (o as THREE.Mesh).isMesh) found = o as THREE.Mesh;
    });
    if (!found) throw new Error(`${url} has no mesh`);
    const mesh = found as THREE.Mesh;
    const geometry = unpacked(mesh.geometry).applyMatrix4(mesh.matrixWorld);
    geometry.computeBoundingBox();
    const b = geometry.boundingBox!;
    // Its hub to the middle, so it turns about its axle.
    geometry.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2);
    return { geometry, map: (mesh.material as THREE.MeshStandardMaterial).map ?? null };
  });
  // A failed fetch may be tried again on the next visit.
  loading.catch(() => {
    loading = null;
  });
  return loading;
}

/** The stand-in: two rims, a hub and eight spokes. */
function plainWheel(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [-0.9, 0.9]) {
    const rim = new THREE.TorusGeometry(R - 0.3, 0.3, 6, 32);
    rim.translate(0, 0, side);
    parts.push(rim);
    for (let k = 0; k < 8; k++) {
      const spoke = new THREE.BoxGeometry(0.3, R - 0.4, 0.2);
      spoke.translate(0, (R - 0.4) / 2, side);
      spoke.rotateZ((k * Math.PI) / 4);
      parts.push(spoke);
    }
  }
  const hub = new THREE.CylinderGeometry(0.5, 0.5, 3.8, 10);
  hub.rotateX(Math.PI / 2);
  parts.push(hub);
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  for (const g of parts) {
    const flat = g.toNonIndexed();
    pos.push(...(flat.attributes.position.array as Float32Array));
    nor.push(...(flat.attributes.normal.array as Float32Array));
    uv.push(...(flat.attributes.uv.array as Float32Array));
    flat.dispose();
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return out;
}

export function MillWheels({ site }: { site: Site }) {
  const wheels = useMemo(() => site.pieces.filter((p) => p.kind === 'millWheel'), [site]);
  const [model, setModel] = useState<Loaded | 'plain' | null>(null);
  const spin = useRef<(THREE.Mesh | null)[]>([]);
  useEffect(() => {
    if (!wheels.length) return;
    let alive = true;
    const url = buildingModelUrl('greatWheel');
    if (!url) {
      setModel('plain');
      return;
    }
    loadWheel(url).then(
      (m) => alive && setModel(m),
      () => alive && setModel('plain'),
    );
    return () => {
      alive = false;
    };
  }, [wheels]);
  const stand = useMemo(() => (model === 'plain' ? plainWheel() : null), [model]);
  useEffect(() => () => stand?.dispose(), [stand]);
  const material = useMemo(() => new THREE.MeshLambertMaterial(model && model !== 'plain' && model.map ? { map: model.map } : { color: WOOD }), [model]);
  useEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    for (const m of spin.current) if (m) m.rotation.z += Math.min(dt, 0.1) * WHEEL_SPEED;
  });
  if (!wheels.length || !model) return null;
  const geometry = model === 'plain' ? stand! : model.geometry;
  return (
    <>
      {wheels.map((p, i) => (
        // The piece's `top` is the wheel's lowest point, just under the water; its hub is its radius above.
        <group key={p.id ?? i} position={[p.x, p.top! + R, p.z]} rotation={[0, p.rot, 0]}>
          <mesh ref={(m) => { spin.current[i] = m; }} geometry={geometry} material={material} userData={{ millWheel: model === 'plain' ? 'plain' : 'model' }} />
        </group>
      ))}
    </>
  );
}

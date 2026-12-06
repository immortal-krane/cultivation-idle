import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { beastPatch, figurePatch, MOVING_MAX, type Patch } from './contact';
import { NO_INK_LAYER } from './InkPass';
import type { Walker } from './walker';

/**
 * Contact shading, drawn (contact.ts): soft dark patches on the ground, two draws in all, whatever
 * the crowd. The still ones (footings, stalls, posts) are laid once; the moving ones (you, your
 * party, the townsfolk near you) are put each frame by the scenes that move them, into `marks`,
 * and drawn after them. No texture: the patch's soft edge is worked out in its own small shader.
 * Kept out of the ink's depth, so no outline is drawn round a shadow.
 */

/** Where this frame's moving patches are gathered (FollowersScene, PeopleScene put theirs here). */
export class FootMarks {
  readonly list: Patch[] = [];
  put(p: Patch) {
    if (this.list.length < MOVING_MAX) this.list.push(p);
  }
}

const VERT = /* glsl */ `
attribute float aDark;
varying vec2 vUv;
varying float vDark;
varying float vDist;
void main() {
  vUv = uv;
  vDark = aDark;
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDist = -view.z;
  gl_Position = projectionMatrix * view;
}`;

const FRAG = /* glsl */ `
uniform float uStrength;
varying vec2 vUv;
varying float vDark;
varying float vDist;
void main() {
  float r = length(vUv * 2.0 - 1.0);
  // Darkest under the middle, gone by the edge; faded out with distance, where the mist has it.
  float a = (1.0 - smoothstep(0.25, 1.0, r)) * vDark * uStrength * (1.0 - smoothstep(30.0, 55.0, vDist));
  if (a < 0.004) discard;
  gl_FragColor = vec4(0.02, 0.03, 0.02, a);
}`;

function patchMaterial(strength: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uStrength: { value: strength } },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}

function flatPlane(): THREE.PlaneGeometry {
  const g = new THREE.PlaneGeometry(2, 2);
  g.rotateX(-Math.PI / 2);
  return g;
}

const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const s = new THREE.Vector3();
const v = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

function place(mesh: THREE.InstancedMesh, dark: THREE.InstancedBufferAttribute, i: number, p: Patch, y: number) {
  q.setFromAxisAngle(UP, p.rot);
  m.compose(v.set(p.x, y + 0.04, p.z), q, s.set(p.rx, 1, p.rz));
  mesh.setMatrixAt(i, m);
  dark.setX(i, p.dark);
}

export function ContactShadows({ walker, marks, still, strength }: {
  walker: Walker;
  marks: FootMarks;
  /** The town's still patches (contact.ts, piecePatches), each with its ground height. */
  still: (Patch & { y: number })[];
  /** How dark the patches are drawn: stronger where there are no sun shadows to do the work. */
  strength: number;
}) {
  const geometry = useMemo(flatPlane, []);
  const material = useMemo(() => patchMaterial(strength), [strength]);
  const moving = useRef<THREE.InstancedMesh>(null);
  const movingDark = useMemo(() => new THREE.InstancedBufferAttribute(new Float32Array(MOVING_MAX + 1), 1), []);
  const fixed = useMemo(() => {
    const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, still.length));
    const dark = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, still.length)), 1);
    still.forEach((p, i) => place(mesh, dark, i, p, p.y));
    mesh.count = still.length;
    mesh.geometry = geometry.clone();
    mesh.geometry.setAttribute('aDark', dark);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.layers.set(NO_INK_LAYER);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    return mesh;
  }, [geometry, material, still]);
  const movingGeometry = useMemo(() => {
    const g = geometry.clone();
    g.setAttribute('aDark', movingDark);
    return g;
  }, [geometry, movingDark]);
  useEffect(
    () => () => {
      fixed.geometry.dispose();
      movingGeometry.dispose();
      material.dispose();
    },
    [fixed, movingGeometry, material],
  );

  useFrame(() => {
    const mesh = moving.current;
    if (!mesh) return;
    const me = walker.mover;
    const ride = walker.riding;
    // You first: on foot a person's patch, in the saddle the beast's.
    const mine = ride ? beastPatch(me.x, me.z, me.facing, ride.height * 0.8) : figurePatch(me.x, me.z, 1, 0.6);
    let n = 0;
    place(mesh, movingDark, n++, mine, walker.rough(me.x, me.z));
    for (const p of marks.list) place(mesh, movingDark, n++, p, walker.rough(p.x, p.z));
    marks.list.length = 0;
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    movingDark.needsUpdate = true;
  });

  return (
    <>
      <primitive object={fixed} />
      <instancedMesh ref={moving} args={[movingGeometry, material, MOVING_MAX + 1]} layers={NO_INK_LAYER} frustumCulled={false} renderOrder={1} />
    </>
  );
}

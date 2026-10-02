import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { clipFor, fitToHeight, outlinedTriangles, pickClips, type Clips } from './playerModel';
import type { Walker } from './walker';

/**
 * The player as a 3D model, when one has been made (docs/SPEC.md (M19), M19.7; the rules are
 * playerModel.ts). Its own materials are redrawn in the scene's banded light, with an ink outline
 * that bends with it, so a model from any tool looks like it belongs; its clips are played by how
 * fast the figure is moving. If it fails to load, the stand-in figure is drawn instead.
 */

/**
 * An outline for a model that moves: its surface pushed out along its normals, drawn inside out in
 * ink, and set a little back from the camera (`behind`, in world units). Set back, it still shows
 * round the silhouette, where only the distance lies behind it, but no longer through the folds of
 * a face or a sleeve, where the model's own surface is nearer.
 */
function hullMaterial(width: number, behind: number): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: '#0b0d0e', side: THREE.BackSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${width.toFixed(5)};`)
      .replace('#include <project_vertex>', `#include <project_vertex>
  gl_Position = projectionMatrix * (mvPosition - vec4(0.0, 0.0, ${behind.toFixed(4)}, 0.0));`);
  };
  return m;
}

interface Loaded {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  clips: Clips;
}

export function ModelFigure({ url, walker, ramp, still, onReady, onFail }: { url: string; walker: Walker; ramp: THREE.Texture; still: boolean; onReady?: () => void; onFail: () => void }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const holder = useRef<THREE.Group>(null);
  const playing = useRef<string | null>(null);
  // The caller's callbacks are usually new functions each render; kept here so a redraw does not
  // start the download over (it did, endlessly, and the model never arrived).
  const fail = useRef(onFail);
  fail.current = onFail;
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    let alive = true;
    new GLTFLoader().load(
      url,
      (gltf) => {
        if (!alive) return;
        const root = cloneSkinned(gltf.scene);
        // A skinned mesh is measured through its bones, so they must be in place first: a rig with
        // a scaled armature (Meshy's and Mixamo's are 0.01) measured 100 times too small, and the
        // figure was drawn 100 times too tall.
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const fit = fitToHeight({ minY: box.min.y, maxY: box.max.y });
        root.scale.setScalar(fit.scale);
        root.position.y = fit.lift;
        const ink = hullMaterial(0.012 / fit.scale, 0.035);
        root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const old = mesh.material as THREE.MeshStandardMaterial;
          mesh.material = new THREE.MeshToonMaterial({ map: old.map ?? null, color: old.color ?? new THREE.Color('#ffffff'), gradientMap: ramp, transparent: old.transparent, alphaTest: old.alphaTest });
          // A skinned mesh's outline is skinned to the same skeleton, so it bends with it.
          const skinned = mesh as THREE.SkinnedMesh;
          // Only the big parts are outlined (outlinedTriangles): the eyes and lips are not.
          let shell = mesh.geometry;
          const corners = shell.index;
          if (corners) {
            shell = shell.clone();
            shell.setIndex(outlinedTriangles(shell.attributes.position.array, corners.array));
          }
          let hull: THREE.Mesh;
          if (skinned.isSkinnedMesh) {
            const s = new THREE.SkinnedMesh(shell, ink);
            s.bind(skinned.skeleton, skinned.bindMatrix);
            hull = s;
          } else {
            hull = new THREE.Mesh(shell, ink);
          }
          hull.position.copy(mesh.position);
          hull.quaternion.copy(mesh.quaternion);
          hull.scale.copy(mesh.scale);
          mesh.parent?.add(hull);
        });
        const mixer = new THREE.AnimationMixer(root);
        const actions = Object.fromEntries(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
        setLoaded({ root, mixer, actions, clips: pickClips(gltf.animations.map((c) => c.name)) });
        ready.current?.();
      },
      undefined,
      () => {
        if (alive) fail.current();
      },
    );
    return () => {
      alive = false;
    };
  }, [url, ramp]);

  useFrame((_, dt) => {
    const h = holder.current;
    if (!h || !loaded) return;
    const m = walker.mover;
    h.position.set(m.x, m.y, m.z);
    h.rotation.y = m.facing;
    const { clip, rate } = clipFor(loaded.clips, Math.hypot(m.vx, m.vz), walker.striking > 0);
    if (clip !== playing.current) {
      const next = clip ? loaded.actions[clip] : null;
      const prev = playing.current ? loaded.actions[playing.current] : null;
      next?.reset().fadeIn(0.18).play();
      prev?.fadeOut(0.18);
      playing.current = clip;
    }
    if (clip) loaded.actions[clip].setEffectiveTimeScale(rate);
    loaded.mixer.update(still ? 0 : dt);
  });

  return <group ref={holder}>{loaded && <primitive object={loaded.root} />}</group>;
}

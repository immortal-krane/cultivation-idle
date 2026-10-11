import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { hullMaterial } from './kit';
import { clipFor, clipForMove, fitToHeight, outlinedTriangles, pickClips, type Clips } from './playerModel';
import type { Move } from './moves';

/**
 * A rigged 3D model in the walk (docs/SPEC.md (M19), M19.7; the rules are playerModel.ts): the
 * player's (ModelFigure.tsx) and the cast's (PeopleScene.tsx). Its own materials are redrawn in the
 * scene's banded light, with an ink outline that bends with it, so a model from any tool looks like
 * it belongs; its clips are played by how fast the figure is moving.
 */

export interface Loaded {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  clips: Clips;
}

/**
 * A rigged model loaded once, its materials redrawn in the scene's banded light with an ink outline
 * that bends with it, stood the height of the figure it replaces: null until it arrives. Shared by
 * the player (ModelFigure), the cast (CastFigure) and the beasts of the hunt (HuntScene), each at
 * its own `height`.
 */
export function useRiggedModel(url: string, ramp: THREE.Texture, onReady: (() => void) | undefined, onFail: () => void, height = 2.35): Loaded | null {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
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
        const fit = fitToHeight({ minY: box.min.y, maxY: box.max.y }, height);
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
  }, [url, ramp, height]);
  return loaded;
}

/**
 * Plays a fighting move (moves.ts) once, fitted into the time the move takes, from its start each
 * time a new move begins; between moves, the clip for how fast the figure is moving. True while a
 * move's clip is playing, false if the model has none for it (and the caller should go on as usual).
 */
export function playMove(loaded: Loaded, playing: { current: string | null }, seen: { current: number }, move: Move | null, dt: number): boolean {
  const clip = move ? clipForMove(loaded.clips, move) : null;
  if (!move || !clip) return false;
  const action = loaded.actions[clip];
  if (seen.current !== move.seq) {
    seen.current = move.seq;
    const prev = playing.current && playing.current !== clip ? loaded.actions[playing.current] : null;
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.fadeIn(0.06).play();
    prev?.fadeOut(0.06);
    playing.current = clip;
    action.setEffectiveTimeScale(action.getClip().duration / move.total);
  }
  loaded.mixer.update(dt);
  return true;
}

/** Plays the clip for how fast the figure is moving, easing from the last one. */
export function playFor(loaded: Loaded, playing: { current: string | null }, speed: number, striking: boolean, dt: number) {
  const { clip, rate } = clipFor(loaded.clips, speed, striking);
  if (clip !== playing.current) {
    const next = clip ? loaded.actions[clip] : null;
    const prev = playing.current ? loaded.actions[playing.current] : null;
    next?.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(0.18).play();
    prev?.fadeOut(0.18);
    playing.current = clip;
  }
  if (clip) loaded.actions[clip].setEffectiveTimeScale(rate);
  loaded.mixer.update(dt);
}

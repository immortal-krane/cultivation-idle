import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { farSwitch, loadGltf } from './gltf';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { hullMaterial } from './kit';
import { clipFor, clipForMove, fitToHeight, outlinedTriangles, pickClips, type Clips } from './playerModel';
import type { Move } from './moves';
import { FORM_LOOK } from './swordForms';
import { bendMaterial, type BendUniforms, type BodyPlan } from './bodyBend';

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
  /** For a beast with no bones that bends as it moves (bodyBend.ts): its clock and gait, to feed. */
  bend: BendUniforms | null;
}

/**
 * A rigged model loaded once, its materials redrawn in the scene's banded light with an ink outline
 * that bends with it, stood the height of the figure it replaces: null until it arrives. Shared by
 * the player (ModelFigure), the cast (CastFigure) and the beasts of the hunt (HuntScene), each at
 * its own `height`.
 */
export function useRiggedModel(url: string, ramp: THREE.Texture, onReady: (() => void) | undefined, onFail: () => void, height = 2.35, plan?: BodyPlan): Loaded | null {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  // The caller's callbacks are usually new functions each render; kept here so a redraw does not
  // start the download over (it did, endlessly, and the model never arrived).
  const fail = useRef(onFail);
  fail.current = onFail;
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    let alive = true;
    riggedGltf(url).then(
      (gltf) => {
        if (!alive) return;
        const root = cloneSkinned(gltf.scene);
        const mixer = new THREE.AnimationMixer(root);
        const actions = Object.fromEntries(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
        // Boots, bent knees and the top of the head move between the exported
        // rest pose and standing. Measure the posed bones once per model.
        let box = measured.get(gltf.scene);
        if (!box) {
          const stand = actions.Idle ?? actions.Stand;
          stand?.play();
          if (stand) mixer.update(0);
          root.updateMatrixWorld(true);
          box = new THREE.Box3().setFromObject(root, !!stand);
          measured.set(gltf.scene, box);
          stand?.stop();
        }
        const fit = fitToHeight({ minY: box.min.y, maxY: box.max.y }, height);
        root.scale.setScalar(fit.scale);
        root.position.y = fit.lift;
        const ink = hullMaterial(0.012 / fit.scale, 0.035);
        // A beast without bones bends by its kind of body, measured on its own shape.
        let bend: BendUniforms | null = null;
        if (plan) {
          const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
          const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
          root.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh || (mesh as THREE.SkinnedMesh).isSkinnedMesh) return;
            mesh.geometry.computeBoundingBox();
            lo.min(mesh.geometry.boundingBox!.min);
            hi.max(mesh.geometry.boundingBox!.max);
          });
          if (Number.isFinite(lo.x)) {
            bend = { uBendTime: { value: Math.random() * 10 }, uGait: { value: 0 }, uLo: { value: lo }, uSize: { value: hi.clone().sub(lo) } };
            bendMaterial(ink, plan, bend);
          }
        }
        root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const old = mesh.material as THREE.MeshStandardMaterial;
          mesh.material = new THREE.MeshToonMaterial({ map: old.map ?? null, color: old.color ?? new THREE.Color('#ffffff'), gradientMap: ramp, side: old.side, vertexColors: old.vertexColors, opacity: old.opacity, transparent: old.transparent, alphaTest: old.alphaTest });
          if (bend && plan) bendMaterial(mesh.material, plan, bend);
          // A skinned mesh's outline is skinned to the same skeleton, so it bends with it.
          const skinned = mesh as THREE.SkinnedMesh;
          // Only the big parts are outlined (outlinedTriangles): the eyes and lips are not.
          const shell = shellOf(mesh.geometry);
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
          hull.userData.hullOf = mesh.uuid;
          mesh.parent?.add(hull);
        });
        // The lighter copy for distance, with its outline, switched in by three.js (gltf.ts).
        farSwitch(root);
        setLoaded({ root, mixer, actions, clips: pickClips(gltf.animations.map((c) => c.name)), bend });
        ready.current?.();
      },
      () => {
        if (alive) fail.current();
      },
    );
    return () => {
      alive = false;
    };
  }, [url, ramp, height, plan]);
  return loaded;
}

/**
 * Each rigged model is fetched and read once a visit, and every figure wearing it is a copy: the
 * townsfolk sharing one model, and the player walking back into a town, no longer fetch and read it
 * again. One that failed is forgotten, so trying again (the loading scroll's Retry) really does.
 */
const rigged = new Map<string, Promise<GLTF>>();

export function riggedGltf(url: string): Promise<GLTF> {
  let hit = rigged.get(url);
  if (!hit) {
    hit = loadGltf(url);
    rigged.set(url, hit);
    hit.catch(() => {
      if (rigged.get(url) === hit) rigged.delete(url);
    });
  }
  return hit;
}

// Three fills any missing action weight with the arms-out rest pose. Keep the
// current mix intact on interruption, then transfer its weight to the new clip.
type Blend = { action: THREE.AnimationAction; from: number };
const blends = new WeakMap<Loaded, { sources: Blend[]; duration: number; elapsed: number }>();

function begin(loaded: Loaded, next: THREE.AnimationAction, duration: number) {
  const sources: Blend[] = [];
  let total = 0;
  for (const action of Object.values(loaded.actions)) {
    if (action === next || !action.isScheduled()) continue;
    const from = action.getEffectiveWeight();
    if (from > 0) {
      sources.push({ action, from });
      total += from;
    } else action.stop();
  }
  if (sources.length) blends.set(loaded, { sources, duration, elapsed: 0 });
  else blends.delete(loaded);
  next.setEffectiveWeight(Math.max(0, 1 - total)).play();
}

function advance(loaded: Loaded, clip: string | null, dt: number) {
  const blend = blends.get(loaded);
  if (blend && clip) {
    blend.elapsed += dt;
    const remaining = Math.max(0, 1 - blend.elapsed / blend.duration);
    let total = 0;
    for (const { action, from } of blend.sources) {
      if (remaining === 0) action.stop();
      else action.setEffectiveWeight(from * remaining);
      total += from * remaining;
    }
    loaded.actions[clip].setEffectiveWeight(Math.max(0, 1 - total));
    if (!remaining) blends.delete(loaded);
  }
  loaded.mixer.update(dt);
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
    // Five points are the cut five times over in the move's time (swordForms.ts).
    const times = move.form ? FORM_LOOK[move.form].repeat : 1;
    action.reset();
    action.setLoop(times > 1 ? THREE.LoopRepeat : THREE.LoopOnce, times);
    action.clampWhenFinished = true;
    begin(loaded, action, 0.06);
    playing.current = clip;
    action.setEffectiveTimeScale((action.getClip().duration * times) / move.total);
  }
  advance(loaded, clip, dt);
  return true;
}

/**
 * Plays a clip once over `seconds`, from its start whenever `key` changes (a new blow, a new fall),
 * holding its last pose when done; the caller goes back to playFor when it no longer wants it.
 */
export function playOnce(loaded: Loaded, playing: { current: string | null }, started: { current: string }, key: string, clip: string, seconds: number, dt: number) {
  const action = loaded.actions[clip];
  if (started.current !== key) {
    started.current = key;
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    begin(loaded, action, 0.1);
    playing.current = clip;
    action.setEffectiveTimeScale(action.getClip().duration / seconds);
  }
  advance(loaded, clip, dt);
}

/** Plays a named clip round and round (somebody talking, waiting), easing from the last one. */
export function playLoop(loaded: Loaded, playing: { current: string | null }, clip: string, dt: number) {
  if (clip !== playing.current) {
    begin(loaded, loaded.actions[clip].reset().setLoop(THREE.LoopRepeat, Infinity).setEffectiveTimeScale(1), 0.3);
    playing.current = clip;
  }
  advance(loaded, clip, dt);
}

/** Plays the clip for how fast the figure is moving, easing from the last one. */
export function playFor(loaded: Loaded, playing: { current: string | null }, speed: number, striking: boolean, dt: number) {
  const { clip, rate } = clipFor(loaded.clips, speed, striking);
  if (clip !== playing.current) {
    const next = clip ? loaded.actions[clip] : null;
    if (next) begin(loaded, next.reset().setLoop(THREE.LoopRepeat, Infinity), 0.18);
    else {
      blends.delete(loaded);
      loaded.mixer.stopAllAction();
    }
    playing.current = clip;
  }
  if (clip) loaded.actions[clip].setEffectiveTimeScale(rate);
  advance(loaded, clip, dt);
}

/** Moves a bending beast's body on (bodyBend.ts): its clock, and its gait eased toward how fast it goes. */
export function feedBend(loaded: Loaded | null, speed: number, dt: number) {
  const b = loaded?.bend;
  if (!b) return;
  b.uBendTime.value += dt;
  const want = Math.min(1, speed / 5);
  b.uGait.value += (want - b.uGait.value) * Math.min(1, dt * 4);
}

/**
 * The geometry the outline is drawn from: the model's own, with only the big parts' triangles
 * (outlinedTriangles). Every copy of one model (the townsfolk who share it) shares one, worked out
 * once: making it for each figure held the first seconds in a town still (2026-12-04).
 */
const shells = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/** Each model's size as first measured, for its later copies (measuring a rig walks every vertex through its bones). */
const measured = new WeakMap<THREE.Object3D, THREE.Box3>();
function shellOf(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const corners = geometry.index;
  if (!corners) return geometry;
  let shell = shells.get(geometry);
  if (!shell) {
    shell = geometry.clone();
    shell.setIndex(outlinedTriangles(geometry.attributes.position.array, corners.array));
    shells.set(geometry, shell);
  }
  return shell;
}

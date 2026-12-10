import { Birds, FloatingIsles, MistBand } from './Vista';
import { FollowersScene } from './FollowersScene';
import type { Follower } from './followers';
import { useFrame, useThree } from '@react-three/fiber';
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Mover } from './controller';
import type { LandProfile } from './regions';
import { HALF, heightAt, scatter, slopeAt, type Shaped } from './terrain';
import { SiteScene } from './SiteScene';
import { PeopleScene } from './PeopleScene';
import { seatHeight } from './riding';
import { WildsScene } from './WildsScene';
import { DAY_REAL_SEC } from '../data/time';
import { fitShadow, setUpShadow, useShadows } from './sunShadows';
import { InkPass, NO_INK_LAYER } from './InkPass';
import { compileForGlow, GLOW_LAYER } from './glow';
import { gateShaders } from './shaderGate';
import { EntryContext, useAttempt, useExpect, type EntryWatch } from './entry';
import { ModelFigure } from './ModelFigure';
import { modelFor } from './playerModel';
import { lightFrom, skyAt, tint, type Weather } from './sky';
import { WaterfallScene } from './WaterfallScene';
import { ContactShadows, FootMarks } from './ContactShadows';
import { piecePatches } from './contact';
import { maskOf, streetAt, strokesOf, type StreetMask } from './streets';
import { Clouds, FarMountains, HorizonGlow, KeepSmooth, NotMirrored, ReflectiveWater } from './Scenery';
import { WeatherScene } from './WeatherScene';
import { pastFog } from './fogCull';
import { mendNormals } from './normals';
import { COARSE_EVERY, COARSE_FROM, tileGeometry, tileSpecs } from './landTiles';
import { LifeScene } from './LifeScene';
import type { LifeKind } from './life';
import { LANDMARK_SIZE } from './wilds';
import { inTheWay, TREE_BULK, type TreeBulk } from './clearView';
import { GrassScene } from './GrassScene';
import { KoiScene } from './KoiScene';
import { koiOf } from './koi';
import { grassAt, grassColours, grassFor } from './grass';
import type { SeasonId } from '../data/types';
import { bulkOf, groveFor, sortGrove, standTree, TREE_HEIGHT, TREE_TINT, treeModelUrl, type TreeModel } from './trees';
import { GROUND_HEIGHT, groundModelUrl, growRule, undergrowthFor, type GroundModel } from './undergrowth';
import { besideTrunks, keepTo, patches, windBent } from './placement';
import { nextFrame, shadowFrame } from './alternate';
import { inChannel } from './channels';
import { walkSkipped } from './skipped';
import type { SmoothMemory } from './smooth';
import { loadGltf } from './gltf';
import { toonRamp } from './toon';
import type { Npc, People } from './people';
import { STRIKE_SWING, type FigureWalker, type Walker } from './walker';

/**
 * The region, drawn (docs/SPEC.md (M19), M19.1).
 *
 * Everything here is a picture of what controller.ts and terrain.ts decide: the land is the height
 * function, the figure goes where `step` says, the camera stands where `cameraAt` says. The look is
 * the ink-wash look carried into 3D: banded ("toon") light, dark outlines on figures, trees and the
 * gate (a slightly larger copy drawn inside out, in ink), and fog in the region's own colour.
 */


const INK = new THREE.MeshBasicMaterial({ color: '#0b0d0e', side: THREE.BackSide });
const UP = new THREE.Vector3(0, 1, 0);

function colourGeometry(g: THREE.BufferGeometry, colour: string): THREE.BufferGeometry {
  const geo = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(colour);
  const n = geo.getAttribute('position').count;
  const cols = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) cols.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.deleteAttribute('uv');
  return geo;
}
const part = (g: THREE.BufferGeometry, colour: string, x = 0, y = 0, z = 0, rx = 0, rz = 0) => {
  g.rotateX(rx);
  g.rotateZ(rz);
  g.translate(x, y, z);
  return colourGeometry(g, colour);
};

/** One geometry per kind of tree, trunk and crown together, so a whole forest is one draw. */
function treeGeometry(kind: LandProfile['trees']['kind'], colour: string): THREE.BufferGeometry | null {
  const trunk = '#4a3626';
  if (kind === 'none') return null;
  if (kind === 'pine' || kind === 'snowpine') {
    const parts = [
      part(new THREE.CylinderGeometry(0.18, 0.28, 2, 6), trunk, 0, 1),
      part(new THREE.ConeGeometry(1.7, 3, 7), colour, 0, 3),
      part(new THREE.ConeGeometry(1.25, 2.4, 7), colour, 0, 4.6),
      part(new THREE.ConeGeometry(0.8, 1.8, 7), kind === 'snowpine' ? '#f2f6f8' : colour, 0, 5.9),
    ];
    return mergeGeometries(parts);
  }
  if (kind === 'dead') {
    return mergeGeometries([
      part(new THREE.CylinderGeometry(0.08, 0.3, 5, 5), colour, 0, 2.5),
      part(new THREE.CylinderGeometry(0.04, 0.12, 2.2, 4), colour, 0.6, 3.4, 0, 0, -0.9),
      part(new THREE.CylinderGeometry(0.04, 0.1, 1.6, 4), colour, -0.45, 4.1, 0, 0, 0.8),
    ]);
  }
  // Broadleaf: a trunk and a heap of round crowns.
  return mergeGeometries([
    part(new THREE.CylinderGeometry(0.22, 0.35, 3, 6), trunk, 0, 1.5),
    part(new THREE.IcosahedronGeometry(1.8, 0), colour, 0, 4.2),
    part(new THREE.IcosahedronGeometry(1.3, 0), colour, 1.1, 3.6, 0.4),
    part(new THREE.IcosahedronGeometry(1.2, 0), colour, -1, 3.8, -0.3),
  ]);
}

/**
 * A shader that dissolves an instance in an ink dither, by a per-instance `aHide` from 0 (whole) to
 * 1 (gone): screen-door transparency, so a forest stays one opaque draw with nothing to sort, and a
 * tree fades as a stipple of the paper showing through, which suits the ink. See clearView.ts.
 */
function dissolve<M extends THREE.Material>(material: M): M {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aHide;\nvarying float vHide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHide = aHide;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vHide;
float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }`,
      )
      .replace('void main() {', 'void main() {\n  if (vHide > bayer4(gl_FragCoord.xy)) discard;');
  };
  material.customProgramCacheKey = () => 'dissolve';
  return material;
}

/** Stands one of a forest's instances in place, or shrinks it to nothing (`gone`), with its outline. */
function setInstance(body: THREE.InstancedMesh | null, ink: THREE.InstancedMesh | null, p: ReturnType<typeof scatter>[number], tallness: number, i: number, gone: boolean) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromAxisAngle(UP, p.turn);
  // A tree the wind has bent (placement.ts) tips about the level line across the wind's way.
  if (p.lean) q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.sin(p.leanTo!), 0, -Math.cos(p.leanTo!)), p.lean));
  const s = gone ? 0 : p.scale;
  m.compose(new THREE.Vector3(p.x, p.y - 0.15, p.z), q, new THREE.Vector3(s, s * tallness, s));
  body?.setMatrixAt(i, m);
  m.compose(new THREE.Vector3(p.x, p.y - 0.15, p.z), q, new THREE.Vector3(s * 1.07, s * tallness * 1.03, s * 1.07));
  ink?.setMatrixAt(i, m);
}

/**
 * A forest (or a field of rocks): one geometry, drawn many times, with its ink outline.
 *
 * `clearFor` and `bulk` make it a forest the camera can see through: a tree between the camera and
 * the figure (or round the camera) dissolves, and comes back when the way is clear (clearView.ts).
 *
 * A dissolving tree is lifted out of the forest into a small second mesh of its own, which is the
 * only thing drawn with the dithering shader. A shader that throws pixels away stops the graphics
 * card skipping hidden ones early, and on eight hundred trees that cost every frame, on every
 * phone, for the sake of the two or three trees ever fading at once. The fading mesh is also kept
 * out of the ink's depth pass, so a half-gone tree is never outlined as a whole one.
 */
const FADING_MAX = 24;

function Scattered({ geometry, map = null, cutOut = false, tint, placed, ramp, outline, tallness = 1, clearFor, bulk, still = false, cull = false }: {
  geometry: THREE.BufferGeometry;
  /** A model's paint (trees.ts), in place of the shapes' colour per corner; its leaves seen from both sides. */
  map?: THREE.Texture | null;
  /** Leaves painted on flat cards: the paint's clear parts are cut away, not drawn. */
  cutOut?: boolean;
  /** Multiplies the paint (trees.ts, TREE_TINT). */
  tint?: string;
  placed: ReturnType<typeof scatter>;
  ramp: THREE.Texture;
  outline: boolean;
  tallness?: number;
  clearFor?: Walker;
  bulk?: TreeBulk | null;
  still?: boolean;
  /** One patch of a region (placement.ts, patches): skipped by the renderer when out of view. */
  cull?: boolean;
}) {
  const body = useRef<THREE.InstancedMesh>(null);
  const ink = useRef<THREE.InstancedMesh>(null);
  const fadeBody = useRef<THREE.InstancedMesh>(null);
  const fadeInk = useRef<THREE.InstancedMesh>(null);
  const seeThrough = !!(clearFor && bulk);
  const forestKey = useId();
  // Per tree: how far it has dissolved, and the fading mesh's slot it is in (-1: in the forest).
  const amount = useRef<Float32Array>(new Float32Array(0));
  const slotOf = useRef<Int16Array>(new Int16Array(0));
  const free = useRef<number[]>([]);
  const hideAttr = useRef<THREE.InstancedBufferAttribute | null>(null);
  const paint = useMemo(
    () => () => new THREE.MeshToonMaterial(map ? { map, color: tint ?? '#ffffff', gradientMap: ramp, side: THREE.DoubleSide, alphaTest: cutOut ? 0.5 : 0 } : { vertexColors: true, gradientMap: ramp }),
    [map, cutOut, tint, ramp],
  );
  const material = useMemo(() => paint(), [paint]);
  // The fading mesh: its own copy of the geometry, carrying the per-slot dissolve.
  const fading = useMemo(() => {
    if (!seeThrough) return null;
    const g = geometry.clone();
    const hide = new THREE.InstancedBufferAttribute(new Float32Array(FADING_MAX), 1);
    g.setAttribute('aHide', hide);
    return { geometry: g, hide, body: dissolve(paint()), ink: dissolve(INK.clone()) };
  }, [geometry, paint, seeThrough]);

  useEffect(() => {
    placed.forEach((p, i) => setInstance(body.current, ink.current, p, tallness, i, false));
    if (body.current) body.current.instanceMatrix.needsUpdate = true;
    if (ink.current) ink.current.instanceMatrix.needsUpdate = true;
    // Its bounds, from where its trees stand, so the renderer can tell when it is out of view.
    if (cull) {
      body.current?.computeBoundingSphere();
      ink.current?.computeBoundingSphere();
    }
    amount.current = new Float32Array(placed.length);
    slotOf.current = new Int16Array(placed.length).fill(-1);
    free.current = Array.from({ length: FADING_MAX }, (_, i) => i);
    hideAttr.current = fading?.hide ?? null;
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let s = 0; s < FADING_MAX; s++) {
      fadeBody.current?.setMatrixAt(s, hidden);
      fadeInk.current?.setMatrixAt(s, hidden);
    }
    for (const m of [fadeBody.current, fadeInk.current]) {
      if (!m) continue;
      m.instanceMatrix.needsUpdate = true;
      m.layers.set(NO_INK_LAYER);
    }
    // For the end-to-end test (e2e/look.spec.ts): every forest group's trees, and how far each has
    // dissolved. A region's drawn trees give way to its models when they arrive, and the models come
    // in several groups, so the test follows a tree by where it stands, in whichever group holds it.
    if (!seeThrough || !(import.meta.env.DEV || import.meta.env.MODE === 'a11y')) return;
    const forests = ((window as unknown as { __forests?: Record<string, unknown> }).__forests ??= {});
    forests[forestKey] = { placed, hide: amount.current };
    return () => {
      delete forests[forestKey];
    };
  }, [placed, tallness, seeThrough, fading, forestKey, cull]);

  useFrame(({ camera, scene }, dt) => {
    // A patch wholly past the fog is all fog colour: not drawn at all (fogCull.ts).
    if (cull && body.current?.boundingSphere) {
      const s = body.current.boundingSphere;
      const away = pastFog(camera.position, (scene.fog as THREE.Fog | null)?.far, s.center, s.radius);
      body.current.visible = !away;
      if (ink.current) ink.current.visible = !away;
      if (away) return;
    }
    const attr = hideAttr.current;
    if (!seeThrough || !clearFor || !bulk || !attr) return;
    const m = clearFor.mover;
    const look = { x: m.x, y: m.y + 1.5, z: m.z };
    const now = amount.current;
    const slots = slotOf.current;
    const hide = attr.array as Float32Array;
    // A quarter of a second to go or come back; at once under Reduced motion.
    const rate = still ? 1 : Math.min(1, dt * 4);
    let changed = false;
    for (let i = 0; i < placed.length; i++) {
      const want = inTheWay(placed[i], bulk, camera.position, look) ? 1 : 0;
      if (now[i] === want) continue;
      let s = slots[i];
      if (s < 0) {
        // Starting to go: out of the forest and into a fading slot, if one is free.
        const got = free.current.pop();
        if (got === undefined) continue;
        s = got;
        slots[i] = s;
        setInstance(body.current, ink.current, placed[i], tallness, i, true);
        setInstance(fadeBody.current, fadeInk.current, placed[i], tallness, s, false);
      }
      const next = want > now[i] ? Math.min(1, now[i] + rate) : Math.max(0, now[i] - rate);
      now[i] = next;
      hide[s] = next;
      changed = true;
      if (next === 0) {
        // Whole again: back into the forest, and the slot is free.
        setInstance(body.current, ink.current, placed[i], tallness, i, false);
        setInstance(fadeBody.current, fadeInk.current, placed[i], tallness, s, true);
        slots[i] = -1;
        free.current.push(s);
      }
    }
    if (!changed) return;
    attr.needsUpdate = true;
    // The fading copy is drawn only while something is fading in it: most of the time nothing is.
    const fadingNow = free.current.length < FADING_MAX;
    if (fadeBody.current) fadeBody.current.visible = fadingNow;
    if (fadeInk.current) fadeInk.current.visible = fadingNow;
    for (const mesh of [body.current, ink.current, fadeBody.current, fadeInk.current]) if (mesh) mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={body} args={[geometry, material, placed.length]} frustumCulled={cull} />
      {outline && <instancedMesh ref={ink} args={[geometry, INK, placed.length]} frustumCulled={cull} />}
      {fading && (
        <>
          <instancedMesh ref={fadeBody} args={[fading.geometry, fading.body, FADING_MAX]} frustumCulled={false} visible={false} />
          {outline && <instancedMesh ref={fadeInk} args={[fading.geometry, fading.ink, FADING_MAX]} frustumCulled={false} visible={false} />}
        </>
      )}
    </>
  );
}

/** A Scattered split into patches of the world (placement.ts, patches), each skipped when out of view. */
function Patches(props: Parameters<typeof Scattered>[0]) {
  const split = useMemo(() => patches(props.placed), [props.placed]);
  return (
    <>
      {split.map((list, i) => (
        <Scattered key={i} {...props} placed={list} cull />
      ))}
    </>
  );
}

/** One part of a model (the bark, the leaves, the flowers): its shape and its paint. */
interface ModelPart {
  geometry: THREE.BufferGeometry;
  map: THREE.Texture | null;
  cut: boolean;
}

/**
 * A model's parts, stood up and scaled to `height` together (trees.ts, standTree). A painted tree is
 * one part; a kit's tree is its bark and its leaves, each with a picture of its own.
 */
function loadParts(url: string, height: number): Promise<{ parts: ModelPart[]; size: { width: number; depth: number; height: number } }> {
  return loadGltf(url).then((gltf) => {
    gltf.scene.updateMatrixWorld(true);
    const parts: ModelPart[] = [];
    gltf.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
      // The shipped models keep their corners as small whole numbers, scaled back up by the model's
      // own transform (scripts/compress-glb.mjs). Measured or moved as they are, they wrap round and
      // the tree shrinks to a speck: so they are turned into plain metres first.
      const geometry = mesh.geometry.clone();
      const packed = geometry.getAttribute('position');
      if (!(packed.array instanceof Float32Array) || packed.normalized) {
        const metres = new Float32Array(packed.count * 3);
        for (let i = 0; i < packed.count; i++) metres.set([packed.getX(i), packed.getY(i), packed.getZ(i)], i * 3);
        geometry.setAttribute('position', new THREE.BufferAttribute(metres, 3));
      }
      geometry.applyMatrix4(mesh.matrixWorld);
      // Corners facing no way would be lit as not-a-number: black blobs in the water's mirror (normals.ts).
      mendNormals(geometry.getAttribute('normal') as THREE.BufferAttribute | undefined);
      parts.push({ geometry, map: material.map ?? null, cut: material.alphaTest > 0 || material.transparent });
    });
    if (!parts.length) throw new Error(`${url} has no mesh`);
    const all = parts.flatMap((p) => Array.from(p.geometry.getAttribute('position').array as ArrayLike<number>));
    const { scale, offset } = standTree(all, height);
    const box = new THREE.Box3();
    for (const p of parts) {
      p.geometry.scale(scale, scale, scale).translate(...offset);
      p.geometry.computeBoundingBox();
      box.union(p.geometry.boundingBox!);
    }
    return { parts, size: { width: box.max.x - box.min.x, depth: box.max.z - box.min.z, height: box.max.y - box.min.y } };
  });
}

interface TreeLoaded {
  parts: ModelPart[];
  bulk: TreeBulk | null;
}

/** Each tree model is fetched once a visit, however many regions are walked. */
const treeLoading = new Map<TreeModel, Promise<TreeLoaded>>();

function loadTree(model: TreeModel, url: string): Promise<TreeLoaded> {
  let hit = treeLoading.get(model);
  if (!hit) {
    hit = loadParts(url, TREE_HEIGHT[model]).then(({ parts, size }) => ({ parts, bulk: bulkOf(model, size) }));
    forgetIfFailed(treeLoading, model, hit);
  }
  return hit;
}

/** Keeps a load for the visit, unless it fails: then it is forgotten, so Retry fetches it again. */
function forgetIfFailed<K, V>(cache: Map<K, Promise<V>>, key: K, hit: Promise<V>) {
  cache.set(key, hit);
  hit.catch(() => {
    if (cache.get(key) === hit) cache.delete(key);
  });
}

/**
 * The region's trees (trees.ts): its own models, mixed in its shares, in both drawings (the lighter
 * one has fewer trees, not older ones). The walk is shown once they have come (entry.ts); if they
 * will not load, the trees drawn from shapes stand in the same places instead.
 */
function Forest({ land, regionId, placed, ramp, walker, still }: {
  land: LandProfile;
  regionId: string;
  placed: ReturnType<typeof scatter>;
  ramp: THREE.Texture;
  walker: Walker;
  still: boolean;
}) {
  const shapes = useMemo(() => treeGeometry(land.trees.kind, land.trees.colour), [land]);
  const grove = useMemo(() => groveFor(regionId), [regionId]);
  const [models, setModels] = useState<{ region: string; loaded: Map<TreeModel, TreeLoaded> } | null>(null);
  const urls = useMemo(() => grove.map((g) => treeModelUrl(g.model)), [grove]);
  const modelled = grove.length > 0 && urls.every((u) => u);
  const key = modelled ? `trees:${regionId}` : null;
  const watch = useExpect(key, 'The trees', urls[0] ?? null, 'wait');
  const attempt = useAttempt();
  const [failedAt, setFailedAt] = useState(-1);
  useEffect(() => {
    if (!modelled) return;
    let live = true;
    Promise.all(grove.map((g, i) => loadTree(g.model, urls[i]!).then((t) => [g.model, t] as const))).then(
      (list) => {
        if (!live) return;
        setModels({ region: regionId, loaded: new Map(list) });
        if (key) watch?.ready(key);
      },
      () => {
        if (!live) return;
        setFailedAt(attempt);
        if (key) watch?.fail(key);
      },
    );
    return () => {
      live = false;
    };
  }, [grove, urls, modelled, regionId, key, watch, attempt]);
  const sorted = useMemo(() => sortGrove(grove, placed), [grove, placed]);
  const ready = models?.region === regionId ? models.loaded : null;
  if (!ready) {
    // Shapes only where there are no models, or they would not load: never as a stand-in while they come.
    if (modelled && failedAt !== attempt) return null;
    return shapes && <Patches geometry={shapes} placed={placed} ramp={ramp} outline clearFor={walker} bulk={TREE_BULK[land.trees.kind]} still={still} />;
  }
  return (
    <>
      {[...sorted].flatMap(([model, list]) => {
        const t = ready.get(model)!;
        // No hull of ink: a model's leaves are thin, and the ink pass outlines the forest. Each part
        // stands on the same trees, so its bark and its leaves dissolve together.
        return t.parts.map((part, i) => (
          <Patches key={`${model}-${i}`} geometry={part.geometry} map={part.map} cutOut={part.cut} tint={TREE_TINT[model]} placed={list} ramp={ramp} outline={false} clearFor={walker} bulk={t.bulk} still={still} />
        ));
      })}
    </>
  );
}

/** Each ground model is fetched once a visit. */
const groundLoading = new Map<GroundModel, Promise<ModelPart[]>>();

/**
 * What grows and lies under the trees (undergrowth.ts): the region's bushes, ferns, flowers,
 * mushrooms and stones, once all of them have arrived. Not in the lighter drawing.
 */
function Undergrowth({ land, regionId, ramp, clear, many, trees }: {
  land: LandProfile & Shaped;
  regionId: string;
  ramp: THREE.Texture;
  clear: (p: { x: number; z: number }) => boolean;
  many: number;
  /** The region's trees, for what grows in their shade or on their trunks (placement.ts). */
  trees: ReturnType<typeof scatter>;
}) {
  const mix = useMemo(() => undergrowthFor(regionId), [regionId]);
  const [loaded, setLoaded] = useState<{ region: string; parts: Map<GroundModel, ModelPart[]> } | null>(null);
  const urls = useMemo(() => mix.map(([model]) => groundModelUrl(model)), [mix]);
  const modelled = mix.length > 0 && urls.every((u) => u);
  const key = modelled ? `plants:${regionId}` : null;
  // Waited for, so the ground is not bare and then planted; if it fails the walk goes on without it.
  const watch = useExpect(key, 'The plants', urls[0] ?? null, 'wait');
  const attempt = useAttempt();
  useEffect(() => {
    if (!modelled) return;
    let live = true;
    Promise.all(
      mix.map(([model], i) => {
        let hit = groundLoading.get(model);
        if (!hit) {
          hit = loadParts(urls[i]!, GROUND_HEIGHT[model]).then((m) => m.parts);
          forgetIfFailed(groundLoading, model, hit);
        }
        return hit.then((parts) => [model, parts] as const);
      }),
    ).then(
      (list) => {
        if (!live) return;
        setLoaded({ region: regionId, parts: new Map(list) });
        if (key) watch?.ready(key);
      },
      () => {
        if (live && key) watch?.fail(key);
      },
    );
    return () => {
      live = false;
    };
  }, [mix, urls, modelled, regionId, key, watch, attempt]);
  // Each kind on its own scatter, so a bush and a fern never land on the same spot, then kept to
  // where that kind grows (undergrowth.ts, GROW): more are tried than wanted, and the first that
  // keep the rule stand.
  const placed = useMemo(
    () =>
      mix.map(([model, count], i) => {
        const want = Math.round(count * many);
        const rule = growRule(regionId, model);
        const ctx = { land, trunks: trees };
        if (rule.onTrunk) return besideTrunks(trees, want, 300 + i * 7, 0.45, ctx, rule, 1.4).filter(clear);
        const tried = scatter(land, want * 4, 300 + i * 7, { maxSlope: 1.6, inWater: (rule.aboveWater?.[0] ?? 0) < 0.2 });
        return keepTo(rule, ctx, tried).filter(clear).slice(0, want);
      }),
    [mix, land, clear, many, trees, regionId],
  );
  if (loaded?.region !== regionId) return null;
  return (
    <>
      {mix.flatMap(([model], i) =>
        loaded.parts.get(model)!.map((part, k) => (
          <Patches key={`${model}-${k}`} geometry={part.geometry} map={part.map} cutOut={part.cut} placed={placed[i]} ramp={ramp} outline={false} />
        )),
      )}
    </>
  );
}

/**
 * The ground, in tiles (landTiles.ts): each drawn fine near you and coarse past COARSE_FROM, and not
 * at all when out of view or wholly past the fog.
 */
function Land({ land, ramp, street }: { land: LandProfile & Shaped; ramp: THREE.Texture; /** A town's worn ground (streets.ts). */ street?: StreetMask | null }) {
  const material = useMemo(() => groundMaterial(ramp, street ?? null), [ramp, street]);
  const tiles = useMemo(() => {
    const c = land.colours;
    const low = new THREE.Color(c.low);
    const mid = new THREE.Color(c.mid);
    const high = new THREE.Color(c.high);
    const peak = new THREE.Color(c.peak);
    const ember = new THREE.Color('#9a3818');
    const tmp = new THREE.Color();
    const height = (x: number, z: number) => heightAt(land, x, z);
    const colour = (x: number, z: number, y: number) => {
      // Colour by height, then rock on steep ground, then snow on the highest peaks.
      const t = Math.max(0, (y - land.waterLevel) / Math.max(1, land.amp));
      if (t < 0.5) tmp.copy(low).lerp(mid, t / 0.5);
      else tmp.copy(mid).lerp(high, Math.min(1, (t - 0.5) / 0.5));
      const steep = Math.min(1, Math.max(0, (slopeAt(land, x, z) - 0.55) / 0.5));
      tmp.lerp(high, steep);
      if (y > land.amp * 1.25 + 8) tmp.lerp(peak, Math.min(1, (y - land.amp * 1.25 - 8) / 10));
      // Ground at lava's edge glows, as the cracks do in the wastes' painting.
      if (land.lava) tmp.lerp(ember, Math.max(0, 1 - (y - land.waterLevel) / 0.6) * 0.6);
      // A little unevenness, as in a wash.
      const jitter = ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1) * 0.06;
      return tmp.multiplyScalar(1 - jitter);
    };
    return tileSpecs().map((t) => {
      const lod = new THREE.LOD();
      lod.position.set(t.cx, 0, t.cz);
      const fine = new THREE.Mesh(tileGeometry(t, t.fine, height, colour), material);
      const coarse = new THREE.Mesh(tileGeometry(t, t.fine / COARSE_EVERY, height, colour), material);
      lod.addLevel(fine, 0);
      lod.addLevel(coarse, COARSE_FROM);
      return { lod, sphere: fine.geometry.boundingSphere!.clone().translate(lod.position) };
    });
  }, [land, material]);
  useEffect(
    () => () => {
      for (const { lod } of tiles) for (const l of lod.levels) (l.object as THREE.Mesh).geometry.dispose();
    },
    [tiles],
  );
  useEffect(() => () => {
    (material.userData.mask as THREE.Texture | undefined)?.dispose();
    material.dispose();
  }, [material]);
  useFrame(({ camera, scene }) => {
    const fogFar = (scene.fog as THREE.Fog | null)?.far;
    for (const { lod, sphere } of tiles) lod.visible = !pastFog(camera.position, fogFar, sphere.center, sphere.radius);
  });
  return (
    <>
      {tiles.map(({ lod }, i) => (
        <primitive key={i} object={lod} />
      ))}
    </>
  );
}

/**
 * The land's material: the banded light of everything else, and where a town's ground is worn
 * (streets.ts) its paving and earth, read from the baked mask. The paving is drawn as flagstones in
 * the shader itself, each a little different, in courses across the lane, their joints fading with
 * distance so far paving does not shimmer. The lighter drawing has the same stones: they are the
 * street's look, and they cost a few sums in the ground's paint, not shapes.
 */
const PAVE = new THREE.Color('#8b8a82');
const MORTAR = new THREE.Color('#5d5a52');
const EARTH = new THREE.Color('#7b6b57');
function groundMaterial(ramp: THREE.Texture, street: StreetMask | null): THREE.MeshToonMaterial {
  const material = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  if (!street) return material;
  const mask = new THREE.DataTexture(street.data, street.size, street.size, THREE.RGBAFormat);
  mask.magFilter = THREE.LinearFilter;
  mask.minFilter = THREE.LinearFilter;
  mask.generateMipmaps = false;
  mask.needsUpdate = true;
  material.userData.mask = mask;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMask = { value: mask };
    shader.uniforms.uHalf = { value: street.half };
    shader.uniforms.uPave = { value: PAVE };
    shader.uniforms.uMortar = { value: MORTAR };
    shader.uniforms.uEarth = { value: EARTH };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGround;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vGround = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vGround;
uniform sampler2D uMask;
uniform float uHalf;
uniform vec3 uPave;
uniform vec3 uMortar;
uniform vec3 uEarth;
float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i + vec2(1.0, 0.0)), f.x), mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), f.x), f.y);
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  {
    vec2 m = texture2D(uMask, vGround.xz / (2.0 * uHalf) + 0.5).rg;
    if (m.r + m.g > 0.004) {
      vec2 w = vGround.xz;
      float grain = gNoise(w * 0.9) * 0.6 + gNoise(w * 3.1) * 0.4;
      float earth = smoothstep(0.15, 0.85, m.g);
      vec3 col = mix(diffuseColor.rgb, uEarth * (0.82 + 0.3 * grain), earth);
      float pave = smoothstep(0.3, 0.7, m.r);
      vec3 stone = uPave * (0.92 + 0.12 * grain);
      // Flagstones, laid across the lane in courses: each course its own depth (0.5 to 0.75 m), each
      // stone its own length (0.7 to 1.25 m), so it reads as dressed stone and not as tiles. In the
      // lighter drawing too: it is one pattern worked out in the ground's own paint, no more shapes.
      float row = floor(w.y / 0.62);
      float rh = gHash(vec2(row, 3.0));
      float depth = 0.5 + 0.25 * rh;
      float y0 = row * 0.62;
      float fy = clamp((w.y - y0) / depth, 0.0, 1.0);
      float len = 0.7 + 0.55 * gHash(vec2(row, 11.0));
      float sx = w.x / len + gHash(vec2(row, 5.0));
      vec2 cell = vec2(floor(sx), row);
      vec2 f = vec2(fract(sx), fy);
      float h = gHash(cell);
      stone *= 0.84 + 0.26 * h;
      stone = mix(stone, stone * vec3(1.05, 1.0, 0.92), step(0.68, gHash(cell + 7.0)));
      stone = mix(stone, stone * vec3(0.94, 0.97, 1.03), step(0.8, gHash(cell + 13.0)));
      // The joints: thin, and gone where they would be finer than a pixel. The strip a course
      // leaves below the next (the depths differ) is a joint too, filled with earth and moss.
      vec2 edge = min(f, 1.0 - f) * vec2(len, depth);
      float line = min(edge.x, edge.y);
      if (w.y - y0 > depth) line = 0.0;
      float px = length(fwidth(w));
      float fine = 1.0 - smoothstep(0.03, 0.09, px);
      // Each stone's edge a little worn and darker than its face, as old paving is.
      stone *= mix(1.0, 0.86 + 0.14 * smoothstep(0.0, 0.08, line), fine);
      float joint = (1.0 - smoothstep(0.02, 0.02 + px, line)) * fine;
      vec3 mortar = mix(uMortar, uMortar * vec3(0.9, 1.08, 0.82), step(0.75, gHash(cell + 21.0)));
      stone = mix(stone, mortar * (0.9 + 0.2 * grain), joint);
      // Worn at the border: a stone here and there gone to earth.
      pave *= step(h * 0.55, m.r);
      diffuseColor.rgb = mix(col, stone, pave);
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => 'ground-stone';
  return material;
}

/**
 * The water of the ponds up on the terraces (site.ts, pondSpots), each at its own height: a disc a
 * little inside where its banks meet it, in the region's water colour.
 */
function PondWater({ land, ramp }: { land: LandProfile & Shaped; ramp: THREE.Texture }) {
  const ponds = useMemo(() => (land.lakes ?? []).filter((l) => l.surface !== undefined), [land]);
  // A rim of stones round each, as a garden pond is kept: one shape for them all, drawn many times.
  const rim = useMemo(() => {
    const out: ReturnType<typeof scatter> = [];
    ponds.forEach((l, k) => {
      const reach = l.r + l.bank * 0.42;
      const n = Math.round(reach * 3.2);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k;
        const x = l.x + Math.cos(a) * reach;
        const z = l.z + Math.sin(a) * reach;
        out.push({ x, z, y: l.surface! - 0.05, scale: 0.32 + ((i * 7 + k) % 5) * 0.06, turn: a * 3.1 });
      }
    });
    return out;
  }, [ponds]);
  const stone = useMemo(() => {
    const g = colourGeometry(new THREE.DodecahedronGeometry(0.9, 0), land.rocks.colour);
    g.computeVertexNormals();
    return g;
  }, [land]);
  // The terraces' channels (channels.ts): a ribbon of water along each, at its own height.
  const channels = useMemo(() => (land.rivers ?? []).filter((r) => r.surface !== undefined).map((r) => ribbon(r.pts, r.hw + r.bank * 0.35, r.surface!)), [land]);
  useEffect(() => () => channels.forEach((g) => g.dispose()), [channels]);
  if (!ponds.length && !channels.length) return null;
  return (
    <>
      {channels.map((g, i) => (
        <mesh key={`c${i}`} geometry={g}>
          <meshToonMaterial color={land.colours.water} gradientMap={ramp} />
        </mesh>
      ))}
      {ponds.map((l, i) => (
        <mesh key={i} position={[l.x, l.surface!, l.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[l.r + l.bank * 0.42, 40]} />
          <meshToonMaterial color={land.colours.water} gradientMap={ramp} />
        </mesh>
      ))}
      <Scattered geometry={stone} placed={rim} ramp={ramp} outline tallness={0.6} />
    </>
  );
}

/** A flat strip `half` wide either side of a line of points, at height `y`, its ends rounded off. */
function ribbon(pts: { x: number; z: number }[], half: number, y: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const l = Math.hypot(dx, dz) || 1;
    // Narrowing to a point at each end, as the channel's own banks close round it.
    const w = i === 0 || i === pts.length - 1 ? half * 0.35 : half;
    pos.push(p.x - (dz / l) * w, y, p.z + (dx / l) * w, p.x + (dz / l) * w, y, p.z - (dx / l) * w);
    if (i) {
      const k = i * 2;
      idx.push(k - 2, k, k - 1, k - 1, k, k + 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function Water({ land }: { land: LandProfile }) {
  const mat = useRef<THREE.MeshBasicMaterial & THREE.MeshToonMaterial>(null);
  useFrame(({ clock }) => {
    // Lava breathes; water is still.
    if (land.lava && mat.current) mat.current.color.setHSL(0.045, 1, 0.47 + Math.sin(clock.elapsedTime * 1.3) * 0.04);
  });
  return (
    <mesh position={[0, land.waterLevel, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[HALF * 2, HALF * 2]} />
      {land.lava ? (
        // Not tone-mapped: lava is a light, and tone mapping washed it to a pale peach.
        <meshBasicMaterial ref={mat} color={land.colours.water} toneMapped={false} />
      ) : (
        <meshToonMaterial ref={mat} color={land.colours.water} transparent opacity={0.82} />
      )}
    </mesh>
  );
}

/** The sky: the region's colour overhead, fading into its fog at the horizon. */
function Sky({ land, material }: { land: LandProfile; material: React.RefObject<THREE.MeshBasicMaterial | null> }) {
  const geometry = useMemo(() => {
    const g = new THREE.SphereGeometry(420, 24, 16);
    const pos = g.getAttribute('position');
    const cols = new Float32Array(pos.count * 3);
    const top = new THREE.Color(land.colours.skyTop);
    const fog = new THREE.Color(land.colours.fog);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, pos.getY(i) / 420);
      tmp.copy(fog).lerp(top, Math.pow(t, 0.6));
      cols.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return g;
  }, [land]);
  return (
    <mesh geometry={geometry} renderOrder={-1}>
      <meshBasicMaterial ref={material} vertexColors side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
}

/** The stars, out at night: points on the sky's dome, above the horizon. */
function Stars({ land, worldSec }: { land: LandProfile; worldSec: () => number }) {
  const geometry = useMemo(() => {
    const n = 700;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // Spread evenly over the upper dome (a golden-angle spiral), not bunched at the pole.
      const y = 0.08 + (i / n) * 0.92;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      pos.set([Math.cos(a) * r * 400, y * 400, Math.sin(a) * r * 400], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const material = useRef<THREE.PointsMaterial>(null);
  useFrame(({ camera }, _dt) => {
    if (!material.current) return;
    material.current.opacity = skyAt((worldSec() / DAY_REAL_SEC) % 1, land).night * 0.9;
    // The dome goes wherever the camera goes: stars are infinitely far.
    points.current?.position.set(camera.position.x, 0, camera.position.z);
  });
  const points = useRef<THREE.Points>(null);
  return (
    <points ref={points} geometry={geometry} renderOrder={-1}>
      <pointsMaterial ref={material} color="#f4f0e0" size={1.6} sizeAttenuation={false} transparent opacity={0} fog={false} depthWrite={false} toneMapped={false} />
    </points>
  );
}

/**
 * A soft light from behind the camera, no shadows. A low sun ahead of you (morning in Cloudrest, the
 * gate to the north) left the party seen only from its shadow side, the toon ramp's darkest band:
 * the tiger's stripes, the dark beast's legs and a companion's trim went into one dark shape.
 */
const FILL = 0.5;

/**
 * The light of the hour (M19.7): the game clock's time of day, turned into where the sun (or the
 * moon) is, how bright the day is, and the colour of everything distant. Night is blue, not black.
 * A storm lights the whole sky for a moment now and then, never under reduced motion.
 */
function DayLight({ land, worldSec, storm, still, sky, focus }: { land: LandProfile; worldSec: () => number; storm: boolean; still: boolean; sky: React.RefObject<THREE.MeshBasicMaterial | null>; focus: () => { x: number; y: number; z: number } }) {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const disc = useRef<THREE.Mesh>(null);
  const { scene, camera } = useThree();
  const flash = useRef({ next: 6, left: 0 });
  // The sun's shadows (sunShadows.ts), when the canvas has them on.
  const casting = useShadows(sun, setUpShadow);
  const c = land.colours;
  const fog = useMemo(() => new THREE.Color(), []);
  useEffect(() => {
    // Everything, including what the ink pass leaves out of its depth, is in the picture.
    camera.layers.enable(NO_INK_LAYER);
  }, [camera]);
  useFrame((_, raw) => {
    const light = skyAt((worldSec() / DAY_REAL_SEC) % 1, land);
    let boost = 1;
    if (storm && !still) {
      const f = flash.current;
      f.next -= raw;
      if (f.next <= 0) {
        f.left = 0.16;
        f.next = 6 + Math.random() * 9;
      }
      f.left = Math.max(0, f.left - raw);
      if (f.left > 0) boost = 3;
    }
    const k = land.light ?? 1;
    if (hemi.current) {
      hemi.current.intensity = 0.55 * k * light.sky * boost;
      hemi.current.color.set(tint(c.skyTop, light));
      hemi.current.groundColor.set(tint(c.low, light));
    }
    if (sun.current) {
      sun.current.intensity = 1.35 * k * light.sun;
      sun.current.color.set(light.colour);
      // Never from lower than the floor (sky.ts, lightFrom), so first light does not drown the land in shadow.
      const from = lightFrom(light.dir);
      if (casting) {
        const p = focus();
        fitShadow(sun.current, new THREE.Vector3(p.x, p.y, p.z), new THREE.Vector3(from.x, from.y, from.z));
      } else sun.current.position.set(from.x * 100, from.y * 100, from.z * 100);
    }
    if (fill.current) {
      const p = focus();
      fill.current.intensity = walkSkipped('fill') ? 0 : FILL * k * light.sky;
      fill.current.color.set(tint('#fff3e2', light));
      // From over the camera's shoulder: what you look at is never only its own shadow side.
      fill.current.position.set(camera.position.x + (camera.position.x - p.x) * 0.5, camera.position.y + 6, camera.position.z + (camera.position.z - p.z) * 0.5);
      fill.current.target.position.set(p.x, p.y + 1, p.z);
      fill.current.target.updateMatrixWorld();
    }
    fog.set(tint(c.fog, light));
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(fog);
    if (scene.background instanceof THREE.Color) scene.background.copy(fog);
    if (sky.current) sky.current.color.set(tint('#ffffff', light));
    // The sun or the moon, low in the sky where the light comes from.
    if (disc.current) {
      disc.current.position.set(camera.position.x + light.dir.x * 380, light.dir.y * 380, camera.position.z + light.dir.z * 380);
      disc.current.lookAt(camera.position);
      (disc.current.material as THREE.MeshBasicMaterial).color.set(light.night > 0.5 ? '#e8ecf4' : light.colour);
    }
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={[c.skyTop, c.low, 0.55 * (land.light ?? 1)]} />
      <directionalLight ref={sun} castShadow={casting} position={[70, 55, 30]} intensity={1.35 * (land.light ?? 1)} color={c.sun} />
      <directionalLight ref={fill} intensity={FILL} />
      <mesh ref={disc} renderOrder={-1} layers={NO_INK_LAYER}>
        <circleGeometry args={[9, 24]} />
        <meshBasicMaterial color={c.sun} fog={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

/** A mesh with its ink outline: the same shape, a little larger, drawn inside out in ink. */
function Inked({ children, position, rotation, scale = 1, colour, ramp }: { children: React.ReactElement; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; colour: string; ramp: THREE.Texture }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh>
        {children}
        <meshToonMaterial color={colour} gradientMap={ramp} />
      </mesh>
      <mesh scale={1.08} material={INK}>
        {children}
      </mesh>
    </group>
  );
}

/**
 * The cultivator: a stand-in built of simple shapes in the player portraits' colours (bone-white
 * robe, jade trim, black hair), until the real model arrives (M19.4). It bobs and swings its arms
 * as it walks, faster as it runs; Reduced motion keeps it still but for turning.
 */
function Cultivator({ walker, gender, still, ramp }: { walker: FigureWalker; gender: 'male' | 'female'; still: boolean; ramp: THREE.Texture }) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const phase = useRef(0);
  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);
  // Made here, so freed here: otherwise every walk opened left one more shadow on the graphics card.
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);
  useFrame((_, dt) => {
    const m = walker.mover;
    if (!root.current) return;
    // The drawn figure has no knees to bend: in the saddle it is simply lifted onto the seat.
    root.current.position.set(m.x, m.y + (walker.riding ? seatHeight(walker.riding) - 0.9 : 0), m.z);
    root.current.rotation.y = m.facing;
    const speed = Math.hypot(m.vx, m.vz);
    phase.current += dt * speed * 1.6;
    const swing = still ? 0 : Math.sin(phase.current) * Math.min(1, speed / 5) * 0.7;
    if (armL.current) armL.current.rotation.x = swing;
    // A strike (M19.6): the right arm comes up and across, whatever the legs are doing.
    const strike = walker.striking > 0 ? Math.sin((1 - walker.striking / STRIKE_SWING) * Math.PI) : 0;
    if (armR.current) armR.current.rotation.x = strike > 0 ? -2.3 * strike : -swing;
    if (body.current) body.current.position.y = still ? 0 : Math.abs(Math.sin(phase.current)) * Math.min(1, speed / 5) * 0.08;
    // The shadow stays on the ground under a jump, and shrinks as the figure rises.
    if (shadow.current) {
      const below = walker.ground.height(m.x, m.z);
      shadow.current.position.set(m.x, below + 0.04, m.z);
      shadow.current.scale.setScalar(Math.max(0.4, 1 - (m.y - below) * 0.15));
    }
  });
  const robe = '#ebe6d8';
  const jade = '#2f8a68';
  const hair = '#17181b';
  const skin = '#e6c4a0';
  return (
    <>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.8, 20]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>
      <group ref={root}>
        <group ref={body}>
          {/* The robe, flaring to the ground, with a jade hem and sash. */}
          <Inked position={[0, 0.62, 0]} colour={robe} ramp={ramp}><cylinderGeometry args={[0.3, 0.52, 1.24, 12]} /></Inked>
          <Inked position={[0, 0.06, 0]} colour={jade} ramp={ramp}><cylinderGeometry args={[0.53, 0.53, 0.12, 12]} /></Inked>
          <Inked position={[0, 1.5, 0]} colour={robe} ramp={ramp}><cylinderGeometry args={[0.26, 0.3, 0.62, 12]} /></Inked>
          <Inked position={[0, 1.22, 0]} colour={jade} ramp={ramp}><cylinderGeometry args={[0.31, 0.31, 0.14, 12]} /></Inked>
          {/* The collar crossing at the front. */}
          <mesh position={[0, 1.62, 0.2]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[0.1, 0.34, 0.05]} />
            <meshToonMaterial color={jade} gradientMap={ramp} />
          </mesh>
          <Inked position={[0, 2.0, 0]} colour={skin} ramp={ramp}><sphereGeometry args={[0.24, 16, 12]} /></Inked>
          {/* Hair: a cap, a knot on top, and for her, a fall down the back. */}
          {/* Tipped back, so it covers the back of the head as well as the top. */}
          <Inked position={[0, 2.04, -0.04]} rotation={[-0.75, 0, 0]} colour={hair} ramp={ramp}><sphereGeometry args={[0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.8]} /></Inked>
          <Inked position={[0, 2.3, -0.04]} colour={hair} ramp={ramp}><sphereGeometry args={[0.11, 10, 8]} /></Inked>
          {gender === 'female' && (
            <Inked position={[0, 1.66, -0.22]} rotation={[0.15, 0, 0]} colour={hair} ramp={ramp}><boxGeometry args={[0.3, 0.7, 0.08]} /></Inked>
          )}
          <mesh position={[0.05, 2.3, 0.04]}>
            <boxGeometry args={[0.28, 0.04, 0.04]} />
            <meshToonMaterial color={jade} gradientMap={ramp} />
          </mesh>
          {/* Arms in wide sleeves, swinging from the shoulder. */}
          <group ref={armL} position={[-0.36, 1.74, 0]}>
            <Inked position={[0, -0.33, 0]} rotation={[0, 0, 0.12]} colour={robe} ramp={ramp}><cylinderGeometry args={[0.1, 0.16, 0.68, 8]} /></Inked>
            <Inked position={[0.04, -0.72, 0]} colour={skin} ramp={ramp}><sphereGeometry args={[0.07, 8, 6]} /></Inked>
          </group>
          <group ref={armR} position={[0.36, 1.74, 0]}>
            <Inked position={[0, -0.33, 0]} rotation={[0, 0, -0.12]} colour={robe} ramp={ramp}><cylinderGeometry args={[0.1, 0.16, 0.68, 8]} /></Inked>
            <Inked position={[-0.04, -0.72, 0]} colour={skin} ramp={ramp}><sphereGeometry args={[0.07, 8, 6]} /></Inked>
          </group>
        </group>
      </group>
    </>
  );
}

/**
 * You: the 3D model, if one has been made (M19.7). In the walk the scene is not shown until it has
 * come (entry.ts), and if it will not load the walk offers Retry, so the old drawn figure is never
 * seen swapping for it. Where nothing waits for it (a room), the drawn figure walks while it
 * downloads, and stays if it fails.
 */
export function PlayerFigure({ walker, gender, still, ramp, sword = true }: { walker: FigureWalker; gender: 'male' | 'female'; still: boolean; ramp: THREE.Texture; sword?: boolean }) {
  const url = modelFor(gender);
  const key = url ? `player:${url}` : null;
  const watch = useExpect(key, 'Your figure', url, 'need');
  const attempt = useAttempt();
  // Failed on this try: Retry (a new attempt) tries again.
  const [failedAt, setFailedAt] = useState(-1);
  const [ready, setReady] = useState(false);
  const failed = failedAt === attempt;
  const model = url && !failed;
  return (
    <>
      {model && (
        <ModelFigure
          key={attempt}
          url={url}
          walker={walker}
          ramp={ramp}
          still={still}
          sword={sword}
          onReady={() => {
            setReady(true);
            if (key) watch?.ready(key);
          }}
          onFail={() => {
            setFailedAt(attempt);
            if (key) watch?.fail(key);
          }}
        />
      )}
      {(!url || (!watch && !(model && ready))) && <Cultivator walker={walker} gender={gender} still={still} ramp={ramp} />}
    </>
  );
}

/**
 * Compiles what the scene will draw before it is seen. Models arrive over the first seconds of a
 * walk, and three.js compiles a shader the first time a thing comes into view: turning round, or
 * walking to where a model stood out of sight, waited 100 to 200 ms on it (Cloudrest and Blackwind
 * Marsh, 2026-12-04). Whenever the scene has grown, everything in it is compiled in the background,
 * where the graphics card allows (KHR_parallel_shader_compile), one round at a time.
 */
type Gate = ReturnType<typeof gateShaders>;

/** Holds back what has just arrived until its shaders are built (shaderGate.ts). */
function GateShaders({ gate }: { gate: React.RefObject<Gate | null> }) {
  const { gl, scene, get } = useThree();
  useEffect(() => {
    const g = gateShaders(gl, scene, () => get().camera);
    gate.current = g;
    return () => {
      g.remove();
      gate.current = null;
    };
  }, [gl, scene, get, gate]);
  useFrame(() => gate.current?.flush());
  return null;
}

/** Frames drawn with everything in place, and no shader still being built, before the walk is shown. */
const SETTLED_FRAMES = 3;

/**
 * Shows the walk (entry.ts) once everything waited for has come and been drawn: a few frames in a
 * row with nothing new held back by the shader gate, so the first frame seen is the finished one.
 */
function Reveal({ entry, gate }: { entry: EntryWatch; gate: React.RefObject<Gate | null> }) {
  const settled = useRef(0);
  useFrame(() => {
    if (entry.state().phase !== 'ready') {
      settled.current = 0;
      return;
    }
    settled.current = (gate.current?.waiting() ?? 0) > 0 ? 0 : settled.current + 1;
    if (settled.current >= SETTLED_FRAMES) entry.reveal();
  });
  return null;
}

function WarmShaders({ glow }: { /** The ink pass's glow is drawn (the full drawing): its own shaders too. */ glow: boolean }) {
  const { gl, scene, camera } = useThree();
  const state = useRef({ wait: 0.5, seen: new WeakSet<THREE.Material>(), busy: false });
  useFrame((_, dt) => {
    const st = state.current;
    if (st.busy || (st.wait -= dt) > 0) return;
    st.wait = 1;
    // Only when a material has arrived that was not there before: the pooled effects of a fight and
    // the townsfolk coming and going do not start a round.
    let grown = false;
    const shining: THREE.Object3D[] = [];
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (!m) return;
      for (const x of Array.isArray(m) ? m : [m]) {
        if (st.seen.has(x)) continue;
        st.seen.add(x);
        grown = true;
        if (glow && o.layers.isEnabled(GLOW_LAYER) && o.visible) shining.push(o);
      }
    });
    if (!grown) return;
    compileForGlow(gl, shining, camera, scene);
    st.busy = true;
    gl.compileAsync(scene, camera)
      .catch(() => {})
      .finally(() => (st.busy = false));
  });
  return null;
}

/** Moves the figure on each frame, and eases the camera to where the walker says it should be. */
function Follow({ walker, still, onMove }: { walker: Walker; still: boolean; onMove?: (m: Mover) => void }) {
  const { camera, gl, scene } = useThree();
  // For the frame-time test (e2e-frametime): the renderer and the scene, to switch parts off.
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') Object.assign(window, { __three: { gl, scene } });
  }, [gl, scene]);
  const look = useRef(new THREE.Vector3());
  // Where the camera is headed this frame, one vector reused rather than two new ones a frame.
  const aim = useMemo(() => new THREE.Vector3(), []);
  const first = useRef(true);
  // The shadows are drawn every other frame, turn about with the water's mirror (alternate.ts).
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl]);
  useFrame((_, raw) => {
    nextFrame();
    if (shadowFrame() || walkSkipped('shadow turns')) gl.shadowMap.needsUpdate = true;
    const c = walker.tick(raw);
    const k = first.current || still ? 1 : Math.min(1, raw * 8);
    first.current = false;
    camera.position.lerp(aim.set(c.x, c.y, c.z), k);
    look.current.lerp(aim.set(c.look.x, c.look.y, c.look.z), k === 1 ? 1 : Math.min(1, raw * 12));
    camera.lookAt(look.current);
    onMove?.(walker.mover);
  });
  return null;
}

export function WalkScene({ entry, walker, people, followers = [], gender, sword = true, still, ready, found, hunt, worldSec, weather, light, bare = false, glow = true, crispInk = false, life = [], water, mist = 0, season = 'summer', onMove, onNear, smooth, onSharpness, onLighter }: {
  /** What the walk waits for before it is shown (entry.ts); none, and it is shown as it comes. */
  entry?: EntryWatch;
  walker: Walker;
  people: People;
  /** Who walks with you: your companion, a disciple, your beasts (followers.ts). */
  followers?: Follower[];
  gender: 'male' | 'female';
  /** Carries the jian at the hip (sword.ts): on the sword path. */
  sword?: boolean;
  still: boolean;
  /** Which gathering spots can be picked now, and which secrets are found (M19.5). */
  ready: boolean[];
  found: Set<string>;
  /** The hunt (M19.6), drawn in the same scene and the same banded light. */
  hunt?: (ramp: THREE.Texture) => ReactNode;
  /** The game clock, for the light (M19.7), and the weather it brings. */
  worldSec: () => number;
  weather: Weather;
  /** Drawn lighter (M19.8): no ink pass, fewer trees and rocks, lighter weather. */
  light: boolean;
  /**
   * Drawn lightest (Adorian and Blackshard, 2026-11-26: the lighter drawing still lagged in the mortal
   * towns, worst near grass and in rain): no grass, no falling weather and no small life at all.
   */
  bare?: boolean;
  /** The soft glow round things that shine (InkPass, glow.ts): off with the effects setting. */
  glow?: boolean;
  /** The small life of the place round you (life.ts): fireflies, butterflies, blossom, embers. */
  life?: { kind: LifeKind; strength: number }[];
  /** Open water nearby (walkSound.ts), and how thick the mist lies on it now (0 to 1). */
  water?: { x: number; z: number }[];
  mist?: number;
  /** For the grass (grass.ts): golden in autumn, thin in winter. */
  season?: SeasonId;
  onMove?: (m: Mover) => void;
  onNear: (npc: Npc | null) => void;
  /** Called when the walk has to give up sharpness, or switch to the lighter drawing, to stay smooth (smooth.ts). */
  /** The ink's lines drawn at the screen's own size (InkPass): a desktop on the fuller drawing, until the frames run slow. */
  crispInk?: boolean;
  /** What the walk has given up to keep smooth this visit (smooth.ts), kept across redraws. */
  smooth: SmoothMemory;
  /** The extra sharpness given up (false) or tried again (true). */
  onSharpness?: (sharp: boolean) => void;
  /** The lighter drawing taken on for this visit (true) or put back (false). */
  onLighter?: (lighter: boolean) => void;
}) {
  // Mirrored water, until the walk decides it cannot afford it (smooth.ts).
  const [reflecting, setReflecting] = useState(true);
  const land = walker.land;
  const site = walker.site;
  // The town's worn ground (streets.ts): paving, earth, baked once.
  const street = useMemo(() => {
    const strokes = walkSkipped('streets') ? [] : strokesOf(site);
    return strokes.length ? maskOf(strokes) : null;
  }, [site]);
  const onStreet = useCallback((x: number, z: number) => {
    const at = streetAt(street, x, z);
    return at.pave > 0.2 || at.earth > 0.55;
  }, [street]);
  // Nothing wild grows on a find, in front of a waystone, or through a landmark.
  const clear = useMemo(() => {
    const keep = [
      ...site.spots.map((x) => ({ x: x.x, z: x.z, r: 3 })),
      ...site.secrets.map((x) => ({ x: x.x, z: x.z, r: 3 })),
      ...site.waystones.map((x) => ({ x: x.x, z: x.z, r: 6 })),
      // A landmark stands in a glade of its own, so it can be seen from the path to it.
      ...site.landmarks.map((x) => ({ x: x.x, z: x.z, r: LANDMARK_SIZE[x.kind] + 10 })),
      // Nothing grows in a terrace pond (site.ts, pondSpots).
      ...(site.land.lakes ?? []).filter((l) => l.surface !== undefined).map((l) => ({ x: l.x, z: l.z, r: l.r + l.bank })),
      // A hunting ground is open ground, where you can see what is coming (M19.6).
      ...site.grounds.map((g) => ({ x: g.x, z: g.z, r: g.r * 0.8 })),
    ];
    // Nor in a terrace's channel (channels.ts).
    const channels = (site.land.rivers ?? []).filter((r) => r.surface !== undefined);
    return (p: { x: number; z: number }) => !keep.some((k) => Math.hypot(p.x - k.x, p.z - k.z) < k.r) && !inChannel(channels, p.x, p.z, 0.6) && !onStreet(p.x, p.z);
  }, [site, onStreet]);
  const ramp = useMemo(() => toonRamp(), []);
  const focus = useCallback(() => walker.mover, [walker]);
  // Where the walk began: what stands near it is waited for before the walk is shown (entry.ts).
  const [start] = useState(() => ({ x: walker.mover.x, z: walker.mover.z }));
  const gate = useRef<Gate | null>(null);
  // Contact shading (contact.ts): the moving patches are put each frame, the town's laid once.
  const marks = useMemo(() => new FootMarks(), []);
  const footings = useMemo(() => piecePatches([...site.pieces, ...people.props]).map((p) => ({ ...p, y: walker.rough(p.x, p.z) })), [site, people.props, walker]);
  // The land is wider than the first walks' (M19.2), so there is more of it to grow on.
  const many = light ? 0.9 : 1.6;
  // A marsh's dead trees stand in its water; nothing stands in lava.
  // On a windy region's ridges the trees lean one way (placement.ts, windBent).
  // Where the region's map paints a grove (site.ts, GROVES), those trees stand as planted, and
  // nothing of the forest's own stands among them.
  const trees = useMemo(() => {
    const wild = scatter(land, Math.round(land.trees.count * many), 1, { inWater: land.trees.kind === 'dead' && !land.lava })
      .filter(clear)
      .filter((t) => !site.planted.some((p) => Math.hypot(p.x - t.x, p.z - t.z) < 4.5));
    const planted = site.planted.map((p) => ({ x: p.x, z: p.z, y: heightAt(land, p.x, p.z), scale: p.scale, turn: (p.x * 7.3 + p.z * 3.1) % (Math.PI * 2), model: p.model }));
    return [...windBent(site.regionId, { land }, wild), ...planted];
  }, [land, clear, many, site]);
  const rock = useMemo(() => {
    // Faceted: every face its own normal, as a hewn stone reads in ink.
    const g = colourGeometry(new THREE.DodecahedronGeometry(0.9, 0), land.rocks.colour);
    g.computeVertexNormals();
    return g;
  }, [land]);
  const rocks = useMemo(() => scatter(land, Math.round(land.rocks.count * many), 2, { maxSlope: 1.6 }).filter(clear), [land, clear, many]);
  const c = land.colours;
  // Koi in the ponds (koi.ts): fewer in the lighter drawing.
  const koi = useMemo(() => koiOf(site, light ? 7 : 14), [site, light]);
  const grass = useMemo(() => grassFor(site.regionId, season), [site.regionId, season]);
  const grassTint = useMemo(() => grassColours(c, season, !!grass?.reeds), [c, season, grass?.reeds]);
  // Grass grows where nothing else is kept clear: not on a find, a waystone or a landmark's glade.
  const grows = useMemo(() => {
    const keep = [
      ...site.spots.map((x) => ({ x: x.x, z: x.z, r: 1.6 })),
      ...site.waystones.map((x) => ({ x: x.x, z: x.z, r: 3 })),
      ...site.landmarks.map((x) => ({ x: x.x, z: x.z, r: LANDMARK_SIZE[x.kind] })),
      ...(site.land.lakes ?? []).filter((l) => l.surface !== undefined).map((l) => ({ x: l.x, z: l.z, r: l.r + l.bank * 0.5 })),
    ];
    const channels = (site.land.rivers ?? []).filter((r) => r.surface !== undefined);
    // Nor through the paving, nor where feet have worn the earth bare.
    return (x: number, z: number) => grassAt(site, x, z, keep) && !inChannel(channels, x, z) && !onStreet(x, z);
  }, [site, onStreet]);
  const skyMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const sceneWeather = useMemo(() => (light ? { ...weather, strength: weather.strength * 0.5 } : weather), [light, weather]);
  const lifeWater = useMemo(() => water && { points: water, level: land.waterLevel, colour: c.fog }, [water, land.waterLevel, c.fog]);
  // Mist and weather are thicker fog: they close the distance in.
  const fogFar = land.fogFar * (weather.kind === 'mist' ? 1 - weather.strength * 0.45 : weather.kind === 'storm' || weather.kind === 'dust' ? 0.75 : 1);
  return (
    <EntryContext.Provider value={entry ?? null}>
      <color attach="background" args={[c.fog]} />
      <fog attach="fog" args={[c.fog, 30, fogFar]} />
      {/* Lit from the hour's sun, low and from one side most of the day, so the banded shading
          shows the land's shape. Brighter light washed every slope the same chalky green. */}
      <M.DayLight land={land} worldSec={worldSec} storm={weather.kind === 'storm'} still={still} sky={skyMaterial} focus={focus} />
      <M.Sky land={land} material={skyMaterial} />
      <M.Stars land={land} worldSec={worldSec} />
      <M.FarMountains land={land} worldSec={worldSec} />
      <M.MistBand land={land} worldSec={worldSec} />
      <M.FloatingIsles land={land} worldSec={worldSec} />
      <M.Birds land={land} worldSec={worldSec} still={still} />
      <M.HorizonGlow land={land} worldSec={worldSec} />
      <M.Clouds land={land} worldSec={worldSec} cover={light ? 0.6 : 1} />
      <M.Land land={land} ramp={ramp} street={street} />
      {/* Mirrored water costs a second drawing of the scene, so the lighter setting keeps it flat. */}
      {land.lava || light || !reflecting ? <M.Water land={land} /> : <M.ReflectiveWater land={land} />}
      <NotMirrored name="ponds">
        <M.PondWater land={land} ramp={ramp} />
        <M.KoiScene koi={koi} waterColour={c.water} still={still} ramp={ramp} />
      </NotMirrored>
      <KeepSmooth
        light={light}
        reflecting={!land.lava && !light && reflecting}
        crisp={crispInk && !light}
        memory={smooth}
        onEase={(ease, back) => (ease === 'sharpness' ? onSharpness?.(back) : ease === 'reflections' ? setReflecting(back) : onLighter?.(!back))}
      />
      <group name="forest">
        <M.Forest land={land} regionId={site.regionId} placed={trees} ramp={ramp} walker={walker} still={still} />
      </group>
      {/* The small things the water does not mirror (Scenery.tsx, NotMirrored). */}
      <NotMirrored name="small">
        {!light && <M.Undergrowth land={land} regionId={site.regionId} ramp={ramp} clear={clear} many={many} trees={trees} />}
        {grass && !bare && (
          <M.GrassScene
            look={grass}
            colours={grassTint}
            walker={walker}
            ramp={ramp}
            still={still}
            light={light}
            wind={weather.kind === 'storm' ? 2.2 : weather.kind === 'snow' || weather.kind === 'dust' ? 1.5 : 1}
            allowed={grows}
          />
        )}
        <Patches geometry={rock} placed={rocks} ramp={ramp} outline tallness={land.rocks.tall ? 2.6 : 1} />
      </NotMirrored>
      <M.SiteScene site={walker.site} ramp={ramp} from={start} />
      <NotMirrored name="people">
        <M.WildsScene site={walker.site} walker={walker} ramp={ramp} ready={ready} found={found} still={still} />
        {hunt?.(ramp)}
        <M.PeopleScene site={walker.site} npcs={people.npcs} props={people.props} walker={walker} still={still} ramp={ramp} worldSec={worldSec} onNear={onNear} marks={marks} />
        <M.FollowersScene followers={followers} walker={walker} still={still} ramp={ramp} marks={marks} />
        {/* With no sun shadows (the lighter drawing) the patches carry it all, so they are darker. */}
        {!walkSkipped('contact') && <M.ContactShadows walker={walker} marks={marks} still={footings} strength={light ? 1 : 0.6} />}
      </NotMirrored>
      <M.PlayerFigure walker={walker} gender={gender} still={still} ramp={ramp} sword={sword} />
      {site.fall && <M.WaterfallScene fall={site.fall} still={still} water={c.water} />}
      {site.falls.map((f, i) => <M.WaterfallScene key={i} fall={f} still={still} water={c.water} />)}
      <NotMirrored name="weather">
        {!bare && <M.WeatherScene weather={sceneWeather} still={still} fog={c.fog} ground={walker.rough} />}
        {!bare && <M.LifeScene life={life} still={still} light={light} ground={walker.rough} water={lifeWater} mist={mist} />}
      </NotMirrored>
      <Follow walker={walker} still={still} onMove={onMove} />
      {!walkSkipped('gate') && <GateShaders gate={gate} />}
      {entry && <Reveal entry={entry} gate={gate} />}
      {!walkSkipped('warm') && <WarmShaders glow={!light && glow} />}
      {!light && <InkPass glow={glow} crisp={crispInk} />}
    </EntryContext.Provider>
  );
}

/**
 * The scene's parts, each drawn up again only when what it is given changes. The game ticks ten
 * times a second and the walk's page with it; without these, every tick drew the whole world up
 * again in React, and those frames were twice as slow (docs/FRAME_TIME_REPORT.md, 2026-11-20).
 */
const M = {
  DayLight: memo(DayLight),
  Sky: memo(Sky),
  Stars: memo(Stars),
  FarMountains: memo(FarMountains),
  MistBand: memo(MistBand),
  FloatingIsles: memo(FloatingIsles),
  Birds: memo(Birds),
  HorizonGlow: memo(HorizonGlow),
  Clouds: memo(Clouds),
  Land: memo(Land),
  Water: memo(Water),
  ReflectiveWater: memo(ReflectiveWater),
  PondWater: memo(PondWater),
  KoiScene: memo(KoiScene),
  Forest: memo(Forest),
  Undergrowth: memo(Undergrowth),
  GrassScene: memo(GrassScene),
  SiteScene: memo(SiteScene),
  WildsScene: memo(WildsScene),
  PeopleScene: memo(PeopleScene),
  FollowersScene: memo(FollowersScene),
  ContactShadows: memo(ContactShadows),
  PlayerFigure: memo(PlayerFigure),
  WaterfallScene: memo(WaterfallScene),
  WeatherScene: memo(WeatherScene),
  LifeScene: memo(LifeScene),
};

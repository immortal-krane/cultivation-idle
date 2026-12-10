import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { glowing } from './glow';
import { pastFog } from './fogCull';
import { patches } from './placement';
import * as THREE from 'three';
import { loadGltf } from './gltf';
import type { Plaque } from './architecture';
import { anchorLocal } from './townPlan';
import { afloat, changesColour, eavesOf, fitBuilding, GLOW_OF, GLOWING_PAINT_OF, glowingPaint, groupKey, keepsGilt, keptColours, paintedIn, plinthOf, SIGN_AT, signOn, skyLightOf, turnOf, type Box } from './buildingModels';
import { hullMaterial } from './kit';
import { PlaqueMesh } from './Plaques';
import { outlinedTriangles } from './playerModel';
import { unpacked } from './unpacked';
import { repaint, type PaintDone, type PaintJob } from './paintJob';
import type { Piece, Style } from './site';

/**
 * The buildings that have 3D models (buildingModels.ts), drawn from them: every copy of one model in
 * one style in a single draw, in the scene's banded light and ink, each stood on its piece. Until a
 * group is ready its pieces are drawn from shapes (SiteScene asks `onReady` which are).
 *
 * Making a group ready (repainting its model in the place's colours, laying out its copies) is
 * done one group a frame, so arriving in a town does not stop the world while it is built: done all
 * at once, a town of a dozen kinds held the page still for seconds on a slow machine. The groups
 * made ready together are reported together, so the shapes are drawn again once, not once each.
 */

export interface BuildingGroup {
  name: string;
  url: string;
  style: Style;
  pieces: Piece[];
  /** The water's height, where a model that floats (a boat) is drawn. */
  water: number;
}

interface Model {
  name: string;
  geometry: THREE.BufferGeometry;
  /** The big parts only, for the outline (outlinedTriangles). */
  shell: THREE.BufferGeometry;
  map: THREE.Texture | null;
  box: Box;
  /** Where on the model each pixel of its paint lies (paintZones), worked out when first needed. */
  zones: Uint8Array | null | undefined;
  /** Which part each pixel of its paint is (paintParts), worked out when first repainted. */
  parts: Int8Array | null | undefined;
  /** The light its paint gives (glowingPaint), worked out when first needed. */
  light: THREE.Texture | null | undefined;
}

/** Each model is fetched once a visit, however many regions are walked. */
const loading = new Map<string, Promise<Model>>();

function loadModel(url: string, name: string): Promise<Model> {
  let hit = loading.get(url);
  if (!hit) {
    hit = loadGltf(url).then((gltf) => {
      gltf.scene.updateMatrixWorld(true);
      let found: THREE.Mesh | null = null;
      gltf.scene.traverse((o) => {
        if (!found && (o as THREE.Mesh).isMesh) found = o as THREE.Mesh;
      });
      if (!found) throw new Error(`${url} has no mesh`);
      const mesh = found as THREE.Mesh;
      const geometry = unpacked(mesh.geometry).applyMatrix4(mesh.matrixWorld).rotateY(turnOf(name));
      geometry.computeBoundingBox();
      const b = geometry.boundingBox!;
      const shell = geometry.clone();
      if (geometry.index) shell.setIndex(outlinedTriangles(geometry.attributes.position.array, geometry.index.array));
      const map = (mesh.material as THREE.MeshStandardMaterial).map ?? null;
      return { name, geometry, shell, map, zones: undefined, parts: undefined, light: undefined, box: { min: [b.min.x, b.min.y, b.min.z], max: [b.max.x, b.max.y, b.max.z] } };
    });
    loading.set(url, hit);
  }
  return hit;
}

/** The light the model's paint gives, the same everywhere (GLOWING_PAINT_OF), or none. */
function lightOf(model: Model): THREE.Texture | null {
  if (model.light === undefined) {
    model.light = null;
    const glowing = GLOWING_PAINT_OF[model.name];
    const map = model.map;
    if (glowing && map) {
      const image = map.image as CanvasImageSource & { width: number; height: number };
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const g = canvas.getContext('2d', { willReadFrequently: true });
      if (g) {
        g.drawImage(image, 0, 0);
        const data = g.getImageData(0, 0, canvas.width, canvas.height);
        if (glowingPaint(data.data, glowing.colours, glowing.reach)) {
          g.putImageData(data, 0, 0);
          const t = new THREE.CanvasTexture(canvas);
          t.flipY = map.flipY;
          t.colorSpace = map.colorSpace;
          model.light = t;
        }
      }
    }
  }
  return model.light;
}

/** The paint worker (paint.worker.ts), started when first needed; null where there is none. */
let worker: Worker | null | undefined;
const waiting = new Map<number, (done: PaintDone | null) => void>();
let nextJob = 1;

function painter(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker = typeof Worker === 'undefined' ? null : new Worker(new URL('./paint.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    worker = null;
  }
  if (worker) {
    worker.onmessage = (e: MessageEvent<PaintDone & { id: number }>) => {
      const { id, ...done } = e.data;
      waiting.get(id)?.(done);
      waiting.delete(id);
    };
    // A worker that cannot start or breaks: the page repaints for itself from then on.
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      for (const back of waiting.values()) back(null);
      waiting.clear();
    };
  }
  return worker;
}

/**
 * Repaints in the worker if there is one, else here. The job's pixels go to the worker, so `again`
 * makes the job anew should the worker fail on the way.
 */
function repaintSoon(again: () => PaintJob): Promise<PaintDone> {
  const w = painter();
  if (!w) return Promise.resolve(repaint(again()));
  const job = again();
  const id = nextJob++;
  return new Promise<PaintDone>((resolve) => {
    waiting.set(id, (done) => resolve(done ?? repaint(again())));
    w.postMessage({ id, ...job }, [job.pixels.buffer, job.guide.buffer]);
  });
}

/**
 * The model's paint in a place's colours (buildingModels.ts), or as it is where they are its own.
 * Reading the paint's pixels is done here; the repainting itself, the slow part, in the paint
 * worker, so arriving in a town does not stop the picture for each kind of building.
 */
async function paintFor(model: Model, style: Style): Promise<THREE.Texture | null> {
  const { map, name } = model;
  if (!map || !changesColour(paintedIn(name), style)) return map;
  const image = map.image as CanvasImageSource & { width: number; height: number };
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return map;
  const small = document.createElement('canvas');
  small.width = Math.max(1, Math.round(image.width / 4));
  small.height = Math.max(1, Math.round(image.height / 4));
  small.getContext('2d')?.drawImage(image, 0, 0, small.width, small.height);
  const { geometry } = model;
  const uv = geometry.attributes.uv;
  const job = (): PaintJob => {
    // A softened copy says which part each pixel belongs to (recolour): the paint shrunk to a quarter
    // and stretched back, which every browser does smoothly.
    g.drawImage(small, 0, 0, canvas.width, canvas.height);
    const guide = g.getImageData(0, 0, canvas.width, canvas.height);
    g.drawImage(image, 0, 0);
    const data = g.getImageData(0, 0, canvas.width, canvas.height);
    const known = model.parts !== undefined && model.zones !== undefined;
    return {
      pixels: data.data,
      guide: guide.data,
      width: canvas.width,
      height: canvas.height,
      from: paintedIn(name),
      to: style,
      gilt: keepsGilt(name),
      keep: keptColours(name),
      plinth: plinthOf(name),
      mesh: !known && uv && geometry.index ? { position: geometry.attributes.position.array, uv: uv.array, index: geometry.index.array } : null,
      parts: model.parts,
      zones: model.zones,
    };
  };
  const done = await repaintSoon(job);
  model.parts = done.parts;
  model.zones = done.zones;
  if (!done.changed) return map;
  g.putImageData(new ImageData(done.pixels as Uint8ClampedArray<ArrayBuffer>, canvas.width, canvas.height), 0, 0);
  const t = new THREE.CanvasTexture(canvas);
  t.flipY = map.flipY;
  t.colorSpace = map.colorSpace;
  t.wrapS = map.wrapS;
  t.wrapT = map.wrapT;
  t.anisotropy = 4;
  return t;
}

/** Soft light reads darker than the bands' lit side, which every town's lighting was set for. */
const SOFT_LIGHT_LIFT = new THREE.Color(1.35, 1.35, 1.35);

/** The ink round a building, in metres, as the shapes' (SiteScene), and how far it is set back. */
const INK = 0.025;
const INK_BEHIND = 0.25;

interface Built {
  solid: THREE.InstancedMesh;
  outline: THREE.InstancedMesh;
  /** Its glowing parts (GLOW_OF), each one draw for every copy. */
  glows: THREE.InstancedMesh[];
  body: THREE.Material;
  ink: THREE.Material;
  map: THREE.Texture | null;
  plaques: Plaque[];
}

function build(group: BuildingGroup, model: Model, map: THREE.Texture | null): Built {
  const light = lightOf(model);
  // Soft light, not the three bands the rest of the kit is drawn in. A generated model's faces lie at
  // uneven angles, and a hard band cut across them left dark wedges on plain walls. The owner found them
  // rough beside a game with simple, softly lit buildings.
  const body = new THREE.MeshLambertMaterial({ map, color: SOFT_LIGHT_LIFT, ...(light ? { emissive: 0xffffff, emissiveMap: light } : {}) });
  // The light from the sky and the ground without its colour: a wall in shade otherwise takes the grass's green.
  // More of it for a model whose paint is dark (skyLightOf), or its shaded side is black.
  const sky = skyLightOf(group.name);
  body.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `irradiance = vec3(dot(irradiance, vec3(0.299, 0.587, 0.114)) * ${sky.toFixed(2)});\n#include <lights_fragment_end>`,
    );
  };
  // Each amount is a different program, though the function that makes them reads the same.
  body.customProgramCacheKey = () => `building-sky-${sky}`;
  const fits = group.pieces.map((p) => fitBuilding(model.box, p, eavesOf(group.name)));
  const meanScale = fits.reduce((s, f) => s + (f.scale[0] + f.scale[2]) / 2, 0) / fits.length;
  const ink = hullMaterial(INK / meanScale, INK_BEHIND);
  const solid = new THREE.InstancedMesh(model.geometry, body, group.pieces.length);
  const outline = new THREE.InstancedMesh(model.shell, ink, group.pieces.length);
  const m = new THREE.Matrix4();
  const turn = new THREE.Matrix4();
  const shift = new THREE.Matrix4();
  const size = new THREE.Matrix4();
  const sinks = afloat(group.name);
  group.pieces.forEach((p, i) => {
    const { scale, offset } = fits[i];
    m.makeTranslation(p.x, sinks === null ? p.y : group.water - sinks, p.z)
      .multiply(turn.makeRotationY(p.rot))
      .multiply(shift.makeTranslation(offset[0], offset[1], offset[2]))
      .multiply(size.makeScale(scale[0], scale[1], scale[2]));
    solid.setMatrixAt(i, m);
    outline.setMatrixAt(i, m);
  });
  // One patch of the world's copies (Group, patches): culled with its bounds, behind you or past the fog.
  solid.computeBoundingSphere();
  outline.computeBoundingSphere();
  // The glowing parts, in the model's own frame, so each copy's matrix places them too.
  const { min, max } = model.box;
  const span = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const glows = (GLOW_OF[group.name] ?? []).map((g) => {
    const [w, h, d] = g.size.map((f, k) => f * span[k]);
    const geometry = g.shape === 'disc' ? new THREE.CylinderGeometry(w / 2, w / 2, h, 24) : new THREE.BoxGeometry(w, h, d);
    geometry.translate(...(g.at.map((f, k) => min[k] + f * span[k]) as [number, number, number]));
    const glow = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color: g.colour, toneMapped: false }), group.pieces.length);
    for (let i = 0; i < group.pieces.length; i++) {
      solid.getMatrixAt(i, m);
      glow.setMatrixAt(i, m);
    }
    // Culled with its bounds, unlike the buildings: the glow pass is skipped while nothing that
    // shines is in view (InkPass), and a shrine's incense out of sight should not keep it going.
    glow.computeBoundingSphere();
    // Lanterns and lit windows shine (InkPass): a soft halo round each.
    glowing(glow);
    return glow;
  });
  // The names on the pieces that have one, hung on the model's own blank board.
  const at = SIGN_AT[group.name];
  const plaques: Plaque[] = [];
  if (at) {
    for (const p of group.pieces) {
      const hung = signOn(model.box, p, at, eavesOf(group.name));
      // A model with anchors of its own says where its board is (townPlan.ts); the rest are measured (SIGN_AT).
      const board = p.id ? anchorLocal(group.name, 'sign', p) : null;
      const { w, h, emblem } = hung;
      const local: [number, number, number] = board ? [board[0], board[1], board[2] + 0.2] : hung.local;
      const c = Math.cos(p.rot);
      const sn = Math.sin(p.rot);
      const place = (l: [number, number, number]) => ({ x: p.x + l[0] * c + l[2] * sn, y: p.y + l[1], z: p.z - l[0] * sn + l[2] * c, rot: p.rot });
      if (p.label) plaques.push({ ...place(local), w, h, text: p.label });
      if (p.sect && at.emblemUp !== undefined) plaques.push({ ...place(emblem), w: at.emblemSize ?? 1.5, h: at.emblemSize ?? 1.5, sect: p.sect });
    }
  }
  return { solid, outline, glows, body, ink, plaques, map: map !== model.map ? map : null };
}

function dispose(b: Built) {
  b.body.dispose();
  b.ink.dispose();
  b.map?.dispose();
  b.solid.dispose();
  b.outline.dispose();
  for (const g of b.glows) {
    g.geometry.dispose();
    (g.material as THREE.Material).dispose();
    g.dispose();
  }
}

/** Work waiting to be done, one piece a frame. */
const work: (() => void)[] = [];
let working = false;
function soon(task: () => void) {
  work.push(task);
  if (working) return;
  working = true;
  const step = () => {
    work.shift()?.();
    if (work.length) requestAnimationFrame(step);
    else working = false;
  };
  requestAnimationFrame(step);
}

/**
 * A model's copies, in patches of the world (placement.ts, patches), each its own batch: a patch
 * behind the camera, or wholly past the fog (fogCull.ts), is skipped. One batch for every copy was
 * drawn whole in every pass, and the larger Mortal World has four times the land to hold them.
 */
function Group({ group, model, onBuilt }: { group: BuildingGroup; model: Model; onBuilt: (key: string) => void }) {
  const [built, setBuilt] = useState<Built[] | null>(null);
  useEffect(() => {
    let alive = true;
    let made: Built[] = [];
    // The paint first (in the paint worker), then the copies laid out, a frame of their own.
    soon(() => {
      if (!alive) return;
      void paintFor(model, group.style).then((map) => {
        if (!alive) {
          if (map && map !== model.map) map.dispose();
          return;
        }
        soon(() => {
          if (!alive) {
            if (map && map !== model.map) map.dispose();
            return;
          }
          made = patches(group.pieces).map((pieces) => build({ ...group, pieces }, model, map));
          setBuilt(made);
          onBuilt(groupKey(group.name, group.style));
        });
      });
    });
    return () => {
      alive = false;
      made.forEach(dispose);
    };
  }, [group, model, onBuilt]);
  useFrame(({ camera, scene }) => {
    if (!built) return;
    const fogFar = (scene.fog as THREE.Fog | null)?.far;
    for (const b of built) {
      const s = b.solid.boundingSphere;
      if (!s) continue;
      const near = !pastFog(camera.position, fogFar, s.center, s.radius);
      b.solid.visible = near;
      b.outline.visible = near;
    }
  });
  if (!built) return null;
  return (
    <>
      {built.map((b, k) => (
        <group key={k}>
          <primitive object={b.solid} />
          <primitive object={b.outline} />
          {b.glows.map((g, i) => (
            <primitive key={`glow${i}`} object={g} />
          ))}
          {b.plaques.map((p, i) => (
            <PlaqueMesh key={`plaque${i}`} p={p} />
          ))}
        </group>
      ))}
    </>
  );
}

export function BuildingScene({ groups, attempt = 0, onReady, onFail }: {
  groups: BuildingGroup[];
  /** Retry pressed (entry.ts): the models that failed are fetched again. */
  attempt?: number;
  onReady: (keys: string[]) => void;
  /** A model that would not load: its buildings are drawn from shapes. */
  onFail?: (url: string) => void;
}) {
  const [models, setModels] = useState<ReadonlyMap<string, Model>>(new Map());
  // Groups made ready are told to SiteScene together, after the others waiting with them.
  const pending = useRef<string[]>([]);
  const flushing = useRef(false);
  const onBuilt = useCallback(
    (key: string) => {
      pending.current.push(key);
      if (flushing.current) return;
      flushing.current = true;
      soon(() => {
        flushing.current = false;
        onReady(pending.current.splice(0));
      });
    },
    [onReady],
  );
  const urls = useMemo(() => [...new Map(groups.map((g) => [g.url, g.name])).entries()], [groups]);
  const fail = useRef(onFail);
  fail.current = onFail;
  const have = useRef(models);
  have.current = models;
  useEffect(() => {
    let alive = true;
    for (const [url, name] of urls) {
      if (have.current.has(url)) continue;
      loadModel(url, name).then(
        (model) => {
          if (alive) setModels((had) => new Map(had).set(url, model));
        },
        // A model that will not load is forgotten, so Retry fetches it again; meanwhile its pieces are drawn from shapes.
        () => {
          loading.delete(url);
          if (alive) fail.current?.(url);
        },
      );
    }
    return () => {
      alive = false;
    };
  }, [urls, attempt]);
  return (
    <>
      {groups.map((g) => {
        const model = models.get(g.url);
        return model ? <Group key={groupKey(g.name, g.style)} group={g} model={model} onBuilt={onBuilt} /> : null;
      })}
    </>
  );
}

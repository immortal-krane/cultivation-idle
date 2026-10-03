import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Plaque } from './architecture';
import { eavesOf, fitBuilding, keepsGilt, paintedIn, paintZones, plinthOf, recolour, SIGN_AT, signOn, type Box } from './buildingModels';
import { hullMaterial } from './kit';
import { PlaqueMesh } from './Plaques';
import { outlinedTriangles } from './playerModel';
import type { Piece, Style } from './site';

/**
 * The buildings that have 3D models (buildingModels.ts), drawn from them: every copy of one model in
 * one style in a single draw, in the scene's banded light and ink, each stood on its piece. Until a
 * model has arrived its pieces are drawn from shapes (SiteScene asks `onReady` which have).
 */

export interface BuildingGroup {
  name: string;
  url: string;
  style: Style;
  pieces: Piece[];
}

interface Model {
  geometry: THREE.BufferGeometry;
  /** The big parts only, for the outline (outlinedTriangles). */
  shell: THREE.BufferGeometry;
  map: THREE.Texture | null;
  /** Where on the model each pixel of its paint lies (paintZones), for recolouring. */
  zones: Uint8Array | null;
  box: Box;
}

/** Each model is fetched once a visit, however many regions are walked. */
const loading = new Map<string, Promise<Model>>();

function loadModel(url: string, name: string): Promise<Model> {
  let hit = loading.get(url);
  if (!hit) {
    hit = new GLTFLoader().loadAsync(url).then((gltf) => {
      gltf.scene.updateMatrixWorld(true);
      let found: THREE.Mesh | null = null;
      gltf.scene.traverse((o) => {
        if (!found && (o as THREE.Mesh).isMesh) found = o as THREE.Mesh;
      });
      if (!found) throw new Error(`${url} has no mesh`);
      const mesh = found as THREE.Mesh;
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      geometry.computeBoundingBox();
      const b = geometry.boundingBox!;
      const shell = geometry.clone();
      if (geometry.index) shell.setIndex(outlinedTriangles(geometry.attributes.position.array, geometry.index.array));
      const map = (mesh.material as THREE.MeshStandardMaterial).map ?? null;
      const image = map?.image as { width: number; height: number } | undefined;
      const uv = geometry.attributes.uv;
      const zones = image && uv && geometry.index ? paintZones(geometry.attributes.position.array, uv.array, geometry.index.array, image.width, image.height, plinthOf(name)) : null;
      return { geometry, shell, map, zones, box: { min: [b.min.x, b.min.y, b.min.z], max: [b.max.x, b.max.y, b.max.z] } };
    });
    loading.set(url, hit);
  }
  return hit;
}

/** The model's paint in a place's colours (buildingModels.ts), or as it is where they are its own. */
function paintFor(map: THREE.Texture | null, name: string, style: Style, zones: Uint8Array | null): THREE.Texture | null {
  if (!map) return null;
  const image = map.image as CanvasImageSource & { width: number; height: number };
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return map;
  // A softened copy says which part each pixel belongs to (recolour): the paint shrunk to a quarter
  // and stretched back, which every browser does smoothly.
  const small = document.createElement('canvas');
  small.width = Math.max(1, Math.round(image.width / 4));
  small.height = Math.max(1, Math.round(image.height / 4));
  small.getContext('2d')?.drawImage(image, 0, 0, small.width, small.height);
  g.drawImage(small, 0, 0, canvas.width, canvas.height);
  const guide = g.getImageData(0, 0, canvas.width, canvas.height);
  g.drawImage(image, 0, 0);
  const data = g.getImageData(0, 0, canvas.width, canvas.height);
  if (!recolour(data.data, paintedIn(name), style, guide.data, zones ?? undefined, keepsGilt(name))) return map;
  g.putImageData(data, 0, 0);
  const t = new THREE.CanvasTexture(canvas);
  t.flipY = map.flipY;
  t.colorSpace = map.colorSpace;
  t.wrapS = map.wrapS;
  t.wrapT = map.wrapT;
  t.anisotropy = 4;
  return t;
}

/** The ink round a building, in metres, as the shapes' (SiteScene), and how far it is set back. */
const INK = 0.05;
const INK_BEHIND = 0.25;

function Group({ group, model, ramp }: { group: BuildingGroup; model: Model; ramp: THREE.Texture }) {
  const built = useMemo(() => {
    const map = paintFor(model.map, group.name, group.style, model.zones);
    const body = new THREE.MeshToonMaterial({ map, gradientMap: ramp });
    const fits = group.pieces.map((p) => fitBuilding(model.box, p, eavesOf(group.name)));
    const meanScale = fits.reduce((s, f) => s + (f.scale[0] + f.scale[2]) / 2, 0) / fits.length;
    const ink = hullMaterial(INK / meanScale, INK_BEHIND);
    const solid = new THREE.InstancedMesh(model.geometry, body, group.pieces.length);
    const outline = new THREE.InstancedMesh(model.shell, ink, group.pieces.length);
    const m = new THREE.Matrix4();
    const turn = new THREE.Matrix4();
    const shift = new THREE.Matrix4();
    const size = new THREE.Matrix4();
    group.pieces.forEach((p, i) => {
      const { scale, offset } = fits[i];
      m.makeTranslation(p.x, p.y, p.z)
        .multiply(turn.makeRotationY(p.rot))
        .multiply(shift.makeTranslation(offset[0], offset[1], offset[2]))
        .multiply(size.makeScale(scale[0], scale[1], scale[2]));
      solid.setMatrixAt(i, m);
      outline.setMatrixAt(i, m);
    });
    // A town's copies spread across it, so there is nothing to gain from culling them as one.
    solid.frustumCulled = false;
    outline.frustumCulled = false;
    // The names on the pieces that have one, hung on the model's own blank board.
    const at = SIGN_AT[group.name];
    const plaques: Plaque[] = [];
    if (at) {
      for (const p of group.pieces) {
        const { local, w, h, emblem } = signOn(model.box, p, at, eavesOf(group.name));
        const c = Math.cos(p.rot);
        const sn = Math.sin(p.rot);
        const place = (l: [number, number, number]) => ({ x: p.x + l[0] * c + l[2] * sn, y: p.y + l[1], z: p.z - l[0] * sn + l[2] * c, rot: p.rot });
        if (p.label) plaques.push({ ...place(local), w, h, text: p.label });
        if (p.sect && at.emblemUp !== undefined) plaques.push({ ...place(emblem), w: 1.5, h: 1.5, sect: p.sect });
      }
    }
    return { solid, outline, body, ink, plaques, map: map !== model.map ? map : null };
  }, [group, model, ramp]);
  useEffect(
    () => () => {
      built.body.dispose();
      built.ink.dispose();
      built.map?.dispose();
      built.solid.dispose();
      built.outline.dispose();
    },
    [built],
  );
  return (
    <>
      <primitive object={built.solid} />
      <primitive object={built.outline} />
      {built.plaques.map((p, i) => (
        <PlaqueMesh key={i} p={p} />
      ))}
    </>
  );
}

export function BuildingScene({ groups, ramp, onReady }: { groups: BuildingGroup[]; ramp: THREE.Texture; onReady: (name: string) => void }) {
  const [models, setModels] = useState<ReadonlyMap<string, Model>>(new Map());
  const urls = useMemo(() => [...new Map(groups.map((g) => [g.url, g.name])).entries()], [groups]);
  useEffect(() => {
    let alive = true;
    for (const [url, name] of urls) {
      loadModel(url, name).then(
        (model) => {
          if (!alive) return;
          setModels((had) => new Map(had).set(url, model));
          for (const g of groups) if (g.url === url) onReady(g.name);
        },
        // A model that will not load leaves its pieces drawn from shapes.
        () => loading.delete(url),
      );
    }
    return () => {
      alive = false;
    };
  }, [urls, groups, onReady]);
  return (
    <>
      {groups.map((g) => {
        const model = models.get(g.url);
        return model ? <Group key={`${g.name}|${JSON.stringify(g.style)}`} group={g} model={model} ramp={ramp} /> : null;
      })}
    </>
  );
}

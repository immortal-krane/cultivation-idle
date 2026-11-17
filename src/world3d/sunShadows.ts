import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

// Shadows from the sun (the owner's lighting pass, 2026-11-17). Before this the walk had one soft
// blot under the player and nothing else, so trees, halls and people floated on the land. The sun
// now casts real shadows in a square around the player that moves with them; past its edge the
// land is lit as before. Lighter drawing leaves them off, as does a computer drawing in software
// (it has no graphics card to spare): there the blot under the player stays.

/** Half the side of the square around the player where shadows fall, in the walk's units. */
export const SHADOW_REACH = 40;
/** The sun's distance from the player along its direction: far enough to see over a hall. */
const SUN_DISTANCE = 120;
/** A field of grass or flowers: too many tiny shapes to be worth a shadow each. */
const CROWD = 3000;

/** Materials that are lit, and so can take a shadow; everything else is painted flat on purpose. */
function lit(m: THREE.Material): boolean {
  const t = m as THREE.MeshToonMaterial;
  return (t.isMeshToonMaterial || (m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshStandardMaterial).isMeshStandardMaterial) === true;
}

/**
 * Whether a mesh casts and takes shadows: a solid, lit shape. Not the ink outlines (drawn inside
 * out), not see-through cards, sky, water or glow (flat or transparent), not crowds of grass.
 */
export function shadowRole(o: THREE.Object3D): { cast: boolean; receive: boolean } {
  const mesh = o as THREE.Mesh;
  if (!mesh.isMesh) return { cast: false, receive: false };
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const solid = mats.length > 0 && mats.every((m) => m && lit(m) && !m.transparent && m.side !== THREE.BackSide);
  const crowd = (mesh as THREE.InstancedMesh).isInstancedMesh === true && (mesh as THREE.InstancedMesh).count > CROWD;
  return { cast: solid && !crowd, receive: solid };
}

/** Marks every mesh not yet marked; models arrive as they load, so this runs now and then. */
export function markShadows(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o as THREE.Mesh).isMesh || o.userData.shadowRole) return;
    const role = shadowRole(o);
    o.userData.shadowRole = true;
    o.castShadow = role.cast;
    o.receiveShadow = role.receive;
  });
}

/**
 * Puts the sun's shadow box over the player: the light `SUN_DISTANCE` back along its direction
 * from `centre`, looking at it. The centre is moved in whole shadow-map texels across the sun's
 * view, so the shadows' edges do not crawl as you walk.
 */
export function fitShadow(sun: THREE.DirectionalLight, centre: THREE.Vector3, dir: THREE.Vector3) {
  const d = dir.clone().normalize();
  const texel = (SHADOW_REACH * 2) / sun.shadow.mapSize.x;
  // Snap in the sun's own frame: across its view only, along its direction it makes no difference.
  const look = new THREE.Matrix4().lookAt(d, new THREE.Vector3(), Math.abs(d.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0));
  const local = centre.clone().applyMatrix4(look.clone().invert());
  local.x = Math.round(local.x / texel) * texel;
  local.y = Math.round(local.y / texel) * texel;
  const snapped = local.applyMatrix4(look);
  sun.target.position.copy(snapped);
  sun.position.copy(snapped).addScaledVector(d, SUN_DISTANCE);
  sun.target.updateMatrixWorld();
}

/** The sun's shadow settings: a square of `SHADOW_REACH` each way, `size` texels across. */
export function setUpShadow(sun: THREE.DirectionalLight, size: number) {
  const cam = sun.shadow.camera;
  cam.left = cam.bottom = -SHADOW_REACH;
  cam.right = cam.top = SHADOW_REACH;
  cam.near = 1;
  cam.far = SUN_DISTANCE * 2;
  cam.updateProjectionMatrix();
  sun.shadow.mapSize.set(size, size);
  // Toon shading has hard steps, so shadow acne shows at once: pushed off the surface a little.
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 2;
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
}

let software: boolean | null = null;

/**
 * Whether this browser draws in software (no graphics card), as the test browsers do: asked once,
 * of a small context of its own, so the answer is there before the scene's canvas is made.
 */
export function drawsInSoftware(): boolean {
  if (software !== null) return software;
  const ctx = document.createElement('canvas').getContext('webgl2');
  const info = ctx?.getExtension('WEBGL_debug_renderer_info');
  const name = ctx ? String(info ? ctx.getParameter(info.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER)) : '';
  ctx?.getExtension('WEBGL_lose_context')?.loseContext();
  software = /swiftshader|llvmpipe|software|basic render/i.test(name);
  return software;
}

/**
 * The canvas's `shadows` setting: soft-edged shadow maps, unless asked for none or drawing in
 * software. Set on the canvas itself, which owns it: react-three-fiber puts it back on every render.
 */
export function canvasShadows(wanted: boolean): 'percentage' | false {
  return wanted && !drawsInSoftware() ? 'percentage' : false;
}

/**
 * A light's shadows in a canvas whose `shadows` are on (canvasShadows): `fit` sets its shadow box
 * (`size` texels a side), and the meshes that arrive as models load are marked to cast and take
 * them. Returns whether shadows are drawn, for the light's own `castShadow`.
 */
export function useShadows(light: React.RefObject<THREE.DirectionalLight | null>, fit: (light: THREE.DirectionalLight, size: number) => void): boolean {
  const { scene, gl } = useThree();
  const casting = gl.shadowMap.enabled;
  const marked = useRef(0);
  useEffect(() => {
    const s = light.current;
    if (!s || !casting) return;
    scene.add(s.target);
    fit(s, gl.capabilities.maxTextureSize >= 4096 && !matchMedia('(pointer: coarse)').matches ? 2048 : 1024);
    return () => {
      scene.remove(s.target);
    };
  }, [casting, gl, scene, light, fit]);
  useFrame((_, dt) => {
    if (!casting || (marked.current -= dt) > 0) return;
    // Twice a second: models arrive as they load, and take their part in the shadows then.
    marked.current = 0.5;
    markShadows(scene);
  });
  return casting;
}

import * as THREE from 'three';

/**
 * Builds a whole town or sect as one mesh (docs/SPEC.md (M19), M19.2).
 *
 * A town is hundreds of boxes, cylinders and roofs. Drawn one by one, with an ink outline each,
 * that is over a thousand draw calls, which a laptop feels. Instead every part is poured into one
 * geometry with its colour in its vertices: the town is drawn once, its outline once, and its
 * lanterns (which glow, so take no light) once.
 *
 * The outline is the same geometry drawn inside out in ink, with each vertex pushed outward along
 * `inkDir`: the direction from the centre of the part it belongs to. That gives every part an
 * outline of the same thickness whatever its size, which scaling a copy of the whole town could
 * not.
 */

const tmp = new THREE.Vector3();

export class Kit {
  private pos: number[] = [];
  private nrm: number[] = [];
  private col: number[] = [];
  private dir: number[] = [];
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];

  /** Everything added until the matching `pop` is placed by this transform (on top of the last). */
  push(m: THREE.Matrix4) {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
  }

  pop() {
    if (this.stack.length > 1) this.stack.pop();
  }

  /** A transform: moved, then turned about the vertical. */
  static at(x: number, y: number, z: number, rotY = 0): THREE.Matrix4 {
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY), new THREE.Vector3(1, 1, 1));
  }

  /** Adds a part. The geometry is used, not kept: pass a fresh one. */
  add(geo: THREE.BufferGeometry, colour: string, m: THREE.Matrix4 = new THREE.Matrix4()) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(this.stack[this.stack.length - 1].clone().multiply(m));
    g.computeBoundingBox();
    const centre = g.boundingBox!.getCenter(new THREE.Vector3());
    const c = new THREE.Color(colour);
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nrm.push(n.getX(i), n.getY(i), n.getZ(i));
      this.col.push(c.r, c.g, c.b);
      tmp.set(p.getX(i) - centre.x, p.getY(i) - centre.y, p.getZ(i) - centre.z);
      if (tmp.lengthSq() < 1e-9) tmp.set(n.getX(i), n.getY(i), n.getZ(i));
      tmp.normalize();
      this.dir.push(tmp.x, tmp.y, tmp.z);
    }
    g.dispose();
  }

  box(w: number, h: number, d: number, colour: string, x: number, y: number, z: number, rotY = 0, tiltX = 0, tiltZ = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (tiltX) g.rotateX(tiltX);
    if (tiltZ) g.rotateZ(tiltZ);
    this.add(g, colour, Kit.at(x, y, z, rotY));
  }

  cylinder(rTop: number, rBottom: number, h: number, colour: string, x: number, y: number, z: number, sides = 8) {
    this.add(new THREE.CylinderGeometry(rTop, rBottom, h, sides), colour, Kit.at(x, y, z));
  }

  get empty() {
    return this.pos.length === 0;
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('inkDir', new THREE.Float32BufferAttribute(this.dir, 3));
    g.computeBoundingSphere();
    return g;
  }
}

/**
 * A roof: four slopes from the eaves up to a ridge, the eaves' corners lifted in the Chinese
 * manner, and a soffit underneath so it is not hollow seen from below. Its eaves sit at y = 0.
 */
export function roofGeometry(w: number, d: number, rise: number, overhang = 0.9, lift = 0.45): THREE.BufferGeometry {
  const W = w / 2 + overhang;
  const D = d / 2 + overhang;
  const r = Math.max(0.2, W - D * 0.9);
  const E0 = [-W, lift, -D];
  const E1 = [W, lift, -D];
  const E2 = [W, lift, D];
  const E3 = [-W, lift, D];
  // The middle of each eave a little lower than its corners: the curve of a tiled roof.
  const R0 = [-r, rise, 0];
  const R1 = [r, rise, 0];
  const tris = [
    E3, E2, R1, E3, R1, R0, // front
    E1, E0, R0, E1, R0, R1, // back
    E0, E3, R0, // left
    E2, E1, R1, // right
    E0, E1, E2, E0, E2, E3, // underneath
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

/** The material the whole kit is drawn in: its vertex colours, in three bands of light. */
export function bodyMaterial(ramp: THREE.Texture): THREE.Material {
  return new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
}

/** Lanterns and fires: their own colour at full strength, not tone-mapped, taking no light. */
export function glowMaterial(): THREE.Material {
  return new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
}

/**
 * The ink outline for a model made outside the game (a player, a building): its surface pushed out
 * along its normals by `width` (in the model's own units), drawn inside out in ink, and set a little
 * back from the camera (`behind`, in world units). Set back, it still shows round the silhouette,
 * where only the distance lies behind it, but no longer through the folds of a face, a sleeve or an
 * eave, where the model's own surface is nearer. Works for single, skinned and instanced meshes.
 */
export function hullMaterial(width: number, behind: number): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: '#0b0d0e', side: THREE.BackSide });
  // The width and the step back are handed to the shader as numbers of this material's own, not
  // written into its text. Written in, every figure (each fitted to its own scale, so each with its
  // own width) compiled a shader of its own as it arrived: about a hundred of them over the first
  // seconds of a walk, each one a stutter (docs/PERF_AUDIT.md, December 2026). Now they share one.
  const own = { uHullWidth: { value: width }, uHullBehind: { value: behind } };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uHullWidth;\nuniform float uHullBehind;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uHullWidth;')
      .replace('#include <project_vertex>', `#include <project_vertex>
  gl_Position = projectionMatrix * (mvPosition - vec4(0.0, 0.0, uHullBehind, 0.0));`);
  };
  // three.js reuses a compiled shader for every material whose cache key matches. One key for every
  // hull: three.js still runs onBeforeCompile for each material, so each keeps its own two numbers.
  m.customProgramCacheKey = () => 'hull';
  return m;
}

/** The ink outline: the kit drawn inside out, each part's surface pushed out by `width` metres. */
export function inkMaterial(width = 0.05): THREE.Material {
  const m = new THREE.MeshBasicMaterial({ color: '#0b0d0e', side: THREE.BackSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 inkDir;')
      .replace('#include <begin_vertex>', `vec3 transformed = position + inkDir * ${width.toFixed(3)};`);
  };
  // One compiled shader per width (see hullMaterial).
  m.customProgramCacheKey = () => `ink:${width.toFixed(3)}`;
  return m;
}

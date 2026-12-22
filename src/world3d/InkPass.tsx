import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLOW_LAYER, NO_INK_LAYER, seenByGlow } from './glow';
import { walkSkipped } from './skipped';
import { smoothShader } from './smoothShader';

/**
 * The whole-frame ink pass (docs/SPEC.md (M19), M19.7): brush lines where the land's silhouettes
 * break (a ridge against the valley behind it, a hall against the hill), a faint grain of paper,
 * and the corners of the picture a little darker, as a painting's are.
 *
 * Drawn over the finished frame rather than instead of it, so every colour stays the one it was
 * chosen to be (the lava's glow went pale peach once, run through a second pass). The lines come
 * from depth alone: a depth-only pass of the solid world into a small target, then one quad over
 * the screen that inks wherever depth jumps. Painted cut-outs (the monsters) and the weather stay
 * out of the depth pass (layer 1), so they are never boxed in by lines of their own rectangles.
 */

// Things kept out of the ink's depth (cards, sprites, weather) are on NO_INK_LAYER, in glow.ts with
// the other layers; it is passed on from here, where the rest of the walk has always found it.
export { NO_INK_LAYER };
const blurShader = /* glsl */ `
  uniform sampler2D tSource;
  uniform vec2 step;
  varying vec2 vUv;
  void main() {
    // Nine taps of a Gaussian along one direction.
    vec4 c = texture2D(tSource, vUv) * 0.2270270;
    c += texture2D(tSource, vUv + step * 1.3846154) * 0.3162162;
    c += texture2D(tSource, vUv - step * 1.3846154) * 0.3162162;
    c += texture2D(tSource, vUv + step * 3.2307692) * 0.0702703;
    c += texture2D(tSource, vUv - step * 3.2307692) * 0.0702703;
    gl_FragColor = c;
  }
`;

const addShader = /* glsl */ `
  uniform sampler2D tGlow;
  uniform float strength;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(texture2D(tGlow, vUv).rgb * strength, 1.0);
  }
`;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  #include <packing>
  uniform sampler2D tDepth;
  uniform vec2 texel;
  uniform vec2 clip;
  uniform float strength;
  varying vec2 vUv;

  float dist(vec2 uv) {
    float d = texture2D(tDepth, uv).x;
    return -perspectiveDepthToViewZ(d, clip.x, clip.y);
  }

  void main() {
    float c = dist(vUv);
    // Sobel on the log of distance: a jump of the same proportion is the same line near or far.
    float tl = log(dist(vUv + texel * vec2(-1.0, 1.0)));
    float t = log(dist(vUv + texel * vec2(0.0, 1.0)));
    float tr = log(dist(vUv + texel * vec2(1.0, 1.0)));
    float l = log(dist(vUv + texel * vec2(-1.0, 0.0)));
    float r = log(dist(vUv + texel * vec2(1.0, 0.0)));
    float bl = log(dist(vUv + texel * vec2(-1.0, -1.0)));
    float b = log(dist(vUv + texel * vec2(0.0, -1.0)));
    float br = log(dist(vUv + texel * vec2(1.0, -1.0)));
    float gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
    float gy = -bl - 2.0 * b - br + tl + 2.0 * t + tr;
    float edge = length(vec2(gx, gy));
    // Lines fade into the distance, as a brush's do; the sky (nothing there) is never inked.
    float line = smoothstep(0.12, 0.35, edge) * (1.0 - smoothstep(70.0, 190.0, c)) * step(c, clip.y * 0.98);
    // Paper grain, and the corners of the picture a little darker.
    float n = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
    float vignette = smoothstep(0.35, 0.95, distance(vUv, vec2(0.5)));
    float shade = max(line * 0.85, vignette * 0.28 + n * 0.035) * strength;
    gl_FragColor = vec4(0.043, 0.05, 0.055, shade);
  }
`;

const clearWas = new THREE.Color();
/** How far the ink's depth is drawn: a little past where its lines have faded out. */
const INK_FAR = 200;

const viewFrustum = new THREE.Frustum();
const viewMatrix = new THREE.Matrix4();
const GLOW_BIT = 1 << GLOW_LAYER;

/**
 * Whether anything that shines (glow.ts) is drawn and in view. The shining things are looked for in
 * the scene twice a second (they come and go as lanterns light and fireflies rise); each frame only
 * those few are checked against the view. The same look puts every light where the glow's drawing
 * can see it (glow.ts, seenByGlow), before that drawing is ever made.
 */
function shinesInView(scene: THREE.Scene, camera: THREE.Camera, scan: { list: THREE.Object3D[]; frames: number }): boolean {
  if (scan.frames-- <= 0) {
    scan.frames = 30;
    scan.list = [];
    scene.traverse((o) => {
      seenByGlow(o);
      if (o.layers.mask & GLOW_BIT && ((o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints || (o as THREE.Sprite).isSprite || (o as THREE.Line).isLine)) scan.list.push(o);
    });
  }
  if (!scan.list.length) return false;
  viewFrustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  return scan.list.some((o) => {
    for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
    return !o.frustumCulled || viewFrustum.intersectsObject(o);
  });
}

/** The glow's pictures, half the depth's size (or the same, under the frame-time test's 'quarter glow' switch). */
function sizeGlow(t: { a: THREE.WebGLRenderTarget; b: THREE.WebGLRenderTarget }, w: number, h: number): void {
  const k = walkSkipped('quarter glow') ? 1 : 0.5;
  const gw = Math.max(1, Math.round(w * k));
  const gh = Math.max(1, Math.round(h * k));
  if (t.a.width === gw && t.a.height === gh) return;
  t.a.setSize(gw, gh);
  t.b.setSize(gw, gh);
}

const canvasSize = new THREE.Vector2();

/** The texture the finished picture is copied into, made anew when the canvas changes size. */
function pictureOf(gl: THREE.WebGLRenderer, edges: { material: THREE.ShaderMaterial; picture: THREE.FramebufferTexture | null }): THREE.FramebufferTexture {
  const { x: w, y: h } = gl.getDrawingBufferSize(canvasSize);
  const had = edges.picture;
  if (had && had.image.width === w && had.image.height === h) return had;
  had?.dispose();
  const picture = new THREE.FramebufferTexture(w, h);
  // Read between pixels, which is how the smoothing finds its half steps.
  picture.minFilter = THREE.LinearFilter;
  picture.magFilter = THREE.LinearFilter;
  edges.picture = picture;
  feed(edges.material, 'tDiffuse', picture);
  (edges.material.uniforms.resolution.value as THREE.Vector2).set(1 / w, 1 / h);
  return picture;
}

/** Sets a shader's input, for a pass made once and reused every frame. */
function feed(material: THREE.ShaderMaterial, name: string, value: unknown): void {
  material.uniforms[name].value = value;
}

/**
 * `crisp`: the ink's lines found at the screen's own size, not half of it. At half size on an
 * ordinary 1920×1080 screen the lines were a 960×540 drawing laid over the picture, each one two
 * blocky pixels wide: the thing that made the walk look low-resolution (the December 2026 audit).
 * A desktop on the fuller drawing gets the full size; phones, the lighter path and a walk that has
 * eased itself keep the half, which costs a quarter as much.
 *
 * `smooth`: the stair-steps along roofs, branches and the ink's own lines softened (FXAA), last of all.
 * It reads the finished picture off the canvas and draws it back, so no colour is worked out twice.
 * The card's own smoothing (MSAA) cost three times as much here and left the ink's lines as they were.
 */
export function InkPass({ strength = 1, glow = true, crisp = false, smooth = false }: { strength?: number; glow?: boolean; crisp?: boolean; smooth?: boolean }) {
  const size = useThree((st) => st.size);
  // The canvas's own pixels per point: the depth is sized from the picture drawn, not from the page.
  const dpr = useThree((st) => st.viewport.dpr);
  const glowDrawn = useRef(false);
  const scan = useMemo(() => ({ list: [] as THREE.Object3D[], frames: 0 }), []);
  // The glow: the shining things drawn into a half-size picture that shares the solid world's depth
  // (so a lantern behind a hill stays behind it), blurred back and forth, and added over the frame.
  const glowTargets = useMemo(() => {
    const make = () => new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, type: THREE.HalfFloatType });
    return { a: make(), b: make() };
  }, []);
  const glowPasses = useMemo(() => {
    const quad = (material: THREE.ShaderMaterial) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      mesh.frustumCulled = false;
      const s = new THREE.Scene();
      s.add(mesh);
      return s;
    };
    const blur = new THREE.ShaderMaterial({ vertexShader, fragmentShader: blurShader, uniforms: { tSource: { value: null }, step: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
    const add = new THREE.ShaderMaterial({ vertexShader, fragmentShader: addShader, uniforms: { tGlow: { value: null }, strength: { value: 1.1 } }, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false });
    return { blur, add, blurScene: quad(blur), addScene: quad(add) };
  }, []);
  const target = useMemo(() => {
    const t = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true });
    t.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
    return t;
  }, []);
  // The shining things are drawn over the solid world's depth: the depth pass's own target, its
  // colour cleared (it is never read) and used for the glow's first picture.
  const depthOnly = useMemo(() => new THREE.MeshBasicMaterial({ colorWrite: false }), []);
  const overlay = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { tDepth: { value: target.depthTexture }, texel: { value: new THREE.Vector2() }, clip: { value: new THREE.Vector2(0.1, 900) }, strength: { value: strength } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const s = new THREE.Scene();
    s.add(quad);
    return { material, scene: s, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, [target, strength]);

  const edges = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: smoothShader,
      uniforms: { tDiffuse: { value: null }, resolution: { value: new THREE.Vector2() } },
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const s = new THREE.Scene();
    s.add(quad);
    return { material, scene: s, picture: null as THREE.FramebufferTexture | null };
  }, []);

  // Depth at the page's size when crisp, or half the picture's: the half costs a quarter as much.
  // ('half ink' is the performance audit's switch, to measure the two side by side.)
  // Measured against the picture, not the page: on a phone drawing two pixels to the point, half
  // the page's size was a quarter of the picture's, and every line came out four pixels wide in
  // blocks, a staircase round the figure and every roof (the phone HUD's rendering check, 2026-12-04).
  const full = crisp && !walkSkipped('half ink');
  useEffect(() => {
    // Crisp stays at the page's size, as the desktop audit set it.
    const k = full ? 1 : 0.5 * dpr;
    const w = Math.max(1, Math.round(size.width * k));
    const h = Math.max(1, Math.round(size.height * k));
    target.setSize(w, h);
    // The glow is blurred at half the depth's size again (a quarter of the screen's): it is soft
    // through and through, so the smaller picture cannot be told apart, and the blur's passes over
    // a picture this size were a sixth of the whole frame's time (docs/FRAME_TIME_REPORT.md).
    sizeGlow(glowTargets, Math.round(size.width * 0.5), Math.round(size.height * 0.5));
    (overlay.material.uniforms.texel.value as THREE.Vector2).set(1 / w, 1 / h);
  }, [size, target, overlay, glowTargets, full, dpr]);
  useEffect(
    () => () => {
      target.dispose();
      depthOnly.dispose();
      overlay.material.dispose();
      glowTargets.a.dispose();
      glowTargets.b.dispose();
      glowPasses.blur.dispose();
      glowPasses.add.dispose();
      edges.material.dispose();
      edges.picture?.dispose();
      edges.picture = null;
    },
    [target, depthOnly, overlay, glowTargets, glowPasses, edges],
  );

  // Priority 1: after everything has moved, this draws the frame itself (the picture, then the ink).
  useFrame(({ gl, scene, camera }) => {
    const cam = camera as THREE.PerspectiveCamera;
    // 'old ink' (the frame-time test's switch): the depth drawn all the way out, as before.
    const inkFar = walkSkipped('new ink') ? cam.far : Math.min(cam.far, INK_FAR);
    (overlay.material.uniforms.clip.value as THREE.Vector2).set(cam.near, inkFar);
    gl.autoClear = true;
    gl.setRenderTarget(null);
    gl.render(scene, camera);
    if (walkSkipped('ink')) {
      gl.autoClear = false;
      return;
    }
    // Every object's place in the world is worked out by the picture's drawing just now: the depth
    // and the glow reuse it rather than work it all out again (docs/FRAME_TIME_REPORT.md).
    const autoWas = scene.matrixWorldAutoUpdate;
    if (!walkSkipped('matrices once')) scene.matrixWorldAutoUpdate = false;
    // The depth of the solid world alone, only as far as a line can still be seen: the lines fade
    // out by 190 m, and drawing the depth out to the camera's 900 cost the world a second time over.
    const far = cam.far;
    if (far > inkFar) {
      cam.far = inkFar;
      cam.updateProjectionMatrix();
    }
    const layers = camera.layers.mask;
    camera.layers.set(0);
    const was = scene.overrideMaterial;
    const background = scene.background;
    const fog = scene.fog;
    scene.overrideMaterial = depthOnly;
    scene.background = null;
    scene.fog = null;
    // The frame-time test's switch: the undergrowth and stones left out of the depth.
    const small = walkSkipped('small in ink') ? scene.getObjectByName('small') : undefined;
    if (small) small.visible = false;
    gl.setRenderTarget(target);
    gl.clear(true, true, false);
    gl.render(scene, camera);
    if (small) small.visible = true;
    scene.overrideMaterial = was;
    // The shining things, over that depth: into the depth target itself (its colour is never read),
    // then blurred out into the glow targets.
    // Only when something that shines is in view: by day on open ground nothing is, and the glow's
    // drawing and blur cost a sixth of the frame for a picture of nothing (FRAME_TIME_REPORT.md).
    const glowing = glow && !walkSkipped('glow') && (walkSkipped('glow always') || shinesInView(scene, camera, scan));
    glowDrawn.current = glowing;
    if (glowing) {
      sizeGlow(glowTargets, Math.round(size.width * 0.5), Math.round(size.height * 0.5));
      camera.layers.set(GLOW_LAYER);
      gl.setRenderTarget(target);
      gl.getClearColor(clearWas);
      const alphaWas = gl.getClearAlpha();
      gl.setClearColor(0x000000, 0);
      gl.clear(true, false, false);
      gl.render(scene, camera);
      gl.setClearColor(clearWas, alphaWas);
      const w = target.width;
      const h = target.height;
      const stepV = glowPasses.blur.uniforms.step.value as THREE.Vector2;
      let source: THREE.Texture = target.texture;
      // Two rounds, the second wider: a tight core and a soft halo.
      for (const spread of [1, 2.5]) {
        feed(glowPasses.blur, 'tSource', source);
        stepV.set(spread / w, 0);
        gl.setRenderTarget(glowTargets.a);
        gl.render(glowPasses.blurScene, overlay.camera);
        feed(glowPasses.blur, 'tSource', glowTargets.a.texture);
        stepV.set(0, spread / h);
        gl.setRenderTarget(glowTargets.b);
        gl.render(glowPasses.blurScene, overlay.camera);
        source = glowTargets.b.texture;
      }
    }
    scene.background = background;
    scene.fog = fog;
    scene.matrixWorldAutoUpdate = autoWas;
    camera.layers.mask = layers;
    if (cam.far !== far) {
      cam.far = far;
      cam.updateProjectionMatrix();
    }
    gl.setRenderTarget(null);
    gl.autoClear = false;
    gl.render(overlay.scene, overlay.camera);
    if (glowDrawn.current) {
      feed(glowPasses.add, 'tGlow', glowTargets.b.texture);
      gl.render(glowPasses.addScene, overlay.camera);
    }
    if (smooth && !walkSkipped('smooth edges')) {
      gl.copyFramebufferToTexture(pictureOf(gl, edges));
      gl.render(edges.scene, overlay.camera);
    }
    gl.autoClear = true;
  }, 1);
  return null;
}

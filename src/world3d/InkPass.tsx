import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { GLOW_LAYER, NO_INK_LAYER } from './glow';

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

/** Sets a shader's input, for a pass made once and reused every frame. */
function feed(material: THREE.ShaderMaterial, name: string, value: unknown): void {
  material.uniforms[name].value = value;
}

export function InkPass({ strength = 1, glow = true }: { strength?: number; glow?: boolean }) {
  const size = useThree((st) => st.size);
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

  // Depth at half the screen's size: the lines are soft anyway, and it costs a quarter as much.
  useEffect(() => {
    const w = Math.max(1, Math.round(size.width * 0.5));
    const h = Math.max(1, Math.round(size.height * 0.5));
    target.setSize(w, h);
    glowTargets.a.setSize(w, h);
    glowTargets.b.setSize(w, h);
    (overlay.material.uniforms.texel.value as THREE.Vector2).set(1 / w, 1 / h);
  }, [size, target, overlay, glowTargets]);
  useEffect(
    () => () => {
      target.dispose();
      depthOnly.dispose();
      overlay.material.dispose();
      glowTargets.a.dispose();
      glowTargets.b.dispose();
      glowPasses.blur.dispose();
      glowPasses.add.dispose();
    },
    [target, depthOnly, overlay, glowTargets, glowPasses],
  );

  // Priority 1: after everything has moved, this draws the frame itself (the picture, then the ink).
  useFrame(({ gl, scene, camera }) => {
    const cam = camera as THREE.PerspectiveCamera;
    (overlay.material.uniforms.clip.value as THREE.Vector2).set(cam.near, cam.far);
    gl.autoClear = true;
    gl.setRenderTarget(null);
    gl.render(scene, camera);
    // The depth of the solid world alone.
    const layers = camera.layers.mask;
    camera.layers.set(0);
    const was = scene.overrideMaterial;
    const background = scene.background;
    const fog = scene.fog;
    scene.overrideMaterial = depthOnly;
    scene.background = null;
    scene.fog = null;
    gl.setRenderTarget(target);
    gl.clear(true, true, false);
    gl.render(scene, camera);
    scene.overrideMaterial = was;
    // The shining things, over that depth: into the depth target itself (its colour is never read),
    // then blurred out into the glow targets.
    if (glow) {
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
    camera.layers.mask = layers;
    gl.setRenderTarget(null);
    gl.autoClear = false;
    gl.render(overlay.scene, overlay.camera);
    if (glow) {
      feed(glowPasses.add, 'tGlow', glowTargets.b.texture);
      gl.render(glowPasses.addScene, overlay.camera);
    }
    gl.autoClear = true;
  }, 1);
  return null;
}

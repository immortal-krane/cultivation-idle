import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { DAY_REAL_SEC } from '../data/time';
import { NO_INK_LAYER } from './InkPass';
import type { LandProfile } from './regions';
import { skyAt, tint } from './sky';
import { middleFrame, nextEase, nextRecover, SETTLE_SEC, SMOOTH_FRAME_SEC, WINDOW_SEC, type Ease, type SmoothMemory } from './smooth';
import { fbm, HALF } from './terrain';
import { walkSkipped } from './skipped';
import { mirrorFrame } from './alternate';

/**
 * The land made a little more real (docs/SPEC.md, "The land, made more real"): water that holds
 * the sky and the hills in it, clouds that drift and catch the evening, a glow where the sun goes
 * down, and mountains far off on every side. Everything here follows the game clock, as the light
 * does, and stays out of the ink pass's depth (NO_INK_LAYER), so none of it is outlined.
 */

// ── Water ────────────────────────────────────────────────────────

const waterVertex = /* glsl */ `
  uniform mat4 textureMatrix;
  varying vec4 vUv;
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vUv = textureMatrix * vec4(position, 1.0);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const waterFragment = /* glsl */ `
  uniform vec3 color;
  uniform sampler2D tDiffuse;
  uniform float time;
  uniform float shine;
  varying vec4 vUv;
  varying vec3 vWorld;
  #include <fog_pars_fragment>

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  void main() {
    vec2 p = vWorld.xz;
    // Two drifts of small ripples, crossing, so the surface never settles into a pattern.
    vec2 ripple = vec2(noise(p * 0.45 + vec2(time * 0.21, time * 0.07)), noise(p * 0.9 - vec2(time * 0.13, time * 0.27))) - 0.5;
    vec4 uv = vUv;
    uv.xy += ripple * 0.06 * uv.w;
    vec3 reflected = texture2DProj(tDiffuse, uv).rgb;
    // Looking straight down you see into the water; looking along it you see the sky in it.
    vec3 view = normalize(cameraPosition - vWorld);
    float fresnel = 0.22 + 0.7 * pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);
    vec3 col = mix(color, reflected, fresnel * shine);
    // A glint where the ripples catch the light.
    col += vec3(0.08) * smoothstep(0.82, 0.98, noise(p * 2.2 + time * 0.4)) * shine;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

/** What the water's mirror leaves out (NotMirrored). */
const NOT_MIRRORED = new Set<THREE.Object3D>();

/** Wraps what the water does not mirror: drawn as usual everywhere else. */
export function NotMirrored({ children, name }: { children: ReactNode; name?: string }) {
  const group = useRef<THREE.Group>(null);
  useEffect(() => {
    const g = group.current;
    if (!g) return;
    NOT_MIRRORED.add(g);
    return () => {
      NOT_MIRRORED.delete(g);
    };
  }, []);
  // Named for the frame-time test (e2e-frametime), which hides each in turn to see what it costs.
  return <group ref={group} name={name}>{children}</group>;
}


/**
 * A region's water, mirroring what stands round it. The reflection is the scene drawn again from
 * below, small and every other frame, and skipped on the lighter setting; lava never has one.
 */
export function ReflectiveWater({ land }: { land: LandProfile }) {
  const size = useThree((st) => st.size);
  const dpr = useThree((st) => st.viewport.dpr);
  const water = useMemo(() => {
    const shader = {
      name: 'WaterShader',
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, shine: { value: 1 } },
      ]),
      vertexShader: waterVertex,
      fragmentShader: waterFragment,
    };
    const r = new Reflector(new THREE.PlaneGeometry(HALF * 2, HALF * 2), {
      color: new THREE.Color(land.colours.water),
      textureWidth: 512,
      textureHeight: 512,
      clipBias: 0.003,
      shader,
      multisample: 0,
    });
    (r.material as THREE.ShaderMaterial).fog = true;
    r.rotation.x = -Math.PI / 2;
    r.position.y = land.waterLevel;
    // Out of the ink's depth pass, which would otherwise draw the reflection a second time.
    r.layers.set(NO_INK_LAYER);
    // Mirrored every other frame: the reflection is the whole scene drawn again, and on rippled
    // water a frame-old mirror cannot be told from a fresh one.
    const mirror = r.onBeforeRender;
    r.onBeforeRender = function (...args: Parameters<typeof mirror>) {
      // On the frames the shadows are not drawn on (alternate.ts).
      if (!mirrorFrame() || walkSkipped('mirror')) return;
      // The small things (grass, undergrowth, people, koi) are left out of the mirror: at a third of
      // the screen's size, on rippled water, nobody can find them in it, and drawing them twice made
      // every other frame twice as slow (docs/FRAME_TIME_REPORT.md, 2026-11-20).
      const hidden: THREE.Object3D[] = [];
      for (const o of NOT_MIRRORED) {
        if (o.visible) {
          o.visible = false;
          hidden.push(o);
        }
      }
      // The picture's drawing has just worked out where everything is: the mirror reuses that.
      const scene = args[1];
      const autoWas = scene.matrixWorldAutoUpdate;
      if (!walkSkipped('matrices once')) scene.matrixWorldAutoUpdate = false;
      try {
        mirror.apply(this, args);
      } finally {
        scene.matrixWorldAutoUpdate = autoWas;
        for (const o of hidden) o.visible = true;
      }
    };
    return r;
  }, [land]);
  useEffect(() => {
    // A third of the screen's size: the ripples blur it anyway.
    const w = Math.max(64, Math.round(size.width * dpr * 0.34));
    const h = Math.max(64, Math.round(size.height * dpr * 0.34));
    water.getRenderTarget().setSize(w, h);
  }, [size, dpr, water]);
  useEffect(() => () => water.dispose(), [water]);
  // Reached through a ref each frame, as the rest of the scene's per-frame changes are.
  const live = useRef(water);
  useEffect(() => {
    live.current = water;
  }, [water]);
  useFrame(({ clock }) => {
    (live.current.material as THREE.ShaderMaterial).uniforms.time.value = clock.elapsedTime;
  });
  return (
    <>
      <primitive object={water} />
      {/* The surface, for the ink alone: the mirror is out of the ink's depth, and without this the ink
          drew round what stands under the water (your legs as you wade). It writes nothing in the
          picture; the ink's pass draws it with a material of its own. */}
      <mesh position={[0, land.waterLevel, 0]} rotation={[-Math.PI / 2, 0, 0]} name="water-ink">
        <planeGeometry args={[HALF * 2, HALF * 2]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </>
  );
}

// ── Clouds ───────────────────────────────────────────────────────

/** A soft cloud, drawn once into a canvas from overlapping puffs: white, with a shaded underside. */
function cloudTexture(seed: number): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d')!;
  for (let i = 0; i < 26; i++) {
    const t = fbm(i * 0.7, seed * 1.3, seed);
    const x = w * (0.18 + 0.64 * fbm(i * 1.9, seed, seed + 3));
    const y = h * (0.42 + 0.22 * (t - 0.5));
    const r = 22 + 30 * fbm(i * 0.4, seed * 2.1, seed + 9);
    const grad = g.createRadialGradient(x, y - r * 0.2, r * 0.1, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.6, 'rgba(236,238,242,0.55)');
    grad.addColorStop(1, 'rgba(210,214,224,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// The golden-hour and night tints the scenery is lerped toward each frame, made once.
const GOLDEN = new THREE.Color('#ffb98a');
const NIGHT = new THREE.Color('#3a4560');

const CLOUDS = 16;
const CLOUD_HEIGHT = 150;
const CLOUD_FIELD = 520;

/**
 * Clouds, high and flat, drifting with the wind across the whole sky and round again. Their colour
 * is the hour's: white at noon, gold and rose at dawn and dusk, a dim blue-grey under the moon. And
 * some of it is the land's own haze, which is nearly white under a blue sky and leaves those clouds as
 * they were; under the Ember Wastes' red one, white clouds shone like holes in it.
 */
export function Clouds({ land, worldSec, cover = 1 }: { land: LandProfile; worldSec: () => number; cover?: number }) {
  const textures = useMemo(() => [1, 2, 3].map((k) => cloudTexture(land.seed * 7 + k)), [land]);
  const clouds = useMemo(
    () =>
      Array.from({ length: Math.round(CLOUDS * cover) }, (_, i) => {
        const a = fbm(i * 3.1, land.seed, land.seed + 41);
        const b = fbm(i * 2.3, land.seed * 1.7, land.seed + 43);
        return {
          x: (a - 0.5) * CLOUD_FIELD * 1.8,
          z: (b - 0.5) * CLOUD_FIELD * 1.8,
          y: CLOUD_HEIGHT + (fbm(i, 5, land.seed) - 0.5) * 40,
          w: 90 + fbm(i * 1.1, 9, land.seed) * 110,
          tex: i % 3,
          turn: fbm(i * 0.9, 13, land.seed) * Math.PI,
        };
      }),
    [land, cover],
  );
  const materials = useMemo(
    () => textures.map((map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, opacity: 0.9, side: THREE.DoubleSide, forceSinglePass: true })),
    [textures],
  );
  useEffect(
    () => () => {
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
    [materials, textures],
  );
  const group = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Color(), []);
  const haze = useMemo(() => new THREE.Color(land.colours.fog), [land]);
  useFrame(() => {
    const light = skyAt((worldSec() / DAY_REAL_SEC) % 1, land);
    // Day white, warmed at the golden hours, dimmed and cooled at night.
    tmp.set('#ffffff').lerp(haze, 0.85).lerp(GOLDEN, light.golden * 0.75);
    tmp.lerp(NIGHT, light.night * 0.8);
    const g = group.current;
    if (!g) return;
    // Reached through the meshes that wear them, as the rest of the scene's per-frame changes are.
    for (const child of g.children) {
      const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      m.color.copy(tmp);
      m.opacity = 0.9 - light.night * 0.35;
    }
    // The wind: a slow drift, wrapped round the field so the sky is never emptied.
    const drift = (worldSec() * 0.6) % (CLOUD_FIELD * 1.8);
    g.children.forEach((child, i) => {
      const c = clouds[i];
      let x = c.x + drift;
      if (x > CLOUD_FIELD * 0.9) x -= CLOUD_FIELD * 1.8;
      child.position.set(x, c.y, c.z);
    });
  });
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, c.turn]} layers={NO_INK_LAYER} material={materials[c.tex]} renderOrder={-1}>
          <planeGeometry args={[c.w, c.w * 0.5]} />
        </mesh>
      ))}
    </group>
  );
}

// ── The evening glow ─────────────────────────────────────────────

/** A soft, round glow, drawn once: bright at the middle, nothing at the edge. */
function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Where the sun rises and sets, the sky glows: a wide warm light low on the horizon behind the
 * sun's disc, there at dawn and dusk and gone in full day and at night.
 */
export function HorizonGlow({ land, worldSec }: { land: LandProfile; worldSec: () => number }) {
  const map = useMemo(() => glowTexture(), []);
  const material = useMemo(
    () => new THREE.SpriteMaterial({ map, color: '#ff8c4a', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 }),
    [map],
  );
  useEffect(
    () => () => {
      material.dispose();
      map.dispose();
    },
    [material, map],
  );
  const sprite = useRef<THREE.Sprite>(null);
  const { camera } = useThree();
  useFrame(() => {
    const light = skyAt((worldSec() / DAY_REAL_SEC) % 1, land);
    const m = sprite.current?.material as THREE.SpriteMaterial | undefined;
    if (m) {
      m.opacity = light.golden * 0.85;
      m.color.set(tint('#ff9a52', { ...light, night: 0 }));
    }
    const s = sprite.current;
    if (!s) return;
    // Low on the horizon in the sun's direction, whatever height the sun itself is at.
    const flat = Math.hypot(light.dir.x, light.dir.z) || 1;
    s.position.set(camera.position.x + (light.dir.x / flat) * 360, 20 + Math.max(0, light.dir.y) * 120, camera.position.z + (light.dir.z / flat) * 360);
  });
  return <sprite ref={sprite} material={material} scale={[420, 200, 1]} renderOrder={-1} layers={NO_INK_LAYER} />;
}

// ── The far mountains ────────────────────────────────────────────

/**
 * Mountains far off on every side, beyond the region's own rim: two ranges, the nearer darker, the
 * further paler and nearly the colour of the sky, as distance makes them. Drawn without the fog
 * (which would hide them entirely), with the haze painted into their own colour instead.
 */
export function FarMountains({ land, worldSec }: { land: LandProfile; worldSec: () => number }) {
  const ranges = useMemo(() => {
    // Ridges, and among them the tall thin peaks of the painted mountains (karst pillars), more of
    // them the further the range: the owner asked for scenery worth turning round to look at.
    const make = (radius: number, height: number, seed: number, spires: number) => {
      const N = 360;
      const pos: number[] = [];
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const ridge = Math.pow(fbm(Math.cos(a) * 3 + 10, Math.sin(a) * 3 + 10, seed), 1.4) * 1.6;
        // A peak where a slow noise crosses its middle: a few to a range, each a few degrees wide.
        const spike = Math.pow(Math.max(0, 1 - Math.abs(fbm(Math.cos(a) * 5 + 3, Math.sin(a) * 5 + 3, seed + 7) * 2 - 1) * 5), 2);
        const peak = height * (0.35 + 0.65 * ridge + spires * spike);
        const x = Math.sin(a) * radius;
        const z = Math.cos(a) * radius;
        pos.push(x, -20, z, x, peak, z);
      }
      const idx: number[] = [];
      for (let i = 0; i < N; i++) {
        const k = i * 2;
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      return g;
    };
    return [make(330, 85, land.seed + 501, 0.45), make(370, 110, land.seed + 502, 0.6), make(405, 140, land.seed + 503, 0.75)];
  }, [land]);
  useEffect(() => () => ranges.forEach((g) => g.dispose()), [ranges]);
  const near = useRef<THREE.MeshBasicMaterial>(null);
  const mid = useRef<THREE.MeshBasicMaterial>(null);
  const far = useRef<THREE.MeshBasicMaterial>(null);
  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame(() => {
    const light = skyAt((worldSec() / DAY_REAL_SEC) % 1, land);
    const haze = tint(land.colours.fog, light);
    const rock = tint(land.colours.high, light);
    if (near.current) near.current.color.copy(tmp.set(rock).lerp(new THREE.Color(haze), 0.55));
    if (mid.current) mid.current.color.copy(tmp.set(rock).lerp(new THREE.Color(haze), 0.7));
    if (far.current) far.current.color.copy(tmp.set(rock).lerp(new THREE.Color(haze), 0.82));
  });
  return (
    <>
      <mesh geometry={ranges[2]} renderOrder={-1} layers={NO_INK_LAYER}>
        <meshBasicMaterial ref={far} fog={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={ranges[1]} renderOrder={-1} layers={NO_INK_LAYER}>
        <meshBasicMaterial ref={mid} fog={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={ranges[0]} renderOrder={-1} layers={NO_INK_LAYER}>
        <meshBasicMaterial ref={near} fog={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}

// ── Keeping it smooth ────────────────────────────────────────────

/**
 * Watches the frames and, while they are slow, gives things up one at a time (smooth.ts): the
 * extra sharpness, then the mirrored water, then the lighter drawing. Frames from a hidden tab or a
 * stall longer than a quarter second are not counted, so a hitch is not mistaken for a slow machine.
 */
export function KeepSmooth({ light, reflecting, crisp = false, memory, onEase }: {
  light: boolean;
  reflecting: boolean;
  crisp?: boolean;
  /** What has been given up and tried back this visit (smooth.ts), kept by the walk. */
  memory: SmoothMemory;
  /** Give `ease` up (back false) or try it again (back true). */
  onEase: (ease: Exclude<Ease, null>, back: boolean) => void;
}) {
  // The canvas's own pixel ratio is the walk's to set (WalkMode), or it would undo this.
  const dpr = useThree((st) => st.viewport.dpr);
  const watch = useRef({ age: 0, sum: 0, frames: [] as number[], smoothFor: 0 });
  useFrame((_, dt) => {
    const w = watch.current;
    if (document.hidden || dt > 0.25) return;
    w.age += dt;
    if (w.age < SETTLE_SEC) return;
    w.sum += dt;
    w.frames.push(dt);
    if (w.sum < WINDOW_SEC) return;
    const middle = middleFrame(w.frames);
    const span = w.sum;
    w.sum = 0;
    w.frames.length = 0;
    const ease = nextEase(middle, { dpr, reflecting, light, crisp });
    // Given up already, and the player has put it back (Lighter): theirs to choose, so left be.
    if (ease && !memory.given.includes(ease)) {
      memory.given.push(ease);
      w.smoothFor = 0;
      onEase(ease, false);
      // Each change takes a moment to show in the frames: judge again from a fresh start.
      w.age = SETTLE_SEC - 1;
      return;
    }
    w.smoothFor = middle <= SMOOTH_FRAME_SEC ? w.smoothFor + span : 0;
    const back = nextRecover(w.smoothFor, memory.given, memory.triedBack);
    if (!back) return;
    memory.given.pop();
    memory.triedBack.push(back);
    w.smoothFor = 0;
    onEase(back, true);
    w.age = SETTLE_SEC - 1;
  });
  return null;
}

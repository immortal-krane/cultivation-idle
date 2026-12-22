import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { WORLD_REGIONS } from '../../data/worlds';
import { REGION_COLOUR, type GalaxyView } from './view';
import { armPoint, gauss, GALAXY_RADIUS, regionCentres, seeded, worldPositions, WORLDS } from './catalogue';
import { GALAXY_ELEVATION, keepInside, wholeGalaxyDistance } from './framing';
import { WebglGuard } from '../WebglGuard';

/**
 * The galaxy of the Three Thousand (roadmap stage 42; the owner's picture was Andromeda): a bright
 * heart, two winding arms of blue-white stars with dark dust along their inner edges, a sparse halo,
 * two small companion galaxies, and the far stars all round. Among them, the 3,000 Dao worlds, each a
 * light of its region's colour: bright and breathing once lit, a faint grey point until then.
 *
 * Everything here is drawn by the game: points with a soft round falloff, laid out from fixed seeds.
 * The lighter drawing (Settings) draws about a third as many stars and no dust.
 */


export interface GalaxyProps {
  /** One per world, in WORLDS order: 1 lit, 0 not yet. */
  lit: Uint8Array;
  /** One per world: how far it has grown, 0 Seed to 4 Sanctuary (stage 42, release 3). */
  grown: Uint8Array;
  /** Ships out between worlds, by world index and real time (release 4). */
  ships: { from: number; to: number; depart: number; back: number }[];
  view: GalaxyView;
  onPickWorld: (index: number) => void;
  onPickRegion: (region: string) => void;
  /** The browser would not draw it (WebglGuard): the page goes on with the list alone. */
  onRefused?: () => void;
  light: boolean;
  still: boolean;
}


// ── Shaders ──────────────────────────────────────────────

const POINT_VERT = /* glsl */ `
  attribute float size;
  attribute vec3 tint;
  uniform float uScale;
  uniform float uMax;
  varying vec3 vTint;
  varying float vFade;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float s = size * uScale / max(0.001, -mv.z);
    // Faint when a star is a speck, and gone when the camera is right on it, so a close look at a
    // world is not seen through blurred discs.
    vFade = clamp(s / 1.6, 0.0, 1.0) * smoothstep(1.5, 9.0, -mv.z);
    gl_PointSize = clamp(s, 1.6, uMax);
    vTint = tint;
    gl_Position = projectionMatrix * mv;
  }
`;

const STAR_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vTint;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    // A bright point with a soft glow round it, faded to nothing before the square's edge.
    // (One minus a rising step: the same curve as a step with its larger edge first, which the
    // shader language leaves undefined. The same in the two shaders below.)
    float a = (exp(-d * d * 60.0) * 0.75 + exp(-d * d * 14.0) * 0.4) * (1.0 - smoothstep(0.32, 0.5, d)) * vFade * uOpacity;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vTint * a, a);
  }
`;

const DUST_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vTint;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.0, 0.5, d)) * uOpacity * vFade;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vTint, a);
  }
`;

const WORLD_VERT = /* glsl */ `
  attribute float size;
  attribute vec3 tint;
  attribute float lit;
  attribute float grown;
  attribute float idx;
  attribute float region;
  uniform float uScale;
  uniform float uTime;
  uniform float uSel;
  uniform float uHover;
  uniform float uRegion;
  varying vec3 vTint;
  varying float vAlpha;
  varying float vLit;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float picked = idx == uSel ? 1.0 : 0.0;
    float hover = idx == uHover ? 1.0 : 0.0;
    float other = (uRegion >= 0.0 && region != uRegion && picked < 0.5) ? 1.0 : 0.0;
    float breathe = lit > 0.5 ? 0.85 + 0.15 * sin(uTime * 1.6 + idx * 1.37) : 1.0;
    // A grown world shines larger; a sanctuary larger still, and gold.
    float s = size * (lit > 0.5 ? 1.0 + 0.16 * grown : 0.55) * (1.0 + 1.3 * picked + 0.7 * hover) * breathe;
    // A lit world never shrinks below a few pixels, so the lit ones glow even from across the galaxy.
    float least = lit > 0.5 ? (size > 2.0 ? 9.0 : 4.5) : 2.0;
    gl_PointSize = clamp(s * uScale / max(0.001, -mv.z), least, 120.0);
    // An unlit world shows its region's colour faintly once you go to it, so you can see what it will be.
    vec3 base = lit > 0.5 ? tint : mix(vec3(0.55, 0.58, 0.65), tint, 0.6 * picked);
    base = mix(base, vec3(1.0, 0.84, 0.45), grown >= 4.0 ? 0.55 : 0.0);
    vTint = mix(base, vec3(1.0), 0.3 * picked);
    vAlpha = max((lit > 0.5 ? 1.0 : 0.38) * (other > 0.5 ? 0.25 : 1.0), 0.85 * picked);
    vLit = lit * (1.0 + 0.35 * grown);
    gl_Position = projectionMatrix * mv;
  }
`;

const WORLD_FRAG = /* glsl */ `
  varying vec3 vTint;
  varying float vAlpha;
  varying float vLit;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = exp(-d * d * 60.0);
    // Lit worlds glow; grown ones, with settlements on them, glow wider.
    float halo = exp(-d * d * 9.0) * (vLit > 0.5 ? 0.4 + 0.15 * vLit : 0.15) * (1.0 - smoothstep(0.3, 0.5, d));
    float a = (core + halo) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vTint * a + vec3(core * 0.35 * vAlpha), a);
  }
`;

function pointsMaterial(frag: string, blending: THREE.Blending, opacity: number, max: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: POINT_VERT,
    fragmentShader: frag,
    uniforms: { uScale: { value: 400 }, uOpacity: { value: opacity }, uMax: { value: max } },
    transparent: true,
    depthWrite: false,
    blending,
  });
}

function geometry(positions: Float32Array, sizes: Float32Array, tints: Float32Array): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  g.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  g.setAttribute('tint', new THREE.BufferAttribute(tints, 3));
  g.computeBoundingSphere();
  return g;
}

// ── The galaxy's body ────────────────────────────────────

const WARM = new THREE.Color('#ffe2b0');
const WHITE = new THREE.Color('#f4f1ff');
const BLUE = new THREE.Color('#9cb8ff');
const PINK = new THREE.Color('#ff8fb8');
const DUST = new THREE.Color('#1a0f0a');

function galaxyStars(count: number): THREE.BufferGeometry {
  const rand = seeded(424242);
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const tint = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const roll = rand();
    let x: number, y: number, z: number, t: number;
    if (roll < 0.28) {
      // The heart: a flattened swarm, densest in the middle.
      const r = -Math.log(Math.max(1e-6, rand())) * 9;
      const a = rand() * Math.PI * 2;
      const b = Math.acos(2 * rand() - 1);
      x = r * Math.sin(b) * Math.cos(a);
      z = r * Math.sin(b) * Math.sin(a);
      y = r * Math.cos(b) * 0.55;
      t = r / GALAXY_RADIUS;
    } else if (roll < 0.86) {
      // The arms: tight near the heart, looser toward the rim.
      t = Math.pow(rand(), 0.8);
      const arm = rand() < 0.5 ? 0 : 1;
      [x, , z] = armPoint(arm, Math.min(1.05, t + gauss(rand) * 0.01));
      const spread = 1.1 + 3.6 * t;
      x += gauss(rand) * spread;
      z += gauss(rand) * spread;
      y = gauss(rand) * (1.3 - 0.8 * t);
    } else {
      // The disc between the arms, thinning outward.
      const r = -Math.log(Math.max(1e-6, rand())) * 30;
      const a = rand() * Math.PI * 2;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      y = gauss(rand) * 1.8;
      t = r / GALAXY_RADIUS;
    }
    pos.set([x, y, z], i * 3);
    // Warm in the heart, white then blue outward, and now and then a pink cloud of new stars.
    if (t < 0.18) c.copy(WARM).lerp(WHITE, t / 0.18);
    else c.copy(WHITE).lerp(BLUE, Math.min(1, (t - 0.18) / 0.6));
    if (roll >= 0.28 && roll < 0.86 && rand() < 0.025) c.copy(PINK);
    // Most stars faint and small, a few bright ones: a smooth glow with sparks in it, not grain.
    const between = roll >= 0.86 ? 0.45 : 1;
    const bright = (0.24 + Math.pow(rand(), 2.2) * 0.85) * between;
    tint.set([c.r * bright, c.g * bright, c.b * bright], i * 3);
    size[i] = (0.22 + Math.pow(rand(), 3) * 1.5) * (t < 0.1 ? 1.3 : 1);
  }
  return geometry(pos, size, tint);
}

function galaxyDust(count: number): THREE.BufferGeometry {
  const rand = seeded(777);
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const tint = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Along each arm's inner edge, a little behind it as it winds: the dark lanes of the picture.
    const t = 0.06 + Math.pow(rand(), 0.9) * 0.86;
    const arm = rand() < 0.5 ? 0 : 1;
    const [ax, , az] = armPoint(arm, Math.max(0, t - 0.03));
    // Pulled a little toward the heart: the lanes run along the arms' inner edges.
    const k = 0.94;
    const spread = 0.8 + 2.2 * t;
    pos.set([ax * k + gauss(rand) * spread, gauss(rand) * 0.4, az * k + gauss(rand) * spread], i * 3);
    size[i] = 2.5 + rand() * 4.5;
    tint.set([DUST.r, DUST.g, DUST.b], i * 3);
  }
  return geometry(pos, size, tint);
}

/** Soft glowing clouds along the arms, blue with pink knots of new stars: what makes them read as arms. */
function armClouds(count: number): THREE.BufferGeometry {
  const rand = seeded(5150);
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const tint = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const t = 0.05 + Math.pow(rand(), 0.85) * 0.95;
    const arm = rand() < 0.5 ? 0 : 1;
    const [ax, , az] = armPoint(arm, t);
    const spread = 0.8 + 2.4 * t;
    pos.set([ax + gauss(rand) * spread, gauss(rand) * 0.6, az + gauss(rand) * spread], i * 3);
    const knot = rand() < 0.12;
    size[i] = knot ? 3 + rand() * 4 : 9 + rand() * 16;
    if (knot) c.copy(PINK);
    else c.copy(t < 0.2 ? WARM : BLUE).lerp(WHITE, 0.25);
    const k = knot ? 0.3 : 0.055 + 0.045 * rand();
    tint.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  return geometry(pos, size, tint);
}

function farStars(count: number): THREE.BufferGeometry {
  const rand = seeded(99);
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const tint = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const b = Math.acos(2 * rand() - 1);
    const r = 900 + rand() * 600;
    pos.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)], i * 3);
    size[i] = 1.2 + rand() * rand() * 5;
    c.copy(WHITE).lerp(rand() < 0.5 ? WARM : BLUE, rand());
    const k = 0.4 + rand() * 0.6;
    tint.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  return geometry(pos, size, tint);
}

/** A small companion galaxy: a soft cloud of stars round a bright middle. */
function companion(count: number, seed: number, stretch: [number, number, number]): THREE.BufferGeometry {
  const rand = seeded(seed);
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const tint = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = -Math.log(Math.max(1e-6, rand())) * 2.2;
    pos.set([gauss(rand) * r * stretch[0], gauss(rand) * r * stretch[1], gauss(rand) * r * stretch[2]], i * 3);
    size[i] = 0.5 + rand() * 1.2;
    const k = 0.5 + rand() * 0.5;
    tint.set([WARM.r * k, WARM.g * k, WARM.b * k], i * 3);
  }
  return geometry(pos, size, tint);
}

/** A soft round glow, drawn on a small canvas once. */
function glowTexture(inner: string, outer: string): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.25, outer);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Glow({ position, scale, inner, outer, opacity = 1 }: { position: [number, number, number]; scale: [number, number]; inner: string; outer: string; opacity?: number }) {
  const tex = useMemo(() => glowTexture(inner, outer), [inner, outer]);
  return (
    <sprite position={position} scale={[scale[0], scale[1], 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={opacity} />
    </sprite>
  );
}

function Points({ geo, material }: { geo: THREE.BufferGeometry; material: THREE.ShaderMaterial }) {
  const { size, camera } = useThree();
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;
    material.uniforms.uScale.value = size.height / (2 * Math.tan(((cam.fov ?? 50) * Math.PI) / 360));
  });
  return <points geometry={geo} material={material} frustumCulled={false} />;
}

function Body({ light }: { light: boolean }) {
  const stars = useMemo(() => galaxyStars(light ? 22_000 : 70_000), [light]);
  const dust = useMemo(() => (light ? null : galaxyDust(12_000)), [light]);
  const clouds = useMemo(() => armClouds(light ? 500 : 1_600), [light]);
  const far = useMemo(() => farStars(light ? 2_500 : 7_000), [light]);
  const m32 = useMemo(() => companion(light ? 600 : 1_800, 32, [1, 0.8, 1]), [light]);
  const m110 = useMemo(() => companion(light ? 800 : 2_400, 110, [2.2, 0.9, 1.1]), [light]);
  const starMat = useMemo(() => pointsMaterial(STAR_FRAG, THREE.AdditiveBlending, 1, 7), []);
  const cloudMat = useMemo(() => pointsMaterial(STAR_FRAG, THREE.AdditiveBlending, 1, 160), []);
  const farMat = useMemo(() => pointsMaterial(STAR_FRAG, THREE.AdditiveBlending, 0.9, 6), []);
  const dustMat = useMemo(() => pointsMaterial(DUST_FRAG, THREE.NormalBlending, 0.26, 80), []);
  useEffect(() => () => [stars, dust, far, m32, m110, clouds].forEach((g) => g?.dispose()), [stars, dust, far, m32, m110, clouds]);
  return (
    <>
      <Points geo={far} material={farMat} />
      <Points geo={clouds} material={cloudMat} />
      <Points geo={stars} material={starMat} />
      {dust && <Points geo={dust} material={dustMat} />}
      <Glow position={[0, 0, 0]} scale={[34, 34]} inner="rgba(255,240,215,0.95)" outer="rgba(255,200,130,0.35)" />
      <Glow position={[0, 0, 0]} scale={[90, 70]} inner="rgba(255,205,140,0.35)" outer="rgba(230,170,110,0.12)" />
      <Glow position={[0, 0, 0]} scale={[220, 220]} inner="rgba(170,150,255,0.25)" outer="rgba(90,110,200,0.12)" opacity={0.8} />
      <group position={[-150, 28, -70]}>
        <Points geo={m32} material={starMat} />
        <Glow position={[0, 0, 0]} scale={[18, 18]} inner="rgba(255,240,220,0.95)" outer="rgba(255,200,160,0.25)" />
      </group>
      <group position={[135, -36, 160]} rotation={[0.3, 0.8, 0.2]}>
        <Points geo={m110} material={starMat} />
        <Glow position={[0, 0, 0]} scale={[30, 16]} inner="rgba(255,235,215,0.7)" outer="rgba(255,200,170,0.2)" />
      </group>
    </>
  );
}

// ── The worlds ───────────────────────────────────────────

const REGION_INDEX: Record<string, number> = Object.fromEntries(WORLD_REGIONS.map((r, i) => [r.name, i]));

function Worlds({ lit, grown, positions, view, hover }: { lit: Uint8Array; grown: Uint8Array; positions: Float32Array; view: GalaxyView; hover: number }) {
  const geo = useMemo(() => {
    const n = WORLDS.length;
    const size = new Float32Array(n);
    const tint = new Float32Array(n * 3);
    const idx = new Float32Array(n);
    const region = new Float32Array(n);
    const c = new THREE.Color();
    for (const w of WORLDS) {
      size[w.index] = w.daoId ? 2.4 : 1.15;
      c.set(REGION_COLOUR[w.region] ?? '#ffffff');
      tint.set([c.r, c.g, c.b], w.index * 3);
      idx[w.index] = w.index;
      region[w.index] = REGION_INDEX[w.region];
    }
    const g = geometry(positions, size, tint);
    g.setAttribute('idx', new THREE.BufferAttribute(idx, 1));
    g.setAttribute('region', new THREE.BufferAttribute(region, 1));
    g.setAttribute('lit', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('grown', new THREE.BufferAttribute(new Float32Array(n), 1));
    return g;
  }, [positions]);
  useEffect(() => {
    const attr = geo.getAttribute('grown') as THREE.BufferAttribute;
    for (let i = 0; i < grown.length; i++) attr.setX(i, grown[i]);
    attr.needsUpdate = true;
  }, [geo, grown]);
  useEffect(() => {
    const attr = geo.getAttribute('lit') as THREE.BufferAttribute;
    for (let i = 0; i < lit.length; i++) attr.setX(i, lit[i]);
    attr.needsUpdate = true;
  }, [geo, lit]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WORLD_VERT,
        fragmentShader: WORLD_FRAG,
        uniforms: { uScale: { value: 400 }, uTime: { value: 0 }, uSel: { value: -1 }, uHover: { value: -1 }, uRegion: { value: -1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const { size, camera } = useThree();
  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    mat.uniforms.uScale.value = size.height / (2 * Math.tan(((cam.fov ?? 50) * Math.PI) / 360));
    mat.uniforms.uTime.value += dt;
    mat.uniforms.uSel.value = view.level === 'world' ? view.index : -1;
    mat.uniforms.uHover.value = hover;
    mat.uniforms.uRegion.value = view.level === 'region' ? REGION_INDEX[view.region] : view.level === 'world' ? REGION_INDEX[WORLDS[view.index].region] : -1;
  });
  useEffect(() => () => geo.dispose(), [geo]);
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/**
 * Ships out between your worlds (release 4): each a bright mote on an arc from its home to the far
 * world and back, by real time, with its course drawn faintly behind it.
 */
const SHIPS_MAX = 8;
const SHIP_ARC = 24;
/** A ship's mote: its size in the galaxy, and the most pixels it may cover however close you are. */
const SHIP_SIZE = 0.9;
const SHIP_MAX_PX = 14;

function Ships({ ships, positions, still }: { ships: GalaxyProps['ships']; positions: Float32Array; still: boolean }) {
  const motes = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SHIPS_MAX * 3), 3));
    g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(SHIPS_MAX).fill(SHIP_SIZE), 1));
    const tint = new THREE.Color('#ffe6a6');
    const tints = new Float32Array(SHIPS_MAX * 3);
    for (let i = 0; i < SHIPS_MAX; i++) tints.set([tint.r, tint.g, tint.b], i * 3);
    g.setAttribute('tint', new THREE.BufferAttribute(tints, 3));
    return g;
  }, []);
  const courses = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(SHIPS_MAX * SHIP_ARC * 2 * 3);
    let o = 0;
    for (const sh of ships.slice(0, SHIPS_MAX)) {
      for (let k = 0; k < SHIP_ARC; k++) {
        for (const u of [k / SHIP_ARC, (k + 1) / SHIP_ARC]) {
          p.set(arcPoint(positions, sh.from, sh.to, u), o);
          o += 3;
        }
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setDrawRange(0, o / 3);
    return g;
  }, [ships, positions]);
  // A soft round mote no wider than a lit world. It was a plain PointsMaterial, a hard square 2.6
  // units across: close on its home world (a ship back from its voyage) it filled the view as a
  // cream square inside the gold ring (unknownMM13).
  const moteMat = useMemo(() => pointsMaterial(STAR_FRAG, THREE.AdditiveBlending, 1, SHIP_MAX_PX), []);
  const { size, camera } = useThree();
  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#e3c479', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  useEffect(() => () => { motes.dispose(); moteMat.dispose(); lineMat.dispose(); }, [motes, moteMat, lineMat]);
  useEffect(() => () => courses.dispose(), [courses]);
  useFrame(({ clock }) => {
    const cam = camera as THREE.PerspectiveCamera;
    moteMat.uniforms.uScale.value = size.height / (2 * Math.tan(((cam.fov ?? 50) * Math.PI) / 360));
    const attr = motes.getAttribute('position') as THREE.BufferAttribute;
    const now = Date.now();
    const list = ships.slice(0, SHIPS_MAX);
    list.forEach((sh, i) => {
      const t = Math.min(1, Math.max(0, (now - sh.depart) / Math.max(1, sh.back - sh.depart)));
      // Out, then home: there by halfway.
      const u = t < 0.5 ? t * 2 : 2 - t * 2;
      const bob = still ? 0 : Math.sin(clock.elapsedTime * 2 + i) * 0.15;
      const [x, y, z] = arcPoint(positions, sh.from, sh.to, u);
      attr.setXYZ(i, x, y + bob, z);
    });
    motes.setDrawRange(0, list.length);
    attr.needsUpdate = true;
  });
  if (ships.length === 0) return null;
  return (
    <>
      <lineSegments geometry={courses} material={lineMat} frustumCulled={false} />
      <points geometry={motes} material={moteMat} frustumCulled={false} />
    </>
  );
}

/** A point along a ship's arc between two worlds, lifted off the galaxy's plane in the middle. */
function arcPoint(positions: Float32Array, from: number, to: number, u: number): [number, number, number] {
  const a = from * 3;
  const b = to * 3;
  const x = positions[a] + (positions[b] - positions[a]) * u;
  const z = positions[a + 2] + (positions[b + 2] - positions[a + 2]) * u;
  const span = Math.hypot(positions[b] - positions[a], positions[b + 2] - positions[a + 2]);
  const y = positions[a + 1] + (positions[b + 1] - positions[a + 1]) * u + Math.sin(Math.PI * u) * span * 0.12;
  return [x, y, z];
}

/** A ring round the chosen world, always facing you. */
function Marker({ positions, view }: { positions: Float32Array; view: GalaxyView }) {
  const ref = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    m.visible = view.level === 'world';
    if (view.level !== 'world') return;
    m.position.set(positions[view.index * 3], positions[view.index * 3 + 1], positions[view.index * 3 + 2]);
    m.quaternion.copy(camera.quaternion);
    const k = m.position.distanceTo(camera.position) * 0.06;
    m.scale.setScalar(k * (1 + 0.06 * Math.sin(state.clock.elapsedTime * 2)));
  });
  return (
    <mesh ref={ref} visible={false}>
      <ringGeometry args={[0.8, 0.88, 64]} />
      <meshBasicMaterial color="#e3c479" transparent opacity={0.85} depthWrite={false} />
    </mesh>
  );
}

// ── The camera ───────────────────────────────────────────

/**
 * Where the camera looks, and from how far, for each level. `whole` is how far off the whole galaxy
 * is seen from: it depends on the picture's shape (framing.ts).
 */
function aim(view: GalaxyView, positions: Float32Array, centres: Record<string, [number, number, number]>, whole: number): { target: THREE.Vector3; distance: number } {
  if (view.level === 'world') {
    const i = view.index * 3;
    return { target: new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]), distance: WORLDS[view.index].daoId ? 11 : 8 };
  }
  if (view.level === 'region') {
    const c = centres[view.region];
    return { target: new THREE.Vector3(c[0], c[1], c[2]), distance: view.region === 'Forbidden & Transcendent' ? 120 : 48 };
  }
  return { target: new THREE.Vector3(0, 0, 0), distance: whole };
}

function Rig({ view, positions, centres, still, onHover, onPick }: {
  view: GalaxyView;
  positions: Float32Array;
  centres: Record<string, [number, number, number]>;
  still: boolean;
  onHover: (i: number, x: number, y: number) => void;
  onPick: (i: number) => void;
}) {
  const { camera, gl, size } = useThree();
  const controls = useMemo(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.minDistance = 2.5;
    c.maxDistance = 700;
    c.zoomSpeed = 0.9;
    c.rotateSpeed = 0.55;
    c.autoRotateSpeed = 0.25;
    return c;
  }, [camera, gl]);
  const flight = useRef<{ from: THREE.Vector3; to: THREE.Vector3; camFrom: THREE.Vector3; camTo: THREE.Vector3; t: number } | null>(null);
  const first = useRef(true);
  // The whole galaxy is seen from further off on a tall narrow picture, so that it fits the width
  // (framing.ts). While the whole galaxy is what is shown, a picture of a new shape (a phone turned
  // on its side) is a new view to go to; closer in, the picture's shape changes nothing.
  const whole = view.level === 'galaxy' ? Math.round(wholeGalaxyDistance(size.width / Math.max(1, size.height), (camera as THREE.PerspectiveCamera).fov)) : 0;

  // A new view: fly there, keeping the angle you were looking from.
  useEffect(() => {
    const { target, distance } = aim(view, positions, centres, whole);
    const dir = camera.position.clone().sub(controls.target);
    if (first.current || dir.lengthSq() < 1e-6) dir.set(0.55, Math.sin(GALAXY_ELEVATION), 0.82);
    dir.normalize();
    if (view.level === 'galaxy') {
      // Back out to the whole galaxy at the picture's slant.
      dir.y = Math.sin(GALAXY_ELEVATION);
      dir.normalize();
    }
    const camTo = target.clone().add(dir.multiplyScalar(distance));
    if (first.current || still) {
      controls.target.copy(target);
      camera.position.copy(camTo);
      controls.update();
      first.current = false;
      flight.current = null;
      return;
    }
    flight.current = { from: controls.target.clone(), to: target, camFrom: camera.position.clone(), camTo, t: 0 };
  }, [view, positions, centres, camera, controls, still, whole]);

  useEffect(() => {
    controls.autoRotate = !still && view.level === 'galaxy';
  }, [controls, still, view.level]);
  // For the browser tests (e2e/galaxy.spec.ts): how far off the camera stands, and how far the
  // picture reaches to either side of what it looks at, in the scene's own units.
  useEffect(() => {
    if (!(import.meta.env.DEV || import.meta.env.MODE === 'a11y')) return;
    const w = window as unknown as { __galaxy?: () => { distance: number; reach: number } };
    w.__galaxy = () => {
      const cam = camera as THREE.PerspectiveCamera;
      const distance = cam.position.distanceTo(controls.target);
      return { distance, reach: distance * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect };
    };
    return () => {
      delete w.__galaxy;
    };
  }, [camera, controls]);
  useEffect(() => {
    const stop = () => {
      flight.current = null;
      controls.autoRotate = false;
    };
    controls.addEventListener('start', stop);
    return () => {
      controls.removeEventListener('start', stop);
      controls.dispose();
    };
  }, [controls]);

  useFrame((_, dt) => {
    const f = flight.current;
    if (f) {
      f.t = Math.min(1, f.t + dt / 1.4);
      const e = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2;
      controls.target.lerpVectors(f.from, f.to, e);
      camera.position.lerpVectors(f.camFrom, f.camTo, e);
      if (f.t >= 1) flight.current = null;
    }
    controls.update();
  });

  // Picking a world: the nearest on screen within a finger's width, the brighter preferred.
  const near = useRef((x: number, y: number): number => {
    void x;
    void y;
    return -1;
  });
  useLayoutEffect(() => {
  near.current = (x: number, y: number) => {
    const v = new THREE.Vector3();
    let best = -1;
    let bestD = 18 * 18;
    for (let i = 0; i < WORLDS.length; i++) {
      v.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]).project(camera);
      if (v.z > 1 || v.z < -1) continue;
      const sx = ((v.x + 1) / 2) * size.width;
      const sy = ((1 - v.y) / 2) * size.height;
      const d = (sx - x) ** 2 + (sy - y) ** 2 - (WORLDS[i].daoId ? 40 : 0);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };
  });
  useEffect(() => {
    const el = gl.domElement;
    let down: { x: number; y: number } | null = null;
    let frame = 0;
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => (down = local(e));
    const onUp = (e: PointerEvent) => {
      const p = local(e);
      if (down && Math.hypot(p.x - down.x, p.y - down.y) < 6) {
        const i = near.current(p.x, p.y);
        if (i >= 0) onPick(i);
      }
      down = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || frame) return;
      const p = local(e);
      frame = requestAnimationFrame(() => {
        frame = 0;
        onHover(near.current(p.x, p.y), p.x, p.y);
      });
    };
    const onLeave = () => onHover(-1, 0, 0);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [gl, onHover, onPick]);
  return null;
}

/** The region names over the galaxy, kept over their regions as the view turns. Only on the whole galaxy. */
function Labels({ centres, show, onPick, holder }: { centres: Record<string, [number, number, number]>; show: boolean; onPick: (r: string) => void; holder: HTMLDivElement | null }) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  // Nearest first; a name that would sit on one already placed waits until the view turns or you come closer.
  const placed = useMemo(() => [] as { x: number; y: number; w: number; h: number }[], []);
  // A name's size is measured once and only what changed is written: every name was measured and
  // written again each frame, the hidden ones too, though the view turns a hair at a time.
  const sizes = useMemo(() => new Map<string, { w: number; h: number }>(), []);
  const wrote = useMemo(() => new Map<string, string>(), []);
  // The lettering can change size with the picture (a phone turned on its side), and when its font arrives.
  useEffect(() => {
    sizes.clear();
    wrote.clear();
    let gone = false;
    void document.fonts?.ready.then(() => { if (!gone) sizes.clear(); });
    return () => { gone = true; };
  }, [size.width, size.height, holder, sizes, wrote]);
  useFrame(() => {
    placed.length = 0;
    const order = WORLD_REGIONS.map((r) => {
      const c = centres[r.name];
      v.set(c[0], c[1], c[2]);
      const d = v.distanceTo(camera.position);
      v.project(camera);
      return { name: r.name, x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height, z: v.z, d };
    }).sort((a, b) => a.d - b.d);
    for (const p of order) {
      const el = refs.current[p.name];
      if (!el) continue;
      let own = sizes.get(p.name);
      if (!own) {
        own = { w: el.offsetWidth, h: el.offsetHeight };
        if (own.w) sizes.set(p.name, own);
      }
      const w = own.w + 6;
      const h = own.h + 2;
      const onScreen = show && p.z < 1 && p.x > -20 && p.x < size.width + 20 && p.y > -10 && p.y < size.height + 10;
      // The whole name inside the picture. Centred on a region near the edge, the picture cut off
      // whatever hung over: on a phone half the names, "Thunder & Lightning" down to "UNDER &
      // LIGHTNING" (AD-0084). It is moved in by as much as would hang over, and that is the place
      // weighed against the names already laid.
      const x = keepInside(p.x, own.w, size.width);
      const y = keepInside(p.y, own.h, size.height);
      const clear = onScreen && !placed.some((q) => Math.abs(q.x - x) * 2 < q.w + w && Math.abs(q.y - y) * 2 < q.h + h);
      if (clear) placed.push({ x, y, w, h });
      // A hidden name stays where it was: it is put in its place again as it comes back. A tenth
      // of a pixel is finer than the eye and skips the frames where nothing moved.
      const at = clear ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)` : '';
      if (wrote.get(p.name) === at) continue;
      if (!clear || !wrote.get(p.name)) {
        el.style.opacity = clear ? '1' : '0';
        el.style.pointerEvents = clear ? 'auto' : 'none';
      }
      if (clear) el.style.transform = at;
      wrote.set(p.name, at);
    }
  });
  if (!holder) return null;
  return <LabelPortal holder={holder} refs={refs} onPick={onPick} />;
}

function LabelPortal({ holder, refs, onPick }: { holder: HTMLDivElement; refs: React.MutableRefObject<Record<string, HTMLDivElement | null>>; onPick: (r: string) => void }) {
  // Drawn into the overlay beside the canvas with plain DOM, so the canvas's React tree needs no portal.
  // Made once: the page renders every game tick, and remade labels flashed up all at once.
  const pick = useRef(onPick);
  useLayoutEffect(() => {
    pick.current = onPick;
  });
  useEffect(() => {
    const made: HTMLDivElement[] = [];
    for (const r of WORLD_REGIONS) {
      // A mouse and finger shortcut only, hidden from the keyboard and screen readers: the region
      // list and the cards below do the same for them, so it is not a control of its own.
      const b = document.createElement('div');
      b.className = 'galaxy-label';
      b.textContent = r.name;
      b.setAttribute('aria-hidden', 'true');
      b.onclick = () => pick.current(r.name);
      holder.appendChild(b);
      refs.current[r.name] = b;
      made.push(b);
    }
    return () => made.forEach((b) => b.remove());
  }, [holder, refs]);
  return null;
}

export default function GalaxyScene({ lit, grown, ships, view, onPickWorld, onPickRegion, onRefused, light, still }: GalaxyProps) {
  const positions = useMemo(() => worldPositions(), []);
  const centres = useMemo(() => regionCentres(positions), [positions]);
  const [hover, setHover] = useState<{ i: number; x: number; y: number }>({ i: -1, x: 0, y: 0 });
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const onHover = useMemo(() => (i: number, x: number, y: number) => setHover((h) => (h.i === i && i < 0 ? h : { i, x, y })), []);
  const hovered = hover.i >= 0 ? WORLDS[hover.i] : null;
  return (
    <WebglGuard
      onRefused={onRefused}
      fallback={
        <p className="muted text-sm" role="status" style={{ margin: 0 }}>
          This browser would not draw the galaxy. Every world is in the list below, and restarting the browser usually brings the galaxy back.
        </p>
      }
    >
    <div className="galaxy-stage">
      <Canvas
        dpr={light ? 1 : [1, 1.75]}
        camera={{ fov: 50, near: 0.1, far: 6000, position: [130, 100, 190] }}
        gl={{ antialias: !light, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => gl.setClearColor('#05070b')}
      >
        <Body light={light} />
        <Worlds lit={lit} grown={grown} positions={positions} view={view} hover={hover.i} />
        <Ships ships={ships} positions={positions} still={still} />
        <Marker positions={positions} view={view} />
        <Rig view={view} positions={positions} centres={centres} still={still} onHover={onHover} onPick={onPickWorld} />
        <Labels centres={centres} show={view.level === 'galaxy'} onPick={onPickRegion} holder={overlay} />
      </Canvas>
      <div className="galaxy-overlay" ref={setOverlay} />
      {hovered && (
        <div className="galaxy-tip" style={{ transform: `translate(${hover.x + 14}px, ${hover.y + 10}px)` }} aria-hidden="true">
          <strong>{hovered.name}</strong>
          <span>
            {hovered.region} · {lit[hovered.index] ? 'lit' : 'not yet lit'}
          </span>
        </div>
      )}
    </div>
    </WebglGuard>
  );
}

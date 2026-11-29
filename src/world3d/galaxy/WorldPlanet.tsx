import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { WorldStage } from '../../data/worldGrowth';
import type { WorldEntry } from './catalogue';
import { seeded } from './catalogue';
import { planetLook, type PlanetLook } from './planet';
import { WebglGuard } from '../WebglGuard';

/**
 * One world up close (roadmap stage 42, release 3): a turning planet drawn by the game itself from its
 * look (planet.ts). Drag to turn it. Lighter drawing uses fewer faces; reduced motion holds it still.
 */

export interface WorldPlanetProps {
  world: WorldEntry;
  stage: WorldStage;
  light: boolean;
  still: boolean;
}

/** Where the sun is, for every part of the planet. */
const SUN = new THREE.Vector3(1, 0.45, 0.7).normalize();

const NOISE = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise3(p);
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return v;
  }
`;

const BODY_VERT = /* glsl */ `
  uniform float uSeed;
  uniform float uNoise;
  uniform float uRelief;
  uniform float uRidge;
  uniform float uSea;
  varying vec3 vDir;
  varying vec3 vWorld;
  varying vec3 vBase;
  varying float vH;
  ${NOISE}
  float height(vec3 n) {
    float h = fbm(n * uNoise + uSeed);
    float r = 1.0 - abs(2.0 * h - 1.0);
    return mix(h, 0.2 + r * r * 0.78, uRidge);
  }
  void main() {
    vec3 n = normalize(position);
    float h = height(n);
    vH = h;
    float thr = 0.3 + uSea * 0.35;
    float land = max(h, thr);
    vec3 p = n * (1.0 + (land - thr) * uRelief * 2.0);
    vDir = n;
    vBase = normalize(mat3(modelMatrix) * n);
    vec4 w = modelMatrix * vec4(p, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const BODY_FRAG = /* glsl */ `
  // three.js gives the model matrix to the vertex shader only; the smooth ground below turns its
  // slopes by it here too, and without this the planet's shader did not compile (2026-11-18).
  uniform mat4 modelMatrix;
  uniform vec3 uDeep;
  uniform float uRelief;
  uniform float uRidge;
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform vec3 uGlowC;
  uniform vec3 uSun;
  uniform float uSeed;
  uniform float uNoise;
  uniform float uSea;
  uniform float uBands;
  uniform float uGlow;
  uniform float uCities;
  uniform float uGlitter;
  uniform float uSolid;
  uniform float uTime;
  varying vec3 vDir;
  varying vec3 vWorld;
  varying vec3 vBase;
  varying float vH;
  ${NOISE}
  float height(vec3 n) {
    float h = fbm(n * uNoise + uSeed);
    float r = 1.0 - abs(2.0 * h - 1.0);
    return mix(h, 0.2 + r * r * 0.78, uRidge);
  }
  void main() {
    vec3 base = normalize(vBase);
  #ifdef SMOOTH
    // The ground's slopes, worked out at every pixel from the same heights the shape was made from
    // (the owner's 3D pass, 2026-11-17): smooth hills and sharp ridges, where the faces of the mesh
    // used to show as facets.
    float thr0 = 0.3 + uSea * 0.35;
    vec3 n = normalize(vDir);
    vec3 t1 = normalize(cross(n, abs(n.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
    vec3 t2 = cross(n, t1);
    float e = 0.0025;
    float h0 = max(height(n), thr0);
    float d1 = (max(height(normalize(n + t1 * e)), thr0) - h0) / e;
    float d2 = (max(height(normalize(n + t2 * e)), thr0) - h0) / e;
    vec3 local = normalize(n - (d1 * t1 + d2 * t2) * uRelief * 2.0);
    vec3 N = normalize(mat3(modelMatrix) * local);
  #else
    // The sphere's own normal, bent by the ground's slopes.
    vec3 slope = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    if (dot(slope, base) < 0.0) slope = -slope;
    vec3 N = normalize(mix(base, slope, 0.55));
  #endif
    float h = vH + (fbm(vDir * uNoise * 5.0 + uSeed) - 0.5) * 0.07;
    float thr = 0.3 + uSea * 0.35;
    vec3 col;
    float sea = 0.0;
    if (uSea > 0.0 && h < thr) {
      sea = 1.0;
      col = mix(uDeep * 1.1, uDeep * 2.0 + 0.06, smoothstep(thr - 0.18, thr, h));
    } else {
      col = mix(uLow, uHigh, smoothstep(thr, thr + 0.45, h));
    }
    if (uBands > 0.0) {
      float b = sin(vDir.y * 16.0 + fbm(vDir * 2.5 + uSeed) * 5.0);
      col = mix(col, mix(uLow, uHigh, 0.5 + 0.5 * b), uBands);
    }
    float day = dot(N, uSun);
    // Day fades into night over a narrow band, as light does over a horizon, not at a hard line.
    float lit = 0.1 + clamp((day + 0.06) / 1.06, 0.0, 1.0) * 0.95;
    // A sea catches the sun.
    vec3 V = normalize(cameraPosition - vWorld);
    float spec = sea * pow(max(dot(reflect(-uSun, N), V), 0.0), 40.0) * 0.6;
    vec3 c = col * lit + spec;
    // Veins of light: lava, void-fire, the shine of a radiant world.
    float v = abs(fbm(vDir * uNoise * 1.6 + uSeed * 1.7) - 0.5);
    float vein = (1.0 - smoothstep(0.0, 0.045, v)) * uGlow * (1.0 - sea);
    c += uGlowC * vein * (0.7 + 0.3 * sin(uTime * 1.3 + h * 18.0));
    c += uGlowC * uGlow * 0.08 * (1.0 - lit);
    // Lights on the night side of a world that is lived on.
    float night = (1.0 - smoothstep(-0.25, 0.05, day));
    float town = step(0.86, hash3(floor(vDir * 90.0 + uSeed))) * (1.0 - sea);
    c += vec3(1.0, 0.78, 0.45) * town * night * uCities;
    // Starlight glittering on it.
    float glint = step(0.992, hash3(floor(vDir * 160.0) + floor(uTime * 1.5)));
    c += vec3(0.9, 0.95, 1.0) * glint * uGlitter;
    gl_FragColor = vec4(c, uSolid);
  }
`;

const SHELL_VERT = /* glsl */ `
  varying vec3 vDir;
  varying vec3 vNormalV;
  varying vec3 vWorldN;
  void main() {
    vDir = normalize(position);
    vNormalV = normalize(normalMatrix * normal);
    vWorldN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CLOUD_FRAG = /* glsl */ `
  uniform float uSeed;
  uniform float uClouds;
  uniform float uTime;
  uniform vec3 uSun;
  varying vec3 vDir;
  varying vec3 vNormalV;
  varying vec3 vWorldN;
  ${NOISE}
  void main() {
    float c = fbm(vDir * 3.0 + vec3(uTime * 0.015, 0.0, 0.0) + uSeed * 2.1);
    float a = smoothstep(0.52, 0.72, c) * uClouds;
    float lit = 0.12 + max(dot(vWorldN, uSun), 0.0) * 0.9;
    gl_FragColor = vec4(vec3(lit), a * 0.85);
  }
`;

const AIR_FRAG = /* glsl */ `
  uniform vec3 uColour;
  uniform float uStrength;
  varying vec3 vDir;
  varying vec3 vNormalV;
  varying vec3 vWorldN;
  void main() {
    // Seen from inside the shell: brightest just off the surface, fading to nothing at its edge.
    float d = abs(dot(vNormalV, vec3(0.0, 0.0, 1.0)));
    float f = smoothstep(0.0, 0.42, d) * (1.0 - smoothstep(0.4, 0.95, d));
    gl_FragColor = vec4(uColour * f * f * uStrength * 0.8, 1.0);
  }
`;

const RING_VERT = /* glsl */ `
  varying vec2 vXY;
  void main() {
    vXY = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAG = /* glsl */ `
  uniform vec3 uColour;
  uniform float uInner;
  uniform float uOuter;
  uniform float uBroken;
  uniform float uSeed;
  varying vec2 vXY;
  ${NOISE}
  void main() {
    float r = (length(vXY) - uInner) / (uOuter - uInner);
    float bands = 0.45 + 0.55 * noise3(vec3(r * 38.0, uSeed, 0.0));
    float edge = smoothstep(0.0, 0.08, r) * (1.0 - smoothstep(0.85, 1.0, r));
    float a = atan(vXY.y, vXY.x);
    float gap = mix(1.0, step(0.42, noise3(vec3(a * 2.2 + uSeed, r * 3.0, 1.0))), uBroken);
    gl_FragColor = vec4(uColour, bands * edge * gap * 0.75);
  }
`;

const colour = (hex: string) => new THREE.Color(hex);

function Body({ look, detail, smooth }: { look: PlanetLook; detail: number; smooth: boolean }) {
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, detail), [detail]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BODY_VERT,
        fragmentShader: BODY_FRAG,
        defines: smooth ? { SMOOTH: '' } : {},
        transparent: look.solid < 1,
        depthWrite: look.solid >= 1,
        uniforms: {
          uSeed: { value: look.seed },
          uNoise: { value: look.noiseScale },
          uRelief: { value: look.relief },
          uRidge: { value: look.ridge },
          uSea: { value: look.sea },
          uDeep: { value: colour(look.colours[0]) },
          uLow: { value: colour(look.colours[1]) },
          uHigh: { value: colour(look.colours[2]) },
          uGlowC: { value: colour(look.glowColour) },
          uSun: { value: SUN },
          uBands: { value: look.bands },
          uGlow: { value: look.glow },
          uCities: { value: look.cities },
          uGlitter: { value: look.glitter },
          uSolid: { value: look.solid },
          uTime: { value: 0 },
        },
      }),
    [look, smooth],
  );
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });
  return <mesh geometry={geo} material={material} />;
}

function Clouds({ look }: { look: PlanetLook }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHELL_VERT,
        fragmentShader: CLOUD_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: { uSeed: { value: look.seed }, uClouds: { value: look.clouds }, uTime: { value: 0 }, uSun: { value: SUN } },
      }),
    [look],
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });
  if (look.clouds <= 0) return null;
  return (
    <mesh scale={1.03 + look.relief * 0.3} material={material}>
      <sphereGeometry args={[1, 64, 48]} />
    </mesh>
  );
}

function Air({ hex, size, strength }: { hex: string; size: number; strength: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHELL_VERT,
        fragmentShader: AIR_FRAG,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColour: { value: colour(hex) }, uStrength: { value: strength } },
      }),
    [hex, strength],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh scale={size} material={material}>
      <sphereGeometry args={[1, 48, 32]} />
    </mesh>
  );
}

function Ring({ look, tilt, inner, outer }: { look: PlanetLook; tilt: [number, number, number]; inner: number; outer: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RING_VERT,
        fragmentShader: RING_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uColour: { value: colour(look.colours[2]).lerp(colour(look.colours[3]), 0.35) },
          uInner: { value: inner },
          uOuter: { value: outer },
          uBroken: { value: look.ring === 'broken' ? 1 : 0 },
          uSeed: { value: look.seed },
        },
      }),
    [look, inner, outer],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh rotation={tilt} material={material}>
      <ringGeometry args={[inner, outer, 160, 1]} />
    </mesh>
  );
}

/** Pieces drifting round it, and its moons: each on an orbit of its own from the world's seed. */
function Orbiters({ look, still }: { look: PlanetLook; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const bodies = useMemo(() => {
    const rand = seeded(Math.floor(look.seed * 1000) + 5);
    const out: { r: number; angle: number; y: number; size: number; speed: number; moon: boolean }[] = [];
    for (let i = 0; i < look.shards; i++) {
      out.push({ r: 1.35 + rand() * 0.6, angle: rand() * Math.PI * 2, y: (rand() - 0.5) * 0.5, size: 0.05 + rand() * 0.09, speed: 0.15 + rand() * 0.2, moon: false });
    }
    for (let i = 0; i < look.moons; i++) {
      out.push({ r: 2 + i * 0.45 + rand() * 0.2, angle: rand() * Math.PI * 2, y: (rand() - 0.5) * 0.4, size: 0.08 + rand() * 0.08, speed: 0.05 + rand() * 0.08, moon: true });
    }
    return out;
  }, [look]);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = still ? 0 : clock.elapsedTime;
    group.current.children.forEach((child, i) => {
      const b = bodies[i];
      const a = b.angle + t * b.speed;
      child.position.set(Math.cos(a) * b.r, b.y, Math.sin(a) * b.r);
      child.rotation.set(t * 0.3 + i, t * 0.2, 0);
    });
  });
  const rock = useMemo(() => new THREE.MeshStandardMaterial({ color: colour(look.colours[1]), roughness: 0.9, emissive: colour(look.glowColour), emissiveIntensity: look.kind === 'voidFragments' ? 0.35 : 0.05, flatShading: true }), [look]);
  const moon = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b9b4ae', roughness: 1 }), []);
  useEffect(() => () => { rock.dispose(); moon.dispose(); }, [rock, moon]);
  return (
    <group ref={group}>
      {bodies.map((b, i) => (
        <mesh key={i} scale={b.size} material={b.moon ? moon : rock}>
          {b.moon ? <sphereGeometry args={[1, 20, 14]} /> : <dodecahedronGeometry args={[1, 0]} />}
        </mesh>
      ))}
    </group>
  );
}

/** A sanctuary's halo: a slow ring of golden lights round it. */
function Halo({ still }: { still: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const n = 220;
    const p = new Float32Array(n * 3);
    const rand = seeded(77);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = 1.55 + (rand() - 0.5) * 0.12;
      p.set([Math.cos(a) * r, (rand() - 0.5) * 0.06, Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  const material = useMemo(() => new THREE.PointsMaterial({ color: '#ffd56b', size: 0.035, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  useEffect(() => () => { geo.dispose(); material.dispose(); }, [geo, material]);
  useFrame((_, dt) => {
    if (ref.current && !still) ref.current.rotation.y += dt * 0.12;
  });
  return <points ref={ref} geometry={geo} material={material} rotation={[0.35, 0, 0.12]} />;
}

function Turn() {
  const { camera, gl } = useThree();
  const controls = useMemo(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enableZoom = false;
    c.enablePan = false;
    c.enableDamping = true;
    c.dampingFactor = 0.1;
    c.rotateSpeed = 0.6;
    return c;
  }, [camera, gl]);
  useEffect(() => () => controls.dispose(), [controls]);
  // The camera stays where the sun is behind it; the world turns, not the view.
  useFrame(() => controls.update());
  return null;
}

function Planet({ look, light, still }: { look: PlanetLook; light: boolean; still: boolean }) {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (spin.current && !still) spin.current.rotation.y += dt * 0.12;
  });
  return (
    <group scale={look.scale}>
      <group ref={spin} rotation={[0.25, 0, 0.08]}>
        <Body look={look} detail={light ? 5 : 7} smooth={!light} />
        <Clouds look={look} />
      </group>
      <Air hex={look.atmosphere} size={1.14 + look.relief * 0.3} strength={look.kind === 'radiant' ? 1.6 : 1} />
      {look.ring !== 'none' && <Ring look={look} tilt={[Math.PI / 2 - 0.35, 0.15, 0]} inner={1.4} outer={2.15} />}
      {look.ring === 'double' && <Ring look={look} tilt={[0.2, 0.9, 0.4]} inner={1.6} outer={1.8} />}
      <Orbiters look={look} still={still} />
      {look.halo && (
        <>
          <Air hex="#ffd98a" size={1.45} strength={0.55} />
          <Halo still={still} />
        </>
      )}
      <ambientLight intensity={0.25} />
      <directionalLight position={SUN.clone().multiplyScalar(10)} intensity={1.6} />
    </group>
  );
}

export default function WorldPlanet({ world, stage, light, still }: WorldPlanetProps) {
  const look = useMemo(() => planetLook(world, stage), [world, stage]);
  return (
    // The planet is only a picture of what the panel says below it, so with no 3D it is left out.
    <WebglGuard fallback={null}>
    <div className="galaxy-planet" aria-hidden="true">
      <Canvas
        dpr={light ? 1 : [1, 1.75]}
        camera={{ fov: 35, near: 0.1, far: 50, position: [0, 0.8, 5.6] }}
        gl={{ antialias: !light, alpha: true }}
      >
        <Planet look={look} light={light} still={still} />
        <Turn />
      </Canvas>
    </div>
    </WebglGuard>
  );
}

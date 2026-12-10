import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { DAY_REAL_SEC } from '../data/time';
import { NO_INK_LAYER } from './InkPass';
import type { LandProfile } from './regions';
import { skyAt, tint } from './sky';

/**
 * What you see when you look up and out (2026-10-09; the owner asked for "a background ... you
 * should be able to look around and see beautiful nature"): the far mountains are FarMountains
 * (Scenery.tsx); here, a band of mist lying between their ranges, islands of rock floating far off
 * with a pagoda on each and a thread of water falling from its lip, and birds crossing the sky by
 * day. Everything is far beyond where you can walk, drawn plain and without the ink outline, its
 * colour mixed with the haze the hour gives it, as distance does.
 */

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A soft vertical fade, solid in the middle and gone at top and bottom: the mist's band. */
function bandTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The light of this moment, the haze it gives the far land, and its rock seen through that haze. */
// Asked every frame, so it fills these two rather than making new ones. Callers read them at once
// and keep nothing (each copies what it needs into its own material).
const HAZE = new THREE.Color();
const ROCK = new THREE.Color();
function farColours(land: LandProfile, worldSec: number) {
  const light = skyAt((worldSec / DAY_REAL_SEC) % 1, land);
  return { light, haze: HAZE.set(tint(land.colours.fog, light)), rock: ROCK.set(tint(land.colours.high, light)) };
}

/** Mist lying in the valleys between the far ranges, a ring all the way round. */
export function MistBand({ land, worldSec }: { land: LandProfile; worldSec: () => number }) {
  const texture = useMemo(() => bandTexture(), []);
  const geometry = useMemo(() => new THREE.CylinderGeometry(318, 318, 70, 96, 1, true), []);
  const material = useRef<THREE.MeshBasicMaterial>(null);
  useEffect(
    () => () => {
      texture.dispose();
      geometry.dispose();
    },
    [texture, geometry],
  );
  const white = useMemo(() => new THREE.Color('#ffffff'), []);
  useFrame(() => {
    const m = material.current;
    if (!m) return;
    const { light, haze } = farColours(land, worldSec());
    m.color.copy(haze).lerp(white, 0.35 * (1 - light.night));
    m.opacity = 0.75 - light.night * 0.35;
  });
  return (
    <mesh geometry={geometry} position={[0, 18, 0]} renderOrder={-1} layers={NO_INK_LAYER}>
      <meshBasicMaterial ref={material} map={texture} transparent fog={false} depthWrite={false} side={THREE.DoubleSide} forceSinglePass />
    </mesh>
  );
}

interface Isle {
  x: number;
  y: number;
  z: number;
  r: number;
  spin: number;
}

/** One island: rock tapering to a point below, a flat top, a pagoda on it, and a fall off one edge. */
function isleGeometry(r: number, seed: number): { rock: THREE.BufferGeometry; fall: THREE.BufferGeometry } {
  const rand = mulberry(seed);
  const parts: THREE.BufferGeometry[] = [];
  // The rock: a jagged cone, point down.
  const cone = new THREE.ConeGeometry(r, r * 2.2, 9, 3);
  cone.rotateX(Math.PI);
  cone.translate(0, -r * 1.1, 0);
  const pos = cone.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + (rand() - 0.5) * 0.35;
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  parts.push(cone);
  // The top: a low mound, with a few trees.
  const top = new THREE.CylinderGeometry(r * 0.96, r, r * 0.18, 9);
  top.translate(0, r * 0.09, 0);
  parts.push(top);
  for (let i = 0; i < 5; i++) {
    const a = rand() * Math.PI * 2;
    const d = r * (0.4 + rand() * 0.45);
    const tree = new THREE.ConeGeometry(r * 0.08, r * 0.3, 6);
    tree.translate(Math.cos(a) * d, r * 0.33, Math.sin(a) * d);
    parts.push(tree);
  }
  // A pagoda of five storeys, each narrower.
  for (let s = 0; s < 5; s++) {
    const w = r * (0.3 - s * 0.045);
    const body = new THREE.BoxGeometry(w * 0.7, r * 0.11, w * 0.7);
    body.translate(0, r * (0.24 + s * 0.15), 0);
    const roof = new THREE.ConeGeometry(w * 0.75, r * 0.07, 4);
    roof.rotateY(Math.PI / 4);
    roof.translate(0, r * (0.32 + s * 0.15), 0);
    parts.push(body, roof);
  }
  const spire = new THREE.ConeGeometry(r * 0.02, r * 0.2, 4);
  spire.translate(0, r * 1.05, 0);
  parts.push(spire);
  // The fall: a thin sheet of water from the lip, down and out of sight below the island.
  const fall = new THREE.PlaneGeometry(r * 0.12, r * 3.2);
  fall.translate(r * 0.9, -r * 1.5, 0);
  fall.rotateY(Math.PI / 2);
  return { rock: mergeAll(parts), fall };
}

function mergeAll(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const positions: number[] = [];
  for (const p of parts) {
    const g = p.index ? p.toNonIndexed() : p;
    positions.push(...(g.getAttribute('position').array as Float32Array));
    p.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return out;
}

/**
 * Islands of rock floating far off, two or three to a region, each in its own quarter of the sky, at
 * the height of the clouds. Places of immortals: nobody in the game has been there yet.
 */
export function FloatingIsles({ land, worldSec }: { land: LandProfile; worldSec: () => number }) {
  const isles = useMemo(() => {
    const rand = mulberry(land.seed * 977 + 11);
    const n = 2 + Math.floor(rand() * 2);
    const out: Isle[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 1.2;
      const d = 360 + rand() * 30;
      out.push({ x: Math.sin(a) * d, z: Math.cos(a) * d, y: 120 + rand() * 60, r: 16 + rand() * 12, spin: rand() * Math.PI * 2 });
    }
    return out;
  }, [land]);
  const shapes = useMemo(() => isles.map((isle, i) => isleGeometry(isle.r, land.seed + i * 31)), [isles, land]);
  useEffect(
    () => () =>
      shapes.forEach((s) => {
        s.rock.dispose();
        s.fall.dispose();
      }),
    [shapes],
  );
  const rocks = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const waters = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const group = useRef<THREE.Group>(null);
  const white = useMemo(() => new THREE.Color('#ffffff'), []);
  useFrame(() => {
    const { haze, rock: stone } = farColours(land, worldSec());
    for (const m of rocks.current) m?.color.copy(stone).lerp(haze, 0.62);
    for (const m of waters.current) m?.color.copy(haze).lerp(white, 0.5);
    // They drift: a slow bob, each in its own time.
    const g = group.current;
    if (g) g.children.forEach((c, i) => (c.position.y = isles[i].y + Math.sin(performance.now() / 4000 + i * 2) * 2));
  });
  return (
    <group ref={group}>
      {isles.map((isle, i) => (
        <group key={i} position={[isle.x, isle.y, isle.z]} rotation={[0, isle.spin, 0]}>
          <mesh geometry={shapes[i].rock} renderOrder={-1} layers={NO_INK_LAYER}>
            <meshBasicMaterial ref={(m) => { rocks.current[i] = m; }} fog={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={shapes[i].fall} renderOrder={-1} layers={NO_INK_LAYER}>
            <meshBasicMaterial ref={(m) => { waters.current[i] = m; }} fog={false} transparent opacity={0.7} side={THREE.DoubleSide} depthWrite={false} forceSinglePass />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * A few birds crossing the sky by day: dark strokes in a loose V, flapping, going somewhere far.
 * At night they are gone, and with reduced motion they are not there at all.
 */
export function Birds({ land, worldSec, still }: { land: LandProfile; worldSec: () => number; still: boolean }) {
  const N = 9;
  const geometry = useMemo(() => {
    // One bird: two wings from a point, as a thin pair of triangles.
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -1.4, 0.35, -0.3, -1.4, 0.15, 0.2, 0, 0, 0, 1.4, 0.35, -0.3, 1.4, 0.15, 0.2], 3));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const flock = useRef<THREE.Group>(null);
  const materials = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const seed = useMemo(() => mulberry(land.seed * 13 + 5), [land]);
  const route = useMemo(() => ({ a: seed() * Math.PI * 2, h: 70 + seed() * 30 }), [seed]);
  useFrame(() => {
    const g = flock.current;
    if (!g) return;
    const { light } = farColours(land, worldSec());
    g.visible = !still && light.night < 0.6;
    if (!g.visible) return;
    const t = performance.now() / 1000;
    // Across the sky and round again: a wide circle well outside the land you walk on.
    const a = route.a + t * 0.012;
    g.position.set(Math.sin(a) * 240, route.h + Math.sin(t * 0.2) * 6, Math.cos(a) * 240);
    g.rotation.y = a + Math.PI / 2;
    g.children.forEach((b, i) => {
      const flap = Math.sin(t * 6 + i * 0.7) * 0.5;
      b.scale.set(2.2, 2.2 * (1 + flap * 0.6), 2.2);
    });
    for (const m of materials.current) m?.color.set(light.golden > 0.3 ? '#2a1c18' : '#1e2224');
  });
  return (
    <group ref={flock}>
      {Array.from({ length: N }, (_, i) => {
        const row = Math.ceil(i / 2);
        const side = i % 2 ? 1 : -1;
        return (
          <mesh key={i} geometry={geometry} position={[side * row * 5, -row * 0.6 + (i % 3) * 0.4, -row * 6]} layers={NO_INK_LAYER}>
            <meshBasicMaterial ref={(m) => { materials.current[i] = m; }} fog={false} side={THREE.DoubleSide} color="#1e2224" />
          </mesh>
        );
      })}
    </group>
  );
}

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { NO_INK_LAYER } from './InkPass';
import type { Weather } from './sky';

/**
 * The weather, drawn round wherever you are (docs/SPEC.md (M19), M19.7): rain in streaks, snow and
 * ash drifting down, dust blown across, mist lying low, and in the valley that has no weather,
 * motes of qi drifting up, the wrong way. A box of it follows the camera, so it is everywhere you
 * look without being everywhere in the region.
 *
 * Reduced motion keeps the weather still (it is still there to see). A storm's lightning is the
 * sky's light itself (WalkScene.tsx), and never flashes under reduced motion.
 */

const BOX = 46;
const HALF = BOX / 2;

interface Look {
  count: number;
  colour: string;
  size: number;
  /** Metres a second: down (y), and across (x). */
  fall: number;
  drift: number;
  /** Streaks rather than flakes. */
  streak?: boolean;
  opacity: number;
}

const LOOK: Record<Exclude<Weather['kind'], 'clear' | 'mist'>, Look> = {
  rain: { count: 1400, colour: '#b8d0e0', size: 0.9, fall: 22, drift: 2, streak: true, opacity: 0.55 },
  storm: { count: 2600, colour: '#c8d8e8', size: 1.2, fall: 30, drift: 9, streak: true, opacity: 0.6 },
  snow: { count: 1600, colour: '#ffffff', size: 0.16, fall: 1.4, drift: 0.8, opacity: 0.9 },
  ash: { count: 1100, colour: '#6a5a52', size: 0.14, fall: 0.9, drift: 0.6, opacity: 0.85 },
  dust: { count: 900, colour: '#c9a870', size: 0.12, fall: 0.2, drift: 4, opacity: 0.6 },
  motes: { count: 500, colour: '#c8a8ff', size: 0.18, fall: -0.8, drift: 0.3, opacity: 0.9 },
};

/** A soft round spot, for mist and for flakes. */
function softDot(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function Particles({ look, strength, still, ground }: { look: Look; strength: number; still: boolean; ground: (x: number, z: number) => number }) {
  const { camera } = useThree();
  const count = Math.max(1, Math.round(look.count * strength));
  const dot = useMemo(() => softDot(), []);
  // Each particle's place in the box (0..BOX), kept between frames.
  const places = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) p.set([Math.random() * BOX, Math.random() * BOX, Math.random() * BOX], i * 3);
    return p;
  }, [count]);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * (look.streak ? 6 : 3)), 3));
    return g;
  }, [count, look.streak]);
  useEffect(() => () => {
    geometry.dispose();
    dot.dispose();
  }, [geometry, dot]);

  useFrame((_, raw) => {
    const dt = still ? 0 : Math.min(raw, 0.1);
    const cx = camera.position.x;
    const cy = camera.position.y;
    const cz = camera.position.z;
    const pos = geometry.getAttribute('position') as THREE.BufferAttribute;
    const out = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      let px = places[i * 3] + look.drift * dt * (0.6 + (i % 5) * 0.1);
      let py = places[i * 3 + 1] - look.fall * dt * (0.8 + (i % 3) * 0.15);
      const pz = places[i * 3 + 2];
      px = ((px % BOX) + BOX) % BOX;
      py = ((py % BOX) + BOX) % BOX;
      places.set([px, py], i * 3);
      // Wrapped round the camera, so the box always surrounds it.
      const wx = cx - HALF + ((px - cx + HALF) % BOX + BOX) % BOX;
      const wz = cz - HALF + ((pz - cz + HALF) % BOX + BOX) % BOX;
      let wy = cy - HALF * 0.6 + py;
      // Nothing under the ground: what lands is lifted back to the top of the box.
      if (wy < ground(wx, wz)) wy += BOX * 0.6;
      if (look.streak) {
        out.set([wx, wy, wz, wx - look.drift * 0.03, wy + look.size, wz], i * 6);
      } else {
        out.set([wx, wy, wz], i * 3);
      }
    }
    pos.needsUpdate = true;
  });

  if (look.streak) {
    return (
      <lineSegments geometry={geometry} frustumCulled={false}>
        <lineBasicMaterial color={look.colour} transparent opacity={look.opacity} depthWrite={false} />
      </lineSegments>
    );
  }
  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial color={look.colour} size={look.size} map={dot} transparent opacity={look.opacity} depthWrite={false} sizeAttenuation toneMapped={look.colour === '#c8a8ff' ? false : true} />
    </points>
  );
}

/** How tall a patch of mist is for its width. */
const MIST_TALL = 0.28;

/**
 * Mist lying low: big soft patches round you, drifting slowly. Each lies with its lower edge at the
 * ground, where it has faded to nothing: sunk to its middle, as they were, the ground cut every patch
 * off in a dead straight line across the grass.
 */
function Mist({ strength, still, colour, ground }: { strength: number; still: boolean; colour: string; ground: (x: number, z: number) => number }) {
  const { camera } = useThree();
  const dot = useMemo(() => softDot(), []);
  const count = Math.round(34 * strength);
  const patches = useMemo(() => [...Array(count)].map((_, i) => ({ a: (i / count) * Math.PI * 2, r: 8 + ((i * 37) % 50), s: 14 + ((i * 13) % 12), h: (14 + ((i * 13) % 12)) * MIST_TALL * 0.5 + ((i * 7) % 5) * 0.3 })), [count]);
  const group = useRef<THREE.Group>(null);
  const clock = useRef(0);
  useEffect(() => () => dot.dispose(), [dot]);
  useFrame((_, raw) => {
    clock.current += still ? 0 : raw * 0.03;
    const g = group.current;
    if (!g) return;
    g.children.forEach((c, i) => {
      const p = patches[i];
      const a = p.a + clock.current;
      const x = camera.position.x + Math.sin(a) * p.r;
      const z = camera.position.z + Math.cos(a) * p.r;
      c.position.set(x, ground(x, z) + p.h, z);
    });
  });
  return (
    <group ref={group}>
      {patches.map((p, i) => (
        <sprite key={i} scale={[p.s, p.s * MIST_TALL, 1]}>
          <spriteMaterial map={dot} color={colour} transparent opacity={0.28 * strength} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

export function WeatherScene({ weather, still, fog, ground }: {
  weather: Weather;
  still: boolean;
  /** The mist's colour: the land's fog. */
  fog: string;
  ground: (x: number, z: number) => number;
}) {
  // Out of the ink pass's depth: weather is never outlined.
  const group = useRef<THREE.Group>(null);
  useFrame(() => group.current?.traverse((o) => o.layers.set(NO_INK_LAYER)));
  if (weather.kind === 'clear' || weather.strength <= 0) return null;
  return (
    <group ref={group}>
      {weather.kind === 'mist' ? (
        <Mist strength={weather.strength} still={still} colour={fog} ground={ground} />
      ) : (
        <Particles look={LOOK[weather.kind]} strength={weather.strength} still={still} ground={ground} />
      )}
    </group>
  );
}

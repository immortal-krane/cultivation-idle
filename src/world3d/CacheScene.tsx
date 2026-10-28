import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { LandProfile } from './regions';
import { heightAt, type Shaped } from './terrain';
import type { Walker } from './walker';
import type { CacheSpot } from './wilds';

/** How near a buried cache shows itself: a glint seen only once you are close enough to be looking. */
const GLINT_RANGE = 20;

/**
 * Today's buried caches (data/caches.ts) still in the ground: a little turned earth, and a jade glint
 * above it that only shows when you are near. The hint in the walk's top bar says which way to go.
 */
export function CacheScene({ caches, land, walker, still }: { caches: CacheSpot[]; land: LandProfile & Shaped; walker: Walker; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const m = walker.mover;
    const t = clock.getElapsedTime();
    g.children.forEach((c, i) => {
      const spot = caches[i];
      if (!spot) return;
      c.visible = Math.hypot(spot.x - m.x, spot.z - m.z) < GLINT_RANGE;
      const glint = c.children[1];
      if (glint && !still) {
        glint.position.y = 0.9 + Math.sin(t * 2 + spot.i) * 0.12;
        glint.rotation.y = t * 1.5;
      }
    });
  });
  return (
    <group ref={group}>
      {caches.map((c) => (
        <group key={c.i} position={[c.x, heightAt(land, c.x, c.z), c.z]} visible={false}>
          <mesh scale={[1, 0.35, 1]} position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.6, 12, 8]} />
            <meshLambertMaterial color="#5a4630" />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <octahedronGeometry args={[0.16]} />
            <meshBasicMaterial color="#7fe0b8" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

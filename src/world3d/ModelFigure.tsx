import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { playFor, useRiggedModel } from './riggedModel';
import type { Walker } from './walker';

/**
 * The player as a 3D model, when one has been made (docs/SPEC.md (M19), M19.7; the rules are
 * playerModel.ts). Its own materials are redrawn in the scene's banded light, with an ink outline
 * that bends with it, so a model from any tool looks like it belongs; its clips are played by how
 * fast the figure is moving. If it fails to load, the stand-in figure is drawn instead.
 */

export function ModelFigure({ url, walker, ramp, still, onReady, onFail }: { url: string; walker: Walker; ramp: THREE.Texture; still: boolean; onReady?: () => void; onFail: () => void }) {
  const loaded = useRiggedModel(url, ramp, onReady, onFail);
  const holder = useRef<THREE.Group>(null);
  const playing = useRef<string | null>(null);

  useFrame((_, dt) => {
    const h = holder.current;
    if (!h || !loaded) return;
    const m = walker.mover;
    h.position.set(m.x, m.y, m.z);
    h.rotation.y = m.facing;
    playFor(loaded, playing, Math.hypot(m.vx, m.vz), walker.striking > 0, still ? 0 : dt);
  });

  return <group ref={holder}>{loaded && <primitive object={loaded.root} />}</group>;
}

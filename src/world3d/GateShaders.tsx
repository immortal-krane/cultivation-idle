import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { gateShaders } from './shaderGate';

export type SceneGate = ReturnType<typeof gateShaders>;

/**
 * Holds back what has just arrived until its shaders are built (shaderGate.ts): in the walk, and in a
 * room of the abode, which froze for a quarter of a second twice as you stepped in (2026-12-22).
 * `gate`: where the gate itself is put, for whoever waits on it (the walk's Reveal).
 */
export function GateShaders({ gate }: { gate?: React.RefObject<SceneGate | null> }) {
  const { gl, scene, get } = useThree();
  const own = useRef<SceneGate | null>(null);
  const held = gate ?? own;
  useEffect(() => {
    const g = gateShaders(gl, scene, () => get().camera);
    held.current = g;
    return () => {
      g.remove();
      held.current = null;
    };
  }, [gl, scene, get, held]);
  useFrame(() => held.current?.flush());
  return null;
}

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { SECT_BY_ID } from '../data/sects';
import { sectArt } from '../ui/art/gameArt';
import type { Plaque } from './architecture';

/**
 * A signboard: gold letters on dark lacquer with a gold rule round it, painted onto a canvas. A
 * board taller than it is wide (a waystone's) puts each word on a line of its own.
 */
function boardTexture(text: string, aspect: number): THREE.Texture {
  const tall = aspect < 1;
  const h = tall ? 256 : 128;
  const w = Math.round(h * aspect);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.fillStyle = '#1a1310';
  x.fillRect(0, 0, w, h);
  x.strokeStyle = '#d8b44a';
  x.lineWidth = 6;
  x.strokeRect(8, 8, w - 16, h - 16);
  x.fillStyle = '#f1dfa8';
  const lines = tall ? text.split(' ') : [text];
  let size = 64;
  const fits = () => lines.every((l) => x.measureText(l).width <= w - 36) && size * 1.15 * lines.length <= h - 36;
  x.font = `bold ${size}px Georgia, 'Palatino Linotype', serif`;
  while (!fits() && size > 14) {
    size -= 2;
    x.font = `bold ${size}px Georgia, 'Palatino Linotype', serif`;
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const lead = size * 1.15;
  lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + 3 + (i - (lines.length - 1) / 2) * lead));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function PlaqueMesh({ p }: { p: Plaque }) {
  const texture = useMemo(() => {
    if (p.text) return boardTexture(p.text, p.w / p.h);
    const src = p.sect ? sectArt(p.sect) : null;
    if (!src) return null;
    // A sect's painting that fails to load leaves the plaque as a plain board with the sect's name,
    // rather than an empty square on the wall.
    const t = new THREE.TextureLoader().load(src, undefined, undefined, () => {
      console.warn(`Plaque art for ${p.sect} failed to load; showing a lettered board instead.`);
      const board = boardTexture(SECT_BY_ID[p.sect!]?.name ?? 'Sect', p.w / p.h);
      // A canvas, where the loader's texture is typed for an image: three.js uploads either.
      t.image = board.image as HTMLImageElement;
      t.needsUpdate = true;
      board.dispose();
    });
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [p]);
  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;
  return (
    <mesh position={[p.x, p.y, p.z]} rotation={[0, p.rot, 0]}>
      <planeGeometry args={[p.w, p.h]} />
      <meshBasicMaterial map={texture} transparent={!p.text} alphaTest={p.text ? 0 : 0.4} toneMapped={false} side={THREE.DoubleSide} forceSinglePass />
    </mesh>
  );
}

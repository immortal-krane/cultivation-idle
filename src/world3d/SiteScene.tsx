import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { sectArt } from '../ui/art/gameArt';
import { buildSite, type Plaque } from './architecture';
import { bodyMaterial, glowMaterial, inkMaterial } from './kit';
import type { Site } from './site';

/**
 * A region's town, sect and landmarks, drawn (docs/SPEC.md (M19), M19.2): everything built in three
 * draws (body, outline, glow), and a signboard for each venue and hall.
 */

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

function PlaqueMesh({ p }: { p: Plaque }) {
  const texture = useMemo(() => {
    if (p.text) return boardTexture(p.text, p.w / p.h);
    const src = p.sect ? sectArt(p.sect) : null;
    if (!src) return null;
    const t = new THREE.TextureLoader().load(src);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [p]);
  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;
  return (
    <mesh position={[p.x, p.y, p.z]} rotation={[0, p.rot, 0]}>
      <planeGeometry args={[p.w, p.h]} />
      <meshBasicMaterial map={texture} transparent={!p.text} alphaTest={p.text ? 0 : 0.4} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function SiteScene({ site, ramp }: { site: Site; ramp: THREE.Texture }) {
  const built = useMemo(() => buildSite(site), [site]);
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.05), glow: glowMaterial() }), [ramp]);
  useEffect(
    () => () => {
      built.body.dispose();
      built.glow?.dispose();
      materials.body.dispose();
      materials.ink.dispose();
      materials.glow.dispose();
    },
    [built, materials],
  );
  return (
    <>
      <mesh geometry={built.body} material={materials.body} />
      <mesh geometry={built.body} material={materials.ink} />
      {built.glow && <mesh geometry={built.glow} material={materials.glow} />}
      {built.plaques.map((p, i) => (
        <PlaqueMesh key={i} p={p} />
      ))}
    </>
  );
}

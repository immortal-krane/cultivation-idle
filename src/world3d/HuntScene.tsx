import { useFrame, useThree } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { MONSTERS } from '../data/combat';
import { FOE_WINDUP_SEC, HERD_RETURN_SEC, KING_RETURN_SEC } from '../data/hunt';
import { monsterArt } from '../ui/art/gameArt';
import type { Foe, HerdEvent } from './herd';
import { NO_INK_LAYER } from './InkPass';
import { FLOAT_SEC, foeSize, type Float, type HuntField } from './hunting';
import type { Walker } from './walker';

/**
 * The hunt, drawn (docs/SPEC.md (M19), M19.6). The monsters are their painted portraits standing in
 * the world as cut-outs that turn to face you, as the plan always said they would be until there
 * are models. Under one winding up to strike, a red ring fills: that is the moment to step away.
 * Over one that is hurt, its health. Off whoever was hit, the number.
 *
 * Every frame this moves the hunt on (HuntField), tells the walker where the monsters stand so you
 * walk round them, and hands the swings that came down to the walk, which asks the engine what they
 * did.
 */

/** How long a monster takes to fall and fade when it dies. */
const FALL_SEC = 1.2;

const textures = new Map<string, THREE.Texture>();
/** A monster's portrait as a texture (its emoji on a card, if it has no portrait yet). */
function portraitTexture(monsterId: string): THREE.Texture {
  const hit = textures.get(monsterId);
  if (hit) return hit;
  const src = monsterArt(monsterId);
  let t: THREE.Texture;
  if (src) {
    t = new THREE.TextureLoader().load(src);
  } else {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d')!;
    x.font = '180px serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(MONSTERS[monsterId]?.icon ?? '?', 128, 140);
    t = new THREE.CanvasTexture(c);
  }
  t.colorSpace = THREE.SRGBColorSpace;
  textures.set(monsterId, t);
  return t;
}

const FLOAT_COLOUR: Record<Float['kind'], string> = {
  dealt: '#fff4d6',
  crit: '#ffd24a',
  miss: '#c8ccd0',
  taken: '#ff6a5a',
  dodged: '#8ff0c0',
};

function floatTexture(f: Float): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const x = c.getContext('2d')!;
  const big = f.kind === 'crit' ? 64 : f.kind === 'miss' || f.kind === 'dodged' ? 40 : 52;
  x.font = `bold ${big}px Georgia, serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineWidth = 8;
  x.strokeStyle = '#0b0d0e';
  x.strokeText(f.text, 128, 50);
  x.fillStyle = FLOAT_COLOUR[f.kind];
  x.fillText(f.text, 128, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** One monster: its portrait on a card, its shadow, the ring of its wind-up, and its health. */
function FoeCard({ foe, walker, targeted }: { foe: Foe; walker: Walker; targeted: boolean }) {
  const group = useRef<THREE.Group>(null);
  const card = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const mark = useRef<THREE.Mesh>(null);
  const bar = useRef<THREE.Group>(null);
  const fill = useRef<THREE.Mesh>(null);
  const flash = useRef(0);
  const lastHp = useRef(foe.hp);
  const { camera } = useThree();
  const size = foeSize(foe.monsterId, foe.king);
  const texture = portraitTexture(foe.monsterId);
  const material = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    // A cut-out is outlined by its painting, not by the ink pass (which would draw its rectangle).
    if (g.layers.mask !== 1 << NO_INK_LAYER) g.traverse((o) => o.layers.set(NO_INK_LAYER));
    const back = foe.king ? KING_RETURN_SEC : HERD_RETURN_SEC;
    // Dead: falling and fading for a moment, then gone until something returns.
    const falling = foe.mode === 'dead' ? Math.max(0, foe.timer - (back - FALL_SEC)) / FALL_SEC : 1;
    g.visible = foe.mode !== 'dead' || falling > 0;
    if (!g.visible) return;
    const y = walker.ground.height(foe.x, foe.z);
    g.position.set(foe.x, y - (1 - falling) * size.height * 0.5, foe.z);
    // Turned to face the camera, upright: a cut-out, not a sprite that tips over.
    g.rotation.y = Math.atan2(camera.position.x - foe.x, camera.position.z - foe.z);
    if (foe.hp < lastHp.current) flash.current = 0.15;
    lastHp.current = foe.hp;
    flash.current = Math.max(0, flash.current - dt);
    if (material.current) {
      material.current.opacity = falling;
      material.current.color.set(flash.current > 0 ? '#ff7060' : '#ffffff');
    }
    // The card leans in as it winds up, and its ring fills: step away before it is full.
    const winding = foe.mode === 'windup' ? 1 - Math.max(0, foe.timer) / FOE_WINDUP_SEC : 0;
    if (card.current) card.current.scale.setScalar(1 + winding * 0.12);
    if (ring.current) {
      ring.current.visible = winding > 0;
      ring.current.scale.setScalar(0.3 + winding * 0.7);
    }
    if (mark.current) mark.current.visible = targeted && foe.mode !== 'dead';
    const hurt = foe.hp < foe.maxHp && foe.mode !== 'dead';
    if (bar.current) bar.current.visible = hurt || targeted;
    if (fill.current) {
      const k = Math.max(0, foe.hp / foe.maxHp);
      fill.current.scale.x = Math.max(0.001, k);
      fill.current.position.x = -(1 - k) * 0.6;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={card} position={[0, size.height / 2, 0]}>
        <planeGeometry args={[size.height, size.height]} />
        <meshBasicMaterial ref={material} map={texture} transparent alphaTest={0.3} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <circleGeometry args={[size.radius * 1.6, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} visible={false}>
        <ringGeometry args={[size.radius * 2.6, size.radius * 3.2, 32]} />
        <meshBasicMaterial color="#ff3a2a" transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={mark} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]} visible={false}>
        <ringGeometry args={[size.radius * 1.9, size.radius * 2.15, 32]} />
        <meshBasicMaterial color="#e8c870" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={bar} position={[0, size.height + 0.35, 0]} visible={false}>
        <mesh>
          <planeGeometry args={[1.3, 0.16]} />
          <meshBasicMaterial color="#0b0d0e" toneMapped={false} />
        </mesh>
        <mesh ref={fill} position={[0, 0, 0.01]}>
          <planeGeometry args={[1.2, 0.1]} />
          <meshBasicMaterial color="#d8402e" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** The numbers rising off whoever was hit. */
function Floats({ field }: { field: HuntField }) {
  const group = useRef<THREE.Group>(null);
  const live = useRef(new Map<number, THREE.Sprite>());
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const seen = new Set<number>();
    for (const f of field.floats) {
      seen.add(f.id);
      let s = live.current.get(f.id);
      if (!s) {
        s = new THREE.Sprite(new THREE.SpriteMaterial({ map: floatTexture(f), transparent: true, depthTest: false, toneMapped: false }));
        s.scale.set(1.6, 0.6, 1);
        s.renderOrder = 10;
        s.layers.set(NO_INK_LAYER);
        live.current.set(f.id, s);
        g.add(s);
      }
      const t = f.age / FLOAT_SEC;
      s.position.set(f.x, f.y + t * 1.2, f.z);
      s.material.opacity = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    }
    for (const [id, s] of live.current) {
      if (seen.has(id)) continue;
      g.remove(s);
      s.material.map?.dispose();
      s.material.dispose();
      live.current.delete(id);
    }
  });
  return <group ref={group} />;
}

export function HuntScene({ field, walker, active, targetUid, onSwing, onTarget }: {
  field: HuntField;
  walker: Walker;
  /** False while a sheet is open: nothing comes for you then. */
  active: boolean;
  targetUid: number | null;
  onSwing: (e: HerdEvent) => void;
  onTarget: (foe: Foe | null) => void;
}) {
  const lastTarget = useRef<number | null>(null);
  const lastHp = useRef(-1);
  // Who is out there: drawn again only when something new wanders in.
  const [, redraw] = useState(0);
  const cast = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    const me = walker.mover;
    for (const e of field.tick(dt, active ? me : null)) onSwing(e);
    const now = field.herds.map((h) => h.foes.map((f) => f.uid).join(',')).join(';');
    if (now !== cast.current) {
      cast.current = now;
      redraw((n) => n + 1);
    }
    walker.setBeasts(field.bodies());
    const t = field.target(me);
    // Only when it changes, so the display is not redrawn every frame.
    if ((t?.uid ?? null) !== lastTarget.current || (t?.hp ?? -1) !== lastHp.current) {
      lastTarget.current = t?.uid ?? null;
      lastHp.current = t?.hp ?? -1;
      onTarget(t);
    }
  });
  return (
    <>
      {field.herds.flatMap((h) => h.foes.map((f) => <FoeCard key={f.uid} foe={f} walker={walker} targeted={f.uid === targetUid} />))}
      <Floats field={field} />
    </>
  );
}

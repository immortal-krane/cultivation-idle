import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FOE_WINDUP_SEC, HERD_RETURN_SEC, KING_RETURN_SEC } from '../data/hunt';
import { ALERT_SEC, type Foe, type HerdEvent } from './herd';
import { alerted, beastPose, DIE_SEC, FLINCH_SEC, hoverLift, LUNGE_SEC, rigAct, strikeClip } from './beastMotion';
import { playSfx } from '../audio/engine';
import { NO_INK_LAYER } from './InkPass';
import { monsterModelFor } from './playerModel';
import { portraitTexture } from './portraits';
import { feedBend, playFor, playOnce, useRiggedModel } from './riggedModel';
import { BODY_PLAN } from './bodyBend';
import { FLOAT_SEC, sizeOf, type Float, type HuntField } from './hunting';
import type { Walker } from './walker';

/**
 * The hunt, drawn (docs/SPEC.md (M19), M19.6). A monster with a 3D model (art/models/monsters/) is
 * drawn from it, moved by the game (beastMotion.ts) or by its own clips if it is rigged; one without
 * is its painted portrait standing in the world as a cut-out that turns to face you, until its model
 * arrives. Under one winding up to strike, a red ring fills: that is the moment to step away. Over
 * one that is hurt, its health. Off whoever was hit, the number.
 *
 * Every frame this moves the hunt on (HuntField), tells the walker where the monsters stand so you
 * walk round them, and hands the swings that came down to the walk, which asks the engine what they
 * did.
 */

/** How long a monster takes to fall and fade when it dies. */
const FALL_SEC = 1.2;
/** One that falls by its own clip: the fall, a moment lying there, and the fade. */
const RIG_FALL_SEC = DIE_SEC + 1.2;

const FLOAT_COLOUR: Record<Float['kind'], string> = {
  dealt: '#fff4d6',
  crit: '#ffd24a',
  miss: '#c8ccd0',
  taken: '#ff6a5a',
  dodged: '#8ff0c0',
  parried: '#f4f6ff',
};

function floatTexture(f: Float): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const x = c.getContext('2d')!;
  const big = f.kind === 'crit' ? 64 : f.kind === 'miss' || f.kind === 'dodged' || f.kind === 'parried' ? 40 : 52;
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

/**
 * One monster: its model, or its portrait on a card while it has none (or its model will not load),
 * with its shadow, the ring of its wind-up, and its health.
 */
function FoeFigure({ foe, walker, targeted, ramp }: { foe: Foe; walker: Walker; targeted: boolean; ramp: THREE.Texture }) {
  const url = monsterModelFor(foe.monsterId);
  const [failed, setFailed] = useState(false);
  const modelled = !!url && !failed;
  const group = useRef<THREE.Group>(null);
  const card = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const mark = useRef<THREE.Mesh>(null);
  // How long it takes to go when it dies: longer for a model that falls by its own clip, which
  // says so (BeastModel), and lies where it fell rather than sinking.
  const fall = useRef({ sec: FALL_SEC, byClip: false });
  const bar = useRef<THREE.Group>(null);
  const fill = useRef<THREE.Mesh>(null);
  const flash = useRef(0);
  const lastHp = useRef(foe.hp);
  const { camera } = useThree();
  const size = sizeOf(foe);
  const texture = portraitTexture(foe.monsterId);
  const material = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    // A cut-out is outlined by its painting, not by the ink pass (which would draw its rectangle). A
    // model keeps its own ink.
    if (!modelled && g.layers.mask !== 1 << NO_INK_LAYER) g.traverse((o) => o.layers.set(NO_INK_LAYER));
    const back = foe.king ? KING_RETURN_SEC : HERD_RETURN_SEC;
    // Dead: falling and fading for a moment, then gone until something returns.
    const span = modelled ? fall.current.sec : FALL_SEC;
    const falling = foe.mode === 'dead' ? Math.max(0, foe.timer - (back - span)) / span : 1;
    g.visible = foe.mode !== 'dead' || falling > 0;
    if (!g.visible) return;
    const y = walker.rough(foe.x, foe.z);
    g.position.set(foe.x, y - (modelled && fall.current.byClip ? 0 : (1 - falling) * size.height * 0.5), foe.z);
    // Turned to face the camera, upright: a cut-out, not a sprite that tips over. (A model inside
    // turns back to face where it is going; the health bar keeps facing you.)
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
      {modelled ? (
        <BeastModel url={url} foe={foe} height={size.height} ramp={ramp} turnedBy={group} onFallsByClip={() => (fall.current = { sec: RIG_FALL_SEC, byClip: true })} onFail={() => setFailed(true)} />
      ) : (
        <mesh ref={card} position={[0, size.height / 2, 0]}>
          <planeGeometry args={[size.height, size.height]} />
          <meshBasicMaterial ref={material} map={texture} transparent alphaTest={0.3} side={THREE.DoubleSide} toneMapped={false} forceSinglePass />
        </mesh>
      )}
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

/**
 * A monster drawn from its model: facing where it goes, breathing, striding, rearing up to roar when
 * it first sees you, rearing back and lunging, flashing red when struck, and toppling and fading
 * when it dies (beastMotion.ts). A rigged one plays its own clips instead (walking, its roar, its
 * blow, a flinch, its fall) and takes only the lunge from here. The roar is heard.
 */
function BeastModel({ url, foe, height, ramp, turnedBy, onFallsByClip, onFail }: {
  url: string;
  foe: Foe;
  height: number;
  ramp: THREE.Texture;
  /** Says it falls by its own clip, which takes longer than a topple. */
  onFallsByClip: () => void;
  /** The group that turns the whole figure to the camera, which this turns back. */
  turnedBy: React.RefObject<THREE.Group | null>;
  onFail: () => void;
}) {
  const loaded = useRiggedModel(url, ramp, undefined, onFail, height, BODY_PLAN[foe.monsterId]);
  const turn = useRef<THREE.Group>(null);
  const pose = useRef<THREE.Group>(null);
  const playing = useRef<string | null>(null);
  const started = useRef('');
  // `from` is the mode before this one; `blows` and `hits` count, so each blow and flinch starts its
  // clip afresh; `struck` is when it was last hit.
  const track = useRef({ x: foe.x, z: foe.z, mode: foe.mode, from: null as Foe['mode'] | null, age: 0, t: Math.random() * 10, flash: 0, hp: foe.hp, blows: 0, hits: 0, struck: -10 });
  // Every material in it, its ink included, for the flash of a blow and the fade of a death:
  // gathered from the model the first frame it is there.
  const materials = useRef<{ of: THREE.Object3D | null; list: THREE.Material[] }>({ of: null, list: [] });

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    const k = track.current;
    const speed = dt > 0 ? Math.hypot(foe.x - k.x, foe.z - k.z) / dt : 0;
    k.x = foe.x;
    k.z = foe.z;
    if (foe.mode !== k.mode) {
      k.from = k.mode;
      k.age = 0;
      if (foe.mode === 'windup') k.blows++;
    } else k.age += dt;
    k.mode = foe.mode;
    k.t += dt;
    if (foe.hp < k.hp) {
      k.flash = 0.15;
      k.hits++;
      k.struck = k.t;
    }
    const alert = alerted(foe.mode, k.from, k.age);
    // Heard as it rears: lower for a bigger beast.
    if (alert && k.age === 0) playSfx('roar', Math.max(0.55, Math.min(1.3, 2.2 / Math.max(1, height))));
    k.hp = foe.hp;
    k.flash = Math.max(0, k.flash - dt);

    const back = foe.king ? KING_RETURN_SEC : HERD_RETURN_SEC;
    const falling = foe.mode === 'dead' ? Math.max(0, foe.timer - (back - FALL_SEC)) / FALL_SEC : 1;
    const windup = foe.mode === 'windup' ? 1 - Math.max(0, foe.timer) / FOE_WINDUP_SEC : 0;
    const p = beastPose({ mode: foe.mode, age: k.age, speed, windup, falling, t: k.t, height, alert });
    const rigged = !!loaded?.clips.walk;
    const act = rigged ? rigAct({ mode: foe.mode, age: k.age, alert, struckAgo: k.t - k.struck }) : null;
    const clips = loaded?.clips;
    const once =
      !clips || !act
        ? null
        : act === 'die'
          ? { key: 'die', clip: clips.die.length ? clips.die[foe.uid % clips.die.length] : null, sec: DIE_SEC }
          : act === 'strike'
            ? { key: `strike:${k.blows}`, clip: strikeClip(clips, foe.monsterId, !!foe.king), sec: FOE_WINDUP_SEC + LUNGE_SEC }
            : act === 'roar'
              ? { key: `roar:${k.blows}:${k.hits}`, clip: clips.roar, sec: ALERT_SEC }
              : { key: `flinch:${k.hits}`, clip: clips.flinch, sec: FLINCH_SEC };
    // One that falls by its own clip lies where it fell a moment, then fades; one without topples.
    const fallsByClip = foe.mode === 'dead' && !!once?.clip;
    if (loaded && rigged && clips?.die.length) onFallsByClip();
    const fade = fallsByClip ? 1 - Math.max(0, Math.min(1, (back - foe.timer - DIE_SEC - 0.5) / 0.7)) : falling;

    if (turn.current) turn.current.rotation.y = foe.facing - (turnedBy.current?.rotation.y ?? 0);
    const g = pose.current;
    if (g) {
      // A rigged figure's own clips stride and breathe; the game adds only the lunge and the fall.
      g.position.set(0, (rigged ? 0 : p.bob) + (foe.mode === 'dead' ? 0 : hoverLift(foe.monsterId, height, k.t)), p.lean);
      g.rotation.set(rigged ? 0 : p.pitch, 0, (rigged ? 0 : p.roll) + (fallsByClip ? 0 : p.tip));
      const sq = rigged ? 1 : p.squash;
      g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    }
    if (loaded && materials.current.of !== loaded.root) {
      const list: THREE.Material[] = [];
      loaded.root.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        for (const one of Array.isArray(m) ? m : m ? [m] : []) {
          // So it can fade as it falls. In one pass: a double-sided thing seen through is drawn twice, and
          // marked as changed each time, so its shaders were asked for anew on every frame and never waited
          // for (shaderGate.ts). Willowmere's beasts by the western road held a frame for 100 ms (2026-12-22).
          one.transparent = true;
          one.forceSinglePass = true;
          one.needsUpdate = true;
          list.push(one);
        }
      });
      materials.current = { of: loaded.root, list };
    }
    for (const m of materials.current.list) {
      m.opacity = fade;
      const lit = m as THREE.MeshToonMaterial;
      if (lit.emissive) lit.emissive.setRGB(k.flash > 0 ? 0.6 : 0, 0, 0);
    }
    // A dead beast's body goes still as it falls.
    feedBend(loaded, foe.mode === 'dead' ? 0 : speed, foe.mode === 'dead' ? 0 : dt);
    if (loaded && rigged) {
      if (once?.clip) playOnce(loaded, playing, started, once.key, once.clip, once.sec, dt);
      else playFor(loaded, playing, foe.mode === 'dead' ? 0 : speed, act === 'strike', dt);
    }
  });

  return loaded ? (
    <group ref={turn}>
      <group ref={pose}>
        <primitive object={loaded.root} />
      </group>
    </group>
  ) : null;
}

/** The numbers rising off whoever was hit. */
function Floats({ field }: { field: HuntField }) {
  const group = useRef<THREE.Group>(null);
  const live = useRef(new Map<number, THREE.Sprite>());
  // Sprites kept between numbers, as CombatFx keeps its materials: thrown away with each number, the
  // last one gone took its compiled shader with it, and the next blow compiled it again.
  const spare = useRef<THREE.Sprite[]>([]);
  // Which effects this frame still has, one set reused every frame.
  const seenNow = useRef(new Set<number>());
  useEffect(
    () => () => {
      for (const s of [...live.current.values(), ...spare.current]) {
        s.material.map?.dispose();
        s.material.dispose();
      }
    },
    [],
  );
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const seen = seenNow.current;
    seen.clear();
    for (const f of field.floats) {
      seen.add(f.id);
      let s = live.current.get(f.id);
      if (!s) {
        s = spare.current.pop() ?? new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, toneMapped: false }));
        s.material.map = floatTexture(f);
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
      s.material.map = null;
      spare.current.push(s);
      live.current.delete(id);
    }
  });
  return <group ref={group} />;
}

export function HuntScene({ field, walker, ramp, active, targetUid, onSwing, onTarget }: {
  field: HuntField;
  walker: Walker;
  /** The scene's banded light, for the monsters drawn from models. */
  ramp: THREE.Texture;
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
    const now = field.foes.map((f) => f.uid).join(',');
    if (now !== cast.current) {
      cast.current = now;
      redraw((n) => n + 1);
    }
    walker.setBeasts(field.bodies());
    walker.setThreatened(active && field.threatened());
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
      {field.foes.map((f) => <FoeFigure key={f.uid} foe={f} walker={walker} targeted={f.uid === targetUid} ramp={ramp} />)}
      <Floats field={field} />
    </>
  );
}

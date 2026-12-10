import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { seatHeight } from './riding';
import { playFor, playMove, useRiggedModel } from './riggedModel';
import type { FigureWalker } from './walker';
import { inHand } from './sword';
import { SwordRig } from './swordDriver';
import { useGear } from './swordGear';
import { swordWant } from './swordPlay';
import { actFor, SWIM_SINK } from './playerActs';

/**
 * The player as a 3D model, when one has been made (docs/SPEC.md (M19), M19.7; the rules are
 * playerModel.ts). Its own materials are redrawn in the scene's banded light, with an ink outline
 * that bends with it, so a model from any tool looks like it belongs; its clips are played by how
 * fast the figure is moving. If it fails to load, the stand-in figure is drawn instead.
 */

export function ModelFigure({ url, walker, ramp, still, sword = true, onReady, onFail }: {
  url: string;
  walker: FigureWalker;
  ramp: THREE.Texture;
  still: boolean;
  /** Carries the jian (sword.ts): on the sword path. Otherwise the sword and scabbard are not drawn. */
  sword?: boolean;
  onReady?: () => void;
  onFail: () => void;
}) {
  const loaded = useRiggedModel(url, ramp, onReady, onFail);
  // Yours is waited for (entry.ts): your sword is at your hip from the first frame.
  const gear = useGear(ramp, sword);
  // A swordsman's model (sockets and sword clips, scripts/blender/swordplay): its own clips for
  // every sword move, and the separate jian and scabbard. Otherwise the old sword parts, if any.
  const rig = useMemo(() => (loaded && SwordRig.fits(loaded) ? new SwordRig(loaded, gear) : null), [loaded, gear]);
  // For the end-to-end test (e2e/walk.spec.ts): the player's rig, to read which clip it plays.
  useEffect(() => {
    if (rig && (import.meta.env.DEV || import.meta.env.MODE === 'a11y')) Object.assign(window, { __playerRig: rig });
  }, [rig]);
  const carried = useMemo(() => (loaded && !rig ? swordParts(loaded.root) : null), [loaded, rig]);
  const holder = useRef<THREE.Group>(null);
  const playing = useRef<string | null>(null);
  // The last fighting move started (moves.ts), so a new one restarts its clip.
  const seen = useRef(0);

  // How high the hips stand above the feet, measured once standing: in the saddle the hips go on the seat.
  const hips = useRef<number | null>(null);
  // When the feet left the ground, the last time in the air and when it ended, on the figure's own clock.
  const airs = useRef({ clock: 0, leftAt: null as number | null, lastAir: 0, landedAt: -Infinity });

  useFrame((_, dt) => {
    const h = holder.current;
    if (!h || !loaded) return;
    const m = walker.mover;
    const ride = walker.riding;
    h.position.set(m.x, m.y, m.z);
    h.rotation.y = m.facing;
    if (rig) {
      const speed = ride ? 0 : Math.hypot(m.vx, m.vz);
      // In the air, landing, swimming, busy with something (playerActs.ts).
      const air = airs.current;
      air.clock += dt;
      if (!m.grounded) {
        if (air.leftAt === null) air.leftAt = air.clock;
      } else if (air.leftAt !== null) {
        air.lastAir = air.clock - air.leftAt;
        air.landedAt = air.clock;
        air.leftAt = null;
      }
      const g = walker.ground;
      const depth = g.lava || !Number.isFinite(g.waterLevel) ? 0 : g.waterLevel - m.y;
      const act = ride
        ? null
        : actFor({
            grounded: m.grounded,
            airFor: air.leftAt === null ? 0 : air.clock - air.leftAt,
            sinceLanded: air.clock - air.landedAt,
            lastAir: air.lastAir,
            depth,
            speed,
            busy: walker.busy,
            busyFor: walker.clock - walker.busySince,
            clock: air.clock,
          });
      const want = swordWant({ sword: walker.sword, move: walker.move, speed, riding: !!ride, guard: walker.guard, clock: walker.clock, act, timing: walker.timing });
      // Swimming, the body is held at the surface, not walked along the bed.
      if (want.body.clip === 'Swim' || want.body.clip === 'Tread') h.position.y = g.waterLevel - SWIM_SINK;
      if (!sword) want.held = false;
      rig.play(want, speed, still ? 0 : dt);
      if (hips.current === null) hips.current = hipsHeight(loaded.root, h);
      if (ride && hips.current !== null) {
        h.position.y = m.y + seatHeight(ride) - hips.current;
        seated(loaded.root, h);
      }
      rig.place(want.held, sword);
      return;
    }
    // Riding, the beast does the walking: the rider sits still on its back.
    // A fighting move plays its own clip, once; otherwise the clip for how fast you are going.
    if (ride || !playMove(loaded, playing, seen, walker.move, still ? 0 : dt)) {
      playFor(loaded, playing, ride ? 0 : Math.hypot(m.vx, m.vz), !ride && walker.striking > 0, still ? 0 : dt);
    }
    if (hips.current === null) hips.current = hipsHeight(loaded.root, h);
    // A bone the clip does not move keeps what was done to it last frame: put it back first.
    undo();
    if (carried) {
      // At the hip or in the hand (sword.ts): it changes hands halfway through a draw or a sheathe.
      const held = sword && inHand(walker.sword, walker.timing);
      carried.scabbard.visible = sword;
      carried.atHip.visible = sword && !held;
      carried.inHand.visible = held;
      // The old models carry the sword fused to them: it changes over at the hand's grip.
    }
    if (ride && hips.current !== null) {
      h.position.y = m.y + seatHeight(ride) - hips.current;
      seated(loaded.root, h);
    }
  });

  return (
    <>
      <group ref={holder}>{loaded && <primitive object={loaded.root} />}</group>
      {rig && <primitive object={rig.gear} />}
    </>
  );
}

const v = new THREE.Vector3();
const q = new THREE.Quaternion();
const parentQ = new THREE.Quaternion();
const rootQ = new THREE.Quaternion();
const axis = new THREE.Vector3();
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);

/**
 * The scabbard and the sword twice over, at the hip and in the right hand, each skinned to its bone
 * (scripts/blender/carried-sword.py), or null on a model without them. A part is found with its ink
 * outline, which is drawn as a copy beside it (riggedModel.ts).
 */
function swordParts(root: THREE.Object3D) {
  const part = (name: string) => {
    const mesh = root.getObjectByName(name);
    if (!mesh) return null;
    const hull = mesh.parent?.children.find((c) => c.userData.hullOf === mesh.uuid) ?? null;
    return {
      set visible(on: boolean) {
        mesh.visible = on;
        if (hull) hull.visible = on;
      },
    };
  };
  const atHip = part('Jian');
  const inHand = part('JianInHand');
  const scabbard = part('Scabbard');
  return atHip && inHand && scabbard ? { atHip, inHand, scabbard } : null;
}

/** The hips' height above the figure's feet, or null if the model has no hips bone. */
function hipsHeight(root: THREE.Object3D, holder: THREE.Object3D): number | null {
  const hips = root.getObjectByName('Hips');
  if (!hips) return null;
  holder.updateMatrixWorld(true);
  hips.getWorldPosition(v);
  return v.y - holder.position.y;
}

/**
 * Turn one bone about an axis given in the figure's own frame (forward +z, its left +x), on top of
 * whatever the clip has it doing this frame.
 */
function turn(bone: THREE.Object3D | undefined, along: THREE.Vector3, angle: number) {
  if (!bone?.parent) return;
  if (!turned.has(bone)) turned.set(bone, { before: bone.quaternion.clone(), after: new THREE.Quaternion() });
  bone.parent.getWorldQuaternion(parentQ);
  axis.copy(along).applyQuaternion(rootQ);
  q.setFromAxisAngle(axis, angle);
  // In the bone's own frame: parent⁻¹ · turn · parent.
  bone.quaternion.premultiply(parentQ.clone().invert().multiply(q).multiply(parentQ));
  bone.updateMatrixWorld(true);
  turned.get(bone)!.after.copy(bone.quaternion);
}

/** The bones turned last frame, with how they were before and how they were left. */
const turned = new Map<THREE.Object3D, { before: THREE.Quaternion; after: THREE.Quaternion }>();

/** Puts back any bone still as it was left last frame (the clip did not move it since). */
function undo() {
  for (const [bone, { before, after }] of turned) if (bone.quaternion.equals(after)) bone.quaternion.copy(before);
  turned.clear();
}

/** Astride a beast: thighs forward and apart, knees bent, the shins hanging down its flanks. */
function seated(root: THREE.Object3D, holder: THREE.Object3D) {
  holder.updateMatrixWorld(true);
  holder.getWorldQuaternion(rootQ);
  for (const [side, out] of [['Left', 1], ['Right', -1]] as const) {
    const thigh = root.getObjectByName(`${side}UpLeg`);
    turn(thigh, X, -1.15);
    turn(thigh, Y, 0.38 * out);
    turn(root.getObjectByName(`${side}Leg`), X, 1.25);
  }
}

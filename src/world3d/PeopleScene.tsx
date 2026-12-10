import { useFrame } from '@react-three/fiber';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { angleDelta } from './controller';
import { figureParts } from './figures';
import { bodyMaterial, inkMaterial } from './kit';
import { playFor, playLoop, playOnce, useRiggedModel } from './riggedModel';
import { SHEATHED, swordStep, swordToggle, type Sword } from './sword';
import { SwordRig } from './swordDriver';
import { useGear } from './swordGear';
import { strikeSec, swordWant, type ActClip } from './swordPlay';
import type { Move } from './moves';
import { DAY_REAL_SEC } from '../data/time';
import { drillsAt, MODEL_HEIGHT, ONE_OFF, presentAt, stanceFor, type Npc } from './people';
import { castModelFor, townsfolkModelFor } from './playerModel';
import type { Site } from './site';
import { SiteScene } from './SiteScene';
import type { Walker } from './walker';
import { figurePatch } from './contact';
import type { FootMarks } from './ContactShadows';
import { useEntry } from './entry';

/** How near where you arrive someone must be for the walk to wait for their model (entry.ts). */
const PEOPLE_WAITED_WITHIN = 45;

/**
 * The people of a region, drawn and moving (docs/SPEC.md (M19), M19.4).
 *
 * Walkers go up and down their lane and pause at each end; anybody you walk up to stops what they
 * are doing and turns to face you, which is how you can tell who you are about to talk to;
 * disciples drill their forms. The town keeps the game's day (people.ts gives each their hours):
 * busiest at noon, quiet at night, and nobody comes or goes while you are near enough to see it. Every frame this tells the walker where everybody is (so you walk
 * round people, not through them) and tells the heads-up display who is near enough to talk to.
 *
 * Anybody with a 3D model (the cast's art/models/cast/<id>.glb, everyone else's
 * art/models/townsfolk/<model>.glb) is drawn from it, standing and walking as the drawn figure
 * would; until it arrives, or if it will not load, the drawn figure.
 */

/** Near enough to talk to. */
export const TALK_REACH = 2.4;
/** Somebody comes out or goes home only while you are at least this far away, so nobody vanishes before your eyes. */
export const OUT_OF_SIGHT = 22;
const WALK_SPEED = 1.3;

interface Live {
  x: number;
  z: number;
  facing: number;
  /** The route point being walked to. */
  leg: number;
  pause: number;
  phase: number;
  /** Walking this frame, for a model's clips. */
  moving: boolean;
  /** Standing still: what they are doing (people.ts, stanceFor). */
  stance: { clip: string; key: string } | null;
  /** The clip their model is playing, for the end-to-end test (e2e/walk.spec.ts). */
  played?: string | null;
  /** Drilling a form this frame (a disciple at the dummy, nobody at their elbow). */
  drill: boolean;
}

export function PeopleScene({ site, npcs, props, walker, still, ramp, worldSec, onNear, marks }: { site: Site; npcs: Npc[]; props: Site['pieces']; walker: Walker; still: boolean; ramp: THREE.Texture; worldSec: () => number; onNear: (npc: Npc | null) => void; /** Their contact shading (ContactShadows.tsx). */ marks?: FootMarks }) {
  const live = useRef<Live[]>(npcs.map((n, i) => ({ x: n.x, z: n.z, facing: n.facing, leg: 1, pause: (i % 3) * 1.3, phase: i * 1.7, moving: false, drill: false, stance: null })));
  // For the end-to-end test (e2e/walk.spec.ts): what each person is doing, by their id.
  useEffect(() => {
    if (!(import.meta.env.DEV || import.meta.env.MODE === 'a11y')) return;
    Object.assign(window, { __peopleLive: Object.fromEntries(npcs.map((n, i) => [n.id, live.current[i]])) });
  }, [npcs]);
  // The cast whose models have arrived (drawn from them), and whose will not (drawn as figures).
  const [modelled, setModelled] = useState<ReadonlyMap<string, boolean>>(new Map());
  const settle = useCallback((id: string, ok: boolean) => setModelled((had) => (had.get(id) === ok ? had : new Map(had).set(id, ok))), []);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const armsL = useRef<(THREE.Group | null)[]>([]);
  const armsR = useRef<(THREE.Group | null)[]>([]);
  const nearRef = useRef<Npc | null>(null);
  // Who is about. Decided outright on the first frame; after that a change waits until you are out of sight.
  const about = useRef<boolean[] | null>(null);
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.03) }), [ramp]);
  const parts = useMemo(() => npcs.map((n) => figureParts(n.look)), [npcs]);
  const propSite = useMemo(() => ({ ...site, pieces: props }), [site, props]);
  const urls = useMemo(() => npcs.map((n) => (n.castId ? castModelFor(n.castId) : n.model ? townsfolkModelFor(n.model) : null)), [npcs]);
  // The walk waits for the models of the people about where you arrive (entry.ts), so they are
  // there when it is shown, not stick figures swapped for them; those further off arrive as you walk.
  const watch = useEntry();
  const [start] = useState(() => ({ x: walker.mover.x, z: walker.mover.z }));
  useLayoutEffect(() => {
    if (!watch) return;
    npcs.forEach((n, i) => {
      const url = urls[i];
      if (url && Math.hypot(n.x - start.x, n.z - start.z) < PEOPLE_WAITED_WITHIN) watch.expect(`cast:${url}`, 'The townsfolk', url, 'wait');
    });
  }, [watch, npcs, urls, start]);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.1);
    const me = walker.mover;
    let near: Npc | null = null;
    let nearest = TALK_REACH;
    const crowd: { x: number; z: number }[] = [];
    const hour = (((worldSec() / DAY_REAL_SEC) % 1) + 1) % 1 * 24;
    const first = !about.current;
    const out = (about.current ??= npcs.map(() => true));
    npcs.forEach((n, i) => {
      const p = live.current[i];
      const toMe = Math.hypot(me.x - p.x, me.z - p.z);
      const due = presentAt(n, hour);
      if (due !== out[i] && (first || toMe > OUT_OF_SIGHT)) out[i] = due;
      const g = groups.current[i];
      if (g) g.visible = out[i];
      if (!out[i]) return;
      const attending = toMe < 3.2;
      let moving = false;
      if (n.route && !attending) {
        if (p.pause > 0) p.pause -= dt;
        else {
          const goal = n.route[p.leg];
          const dx = goal.x - p.x;
          const dz = goal.z - p.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.1) {
            p.leg = (p.leg + 1) % n.route.length;
            p.pause = 2 + ((i * 7) % 3);
          } else {
            const stepLen = Math.min(d, WALK_SPEED * dt);
            p.x += (dx / d) * stepLen;
            p.z += (dz / d) * stepLen;
            p.facing += angleDelta(p.facing, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
            moving = true;
          }
        }
      }
      // Whoever you walk up to turns to face you.
      if (attending) p.facing += angleDelta(p.facing, Math.atan2(me.x - p.x, me.z - p.z)) * Math.min(1, dt * 5);
      else if (!n.route) p.facing += angleDelta(p.facing, n.facing) * Math.min(1, dt * 2);
      p.phase += dt * (moving ? WALK_SPEED * 2.2 : 1);
      p.moving = moving;
      p.drill = drillsAt(n, hour) && !attending && !moving;
      p.stance = stanceFor(n, clock.elapsedTime, attending, moving);

      if (g) {
        const y = walker.rough(p.x, p.z);
        // A model's walk carries its own bob.
        const bob = still || !moving || modelled.get(n.id) ? 0 : Math.abs(Math.sin(p.phase)) * 0.05;
        g.position.set(p.x, y + bob, p.z);
        g.rotation.y = p.facing;
        g.scale.setScalar(n.look.height ?? 1);
        if (toMe < 32) marks?.put(figurePatch(p.x, p.z, n.look.height ?? 1, 0.5));
      }
      // Arms: swinging as they walk, drilling a disciple's form, or at rest.
      let swing = 0;
      if (!still) {
        if (moving) swing = Math.sin(p.phase) * 0.55;
        else if (drillsAt(n, hour) && !attending) swing = Math.max(0, Math.sin(p.phase * 1.8)) * -1.6;
      }
      const l = armsL.current[i];
      const r = armsR.current[i];
      const drilling = drillsAt(n, hour);
      if (l) l.rotation.x = drilling && !moving ? swing * 0.4 : swing;
      if (r) r.rotation.x = drilling && !moving ? swing : -swing;

      crowd.push({ x: p.x, z: p.z });
      if (toMe < nearest) {
        nearest = toMe;
        near = n;
      }
    });
    walker.setCrowd(crowd);
    if (near !== nearRef.current) {
      nearRef.current = near;
      onNear(near);
    }
  });

  return (
    <>
      {props.length > 0 && <SiteScene site={propSite} ramp={ramp} from={start} />}
      {npcs.map((n, i) => {
        const url = urls[i];
        // In the walk, the drawn figure only for one with no model, or whose model will not load.
        const drawn = !url || (watch ? modelled.get(n.id) === false : modelled.get(n.id) !== true);
        return (
          <group key={n.id} ref={(el) => { groups.current[i] = el; }} position={[n.x, 0, n.z]}>
            {url && modelled.get(n.id) !== false && (
              <CastFigure
                url={url}
                height={n.model ? MODEL_HEIGHT[n.model] : undefined}
                live={live.current[i]}
                ramp={ramp}
                still={still}
                onReady={() => {
                  settle(n.id, true);
                  watch?.ready(`cast:${url}`);
                }}
                onFail={() => {
                  settle(n.id, false);
                  watch?.fail(`cast:${url}`);
                }}
              />
            )}
            {drawn && (
              <>
                <mesh geometry={parts[i].body} material={materials.body} />
                <mesh geometry={parts[i].body} material={materials.ink} />
                <group ref={(el) => { armsL.current[i] = el; }} position={[-0.36, 1.74, 0]} rotation={[0, 0, 0.12]}>
                  <mesh geometry={parts[i].arm} material={materials.body} />
                  <mesh geometry={parts[i].arm} material={materials.ink} />
                </group>
                <group ref={(el) => { armsR.current[i] = el; }} position={[0.36, 1.74, 0]} rotation={[0, 0, -0.12]}>
                  <mesh geometry={parts[i].arm} material={materials.body} />
                  <mesh geometry={parts[i].arm} material={materials.ink} />
                </group>
              </>
            )}
          </group>
        );
      })}
    </>
  );
}

/** A disciple's drill: Four Currents Sword, a cut each beat, then a breath before the next round. */
const DRILL_BEAT = 0.62;
const DRILL_BREATH = 2.2;
const NO_GUARD = { up: false, since: -Infinity, endedAt: -Infinity };

/**
 * A member of the cast drawn from their model, inside the group the scene stands and turns.
 *
 * A swordsman's model (the disciples', scripts/blender/swordplay) carries the same jian and
 * scabbard as the player: drilling, they draw it, cut the four cuts of Four Currents Sword at
 * their dummy and breathe between rounds; when the drill ends, or you walk up to them, they
 * sheathe it, with the same clips and the same sword rules (sword.ts) as yours.
 */
function CastFigure({ url, live, ramp, still, height, onReady, onFail }: { url: string; live: Live; ramp: THREE.Texture; still: boolean; /** Drawn this tall (people.ts, MODEL_HEIGHT); a grown figure's otherwise. */ height?: number; onReady: () => void; onFail: () => void }) {
  const loaded = useRiggedModel(url, ramp, onReady, onFail, height);
  const gear = useGear(ramp);
  const rig = useMemo(() => (loaded && SwordRig.fits(loaded) ? new SwordRig(loaded, gear) : null), [loaded, gear]);
  const playing = useRef<string | null>(null);
  const started = useRef('');
  const drill = useRef({ sword: SHEATHED as Sword, clock: 0, beat: 4, seq: 0, next: 0, began: 0 });
  const stanceAt = useRef(0);
  useFrame((_, dt) => {
    if (!loaded) return;
    const step = still ? 0 : dt;
    if (!rig) {
      // Standing still: what they are doing (people.ts, stanceFor), if their model carries it.
      const s = live.stance;
      if (s && loaded.actions[s.clip]) {
        if (ONE_OFF[s.clip]) playOnce(loaded, playing, started, s.key, s.clip, ONE_OFF[s.clip], step);
        else playLoop(loaded, playing, s.clip, step);
      } else {
        started.current = '';
        playFor(loaded, playing, live.moving ? WALK_SPEED : 0, false, step);
      }
      live.played = playing.current;
      return;
    }
    const d = drill.current;
    d.clock += step;
    const out = d.sword.state === 'drawn' || d.sword.state === 'drawing';
    if (live.drill !== out) d.sword = swordToggle(d.sword);
    // Nothing is coming for them: the sword goes back only when the drill ends.
    d.sword = swordStep(d.sword, step, true);
    let move: Move | null = null;
    if (live.drill && d.sword.state === 'drawn') {
      if (d.clock >= d.next) {
        d.beat = (d.beat + 1) % 5;
        d.seq++;
        d.began = d.clock;
        d.next = d.clock + (d.beat === 4 ? DRILL_BREATH : DRILL_BEAT);
      }
      if (d.beat < 4) {
        const total = strikeSec(d.beat, false);
        const left = total - (d.clock - d.began);
        if (left > 0) move = { kind: 'strike', combo: d.beat, seq: d.seq, total, left };
      }
    } else d.next = d.clock + 0.4;
    const want = swordWant({ sword: d.sword, move, speed: live.moving ? WALK_SPEED : 0, riding: false, guard: NO_GUARD, clock: d.clock });
    // Sword away and standing: they talk with you as anybody does (people.ts, stanceFor), through
    // the rig, which poses a swordsman's every clip.
    const s = live.stance;
    if (!live.drill && d.sword.state === 'sheathed' && !live.moving && s && loaded.actions[s.clip]) {
      if (started.current !== s.key) {
        started.current = s.key;
        stanceAt.current = d.clock;
      }
      rig.play({ body: { clip: s.clip as ActClip, t: d.clock - stanceAt.current, loop: !ONE_OFF[s.clip] }, key: `stance:${s.key}`, fade: 0.3, held: false }, 0, step);
      live.played = s.clip;
    } else {
      started.current = '';
      rig.play(want, live.moving ? WALK_SPEED : 0, step);
      live.played = want.body.clip;
    }
    rig.place(want.held, true);
  });
  if (!loaded) return null;
  return (
    <>
      <primitive object={loaded.root} />
      {rig && <primitive object={rig.gear} />}
    </>
  );
}

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { DAOS } from '../data/daos';
import { HIDDEN_PLACE_BY_ID } from '../data/hiddenPlaces';
import { OPPORTUNITY_BY_ID } from '../data/opportunities';
import { fillText } from '../engine/systems/opportunities';
import { Modal } from '../ui/components';
import { ChoiceCard } from '../ui/pages/OpportunitiesPage';
import { useGame } from '../ui/useGame';
import { buildSite } from './architecture';
import { bodyMaterial, glowMaterial, inkMaterial } from './kit';
import type { LandProfile } from './regions';
import type { HiddenSpot, Site } from './site';
import { heightAt, type Shaped } from './terrain';
import type { Walker } from './walker';
import { CloseMark } from '../ui/CloseMark';

/**
 * What the walk holds for those who go looking (roadmap stage 46, release 3): today's glint, a
 * traveller out in the wilds, and the hidden places a map has marked. The engine side is
 * systems/roads.ts; where they stand, world3d/site.ts (hiddenLayout) and wilds.ts (placeCaches).
 */

/** How near a glint shows itself. Further than a cache: it catches the light. */
const GLINT_RANGE = 32;

/** Today's glint: a small gold light turning above the grass, seen once you are near enough. */
export function GlintScene({ at, land, walker, still }: { at: { x: number; z: number } | null; land: LandProfile & Shaped; walker: Walker; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g || !at) return;
    const m = walker.mover;
    g.visible = Math.hypot(at.x - m.x, at.z - m.z) < GLINT_RANGE;
    if (!still) {
      const t = clock.getElapsedTime();
      g.children[0].position.y = 0.7 + Math.sin(t * 2.4) * 0.15;
      g.children[0].rotation.y = t * 2;
    }
  });
  if (!at) return null;
  return (
    <group ref={group} position={[at.x, heightAt(land, at.x, at.z), at.z]} visible={false}>
      <mesh position={[0, 0.7, 0]}>
        <octahedronGeometry args={[0.2]} />
        <meshBasicMaterial color="#ffd86a" />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.7, 16]} />
        <meshBasicMaterial color="#fff2b0" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

/** Today's traveller: a robed figure with a lantern, standing still, turned toward you as you come. */
export function WandererScene({ at, land, walker }: { at: { x: number; z: number } | null; land: LandProfile & Shaped; walker: Walker }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    if (!g || !at) return;
    const m = walker.mover;
    g.rotation.y = Math.atan2(m.x - at.x, m.z - at.z);
  });
  if (!at) return null;
  return (
    <group ref={group} position={[at.x, heightAt(land, at.x, at.z), at.z]}>
      <mesh position={[0, 0.75, 0]}>
        <coneGeometry args={[0.45, 1.5, 10]} />
        <meshLambertMaterial color="#6d5a48" />
      </mesh>
      <mesh position={[0, 1.65, 0]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshLambertMaterial color="#d8b996" />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <coneGeometry args={[0.55, 0.28, 12]} />
        <meshLambertMaterial color="#c8b27a" />
      </mesh>
      <mesh position={[0.45, 1.0, 0.2]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshBasicMaterial color="#ffcf7a" />
      </mesh>
    </group>
  );
}

/** The hidden places a map has marked here: drawn as landmarks are, once marked. */
export function HiddenPlacesScene({ site, spots, ramp }: { site: Site; spots: HiddenSpot[]; ramp: THREE.Texture }) {
  const built = useMemo(() => (spots.length ? buildSite({ ...site, pieces: spots.flatMap((p) => p.pieces) }) : null), [site, spots]);
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.05), glow: glowMaterial() }), [ramp]);
  useEffect(
    () => () => {
      built?.body.dispose();
      built?.glow?.dispose();
    },
    [built],
  );
  useEffect(
    () => () => {
      materials.body.dispose();
      materials.ink.dispose();
      materials.glow.dispose();
    },
    [materials],
  );
  if (!built) return null;
  return (
    <>
      <mesh geometry={built.body} material={materials.body} />
      <mesh geometry={built.body} material={materials.ink} />
      {built.glow && <mesh geometry={built.glow} material={materials.glow} />}
    </>
  );
}

/** Reaching a hidden place: its name, what is there, and what it taught. */
export function HiddenPlaceCard({ id, onClose }: { id: string; onClose: () => void }) {
  const def = HIDDEN_PLACE_BY_ID[id];
  if (!def) return null;
  return (
    <section className="walk-hud walk-found" aria-labelledby="walk-hidden-name">
      <div className="walk-found-card">
        <div className="spread">
          <span className="walk-found-eyebrow">Hidden place found</span>
          <button className="small" onClick={onClose} aria-label="Close">
            <CloseMark />
          </button>
        </div>
        <h3 id="walk-hidden-name">{def.name}</h3>
        <p className="talk-line">{def.lore}</p>
        <p className="faint text-sm">Standing here, your understanding of the {DAOS[def.dao]?.name ?? 'Dao'} deepens.</p>
      </div>
    </section>
  );
}

/** A traveller met in the walk: their encounter, answered here. Closes once it is answered. */
export function MeetingSheet({ uid, onClose }: { uid: number; onClose: (said: string | null) => void }) {
  const game = useGame();
  const inst = game.state.opportunities.inbox.find((o) => o.uid === uid);
  const def = inst ? OPPORTUNITY_BY_ID[inst.id] : undefined;
  const logged = game.state.log.length;
  const before = useRef(logged);
  useEffect(() => {
    // Answered: say what came of it, and close.
    if (!inst) onClose(game.state.log.length > before.current ? (game.state.log[game.state.log.length - 1]?.text ?? null) : null);
  }, [inst, game, onClose]);
  if (!inst || !def) return null;
  return (
    <Modal title={`${def.icon} ${fillText(inst, def.title)}`} onClose={() => onClose(null)}>
      <p className="talk-scene">{fillText(inst, def.text)}</p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(230px, 100%), 1fr))' }}>
        {def.choices.map((c) => (
          <ChoiceCard key={c.id} inst={inst} choice={c} />
        ))}
      </div>
      <p className="faint text-xs">Walk away and they wait among your opportunities until tomorrow.</p>
    </Modal>
  );
}

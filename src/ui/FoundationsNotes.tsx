import { SPECIES_BY_EGG } from '../data/beasts';
import { eggFacilityGap, improvementHomeLine, puppetPostNote, type PuppetPost } from '../engine/systems/foundationsWorkshop';
import { EQUIP_SLOTS } from '../engine/systems/enchanting';
import { itemCount } from '../engine/systems/inventory';
import { useGo } from './go';
import { setReturnTrip } from './returnTrip';
import { useGame } from './useGame';

// The Foundations audit, 8 Dec 2026: small notes for Forging, Enchanting, Puppetry and Beast Taming
// (engine/systems/foundationsWorkshop.ts). Each says where something stands before you change it.

const SLOT_WORDS = { weapon: 'Weapon', robe: 'Robe', treasure: 'Treasure' } as const;

/** Each gear slot: what goes with the piece when swapped, and what stays with the slot. */
export function ImprovementHomes() {
  const s = useGame().state;
  return (
    <div className="col text-xs" style={{ gap: 2 }} aria-label="Which improvements stay with the slot">
      <span className="muted">A forged stat or trait belongs to the piece and goes with it. Refinement runes and glyphs belong to the slot and stay when you change what you wear.</span>
      {EQUIP_SLOTS.map((slot) => (
        <span key={slot} className="faint">
          {SLOT_WORDS[slot]}: {improvementHomeLine(s, slot)}
        </span>
      ))}
    </div>
  );
}

/** A puppet post: who stands here and what taking it off costs, and where your other puppets are. */
export function PuppetPostNote({ post }: { post: PuppetPost }) {
  const s = useGame().state;
  const note = puppetPostNote(s, post);
  if (!note.now && !note.elsewhere) return null;
  return (
    <span className="col text-xs" style={{ gap: 2 }}>
      {note.now && <span className="warning-text">{note.now}</span>}
      {note.elsewhere && <span className="faint">{note.elsewhere}</span>}
    </span>
  );
}

/**
 * An egg with nowhere to hatch: what is missing, a way there, and a way back to this egg (the return
 * bar, ui/returnTrip.ts). `text` replaces the sentence when the caller already says it.
 */
export function EggFacilityLink({ itemId, text }: { itemId: string; text?: string }) {
  const game = useGame();
  const go = useGo();
  const gap = eggFacilityGap(game.state, itemId);
  if (!gap) return text ? <span className="faint text-xs">{text}</span> : null;
  const follow = () => {
    const name = SPECIES_BY_EGG[itemId]?.name;
    setReturnTrip({ label: name ? `the ${name} egg` : 'the egg', page: 'bank', focus: `item:${itemId}`, itemId, need: Math.max(1, itemCount(game.state, itemId)) });
    go(gap.page!, gap.focus);
  };
  return (
    <span className="row wrap text-xs" style={{ gap: 6, alignItems: 'center' }}>
      <span className="muted">{text ?? gap.why}</span>
      {gap.page && (
        <button className="small" onClick={follow} title="A bar at the top of the page brings you back to this egg">
          {gap.go}
        </button>
      )}
    </span>
  );
}

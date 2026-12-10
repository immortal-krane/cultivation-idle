import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import type { SkillActionDef } from '../data/types';
import { fertiliserEffect, fishNotes, materialUses, nextHarvest, type MaterialUse } from '../engine/systems/materialUses';
import { CROP_BY_ID } from '../data/farming';
import { duration } from './format';
import { useGo } from './go';
import { recipeFound } from './recipeFound';
import { useGame } from './useGame';

// The Foundations audit, 8 Dec 2026: what a gathered material, a caught fish and a field are for, said
// beside them, with a way to the recipe. Only what you can already make or have already caught.

/** One use you can make now, and a button that opens its profession at that recipe. */
function UseLine({ uses, what }: { uses: MaterialUse[]; what: string }) {
  const go = useGo();
  const top = uses[0];
  if (!top) return <span className="faint text-xs">No recipe you can make uses {what} yet.</span>;
  return (
    <span className="row wrap text-xs" style={{ gap: 'var(--space-1)' }}>
      <span className="muted">
        For: {top.icon} {top.name} at {top.skillName}
        {uses.length > 1 ? ` and ${uses.length - 1} more` : ''}
      </span>
      <button type="button" className="small" onClick={() => go(top.page, top.focus)}>
        Open recipe
      </button>
    </span>
  );
}

/** Beside a gathering or fishing card (SkillPage.tsx ActionCard): what it brings in is for. */
export function GatherUse({ a }: { a: SkillActionDef }) {
  const game = useGame();
  const s = game.state;
  const open = (b: SkillActionDef) => recipeFound(s, b);
  if (a.fishing) {
    const notes = fishNotes(s, a.id, open);
    if (!notes.length) return null;
    return (
      <div className="col text-xs" style={{ gap: 2 }}>
        {notes.map((n) => (
          <div key={n.fishId} className="col" style={{ gap: 2 }}>
            <span className="muted">
              {ITEMS[n.fishId].icon} {ITEMS[n.fishId].name} has taken: {n.baits.join(', ')}
              {n.pond ? '. A pair breeds in your pond.' : ''}
            </span>
            <UseLine uses={n.uses} what="it" />
          </div>
        ))}
      </div>
    );
  }
  if (SKILLS[a.skill].kind !== 'gathering' || a.inputs.length > 0) return null;
  const main = a.outputs.find((o) => o.chance === undefined) ?? a.outputs[0];
  if (!main) return null;
  return <UseLine uses={materialUses(s, main.itemId, open)} what={ITEMS[main.itemId]?.name ?? 'it'} />;
}

/** On the Spirit Fields (ArtisanPanels.tsx FarmPanel): the next field to come in, what and when. */
export function NextHarvestLine() {
  const game = useGame();
  const next = nextHarvest(game);
  if (!next) return null;
  const item = ITEMS[next.itemId];
  const when = next.inSec === 0 ? 'ready now' : next.inSec === Infinity ? 'when spring comes' : `in ${duration(next.inSec)}`;
  const qty = next.min === next.max ? `${next.min}` : `${next.min}–${next.max}`;
  return (
    <div className="muted text-sm">
      Next harvest: {qty} {item.icon} {item.name}, Plot {next.index + 1}, {when}.
    </div>
  );
}

/** On a sown field (ArtisanPanels.tsx PlotCard): what its fertiliser does for this crop. */
export function FertiliserNote({ index }: { index: number }) {
  const game = useGame();
  const plot = game.state.farming.plots[index];
  const crop = plot?.crop ? CROP_BY_ID[plot.crop] : undefined;
  const effect = plot && crop ? fertiliserEffect(plot, crop) : null;
  if (!effect) return null;
  return <span className="muted text-xs">Fertiliser: {effect}.</span>;
}

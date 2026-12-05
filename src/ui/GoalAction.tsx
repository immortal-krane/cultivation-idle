import { SKILL_ACTIONS } from '../data/skills';
import { goalMaker, heldAfterQueue } from '../engine/systems/batchPlan';
import { usableSources } from '../engine/systems/codex';
import { goalHave } from '../engine/systems/presets';
import { useGo } from './go';
import { armRestore } from './returnTrip';
import { useGame } from './useGame';

/**
 * Act on a tracked goal (the roadmap's stage 52): "12 / 20 healing pills" plans the last 8 on the
 * recipe's page, the plan already open, or goes to where the item is found. When the queue will
 * already make enough, it says so instead. The same in the sidebar and the Storage Ring.
 */
export function GoalAction({ itemId, qty, compact = false }: { itemId: string; qty: number; compact?: boolean }) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const have = goalHave(s, itemId);
  if (have >= qty) return null;
  const left = qty - have;
  const maker = goalMaker(s, itemId, left);
  if (maker && heldAfterQueue(s, itemId) >= qty) {
    return <span className="faint text-xs">The queue makes the rest</span>;
  }
  if (maker) {
    const label = `Plan the last ${left.toLocaleString()}`;
    return (
      <button
        className="small"
        aria-label={`${label} on ${SKILL_ACTIONS[maker.id].name}`}
        title={`${label}: ${SKILL_ACTIONS[maker.id].name}, until you hold ${qty.toLocaleString()}`}
        onClick={() => {
          armRestore({ actionId: maker.id, mode: 'until', qty, keep: 0, where: 'adder' });
          go(`skill:${maker.skill}`, 'queue-adder');
        }}
      >
        {compact ? `Plan ${left.toLocaleString()}` : label}
      </button>
    );
  }
  const source = usableSources(s, itemId).find((src) => src.ok && src.page);
  if (!source) return null;
  const button = (
    <button className="small" title={source.text} aria-label={`Go: ${source.hint}`} onClick={() => go(source.to ?? source.page!, source.focus)}>
      {compact ? 'Go' : `Go: ${source.hint}`}
    </button>
  );
  // A travelling merchant moves and changes stock: say where they are and what they carry, in words,
  // where the goal is tracked (read from the same stall the buying reads, systems/merchants.ts).
  if (!source.merchant) return button;
  return (
    <span className="col" style={{ gap: 2 }}>
      <span className="faint text-xs">
        {source.text}
        {source.now === false && source.wait ? `. ${source.wait}` : ''}
      </span>
      {button}
    </span>
  );
}

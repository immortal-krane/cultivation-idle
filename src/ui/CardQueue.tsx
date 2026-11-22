import { useState } from 'react';
import { CRAFT_JOB_MAX } from '../data/crafting';
import { SKILL_ACTIONS } from '../data/skills';
import { COMBAT_JOB_MAX, queueRoom } from '../engine/systems/activityQueue';
import { BatchPlan } from './BatchPlan';
import { takeRestore } from './returnTrip';
import { useGame } from './useGame';

// Queue straight from the card you are looking at (a player, 2026-11-21): a beast's card queues so
// many kills of it, a recipe's card so many crafts, with the batch's ingredients planned. The same
// queue and the same options as the queue panel; the card says what was added and where.

/** A typed count: a whole number, or 0 for an empty or unreadable box (which the button refuses). */
function wholeNumber(text: string): number {
  const n = Number.parseInt(text, 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** A beast's card: so many kills of it. */
export function FightQueueControl({ regionId, monsterId, name, perJob, keepHeal }: { regionId: string; monsterId: string; name: string; perJob: number; keepHeal: number }) {
  const game = useGame();
  const s = game.state;
  const [open, setOpen] = useState(false);
  // What was typed, or the page's own kill count until something is (so a change to it shows here).
  const [typed, setTyped] = useState<number | null>(null);
  const qty = typed ?? perJob;
  const [said, setSaid] = useState<string | null>(null);
  const room = queueRoom(s);
  if (!open) {
    return (
      <button className="small" disabled={room <= 0} aria-expanded={false} aria-label={`Queue kills of ${name}`} title={room <= 0 ? 'The queue is full' : 'Queue kills of this beast'} onClick={() => setOpen(true)}>
        Queue…
      </button>
    );
  }
  const ok = qty >= 1 && qty <= COMBAT_JOB_MAX && room > 0;
  return (
    <div className="card-queue" role="group" aria-label={`Queue ${name}`}>
      <input type="number" aria-label="Kills to queue" min={1} max={COMBAT_JOB_MAX} value={qty} onChange={(e) => setTyped(wholeNumber(e.target.value))} />
      <button
        className="small primary"
        disabled={!ok}
        onClick={() => {
          const added = game.queueFight(regionId, monsterId, qty, keepHeal > 0 ? { keepHeal } : {});
          setSaid(added ? `Queued ${qty.toLocaleString()} kills, place ${game.state.activityQueue.length} in the queue.` : 'The queue is full.');
        }}
      >
        Add {qty >= 1 ? qty.toLocaleString() : ''} kills
      </button>
      <button className="small" aria-label="Close" onClick={() => setOpen(false)}>
        ✕
      </button>
      {keepHeal > 0 && <span className="faint text-xs">Stops at your last {keepHeal} healing items.</span>}
      {said && (
        <span className="faint text-xs" role="status">
          {said}
        </span>
      )}
    </div>
  );
}

/** A recipe's card: so many crafts, with what it needs planned and queued ahead of it. */
export function CraftQueueControl({ actionId }: { actionId: string }) {
  const game = useGame();
  const s = game.state;
  const def = SKILL_ACTIONS[actionId];
  // Back from fetching what the plan was missing (ui/returnTrip.ts): open again, at the same count.
  const [restore] = useState(() => takeRestore('card', actionId));
  const [open, setOpen] = useState(!!restore);
  const [qty, setQty] = useState(restore?.qty ?? 10);
  const [said, setSaid] = useState<string | null>(null);
  if (!def) return null;
  const room = queueRoom(s);
  if (!open) {
    return (
      <button className="small" disabled={room <= 0} aria-label={`Queue ${def.name}`} title={room <= 0 ? 'The queue is full' : 'Queue this recipe'} onClick={() => setOpen(true)}>
        Queue…
      </button>
    );
  }
  const valid = qty >= 1 && qty <= CRAFT_JOB_MAX;
  return (
    <div className="col stack-1" role="group" aria-label={`Queue ${def.name}`}>
      <div className="card-queue">
        <input type="number" aria-label="How many times" min={1} max={CRAFT_JOB_MAX} value={qty} onChange={(e) => setQty(wholeNumber(e.target.value))} />
        <span className="muted text-sm">times</span>
        {def.inputs.length === 0 && (
          <button
            className="small primary"
            disabled={!valid || room <= 0}
            onClick={() => setSaid(game.queueCraft(actionId, qty) ? `Queued ${qty.toLocaleString()}, place ${game.state.activityQueue.length} in the queue.` : 'The queue is full.')}
          >
            Add to the queue
          </button>
        )}
        <button className="small" aria-label="Close" onClick={() => setOpen(false)}>
          ✕
        </button>
        {said && (
          <span className="faint text-xs" role="status">
            {said}
          </span>
        )}
      </div>
      {/* With ingredients: the plan shows what is held, what the queue ahead will leave, and queues it all or nothing. */}
      {def.inputs.length > 0 && valid && <BatchPlan actionId={actionId} qty={qty} hold={null} startOpen where="card" />}
    </div>
  );
}

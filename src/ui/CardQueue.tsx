import { useEffect, useRef, useState } from 'react';
import { CRAFT_JOB_MAX } from '../data/crafting';
import { SKILL_ACTIONS } from '../data/skills';
import { COMBAT_JOB_MAX, jobEstimate, queueRoom } from '../engine/systems/activityQueue';
import { MONSTERS } from '../data/combat';
import { ITEMS } from '../data/items';
import { dropOdds, lootDoubling } from '../engine/systems/combat';
import { haveForCost } from '../engine/systems/inventory';
import { about } from './format';
import { BatchPlan } from './BatchPlan';
import { CraftStakes } from './CraftStakes'; // the Foundations audit, 8 Dec 2026
import { DraftNumber } from './DraftNumber';
import { takeRestore } from './returnTrip';
import { useGame } from './useGame';
import { CloseMark } from './CloseMark';

// Queue straight from the card you are looking at (a player, 2026-11-21): a beast's card queues so
// many kills of it, a recipe's card so many crafts, with the batch's ingredients planned. The same
// queue and the same options as the queue panel; the card says what was added and where.

/**
 * Opening a card's count puts the caret in it with the count selected, so a number can be typed
 * straight over it (Xardio, 2026-11-25), and closing it gives focus back to its Queue… button. Only
 * with a mouse or a keyboard: on a phone a box focused for you pops the keyboard over the card, so
 * there the player taps the box when they want to type.
 */
function useCountFocus(open: boolean) {
  const field = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const was = useRef(open);
  useEffect(() => {
    if (open === was.current) return;
    was.current = open;
    if (open) {
      if (window.matchMedia?.('(pointer: fine)').matches) field.current?.focus();
    } else if (document.activeElement === document.body || !document.activeElement) {
      opener.current?.focus({ preventScroll: true });
    }
  }, [open]);
  return { field, opener };
}

/** A beast's card: so many kills of it. */
export function FightQueueControl({ regionId, monsterId, name, perJob, keepHeal }: { regionId: string; monsterId: string; name: string; perJob: number; keepHeal: number }) {
  const game = useGame();
  const s = game.state;
  const [open, setOpen] = useState(false);
  const { field, opener } = useCountFocus(open);
  // What was typed, or the page's own kill count until something is (so a change to it shows here).
  const [typed, setTyped] = useState<number | null>(null);
  const qty = typed ?? perJob;
  const [said, setSaid] = useState<string | null>(null);
  // Hunt until you hold enough of one drop (roadmap stage 52), the kills above being the most it takes.
  const [huntFor, setHuntFor] = useState('');
  const [holdQty, setHoldQty] = useState(10);
  const room = queueRoom(s);
  if (!open) {
    return (
      <button ref={opener} className="small" disabled={room <= 0} aria-expanded={false} aria-label={`Queue kills of ${name}`} title={room <= 0 ? 'The queue is full' : 'Queue kills of this beast'} onClick={() => setOpen(true)}>
        Queue kills…
      </button>
    );
  }
  const ok = qty >= 1 && qty <= COMBAT_JOB_MAX && room > 0;
  const drops = MONSTERS[monsterId]?.loot ?? [];
  const hunt = huntFor && drops.some((d) => d.itemId === huntFor) ? { itemId: huntFor, qty: holdQty } : null;
  return (
    <div className="col stack-1" role="group" aria-label={`Queue ${name}`}>
    <div className="card-queue">
      {/* Typed freely (ui/DraftNumber.tsx): emptied, typed over, pasted; read when you leave it. */}
      <DraftNumber ref={field} aria-label="Kills to queue" min={1} max={COMBAT_JOB_MAX} live value={qty} onCommit={setTyped} />
      <button
        className="small primary"
        disabled={!ok}
        onClick={() => {
          const added = game.queueFight(regionId, monsterId, qty, { ...(keepHeal > 0 ? { keepHeal } : {}), ...(hunt ? { until: hunt } : {}) });
          setSaid(
            added
              ? hunt
                ? `Queued: hunt until you hold ${hunt.qty.toLocaleString()} ${ITEMS[hunt.itemId]?.name ?? ''}, ${qty.toLocaleString()} kills at most.`
                : `Queued ${qty.toLocaleString()} kills, place ${game.state.activityQueue.length} in the queue.`
              : 'The queue is full.',
          );
        }}
      >
        {hunt ? `Hunt, ${qty >= 1 ? qty.toLocaleString() : ''} kills at most` : `Add ${qty >= 1 ? qty.toLocaleString() : ''} kills`}
      </button>
      <button className="small" aria-label="Close" onClick={() => setOpen(false)}>
        <CloseMark />
      </button>
    </div>
      {drops.length > 0 && (
        <label className="row wrap text-sm" style={{ gap: 4 }}>
          <span className="muted">until I hold</span>
          <DraftNumber min={1} live aria-label="How many of the drop to hold" value={holdQty} disabled={!huntFor} onCommit={setHoldQty} style={{ width: '5em' }} />
          <select aria-label="Drop to hunt for" value={huntFor} onChange={(e) => setHuntFor(e.target.value)}>
            <option value="">(any drop: kills only)</option>
            {drops.map((d) => (
              <option key={d.itemId} value={d.itemId}>
                {ITEMS[d.itemId]?.name ?? d.itemId}
              </option>
            ))}
          </select>
        </label>
      )}
      {hunt && <HuntOdds regionId={regionId} monsterId={monsterId} itemId={hunt.itemId} hold={hunt.qty} limit={qty} />}
      {keepHeal > 0 && <span className="faint text-xs">Stops at your last {keepHeal} healing items.</span>}
      {said && (
        <span className="faint text-xs" role="status">
          {said}
        </span>
      )}
    </div>
  );
}

/**
 * The real chance of the drop per kill and an estimate of the kills and time to hold enough, from your
 * kill rate now: an estimate, said as one, since every kill is a fresh roll.
 */
function HuntOdds({ regionId, monsterId, itemId, hold, limit }: { regionId: string; monsterId: string; itemId: string; hold: number; limit: number }) {
  const game = useGame();
  const s = game.state;
  const entry = MONSTERS[monsterId]?.loot.find((d) => d.itemId === itemId);
  if (!entry) return null;
  const odds = dropOdds(s, game.mods(), entry.chance).chance;
  const need = Math.max(0, hold - haveForCost(s, itemId));
  const doubling = lootDoubling(s);
  const each = ((entry.min + entry.max) / 2) * doubling;
  const kills = need === 0 ? 0 : Math.ceil(need / Math.max(1e-9, odds * each));
  const perKill = jobEstimate(game, { kind: 'fight', regionId, monsterId, qty: 1, done: 0 }).sec;
  const pct = odds * 100;
  return (
    <span className="faint text-xs">
      {pct >= 10 ? Math.round(pct) : pct >= 1 ? pct.toFixed(1) : pct.toPrecision(2)}% a kill, {entry.min === entry.max ? entry.min : `${entry.min}–${entry.max}`} each{doubling > 1 ? ' (the Cloud Sea doubles one in ten, about ' + (Math.round(each * 100) / 100) + ' on average)' : ''}.{' '}
      {need === 0
        ? 'You hold that many already.'
        : `An estimate: about ${kills.toLocaleString()} kills${perKill ? `, ${about(kills * perKill)}` : ''} for the ${need.toLocaleString()} more.`}
      {kills > limit ? ` More than the ${limit.toLocaleString()} kills set, so it may stop short.` : ''}
    </span>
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
  const { field, opener } = useCountFocus(open);
  const [qty, setQty] = useState(restore?.qty ?? 10);
  const [said, setSaid] = useState<string | null>(null);
  if (!def) return null;
  const room = queueRoom(s);
  if (!open) {
    return (
      <button ref={opener} className="small" disabled={room <= 0} aria-label={`Queue ${def.name}`} title={room <= 0 ? 'The queue is full' : 'Queue this recipe'} onClick={() => setOpen(true)}>
        Queue a batch…
      </button>
    );
  }
  const valid = qty >= 1 && qty <= CRAFT_JOB_MAX;
  return (
    <div className="col stack-1" role="group" aria-label={`Queue ${def.name}`}>
      <div className="card-queue">
        <DraftNumber ref={field} aria-label="How many times" min={1} max={CRAFT_JOB_MAX} live value={qty} onCommit={setQty} />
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
          <CloseMark />
        </button>
        {said && (
          <span className="faint text-xs" role="status">
            {said}
          </span>
        )}
      </div>
      {/* With ingredients: the plan shows what is held, what the queue ahead will leave, and queues it all or nothing. */}
      {/* Spent for certain, then what may come out (the Foundations audit, 8 Dec 2026). */}
      {valid && <CraftStakes actionId={actionId} mode="times" qty={qty} />}
      {def.inputs.length > 0 && valid && <BatchPlan actionId={actionId} qty={qty} hold={null} startOpen where="card" />}
    </div>
  );
}

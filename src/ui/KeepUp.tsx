import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import {
  AUTO_BUFF_PAUSE_STEPS,
  AUTO_BUFF_WHEN_WORDS,
  AUTO_BUFFS_MAX,
  autoBuffOf,
  autoBuffPauseAt,
  autoBuffStatus,
  autoBuffWhen,
  canPauseAutoBuff,
  isIncense,
  keptUp,
  type AutoBuffStatusKind,
  type AutoBuffWhen,
} from '../engine/systems/autoBuffs';
import { resistanceOf } from '../engine/systems/resistance';
import { useGame } from './useGame';
import { StockLine } from './FoundationsLines'; // the Foundations audit, 8 Dec 2026

/** The colour each status reads in, always beside its words (DESIGN.md: colour never alone). */
const STATUS_CLASS: Record<AutoBuffStatusKind, string> = {
  active: 'jade',
  ready: 'jade',
  idle: 'faint',
  paused: 'warning-text',
  toxicity: 'warning-text',
  resisted: 'warning-text',
  stock: 'danger-text',
  none: 'faint',
};

/** "3 / 8 kept up": how many of the slots are used. */
export function KeepUpCount() {
  const n = useGame().state.autoBuffs.length;
  return (
    <span className="faint text-xs num">
      {n} / {AUTO_BUFFS_MAX} kept up
    </span>
  );
}

/**
 * A kept-up pill's resistance cutoff, with the resistance it is at now. Players read the bare "Pause at
 * 80% resistance" as a toxicity stop (players, 2026-12-04), so it names what it measures. Off keeps
 * today's behaviour.
 */
function PauseSetting({ itemId }: { itemId: string }) {
  const game = useGame();
  const at = autoBuffPauseAt(game.state, itemId);
  const name = itemName(itemId);
  return (
    <label className="row wrap text-xs" style={{ gap: 4, paddingLeft: 22 }} title="Your body's resistance to this pill, not your toxicity. Stop taking it once resistance reaches this, and start again only when it works at full potency. Toxicity has its own limit: a kept-up pill is never taken past it.">
      Pause when resistance to it reaches
      <select
        className="small"
        aria-label={`Resistance ${name} pauses at`}
        value={at ?? ''}
        onChange={(e) => game.setAutoBuffPause(itemId, e.target.value === '' ? null : Number(e.target.value))}
      >
        <option value="">no limit</option>
        {AUTO_BUFF_PAUSE_STEPS.map((x) => (
          <option key={x} value={x}>
            {x}%
          </option>
        ))}
      </select>
      <span className="faint num">
        (now {Math.round(resistanceOf(game.state, itemId))}%{at !== null && ', resumes at full potency'})
      </span>
    </label>
  );
}

/**
 * "Keep up while meditating" for a pill or talisman with a timed bonus (engine/systems/autoBuffs.ts):
 * a tick, the slots used, and once ticked, what it is doing now and (for a pill) where it pauses.
 */
export function KeepUp({ itemId, showName = false }: { itemId: string; showName?: boolean }) {
  const game = useGame();
  const s = game.state;
  if (!autoBuffOf(itemId)) return null;
  const on = keptUp(s, itemId);
  const full = !on && s.autoBuffs.length >= AUTO_BUFFS_MAX;
  const status = on ? autoBuffStatus(game, itemId) : null;
  const def = ITEMS[itemId];
  return (
    <span className="col keep-up" style={{ gap: 2 }}>
      <span className="row wrap" style={{ gap: 6, alignItems: 'baseline' }}>
        <label className="row text-xs" style={{ gap: 4 }} title={full ? `You keep ${AUTO_BUFFS_MAX} up already. Untick one first.` : undefined}>
          <input type="checkbox" checked={on} disabled={full} onChange={() => game.toggleAutoBuff(itemId)} />
          {showName ? (
            <span>
              {def.icon} {itemName(itemId)} <span className="faint">×{s.bank[itemId] ?? 0}</span>
            </span>
          ) : (
            <>Keep up while {AUTO_BUFF_WHEN_WORDS[autoBuffWhen(itemId)].while}</>
          )}
        </label>
        {status && (
          <span className={`text-xs ${STATUS_CLASS[status.kind]}`} title={status.detail}>
            {status.label}
          </span>
        )}
        {!showName && (on || full) && <KeepUpCount />}
      </span>
      {on && canPauseAutoBuff(itemId) && <PauseSetting itemId={itemId} />}
      {/* How long the stock lasts kept up, and what else spends it (the Foundations audit, 8 Dec 2026). */}
      {on && (
        <span style={{ paddingLeft: 22 }}>
          <StockLine itemId={itemId} except="keepUp" />
        </span>
      )}
    </span>
  );
}

/**
 * Keep up from the meditation seat (the Cultivation page's Now): the slots used, then every pill and
 * talisman you hold that can be kept up, those kept up first, each with what it is doing now. It is the
 * one place on the Cultivation page the ticks live, so they are not drawn twice.
 *
 * With `when` (roadmap stage 52, what helps a page on that page): only what helps that activity, on
 * its own page, so a soul pill is found where the soul is nurtured, not only from the Bank.
 */
export function KeepUpSeat({ when }: { when?: AutoBuffWhen } = {}) {
  const s = useGame().state;
  const fits = (id: string) => !when || autoBuffWhen(id) === when;
  const held = Object.keys(s.bank).filter((id) => (s.bank[id] ?? 0) > 0 && autoBuffOf(id) && fits(id));
  const kept = s.autoBuffs.filter(fits);
  const rest = held.filter((id) => !kept.includes(id)).sort(compareItems);
  if (!kept.length && !rest.length) return null;
  return (
    <details className="detail-2 keep-up-seat">
      <summary className="row wrap text-xs" style={{ cursor: 'pointer', gap: 8 }}>
        <span>{when && when !== 'meditate' ? `What helps while ${AUTO_BUFF_WHEN_WORDS[when].while}` : 'Keep up pills, talismans and incense'}</span>
        <KeepUpCount />
      </summary>
      <div className="col stack-1 mt-2">
        <span className="faint text-xs">
          Each ticked one is taken again as its bonus runs out, never past your toxicity limit.
          {[...kept, ...rest].some(isIncense) && ' Ticked incense is lit again as each stage of the soul begins.'}
        </span>
        {[...kept, ...rest].map((id) => (
          <KeepUp key={id} itemId={id} showName />
        ))}
      </div>
    </details>
  );
}

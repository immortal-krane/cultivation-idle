// What a dose, a stack or a talisman costs and gives, said where it is used (the Foundations audit,
// 8 Dec 2026). The numbers come from engine/systems/foundationsStakes.ts.
import { ITEMS } from '../data/items';
import { AUTO_BUFF_WHEN_WORDS } from '../engine/systems/autoBuffs';
import { doseStakes, stockStakes, useBasis, type OtherSpend } from '../engine/systems/foundationsStakes';
import { duration, fmt } from './format';
import { useGame } from './useGame';

const pctText = (x: number) => `${Math.round(x * 100)}%`;

/**
 * What another dose of a pill costs: the body's overall toxicity (every pill adds to it) kept apart
 * from the resistance to this one pill. `compact` is one line for a list row.
 */
export function DoseCost({ itemId, compact = false }: { itemId: string; compact?: boolean }) {
  const game = useGame();
  const d = doseStakes(game, itemId);
  if (!d) return null;
  const over = d.toxicityTo > d.toxicityLimit + 1e-9;
  const tox = `${Math.round(d.toxicityFrom)} → ${Math.round(d.toxicityTo)} of your limit ${Math.round(d.toxicityLimit)}`;
  const res = d.noResistance ? 'builds no resistance' : `${Math.round(d.resistanceFrom)}% → ${Math.round(d.resistanceTo)}%`;
  if (compact) {
    return (
      <span className={`text-xs ${over || d.resistanceAtCap ? 'warning-text' : 'faint'}`}>
        Another: body toxicity {tox} · {d.noResistance ? 'this pill builds no resistance' : `resistance to this pill ${res}`}
      </span>
    );
  }
  return (
    <span className="col text-xs" style={{ gap: 2 }}>
      <span className={over ? 'warning-text' : 'faint'}>
        Body toxicity, from every pill: {tox}
        {d.toxicityAdded > 0 && d.toxicityClearSec > 0 ? ` (this dose clears in about ${duration(d.toxicityClearSec)})` : ''}
        {over ? '. Over the limit, every pill works weaker.' : '.'}
      </span>
      <span className={d.resistanceAtCap ? 'warning-text' : 'faint'}>
        {d.noResistance ? 'This pill builds no resistance' : `Resistance to this pill only: ${res}`}
        {!d.noResistance && d.resistanceTo > 0 ? `, gone in about ${duration(d.resistanceFadeSec)} if left alone` : ''}
        {d.resistanceAtCap ? '. Your body stops answering it.' : '.'}
      </span>
      {(d.efficacy < 0.995 || d.nextEfficacy < d.efficacy - 0.005) && (
        <span className="faint">
          This one works at {pctText(d.efficacy)}; the next at {pctText(d.nextEfficacy)}.
        </span>
      )}
    </span>
  );
}

/** A recipe's pill, in one line: what one gives you now and what it adds. */
function DoseBrief({ itemId }: { itemId: string }) {
  const game = useGame();
  const d = doseStakes(game, itemId);
  if (!d || d.gives.length === 0) return null;
  return (
    <span className="faint text-xs">
      One now: {d.gives.join(', ')} · +{fmt(d.toxicityAdded)} toxicity
      {d.noResistance ? '' : ` · resistance to it +${Math.round(d.resistanceTo - d.resistanceFrom)}%`}
    </span>
  );
}

const otherText = (o: OtherSpend) => (o.lastsSec !== undefined ? `${o.words} (about ${duration(o.lastsSec)} of food)` : o.words);

/**
 * How long a held stack lasts at the keep-up rate, and what else spends it. `except` leaves out the
 * use the row already shows.
 */
export function StockLine({ itemId, except }: { itemId: string; except?: OtherSpend['kind'] }) {
  const s = useGame().state;
  const st = stockStakes(s, itemId, except);
  const timed = st.lastsSec !== null && st.held > 0;
  if (!timed && st.others.length === 0) return null;
  const name = ITEMS[itemId]?.name ?? itemId;
  return (
    <span className="col text-xs" style={{ gap: 2 }}>
      {timed && (
        <span className="faint">
          {st.held.toLocaleString()} held last about {duration(st.lastsSec!)}
          {st.when ? ` of ${AUTO_BUFF_WHEN_WORDS[st.when].while}` : ''}, one after another ({duration(st.perUseSec!)} each).
        </span>
      )}
      {st.others.length > 0 && (
        <span className="muted">
          Also drawn from your {name}: {st.others.map(otherText).join('; ')}.
        </span>
      )}
    </span>
  );
}

/** Whether a talisman's or a disc's gain is one use, per blow, or held per hour of upkeep. */
export function UseBasisLine({ itemId }: { itemId: string }) {
  const b = useBasis(itemId);
  if (!b) return null;
  let words: string;
  switch (b.kind) {
    case 'once':
      words = b.sec ? `One use: its bonus lasts ${duration(b.sec)}.` : 'One use: it burns away when it saves you.';
      break;
    case 'perBlow':
      words = `One used per blow, every ${b.sec}s of a fight (up to ${Math.max(1, Math.floor(60 / (b.sec ?? 60)))} a minute).`;
      break;
    case 'perRise':
      words = `One used each time it rises, at most every ${b.sec}s.`;
      break;
    case 'perCoat':
      words = `One use coats your blade for ${b.blows} blows.`;
      break;
    case 'perBolt':
      words = 'One used for each storm bolt it wards.';
      break;
    case 'perHour':
      words = `Per hour: held while set, for 💠 ${fmt(b.perHour ?? 0)} an hour.`;
      break;
  }
  return <span className="faint text-xs">{words}</span>;
}

/** Everything above for one item, in the Storage Ring. */
export function ItemStakes({ itemId }: { itemId: string }) {
  return (
    <span className="col" style={{ gap: 2 }}>
      {ITEMS[itemId]?.pill && <DoseCost itemId={itemId} />}
      <StockLine itemId={itemId} />
      <UseBasisLine itemId={itemId} />
    </span>
  );
}

/** A recipe's output, on its card: a pill's gain and cost, a dish's time, a talisman's or disc's terms. */
export function RecipeStakes({ itemId }: { itemId: string | undefined }) {
  const game = useGame();
  if (!itemId || !ITEMS[itemId]) return null;
  const def = ITEMS[itemId];
  const perUse = def.food?.buff ? stockStakes(game.state, itemId).perUseSec : null;
  return (
    <span className="col detail-2" style={{ gap: 2 }}>
      {def.pill && <DoseBrief itemId={itemId} />}
      {perUse !== null && <span className="faint text-xs">Each one eaten: {def.food!.buff!.name} for {duration(perUse)}.</span>}
      <UseBasisLine itemId={itemId} />
    </span>
  );
}

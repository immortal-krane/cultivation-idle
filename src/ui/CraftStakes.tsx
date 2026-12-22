import { gradesOf, ITEMS } from '../data/items';
import { craftStakes, type CommitStakes, type StakeMode } from '../engine/systems/craftStakes';
import { about, duration, pct } from './format';
import { useGame } from './useGame';

// What a batch surely spends, and apart from it what may come out (the Foundations audit, 8 Dec 2026).
// Two lines beside the amount chosen, so the cost is never read as the reward.

const named = (itemId: string, qty: number) => `${qty.toLocaleString()}× ${ITEMS[itemId]?.name ?? itemId}`;

export function CraftStakes({ actionId, mode, qty }: { actionId: string; mode: StakeMode; qty: number }) {
  const game = useGame();
  const st = craftStakes(game, actionId, mode, qty);
  if (!st || st.runs <= 0 || (!st.spends.length && !st.outputs.length)) return null;
  const spent = [...st.spends.map((x) => named(x.itemId, x.qty)), ...(st.workedIn && st.workedIn.qty > 0 ? [`${named(st.workedIn.itemId, st.workedIn.qty)} worked in`] : [])];
  const out = st.outputs[0];
  const grades = out && st.grades ? gradesOf(out.itemId) : null;
  const gradeWords = grades && st.grades ? (st.grades[0] === st.grades[1] ? grades[st.grades[0]]?.name : `${grades[st.grades[0]]?.name} to ${grades[st.grades[1]]?.name}`) : null;
  const batches = `${st.runs.toLocaleString()} ${st.runs === 1 ? 'batch' : 'batches'}`;
  return (
    <div className="col text-xs" style={{ gap: 2 }} aria-label="What this batch spends and what may come out">
      {spent.length > 0 && (
        <span>
          <span className="muted">Surely spends{st.exact ? '' : ' about'}: </span>
          {spent.join(', ')}
          <span className="faint">
            {' '}
            ({batches}, {about(st.sec)} of work). A ruined batch spends its share too
            {!st.exact && st.ruin > 0 ? ', and is made again' : ''}
            {st.keepChance > 0 ? `; ${pct(st.keepChance, 1)} a batch keeps its ingredients, which only spends less` : ''}.
          </span>
        </span>
      )}
      {st.outputs.length > 0 && (
        <span>
          <span className="muted">May come out: </span>
          {st.outputs.map((o) => named(o.itemId, o.qty)).join(', ')}
          {gradeWords && <span className="faint"> ({gradeWords})</span>}
          {st.ruin > 0 ? <span className="faint"> if none is ruined.</span> : <span className="faint">. No batch can be ruined.</span>}
          {st.ruin > 0 && (
            <span className="danger-text">
              {' '}
              Each batch has a {pct(st.ruin)} chance to be ruined{st.ruinLeaves ? `, leaving ${ITEMS[st.ruinLeaves]?.name ?? 'dregs'}` : ', leaving nothing'}.
            </span>
          )}
          {(st.extraChance > 0 || st.rare.length > 0) && (
            <span className="faint">
              {' '}
              Now and then more:
              {st.extraChance > 0 ? ` one more batch (${pct(st.extraChance, 1)})` : ''}
              {st.extraChance > 0 && st.rare.length > 0 ? ',' : ''}
              {st.rare.map((r) => ` ${ITEMS[r.itemId]?.name ?? r.itemId} (${pct(r.chance, 1)})`).join(',')} a batch.
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/** Before a commitment: what goes in, whether it comes back, and how long (the Foundations audit, 8 Dec 2026). */
export function commitWords(c: CommitStakes, verb: { done?: string } = {}): string {
  const what = named(c.itemId, c.qty);
  const time = c.sec > 0 ? duration(c.sec) : 'at once';
  if (c.fate === 'spent') return `${what} goes in ${c.sec > 0 ? `for ${time}` : time} and is spent, whatever comes of it${c.sec > 0 && !c.earlyBack ? ', even if you stop early' : ''}.`;
  if (c.fate === 'returned') return `${what} is held for ${time} and given back ${verb.done ?? 'when done'}${c.earlyBack ? ', or whenever you put it away' : ''}.`;
  return `${what} leaves your ring. Its first change takes ${time}; taken out before then it comes back as it was, after it as the last change it reached.`;
}

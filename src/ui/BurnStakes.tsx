import { burnStakes } from '../engine/systems/burnStakes';
import { duration, fmtBar, pct } from './format';
import { useGame } from './useGame';

/**
 * The years a burn takes, in this life's terms (the Foundations audit, 8 Dec 2026): before and after,
 * the share of what remains and the real time they are. No detail class: the irreversible cost shows
 * at Simple too, beside its button and again in the question.
 */
export function BurnStakesLine({ years }: { years: number }) {
  const game = useGame();
  const st = burnStakes(game.state, game.mods(), years);
  if (!st) return null;
  return (
    <span className={`${st.lateAfter ? 'danger-text' : 'warning-text'} text-xs`}>
      Burns {fmtBar(st.years)} years for good: {fmtBar(st.leftNow)} → {fmtBar(st.leftAfter)} left ({pct(st.shareOfLeft, 1)} of what remains). That is{' '}
      {duration(st.realSec)} of real time off this life, which then has {duration(st.realLeftAfter)} left.
      {st.lateAfter && ' It leaves you late in life.'}
    </span>
  );
}

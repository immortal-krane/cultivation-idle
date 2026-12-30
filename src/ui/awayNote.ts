import type { OfflineSummary } from '../engine/game';
import { duration, fmt } from './format';

/** The same words over the page and at the head of the report, when heaven stopped counting. */
export function awayCounted(o: { seconds: number; simulatedSeconds: number }): string {
  return `${duration(o.simulatedSeconds)} counted of ${duration(o.seconds)} away`;
}

/**
 * The quiet line: how long you were away, how much of it counted when heaven stopped counting (the
 * report says the same), what you mostly did, and what came of it.
 */
export function awayNoteText(
  o: Pick<OfflineSummary, 'seconds' | 'simulatedSeconds' | 'stagesGained' | 'spiritStones'> & { work: { label: string; sec: number }[] },
): string {
  const doing = o.work.filter((w) => w.sec > 60).sort((a, b) => b.sec - a.sec)[0]?.label?.toLowerCase();
  const facts = [
    o.stagesGained > 0 ? `${o.stagesGained} ${o.stagesGained === 1 ? 'step' : 'steps'} forward` : null,
    o.spiritStones > 0 ? `+${fmt(o.spiritStones)} spirit stones` : null,
  ].filter(Boolean);
  // Past the cap, what counted is said first: it is what the gains came from.
  const lead = o.simulatedSeconds < o.seconds ? `${awayCounted(o)}${doing ? `, ${doing}` : ''}` : `Back after ${duration(o.seconds)}${doing ? ` of ${doing}` : ''}`;
  return `${lead}${facts.length ? `: ${facts.join(', ')}` : ''}.`;
}

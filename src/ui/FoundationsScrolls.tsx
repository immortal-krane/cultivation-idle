// A scroll says what reading it does before anything else (the Foundations audit, 8 Dec 2026). The
// words come from engine/systems/foundationsScrolls.ts.
import { scrollLead } from '../engine/systems/foundationsScrolls';
import { useGame } from './useGame';

const TONE = { plain: 'muted', good: 'jade', bad: 'warning-text' } as const;

/** In the Storage Ring's item detail: "Learn a combat art" or "Changes your meditation rate", then the fit. */
export function ScrollLead({ itemId }: { itemId: string }) {
  const s = useGame().state;
  const read = scrollLead(s, itemId);
  if (!read) return null;
  return (
    <div className="col" style={{ gap: 2 }}>
      <strong>{read.lead}</strong>
      {read.lines.map((l) => (
        <span key={l.text} className={`${TONE[l.tone]} text-sm`}>
          {l.text}
        </span>
      ))}
    </div>
  );
}

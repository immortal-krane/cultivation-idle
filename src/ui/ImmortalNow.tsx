import { immortalDuties, newImmortalPower, type ImmortalDuty } from '../engine/systems/immortalNow';
import { regionName } from '../engine/systems/place';
import { duration } from './format';
import { useGame } from './useGame';

// What the immortal powers ask of you now (the Foundations audit, 8 Dec 2026), at the top of the
// immortal powers on the Cultivation page: the one thing a newly opened power lets you do, and only
// the obligations that need you now. Every power's own panel stays below, unchanged.

function dutyLine(d: ImmortalDuty): { text: string; urgent: boolean } {
  switch (d.kind) {
    case 'territoryChallenged':
      return { text: `Immortals have come for ${regionName(d.regionId)}. Meet them, or its tribute waits (Your territory).`, urgent: true };
    case 'tributeReady':
      return { text: `${regionName(d.regionId)} has sent its tribute. Collect it (Your territory).`, urgent: false };
    case 'edict':
      return {
        text: d.endsInSec !== null ? `Today's edict is yours to issue. The last one ends in ${duration(d.endsInSec)} (Edicts).` : `Today's edict is yours to issue (Edicts).`,
        urgent: false,
      };
    case 'guardHome':
      return { text: `${d.name} is back from campaign. Welcome them home (Your retinue).`, urgent: false };
    case 'thread':
      return { text: `Your ${d.gold ? 'golden' : 'red'} thread to ${d.name} is slack today. Pull it or cut it (Karmic threads).`, urgent: false };
    case 'lawSlot':
      return { text: `${d.free === 1 ? 'A Law is' : `${d.free} Laws are`} open to fuse from your mastered Daos (Laws).`, urgent: false };
    case 'goldenSpent':
      return { text: 'Your golden body has turned a killing blow today. It will not again until tomorrow.', urgent: true };
  }
}

export function ImmortalNow() {
  const game = useGame();
  const s = game.state;
  const fresh = newImmortalPower(s);
  const duties = immortalDuties(s, Date.now());
  if (!fresh && duties.length === 0) return null;
  return (
    <section className="panel col" style={{ gap: 4 }} aria-label="What your immortal powers need now">
      {fresh && (
        <span className="text-sm">
          <strong>New:</strong> you can {fresh.verb}. See {fresh.panel} below.
        </span>
      )}
      {duties.length > 0 && (
        <>
          <span className="muted text-xs">Needs you now</span>
          <ul className="text-sm" style={{ margin: 0, paddingLeft: 18 }}>
            {duties.map((d) => {
              const line = dutyLine(d);
              return (
                <li key={d.kind + ('name' in d ? d.name : '')} className={line.urgent ? 'warning-text' : undefined}>
                  {line.text}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

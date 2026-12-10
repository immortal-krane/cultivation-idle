// The Foundations audit, 8 Dec 2026: a town's sheet says what your deeds changed there, and each
// world event says who is fought, your attempts, everyone's progress and the claim rule.
// The words come from engine/systems/foundationsWorld.ts.

import { ITEMS } from '../data/items';
import { PUPPET_BY_ITEM } from '../data/puppets';
import { calamityLabels, invasionLabels, placeDeeds, worldBossLabels, type CalamityView, type EventLabels } from '../engine/systems/foundationsWorld';
import { duration } from './format';
import { useGame } from './useGame';

/** "Changed by you": the deeds that changed this land or its town (the Foundations audit, 8 Dec 2026). */
export function PlaceDeeds({ regionId }: { regionId: string }) {
  const s = useGame().state;
  const deeds = placeDeeds(s, regionId, Date.now(), duration);
  if (deeds.length === 0) return null;
  return (
    <section className="panel col stack-2" aria-label="Changed by you">
      <strong>Changed by you</strong>
      <ul className="col stack-1" style={{ margin: 0, paddingLeft: '1.2em' }}>
        {deeds.map((d) => (
          <li key={d.deed} className="text-sm">
            <span>{d.deed}</span>: <span className={d.warning ? 'warning-text' : 'muted'}>{d.changed}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The four rows every world event answers (the Foundations audit, 8 Dec 2026). */
function EventLabelRows({ labels }: { labels: EventLabels }) {
  return (
    <div className="kv detail-2 text-sm" aria-label="This event at a glance">
      <span className="faint">Fighting</span>
      <span>{labels.actor}</span>
      <span className="faint">Your attempts</span>
      <span>{labels.attempts}</span>
      <span className="faint">Everyone’s progress</span>
      <span>{labels.shared}</span>
      <span className="faint">Your reward</span>
      <span>{labels.claim}</span>
    </div>
  );
}

export function WorldBossLabels() {
  const s = useGame().state;
  const labels = worldBossLabels(s, Date.now(), duration);
  return labels ? <EventLabelRows labels={labels} /> : null;
}

export function InvasionLabels() {
  const s = useGame().state;
  const labels = invasionLabels(s, Date.now(), duration, (id) => PUPPET_BY_ITEM[id]?.name ?? ITEMS[id]?.name ?? id);
  return labels ? <EventLabelRows labels={labels} /> : null;
}

export function CalamityLabels({ standing, formName }: { standing: CalamityView; formName: string }) {
  const s = useGame().state;
  return <EventLabelRows labels={calamityLabels(s, standing, formName, Date.now(), duration)} />;
}

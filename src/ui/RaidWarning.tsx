import { ELDER_BY_ID } from '../data/sectElders';
import { raidSecondsLeft } from '../engine/systems/raid';
import { sectDefence } from '../engine/systems/ownSect';
import { useSettings } from '../platform/settings';
import { useGame } from './useGame';

/**
 * Raiders on the road to your sect (Roadmap stage 3): how long until they reach the gate, and the
 * way down to meet them. Left alone, the gate meets them when they arrive, as it always has. With
 * walking turned off there is nowhere to meet them, so nothing is said.
 */
export function RaidWarning({ onMeet, compact = false }: { onMeet: () => void; compact?: boolean }) {
  const s = useGame().state;
  const walking = useSettings().walking;
  const raid = s.ownSect.founded ? s.ownSect.raid : null;
  if (!raid || raid.endsAt !== null || !walking) return null;
  const sec = Math.ceil(raidSecondsLeft(s));
  const when = sec >= 60 ? `${Math.floor(sec / 60)} min ${sec % 60} s` : `${sec} s`;
  // One line in the Overview's Now (the interface redesign): who, how long, and the press. The gate's
  // strength against theirs is on the full warning every other page shows.
  if (compact)
    return (
      <section className="overview-row overview-raid" aria-label="Raiders on the road">
        <span className="text-sm">
          <strong className="danger-text">
            ⚔️ {raid.party} raiders from the {raid.from}
          </strong>{' '}
          reach your gate in <span className="num">{when}</span>
        </span>
        <button type="button" className="primary small" onClick={onMeet}>
          Meet them at the gate
        </button>
      </section>
    );
  return (
    <section className="panel moved-notice raid-warning" aria-label="Raiders on the road">
      <div className="col stack-1">
        <strong className="danger-text">
          ⚔️ {raid.party} raiders from the {raid.from}
          {raid.leader && ELDER_BY_ID[raid.leader] ? `, led by Elder ${ELDER_BY_ID[raid.leader].name},` : ''} are on the road to {s.ownSect.name}.
        </strong>
        <span className="muted text-sm">
          They reach the gate in {when}. Meet them there and every one you cut down weakens the raid,
          or leave them to the gate: its strength is {sectDefence(s).toLocaleString()}, against a raid
          of {Math.round(raid.attack).toLocaleString()}.
        </span>
      </div>
      <button type="button" className="primary small" onClick={onMeet}>
        Meet them at the gate
      </button>
    </section>
  );
}

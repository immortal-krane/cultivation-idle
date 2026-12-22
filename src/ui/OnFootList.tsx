import { useEffect, useRef, useState } from 'react';
import { SPOT_REGROW_DAYS } from '../data/explore';
import { MeetingSheet } from './MeetingSheet';
import { arriveAt, FOOT_SEC, placesOnFoot, type FootPlace, type Reached } from './onFoot';
import { useGame } from './useGame';

const VERB: Record<FootPlace['kind'], string> = { spot: 'Gather', cache: 'Dig', glint: 'Pick up', wanderer: 'Meet', landmark: 'Go there', hidden: 'Go there', secret: 'Look for it' };

/**
 * The land you stand in as a list, for walking it without 3D (ui/onFoot.ts). One place at a time, each a
 * short walk; pressing another turns to it, and closing the sheet turns back with nothing.
 */
export function OnFootList({ regionId }: { regionId: string }) {
  const game = useGame();
  const [going, setGoing] = useState<FootPlace | null>(null);
  const [reached, setReached] = useState<Reached | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const places = placesOnFoot(game.state, regionId);
  const open = places.filter((p) => !p.blocker).length;

  const stop = () => {
    window.clearTimeout(timer.current);
    setGoing(null);
  };
  const goTo = (p: FootPlace) => {
    stop();
    setReached(null);
    setGoing(p);
    timer.current = window.setTimeout(() => {
      setGoing(null);
      setReached(arriveAt(game, regionId, p) ?? { said: 'It is gone.' });
    }, FOOT_SEC[p.kind] * 1000);
  };

  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">Walk by list</span>
        <span className="faint text-xs">{open ? `${open} ${open === 1 ? 'kind of place' : 'kinds of place'} to go to` : 'nothing to find just now'}</span>
      </summary>
      <p className="muted text-sm">
        What the walk holds, without 3D: the same finds, one short walk at a time, while your work goes on. What you gather grows back after {SPOT_REGROW_DAYS} days.
      </p>
      <div role="status" className="text-sm">
        {going && <span className="muted">On the way: {going.name}, {FOOT_SEC[going.kind]} seconds.</span>}
        {!going && reached?.said && <span className="jade">{reached.said}</span>}
        {!going && reached?.lore && <p className="talk-line">{reached.lore}</p>}
      </div>
      <ul className="plain-list col stack-1" aria-label="Places to walk to">
        {places.map((p) => {
          const here = going?.key === p.key;
          return (
            <li key={p.key} className="on-foot-row">
              <span className="text-sm">
                {p.name} {p.note && <span className="faint text-xs">{p.note}</span>}
                {p.blocker && p.blocker !== 'Picked.' && <span className="warning-text text-xs"> {p.blocker}</span>}
                {here && <span className="on-foot-bar" aria-hidden="true" style={{ animationDuration: `${FOOT_SEC[p.kind]}s` }} />}
              </span>
              <button type="button" className="small" disabled={!!p.blocker} aria-label={here ? `Turn back from ${p.name}` : `${VERB[p.kind]}: ${p.name}`} onClick={() => (here ? stop() : goTo(p))}>
                {here ? 'Turn back' : VERB[p.kind]}
              </button>
            </li>
          );
        })}
      </ul>
      {reached?.meeting !== undefined && <MeetingSheet uid={reached.meeting} onClose={(said) => setReached(said ? { said } : null)} />}
    </details>
  );
}

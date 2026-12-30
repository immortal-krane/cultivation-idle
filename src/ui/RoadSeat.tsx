import { useEffect, type ReactNode } from 'react';
import { PAGE_SEAL } from './han';
import { useOpenGuide, usePageKey } from './pageKey';
import { useScrollCue } from './useScrollCue';
import './pages/seat.css';

/**
 * The top of the Body and Soul pages, laid out as the Cultivation page is (seat.css; CultivationPage's
 * CultivationSeat): the painting as a band with where you stand, the stages as a road with the one
 * meter filling now, then Now (the activity and its press), the seated figure and what you have.
 */
export interface RoadStep {
  name: string;
  state: 'done' | 'here' | 'ahead';
}

export function RoadSeat(props: {
  art?: string;
  artFocus?: string;
  title: string;
  /** Not at work on this road: Now keeps its heading, as on the Cultivation page. */
  idle: boolean;
  stage: ReactNode;
  roadLabel: string;
  steps: RoadStep[];
  /** The diamond at the road's end: the trial that leads on. */
  gate: { name: string; open: boolean };
  meter?: ReactNode;
  now: ReactNode;
  figure: ReactNode;
  baseTitle: string;
  base: ReactNode;
}) {
  const key = usePageKey();
  const openGuide = useOpenGuide();
  const seal = key ? PAGE_SEAL[key] : undefined;
  const strip = useScrollCue<HTMLOListElement>();
  const here = props.steps.findIndex((s) => s.state === 'here');
  // The stage you stand on, in sight in the strip (only the strip scrolls, never the page).
  useEffect(() => {
    const ol = strip.current;
    const at = ol?.querySelector<HTMLElement>('[aria-current="step"]');
    if (ol && at) ol.scrollLeft = Math.max(0, at.offsetLeft - ol.clientWidth / 2 + at.offsetWidth / 2);
  }, [here, strip]);
  return (
    <div className="cultivation-page">
      <div className={`cult-road-page ${props.idle ? 'idle' : ''}`}>
        <header className={`cult-band ${props.art ? 'has-art' : ''}`} data-bleed>
          {props.art && <img className="cult-band-art" src={props.art} alt="" aria-hidden="true" style={props.artFocus ? { objectPosition: props.artFocus } : undefined} />}
          {seal && (
            <span className="page-seal" aria-hidden="true">
              <span className="han">{seal}</span>
            </span>
          )}
          <div className="cult-band-title">
            <h1>{props.title}</h1>
            <div className="cult-band-stage">{props.stage}</div>
          </div>
          {key && openGuide && (
            <button className="small cult-band-guide" onClick={() => openGuide(key)} aria-label="Guide to this page">
              Guide
            </button>
          )}
        </header>

        <section className="cult-road" role="region" aria-label="Progress on this road">
          <ol ref={strip} className="cult-steps" aria-label={props.roadLabel} tabIndex={0} data-scroll-x>
            {props.steps.map((s) => (
              <li key={s.name} className={`cult-step ${s.state}`} aria-current={s.state === 'here' ? 'step' : undefined}>
                <span className="cult-dot" aria-hidden="true" />
                <span className="cult-step-name">
                  {s.name}
                  {s.state === 'done' && <span className="sr-only">, passed</span>}
                </span>
              </li>
            ))}
            <li className={`cult-step gate ${props.gate.open ? 'open' : ''}`}>
              <span className="cult-dot" aria-hidden="true" />
              <span className="cult-step-name">{props.gate.name}</span>
            </li>
          </ol>
          {props.meter}
        </section>

        <div className="cult-grid">
          <section className="cult-now" aria-labelledby="road-now-h">
            <h2 id="road-now-h" className="cult-h">
              Now
            </h2>
            {props.now}
          </section>
          <section className="cult-base" aria-labelledby="road-base-h">
            <h2 id="road-base-h" className="cult-h">
              {props.baseTitle}
            </h2>
            {props.base}
          </section>
          <div className="cult-figure">{props.figure}</div>
        </div>
      </div>
    </div>
  );
}

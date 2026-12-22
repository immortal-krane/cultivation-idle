import { useEffect, useRef, useState } from 'react';
import { RACE_STROKES, RIDDLES_PER_DAY, type FestivalDef, type RiddleDef } from '../data/festivals';
import { currentRiddle, festivalNow, festivalRealmFor, riddlesToday, riteBlocker, upcomingFestivals, type FestivalTime } from '../engine/systems/festivals';
import { useSettings } from '../platform/settings';
import { RealClock } from './components';
import { describeModifier, fmtInt } from './format';
import { SEASON_HAND_NOTE } from './seasonHand';
import { ownKey } from './shortcuts';
import { useGame } from './useGame';

/**
 * Festivals of the calendar (systems/festivals.ts), under World Events: the festival on now with its
 * rite, its dish and its realm, and the year's festivals to come. Dates are the real calendar's.
 */
export function FestivalsPanel() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const on = festivalNow(now);
  const coming = upcomingFestivals(now).filter((t) => t.def.id !== on?.def.id);
  return (
    <div className="col" style={{ gap: 14 }}>
      {on ? <FestivalOn t={on} /> : <p className="muted text-sm" style={{ margin: 0 }}>No festival today. The next is below, on the real calendar.</p>}
      <section className="col" style={{ gap: 6 }} aria-label="Festivals to come">
        <h2 className="h3" style={{ margin: 0 }}>
          The year’s festivals <RealClock />
        </h2>
        <ul className="col" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
          {coming.map((t) => (
            <li key={t.def.id} className="spread text-sm">
              <span>
                {t.def.icon} {t.def.name} <span className="muted">· {t.def.when}</span>
              </span>
              <span className="muted" style={{ whiteSpace: 'nowrap' }}>
                {span(t)}
                {s.festivals.keepsakes.includes(t.def.id) && (
                  <span className="jade" title={`You hold its keepsake, the ${t.def.keepsake.name.toLowerCase()}`}>
                    {' '}
                    · {t.def.keepsake.icon} kept
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** "20 to 26 Feb", by the player's own calendar. */
function span(t: FestivalTime): string {
  const day = (ms: number) => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return `${day(t.start)} to ${day(t.end - 1)}`;
}

function FestivalOn({ t }: { t: FestivalTime }) {
  const game = useGame();
  const s = game.state;
  const def = t.def;
  const realm = festivalRealmFor(s, Date.now());
  const kept = s.festivals.keepsakes.includes(def.id);
  return (
    <section className="panel col" style={{ gap: 10 }} aria-label={def.name}>
      <div className="spread">
        <h2 className="h3" style={{ margin: 0 }}>
          <span className="han gold" aria-hidden="true">
            {def.han}
          </span>{' '}
          {def.name}
        </h2>
        <span className="jade text-sm">On until {new Date(t.end - 1).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
      </div>
      <span className="text-sm">{def.description}</span>

      <div className="col" style={{ gap: 6 }}>
        <h3 className="h4" style={{ margin: 0 }}>{def.rite.name}</h3>
        <span className="muted text-sm">{def.rite.description}</span>
        {def.rite.kind === 'riddles' ? <Riddles /> : def.rite.kind === 'race' ? <BoatRace /> : <OnePress def={def} />}
      </div>

      <div className="col text-sm" style={{ gap: 4 }}>
        <span>
          <strong>
            {def.food.icon} {def.food.name}
          </strong>{' '}
          at every restaurant while it lasts: {def.food.buff.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')} for an hour.
        </span>
        <span>
          The{' '}
          <strong>
            {def.realm.icon} {def.realm.name}
          </strong>{' '}
          {realm ? 'is open under Secret Realms, once a day.' : 'is not open to your realm.'} Beat {def.realm.guardian.name.replace(/^The /, 'the ')} the first time
          and its keepsake is yours: {def.keepsake.icon} {def.keepsake.name} ({def.keepsake.bonus.map((m) => describeModifier(m.key, m.value)).join(', ')} in your abode).
          {kept && <span className="jade"> You hold it.</span>}
        </span>
      </div>
    </section>
  );
}

/** A rite of one press. */
function OnePress({ def }: { def: FestivalDef }) {
  const game = useGame();
  const [said, setSaid] = useState<string | null>(null);
  const blocked = riteBlocker(game.state, Date.now());
  return (
    <div className="col" style={{ gap: 6 }}>
      <div>
        <button className="primary" disabled={!!blocked} title={blocked ?? undefined} onClick={() => setSaid(game.keepFestivalRite())}>
          {def.rite.button}
        </button>
      </div>
      {said ? <span aria-live="polite">{said}</span> : blocked && <span className="muted text-sm">{blocked}</span>}
    </div>
  );
}

/** The same order for a riddle's answers every time it is shown, and not always the right one first. */
function shuffled(r: RiddleDef): string[] {
  let h = 0;
  for (const c of r.id) h = (h * 31 + c.charCodeAt(0)) | 0;
  const at = Math.abs(h) % 3;
  const [right, ...wrong] = r.answers;
  const out = [...wrong];
  out.splice(at, 0, right);
  return out;
}

function Riddles() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const [last, setLast] = useState<{ right: boolean; answer: string } | null>(null);
  const r = currentRiddle(s, now);
  const read = riddlesToday(s, now);
  return (
    <div className="col" style={{ gap: 8 }}>
      {r ? (
        <>
          <blockquote className="text-sm" style={{ margin: 0, paddingLeft: 12, borderLeft: '2px solid var(--gold-line)' }}>
            {r.text}
          </blockquote>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {shuffled(r).map((a) => (
              <button
                key={a}
                className="small"
                onClick={() => {
                  const right = game.guessRiddle(r.id, a);
                  if (right !== null) setLast({ right, answer: right ? a : r.answers[0] });
                }}
              >
                {a}
              </button>
            ))}
          </div>
        </>
      ) : (
        <span className="muted text-sm">You have read every lantern on the street today. More are hung tomorrow.</span>
      )}
      <span className="muted text-xs">
        {read} of {RIDDLES_PER_DAY} read today
      </span>
      {last && (
        <span aria-live="polite" className={last.right ? 'jade' : ''}>
          {last.right ? `Right: ${last.answer}.` : `Not that one. It was ${last.answer}.`}
        </span>
      )}
    </div>
  );
}

/**
 * The Dragon Boat race: a drum beats, a mark sweeps across the bar, and a stroke pulled while it is
 * in the gold counts. Space or the button pulls. Rowing steadily, without the drum, is always there
 * for anyone who would rather not (or cannot) row to a beat: it counts as half the strokes.
 */
function BoatRace() {
  const game = useGame();
  const settings = useSettings();
  const blocked = riteBlocker(game.state, Date.now());
  const [phase, setPhase] = useState<'ready' | 'rowing' | 'done'>('ready');
  const [hits, setHits] = useState(0);
  const [stroke, setStroke] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const pulled = useRef(false);
  const pullRef = useRef<() => void>(() => {});
  const moves = settings.visualEffects && !settings.reducedMotion;
  const BEAT_MS = 900;

  const finish = (strokes: number) => {
    const r = game.rowBoatRace(strokes);
    setPhase('done');
    if (r) setResult(`Your boat comes in ${['first', 'second', 'third', 'last'][r.place - 1]}. The purse: ${fmtInt(r.purse)} spirit stones.`);
  };

  // The mark sweeps once a beat; each beat is a stroke, pulled or missed.
  useEffect(() => {
    if (phase !== 'rowing') return;
    let raf = 0;
    let begun = 0;
    let beat = 0;
    let got = 0;
    const frame = (t: number) => {
      if (!begun) begun = t;
      const k = (t - begun) / BEAT_MS;
      const b = Math.floor(k);
      if (b > beat) {
        beat = b;
        pulled.current = false;
        setStroke(b);
        if (b >= RACE_STROKES) {
          finish(got);
          return;
        }
      }
      pos.current = k - b;
      if (markRef.current) markRef.current.style.transform = `translateX(${pos.current * 100}%)`;
      raf = requestAnimationFrame(frame);
    };
    const pull = () => {
      if (pulled.current) return;
      pulled.current = true;
      // In time: the mark within the gold, the middle fifth of the bar.
      if (Math.abs(pos.current - 0.5) <= 0.12) {
        got++;
        setHits(got);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      // A field being typed in, or another button or fold that holds the keyboard focus, keeps its
      // own Space. On Pull itself Space pulls here, on the way down, where the beat is.
      if (ownKey(e) && !(e.target as Element).closest?.('[data-pull]')) return;
      e.preventDefault();
      pull();
    };
    pullRef.current = pull;
    window.addEventListener('keydown', onKey);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
    // finish reads the game, which does not change identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'done' || (blocked && phase === 'ready')) {
    return <span aria-live="polite">{result ?? blocked}</span>;
  }
  if (phase === 'rowing') {
    return (
      <div className="col" style={{ gap: 8 }}>
        <div className="boat-drum" aria-hidden="true">
          <div className="boat-drum-gold" />
          <div className="boat-drum-mark" ref={markRef} />
        </div>
        <div className="spread">
          <button className="primary" data-pull onClick={() => pullRef.current()}>
            Pull
          </button>
          <span className="text-sm" aria-live="polite">
            Stroke {Math.min(stroke + 1, RACE_STROKES)} of {RACE_STROKES} · {hits} in time
          </span>
        </div>
      </div>
    );
  }
  return (
    <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
      {moves && (
        <button className="primary" onClick={() => setPhase('rowing')} title="Press Pull, or Space, as the mark crosses the gold">
          Row to the drum
        </button>
      )}
      <button onClick={() => finish(Math.floor(RACE_STROKES / 2))} title="Half the strokes in time, without the drum">
        Row steadily
      </button>
      {game.state.legacy.seasonal && <span className="faint text-xs">{SEASON_HAND_NOTE}</span>}
    </div>
  );
}

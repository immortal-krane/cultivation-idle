import { chancePct } from './oddsText';
import { useState } from 'react';
import { FETTER_COUNT, FETTER_GAIN, HEAT_MAX, HIDE_COOL, TIGHT_HEAT, fetterBlocker, fetterRealm, fetterState } from '../engine/systems/fetters';
import { HUNT_PIP, HUNT_WOUND_PCT, MAX_JEALOUSY, huntLeftSec, huntOdds, jealousy, jealousyRealmName } from '../engine/systems/jealousy';
import { REALMS } from '../data/realms';
import { Bar } from './components';
import { DuelReplay, type DuelShow } from './DuelReplay';
import { duration } from './format';
import { useGame } from './useGame';

// Heaven's Jealousy, its hunters and its fetters (roadmap stage 52, Release 3), on the Cultivation page.

/** Five pips, lit to heaven's jealousy. */
function Pips({ n }: { n: number }) {
  return (
    <span className="jealousy-pips" role="img" aria-label={`Heaven's jealousy ${n} of ${MAX_JEALOUSY}`}>
      {Array.from({ length: MAX_JEALOUSY }, (_, i) => (
        <span key={i} className={`jealousy-pip${i < n ? ' lit' : ''}`} />
      ))}
    </span>
  );
}

/** Heaven's jealousy, and the hunters it sends: shown once heaven has noticed you. */
export function HeavensJealousyPanel() {
  const game = useGame();
  const s = game.state;
  const n = jealousy(s);
  const [show, setShow] = useState<DuelShow | null>(null);
  const left = huntLeftSec(s);
  if (!n && !show) return null;
  const hunt = s.heaven?.hunt;
  return (
    <section className="panel col stack-1" data-focus="heavens-jealousy">
      <div className="spread wrap">
        <h2 className="h3">Heaven’s Jealousy</h2>
        <Pips n={n} />
      </div>
      <span className="faint text-sm">
        From {jealousyRealmName()}, every breakthrough taken with heaven’s disfavour on you, and every storm struck back at, raises it.
        {n >= HUNT_PIP ? ' Heaven sends hunters, more often at each pip.' : ` At ${HUNT_PIP}, heaven sends hunters.`} Quiet years cool it, twice as fast
        behind a sealed door, where the hunters cannot find you.
      </span>
      {hunt && left !== null && (
        <div className="card col stack-1">
          <strong className="warning-text">Heaven’s hunters have found you</strong>
          {/* Why they came, on the threat itself (the Foundations audit, 8 Dec 2026). */}
          <span className="text-sm">
            Sent by heaven’s jealousy, now {n} of {MAX_JEALOUSY}. It rises with a breakthrough taken under its disfavour, a storm struck back at, and
            a party of its hunters beaten.
          </span>
          <span className="text-sm">
            Immortals of the Heavenly Sovereign, chosen to match you as heaven’s storms are: a little weaker at first, stronger as its jealousy grows. Your odds: <strong>{chancePct(huntOdds(game))}</strong>. Beaten,
            they leave spirit stones and insight into the Dao of Heaven, and heaven resents you the more. Lose, and you are wounded ({HUNT_WOUND_PCT}%
            cultivation for a while), nothing taken.
          </span>
          <span className="faint text-xs">They strike on their own in {duration(left)}.</span>
          <button
            className="primary small"
            onClick={() => {
              const r = game.faceHunters();
              if (r?.result.blows) setShow({
                  them: 'Heaven’s hunters',
                  title: 'Heaven’s hunters',
                  blows: r.result.blows,
                  won: r.result.won,
                  text: r.text,
                  rules: 'Fought as a duel is: plain blows, elements, critical blows and realm. The first driven below half their vitality gives way. Losing wounds you; nothing is taken.',
                });
            }}
          >
            Meet them
          </button>
        </div>
      )}
      {show && <DuelReplay show={show} onDone={() => setShow(null)} />}
    </section>
  );
}

/** Breaking heaven's fetters before the breakthrough ahead, from Dao Ancestor on. */
export function HeavensFetters() {
  const game = useGame();
  const s = game.state;
  const realm = fetterRealm(s);
  if (realm === null) return null;
  const f = fetterState(s, realm);
  const blocked = fetterBlocker(s);
  const gain = FETTER_GAIN.map((m) => `+${m.value}% ${m.key === 'cultivationPct' ? 'cultivation' : 'insight'}`).join(' and ');
  return (
    <section className="col stack-1 fetters" data-focus="heavens-fetters" aria-label="Heaven's fetters">
      <strong>Heaven’s fetters before {REALMS[realm].name}</strong>
      <span className="faint text-sm">
        Strike them apart one at a time: each fetter you keep gives {gain} for the rest of this life. Every strike draws heaven’s notice; at {HEAT_MAX}{' '}
        its hand closes, every fetter binds you again, and you are shaken. Hiding cools it by {HIDE_COOL}, but the fetters left tighten (each strike after
        draws {TIGHT_HEAT} more). Stand unfettered whenever you like. All of this is optional.
      </span>
      <div className="row wrap fetter-row" aria-label={`${f.broken} of ${FETTER_COUNT} fetters broken`}>
        {Array.from({ length: FETTER_COUNT }, (_, i) => (
          <span key={i} className={`fetter${i < f.broken ? ' broken' : ''}`} aria-hidden="true">
            {i < f.broken ? '◌' : '⛓'}
          </span>
        ))}
      </div>
      <Bar value={f.heat} max={HEAT_MAX} kind="violet" label={`Heaven’s notice ${f.heat} / ${HEAT_MAX}${f.tight ? ` · tightened ${f.tight}×` : ''}`} />
      {f.done ? (
        <span className={f.broken ? 'jade text-sm' : 'faint text-sm'}>
          {f.broken ? `You stood unfettered with ${f.broken} broken. They stay broken.` : 'Heaven’s fetters for this realm are settled.'}
        </span>
      ) : (
        <div className="row wrap" style={{ gap: 6 }}>
          <button className="small primary" disabled={!!blocked} onClick={() => game.strikeFetter()}>
            Strike a fetter
          </button>
          <button className="small" disabled={!!blocked || f.heat <= 0} onClick={() => game.hideFromHeaven()}>
            Hide your strength
          </button>
          <button className="small" disabled={!!blocked} onClick={() => game.standUnfettered()}>
            Stand unfettered{f.broken ? ` (${f.broken})` : ''}
          </button>
          <button className="small" disabled={!!blocked} onClick={() => game.autoFetters()}>
            Let it play itself
          </button>
          {/* Why the four are greyed, beside them (UI audit 2026-12-01), as the body road's blockers are. */}
          {blocked && <span className="warning-text text-xs">{blocked}</span>}
        </div>
      )}
    </section>
  );
}

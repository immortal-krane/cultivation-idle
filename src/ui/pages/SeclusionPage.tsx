import { useState } from 'react';
import { SECLUSION_TERMS, EARLY_EXIT_DAO_HEART, EARLY_EXIT_KEEP, heartAfter, type SeclusionFocus } from '../../data/seclusion';
import {
  currentTerm,
  facingWall,
  inSeclusion,
  seclusionBlocker,
  seclusionProgress,
  termInsight,
  termMultiplier,
} from '../../engine/systems/seclusion';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, PageHeader } from '../components';
import { useGame } from '../useGame';
import { FacingWall } from './FacingWall';

export function SeclusionPage() {
  const game = useGame();
  return inSeclusion(game.state) ? <Sealed /> : <Choose />;
}

/** What a term can be for, as the page offers it. */
const FOCUS: Record<SeclusionFocus, { name: string; description: string }> = {
  insight: {
    name: 'Seek insight',
    description: 'Contemplate the Dao while your qi circulates. Cultivation runs faster, and the term pays its insight when the door opens.',
  },
  qi: {
    name: 'Cultivate qi',
    description: 'Nothing but the breath and the meridians. Cultivation runs faster still, and there is no insight at the end.',
  },
  heart: {
    name: 'Settle the heart',
    description: 'Neither faster cultivation nor insight: each day behind the door, your Dao Heart settles a little nearer its fullest, slower the nearer it is.',
  },
};

function Choose() {
  const game = useGame();
  const s = game.state;
  const [focus, setFocus] = useState<SeclusionFocus>('insight');

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="seclusion" size={32} />}
        title="Closed-Door Seclusion"
        subtitle="Seal the cave and commit to a stretch of time. Your cultivation will never run faster. Nothing outside will wait for you."
      />

      <section className="panel col mb-4">
        <h3>What it costs</h3>
        <p className="muted">
          Behind a sealed door you cannot gather, forge, fight, temper or contemplate. Sect missions
          expire. The auction house opens and closes. Rivals advance. If your sect is raided you will
          read about it afterwards.
        </p>
        <p className="muted text-sm">
          Serve the full term and a term sealed for insight pays it in full. Break the seal early and
          you keep {Math.round(EARLY_EXIT_KEEP * 100)}% of the insight you had earned, and lose {EARLY_EXIT_DAO_HEART} Dao
          Heart for having promised yourself something you did not do.
        </p>
      </section>

      <section className="panel col mb-4">
        <h3>What the term is for</h3>
        <div className="segmented">
          {(Object.keys(FOCUS) as SeclusionFocus[]).map((id) => (
            <button key={id} className={focus === id ? 'active' : ''} aria-pressed={focus === id} onClick={() => setFocus(id)}>
              {FOCUS[id].name}
            </button>
          ))}
        </div>
        <span className="muted text-sm">{FOCUS[focus].description}</span>
      </section>

      <FacingWall />

      <div className="grid">
        {SECLUSION_TERMS.map((term) => {
          const blocked = seclusionBlocker(s, game, term.id);
          const years = term.days / 365;
          return (
            <section key={term.id} className={`card${blocked ? ' locked' : ''}`}>
              <div className="spread">
                <strong>{term.name}</strong>
                <span className="muted text-sm">
                  {years >= 1 ? `${Math.round(years)} ${years >= 2 ? 'years' : 'year'}` : `${term.days} days`}
                </span>
              </div>
              <span className="muted text-sm">{term.description}</span>
              <div className="kv detail-2">
                <span>Cultivation</span>
                <span className="jade">×{termMultiplier(term, focus)}</span>
                <span>Qi settles</span>
                <span>{term.calmPerDay} turbulence a day</span>
                {focus === 'heart' ? (
                  <>
                    <span>Dao Heart</span>
                    <span className="gold">
                      {Math.round(s.player.daoHeart)} to {Math.round(heartAfter(s.player.daoHeart, term.days))}
                    </span>
                  </>
                ) : (
                  <>
                    <span>Insight on completion</span>
                    {focus === 'qi' ? <span>None</span> : <span className="gold">{termInsight(term, focus, s.player.realm).toLocaleString()}</span>}
                  </>
                )}
              </div>
              {blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="primary"
                  question={`Seal the door for ${term.days} days, ${focus === 'qi' ? 'cultivating qi alone' : focus === 'heart' ? 'settling your heart' : 'seeking insight'}? You will meditate and do nothing else until it opens, and the world will move without you.`}
                  confirm="Seal the door"
                  onConfirm={() => game.beginSeclusion(term.id, focus)}
                >
                  Enter seclusion
                </ConfirmButton>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Sealed() {
  const game = useGame();
  const s = game.state;
  const term = currentTerm(s)!;
  const { served, total, left } = seclusionProgress(s);
  const wall = facingWall(s) ? s.seclusion.wall : null;

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="seclusion" size={32} />}
        title={wall ? 'Facing the wall' : 'The door is sealed'}
        subtitle={wall ? `You sat down with ${wall.karma > 0 ? '+' : ''}${wall.karma} karma. When the door opens it will be nothing.` : term.name}
      />

      <section className="panel col mb-4">
        <Bar
          kind="violet"
          value={served}
          max={total}
          label={`${served} of ${total} days`}
          ariaLabel="Seclusion progress"
          tall
        />
        <div className="kv">
          <span>Days remaining</span>
          <span>{left.toLocaleString()}</span>
          {!wall && (
            <>
              <span>Sealed in</span>
              <span>{s.seclusion.focus === 'qi' ? 'To cultivate qi' : s.seclusion.focus === 'heart' ? `To settle the heart (Dao Heart ${Math.round(s.player.daoHeart)})` : 'To seek insight'}</span>
            </>
          )}
          <span>Cultivation</span>
          <span className="jade">×{termMultiplier(term, s.seclusion.focus)}</span>
          <span>Turbulence</span>
          <span>{Math.round(s.circulation.turbulence)}</span>
        </div>
        <p className="muted text-sm">
          {wall
            ? 'You sit before the wall. Nothing else is available until the term is served, or until you turn away yourself.'
            : 'You are cultivating. Nothing else is available until the term is served, or until you break the seal yourself.'}
        </p>
        <ConfirmButton
          className="danger"
          question={
            wall
              ? `Turn from the wall after ${served} of ${total} days? Only that share of your karma is cleared, and you lose ${EARLY_EXIT_DAO_HEART} Dao Heart.`
              : s.seclusion.focus !== 'insight'
                ? `Break the seal after ${served} of ${total} days? You lose ${EARLY_EXIT_DAO_HEART} Dao Heart.`
                : `Break the seal after ${served} of ${total} days? You keep only a fraction of the insight, and lose ${EARLY_EXIT_DAO_HEART} Dao Heart.`
          }
          confirm={wall ? 'Turn away' : 'Break the seal'}
          onConfirm={() => game.breakSeclusion()}
        >
          {wall ? 'Turn from the wall early' : 'Break seclusion early'}
        </ConfirmButton>
      </section>

      {s.seclusion.missed.length > 0 && (
        <section className="panel col">
          <h3>What you are missing</h3>
          {s.seclusion.missed.map((m, i) => (
            <span key={`${m}-${i}`} className="muted text-sm">
              {m}
            </span>
          ))}
        </section>
      )}
    </div>
  );
}

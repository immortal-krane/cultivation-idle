import { DAY_REAL_SEC, DAYS_PER_YEAR } from '../../data/time';
import { waitSpeed } from '../../engine/systems/daoAbilities';
import { Term } from '../Term';
import { soulRate } from '../../engine/systems/soul';
import { useState } from 'react';
import { SECLUSION_TERMS, EARLY_EXIT_DAO_HEART, EARLY_EXIT_KEEP, MOMENTS, type SeclusionFocus } from '../../data/seclusion';
import { ALL_DAO_ORDER, DAOS, MAX_DAO_LEVEL, daoOpen, type DaoId } from '../../data/daos';
import {
  currentTerm,
  facingWall,
  inSeclusion,
  seclusionBlocker,
  seclusionOutlook,
  seclusionProgress,
  termInsight,
  termMultiplier,
} from '../../engine/systems/seclusion';
import type { GameState } from '../../engine/state';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, PageHeader } from '../components';
import { duration, fmt } from '../format';
import { useGame } from '../useGame';

/** The Daos a term's insight could go to: open to you and below Unity, the ones you have begun first. */
function daoChoices(s: GameState): DaoId[] {
  const open = ALL_DAO_ORDER.filter((id) => daoOpen(s.player.realm, id) && s.daos[id].level < MAX_DAO_LEVEL);
  const begun = (id: DaoId) => s.daos[id].level > 0 || s.daos[id].percent > 0;
  return [...open.filter(begun), ...open.filter((id) => !begun(id))];
}

/** Choose the Dao a term's insight goes to; anything it cannot hold spills on to your next. */
function DaoChoice({ value, onChange }: { value: DaoId | null; onChange: (id: DaoId | null) => void }) {
  const s = useGame().state;
  return (
    <label className="col stack-1">
      <span className="faint text-xs">The term's insight goes to (whatever it cannot hold spills on to your next Dao)</span>
      <select value={value ?? ''} onChange={(e) => onChange((e.target.value || null) as DaoId | null)}>
        <option value="">Your best Dao that can still learn</option>
        {daoChoices(s).map((id) => (
          <option key={id} value={id}>
            {DAOS[id].name} (level {s.daos[id].level}, {Math.floor(s.daos[id].percent)}%)
          </option>
        ))}
      </select>
    </label>
  );
}
import { FacingWall } from './FacingWall';
import { Avatar } from '../ImmortalPowers';
import { AVATAR_REALM, SHADOW_SPEED } from '../../engine/systems/immortal';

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
  soul: {
    name: 'Nurture the soul',
    description: 'The soul is nurtured behind the door at the term’s pace, while your qi circulates at its ordinary rate. Once the soul has woken.',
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
  const [daoId, setDaoId] = useState<DaoId | null>(s.seclusion.daoId ?? null);

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="seclusion" size={32} />}
        title="Closed-Door Seclusion"
        subtitle="Seal the cave and commit to a stretch of time. Your cultivation runs faster than anywhere else. Nothing outside will wait for you."
      />

      <section className="panel col mb-4">
        <h3>What it costs</h3>
        <p className="muted">
          Behind a sealed door you cannot gather, forge, fight, temper or contemplate. Sect missions
          expire. The auction house opens and closes. Rivals advance. If your sect is raided you will
          read about it afterwards.
          {s.player.realm < AVATAR_REALM
            ? ` A shadow of you can gather outside the door, at ${Math.round(SHADOW_SPEED * 100)}% of your pace, until it opens.`
            : ' Your avatar keeps working outside.'}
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
          {(Object.keys(FOCUS) as SeclusionFocus[]).filter((id) => id !== 'soul' || s.soul.rank > 0).map((id) => (
            <button key={id} className={focus === id ? 'active' : ''} aria-pressed={focus === id} onClick={() => setFocus(id)}>
              {FOCUS[id].name}
            </button>
          ))}
        </div>
        <span className="muted text-sm">{FOCUS[focus].description}</span>
        {focus === 'insight' && <DaoChoice value={daoId} onChange={setDaoId} />}
        <label className="row" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={s.seclusion.repeat ?? false} onChange={(e) => game.setSeclusionRepeat(e.target.checked)} />
          <span className="text-sm">Seal the same term again when it ends</span>
        </label>
        <span className="faint text-xs detail-2">Now and then behind the door something happens, and you choose what to do with it. Away, the safe choice is made for you.</span>
      </section>

      <FacingWall />

      <div className="grid">
        {SECLUSION_TERMS.map((term) => {
          const blocked = seclusionBlocker(s, game, term.id);
          const years = term.days / DAYS_PER_YEAR;
          const outlook = seclusionOutlook(game, term, focus);
          return (
            <section key={term.id} className={`card${blocked ? ' locked' : ''}`}>
              <div className="spread">
                <strong>{term.name}</strong>
                <span className="muted text-sm">
                  {years >= 1 ? `${Math.round(years)} ${years >= 2 ? 'years' : 'year'}` : `${term.days} days`} · {duration((term.days * DAY_REAL_SEC) / waitSpeed(s))}
                </span>
              </div>
              <span className="muted text-sm">{term.description}</span>
              <div className="kv detail-2">
                <span>Cultivation</span>
                <span className="jade">×{termMultiplier(term, focus)}</span>
                <span>Qi, at your rate now</span>
                <span className="jade">about {fmt(outlook.qi)}</span>
                <span>Qi settles</span>
                <span>{term.calmPerDay} turbulence a day</span>
                {focus === 'heart' ? (
                  <>
                    <span><Term k="daoHeart" /></span>
                    <span className="gold">
                      {Math.round(s.player.daoHeart)} to {Math.round(outlook.heart)}
                    </span>
                  </>
                ) : (
                  <>
                    <span>{focus === 'soul' ? 'Soul force' : 'Insight on completion'}</span>
                    {focus === 'soul' ? (
                      <span className="gold">about {fmt(soulRate(s) * term.cultivationMult * DAY_REAL_SEC * term.days)}</span>
                    ) : focus === 'qi' ? (
                      <span>None</span>
                    ) : (
                      <span className="gold">{fmt(outlook.insight)}</span>
                    )}
                  </>
                )}
              </div>
              {blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="primary"
                  question={`Seal the door for ${term.days} days, ${focus === 'qi' ? 'cultivating qi alone' : focus === 'heart' ? 'settling your heart' : focus === 'soul' ? 'nurturing your soul' : 'seeking insight'}? You will meditate and do nothing else until it opens, and the world will move without you.`}
                  confirm="Seal the door"
                  onConfirm={() => game.beginSeclusion(term.id, focus, focus === 'insight' ? daoId : null)}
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
  const { served, total, left, realSecLeft } = seclusionProgress(s);
  const wall = facingWall(s) ? s.seclusion.wall : null;

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="seclusion" size={32} />}
        title={wall ? 'Facing the wall' : 'The door is sealed'}
        subtitle={wall ? `You sat down with ${wall.karma > 0 ? '+' : ''}${wall.karma} karma. When the door opens it will be nothing.` : term.name}
      />

      {!wall && <Moment />}
      {s.player.realm < AVATAR_REALM && (
        <div className="mb-4">
          <Avatar />
        </div>
      )}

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
              <span>{s.seclusion.focus === 'qi' ? 'To cultivate qi' : s.seclusion.focus === 'heart' ? `To settle the heart (Dao Heart ${Math.round(s.player.daoHeart)})` : s.seclusion.focus === 'soul' ? 'To nurture the soul' : 'To seek insight'}</span>
            </>
          )}
          <span>Cultivation</span>
          <span className="jade">×{termMultiplier(term, s.seclusion.focus)}</span>
          <span><Term k="turbulence" /></span>
          <span>{Math.round(s.circulation.turbulence)}</span>
          {!wall && s.seclusion.focus === 'insight' && (
            <>
              <span>Insight goes to</span>
              <span>{s.seclusion.daoId ? DAOS[s.seclusion.daoId].name : 'Your best Dao that can still learn'}</span>
              {/* Paid when the door opens, not day by day, so a Dao that does not move in the
                  meantime is not a Dao that is being cheated (Haru, Dao of Crystal). */}
              <span>Insight when the door opens</span>
              <span className="gold">{fmt(termInsight(term, 'insight', s.player.realm))}</span>
            </>
          )}
          <span>The door opens in</span>
          <span>{duration(realSecLeft)}</span>
        </div>
        {!wall && s.seclusion.focus === 'insight' && (
          <span className="faint text-xs">
            The insight comes all at once when the term is served, so your Dao will not move until then. Break the seal early
            and most of it is lost.
          </span>
        )}
        {!wall && (
          <label className="row" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={s.seclusion.repeat ?? false} onChange={(e) => game.setSeclusionRepeat(e.target.checked)} />
            <span className="text-sm">Seal the same term again when it ends</span>
          </label>
        )}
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

/** A moment behind the door, waiting on an answer (data/seclusion.ts). */
function Moment() {
  const game = useGame();
  const s = game.state;
  const m = s.seclusion.moment;
  if (!m) return null;
  const def = MOMENTS[m.kind];
  const left = Math.max(0, m.expiresDay - seclusionProgress(s).served);
  return (
    <section className="panel col mb-4" aria-label="A moment behind the door" style={{ borderColor: 'var(--gold)' }}>
      <h3 className="gold">🕯️ {def.title}</h3>
      <span className="muted">{def.text}</span>
      <div className="row wrap">
        {def.choices.map((c) => (
          <button key={c.id} className={c.id === def.fallback ? '' : 'primary'} onClick={() => game.answerMoment(c.id)} title={c.hint}>
            {c.label}
          </button>
        ))}
      </div>
      <span className="faint text-xs">
        {def.choices.map((c) => `${c.label}: ${c.hint}.`).join(' ')} Unanswered within {left} {left === 1 ? 'day' : 'days'}, you {def.choices.find((c) => c.id === def.fallback)!.label.toLowerCase()}.
      </span>
    </section>
  );
}

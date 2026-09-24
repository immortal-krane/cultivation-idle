import { ITEMS } from '../../data/items';
import { ACQUIRED_PHYSIQUES, PHYSIQUE_STAGE_NAMES, STAGE_BONUS_FRACTION, TEMPER_HP_DRAIN_PCT, TEMPER_MIN_HP_PCT, TEMPER_SESSION_SEC } from '../../data/physiques';
import { REALMS } from '../../data/realms';
import { INNATE_TALENT_MULT } from '../../data/cycles';
import { PHYSIQUES } from '../../data/roots';
import { acquiredDef, canTemper, progressPerSession, progressTarget, trialPreview } from '../../engine/systems/physique';
import { Bar, ConfirmButton, ItemQty, ModifierList, PageHeader } from '../components';
import { pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';

export function PhysiquePage() {
  const game = useGame();
  const s = game.state;
  const innate = PHYSIQUES.find((p) => p.id === s.player.physique);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="physique" size={32} />} title="Physiques" subtitle="Innate physiques are gifts of heaven. Acquired physiques are forged through torment." />

      <div className="two-col">
        <div className="col stack-4">
          <section className="panel col" style={innate ? { borderColor: 'var(--gold)' } : undefined}>
            <h3>Innate Physique</h3>
            {innate ? (
              <>
                <div className="gold">✨ {innate.name}</div>
                <div className="muted">{innate.description}</div>
                <ModifierList modifiers={innate.modifiers} />
                <div className="faint text-xs">
                  Always at full power. Counts as genius talent: ×{INNATE_TALENT_MULT} when breaching Heavenly Gates.
                </div>
              </>
            ) : (
              <div className="muted">Heaven gave you no special body. Nothing stops you from forging one.</div>
            )}
          </section>

          <ForgingPanel />
        </div>

        <section className="panel col">
          <h3>Forging Methods</h3>
          <div className="faint text-sm">
            Methods are found only through Opportunities. You can bear one acquired physique; starting another abandons the first.
          </div>
          {ACQUIRED_PHYSIQUES.map((def) => {
            const learned = s.physique.learned.includes(def.id);
            const current = s.physique.acquired?.id === def.id;
            return (
              <div key={def.id} className={`card ${current ? 'active' : ''} ${learned ? '' : 'locked'}`}>
                <div className="spread">
                  <strong>
                    {def.icon} {learned ? def.name : '???'}
                  </strong>
                  {current && <span className="jade text-xs">Forging</span>}
                </div>
                {learned ? (
                  <>
                    <div className="faint text-xs">{def.methodName}</div>
                    <div className="muted text-sm">{def.description}</div>
                    <div className="text-xs">
                      <span className="faint">Great Completion: </span>
                    </div>
                    <ModifierList modifiers={def.fullModifiers} />
                    <div className="faint text-xs">
                      Trials require: {def.stageRealms.map((r) => REALMS[r].name).join(' → ')}
                    </div>
                    {!current && (
                      s.physique.acquired ? (
                        <ConfirmButton
                          className="small"
                          question={`Abandon your current physique to forge the ${def.name}? All its progress is lost.`}
                          confirm="Abandon and forge"
                          onConfirm={() => game.beginForging(def.id)}
                        >
                          Abandon current & begin forging
                        </ConfirmButton>
                      ) : (
                        <button className="small" onClick={() => game.beginForging(def.id)}>
                          Begin forging
                        </button>
                      )
                    )}
                  </>
                ) : (
                  <div className="faint text-xs">An unknown forging method. Seek it in ruins, inheritances and heaven-struck places.</div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}

function ForgingPanel() {
  const game = useGame();
  const s = game.state;
  const a = s.physique.acquired;
  const def = acquiredDef(s);
  if (!a || !def) {
    return (
      <section className="panel col">
        <h3>Acquired Physique</h3>
        <div className="muted">You are not forging a physique. Learn a method, then begin forging.</div>
      </section>
    );
  }

  const target = progressTarget(s);
  const tempering = s.action?.type === 'temper';
  const check = canTemper(game);
  const trial = trialPreview(game);
  const done = a.stage >= 3;

  return (
    <section className="panel col" style={{ borderColor: 'var(--violet)' }}>
      <div className="spread">
        <h3>
          {def.icon} {def.name}
        </h3>
        <span className="violet">{PHYSIQUE_STAGE_NAMES[a.stage]}</span>
      </div>
      <div className="phase-steps">
        {PHYSIQUE_STAGE_NAMES.slice(1).map((name, i) => (
          <span key={name} className={a.stage === i + 1 ? 'active' : ''} style={a.stage > i ? { color: 'var(--gold)', borderColor: 'var(--gold)' } : undefined}>
            {name}
          </span>
        ))}
      </div>

      {a.stage > 0 && (
        <>
          <div className="faint text-xs">Current bonuses ({Math.round(STAGE_BONUS_FRACTION[a.stage] * 100)}%):</div>
          <ModifierList modifiers={def.fullModifiers.map((m) => ({ key: m.key, value: m.value * STAGE_BONUS_FRACTION[a.stage] }))} />
        </>
      )}

      {!done && (
        <>
          <Bar kind="violet" tall value={a.progress} max={target} label={`Tempering ${a.progress.toFixed(1)} / ${target}`} />
          {tempering && s.action?.type === 'temper' && <Bar value={s.action.progressSec} max={TEMPER_SESSION_SEC} />}
          <div className="text-sm">
            <span className="faint">Each {TEMPER_SESSION_SEC}s session consumes: </span>
            {def.materials.map((m) => (
              <ItemQty key={m.itemId} itemId={m.itemId} qty={m.qty} have={s.bank[m.itemId] ?? 0} />
            ))}
          </div>
          <div className="faint text-xs">
            +{progressPerSession(game).toFixed(2)} progress per session (realm and Body path level) · drains {TEMPER_HP_DRAIN_PCT}% vitality · stops below {TEMPER_MIN_HP_PCT}%
          </div>
          <div className="row wrap">
            <button className={tempering ? 'danger' : 'primary'} disabled={!tempering && !check.ok} onClick={() => (tempering ? game.stopAction() : game.temper())}>
              {tempering ? 'Stop tempering' : 'Temper body'}
            </button>
            {!check.ok && !tempering && <span className="warning-text text-sm">{check.reason}</span>}
          </div>

          <div className="card" style={{ background: 'var(--bg-2)' }}>
            <div className="spread">
              <strong>Tempering Trial → {PHYSIQUE_STAGE_NAMES[a.stage + 1]}</strong>
              <span className="gold">{pct(trial.chance)}</span>
            </div>
            <div className="faint text-xs">Requires {REALMS[trial.realmReq].name}. Luck and Dao Heart shift the odds.</div>
            {trial.reason && <div className="warning-text text-sm">{trial.reason}</div>}
            <button className="primary" disabled={!trial.ready} onClick={() => game.attemptTrial()}>
              Face the trial
            </button>
            <div className="faint text-xs">Failure unravels half your progress and inflicts Tempering Backlash for 30 minutes.</div>
          </div>
        </>
      )}
      {done && <div className="gold">Great Completion. Your body has been wholly reforged.</div>}
      <div className="faint text-xs">
        Materials: {def.materials.map((m) => ITEMS[m.itemId].name).join(', ')}
      </div>
    </section>
  );
}

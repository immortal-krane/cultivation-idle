import { TRIAL_BOND_REALMS, TRIAL_CULTIVATION_PCT, TRIAL_IMPRINTS } from '../../data/trials';
import { currentTrial, trialProgress, trialReady } from '../../engine/systems/trials';
import { realmTitle } from '../../data/realms';
import { fmtBar } from '../format';
import { useGame } from '../useGame';

/** The earliest realm trial not yet passed in this life (data/trials.ts). */
export function RealmTrialPanel() {
  const game = useGame();
  const s = game.state;
  const def = currentTrial(s);
  if (!def) return null;
  const tasks = trialProgress(s, def);
  const ready = trialReady(s, def);
  return (
    <section className="panel col">
      <div className="spread wrap">
        <h2 className="h3">{def.name}</h2>
        <span className="faint text-xs">{realmTitle(def.realm)}</span>
      </div>
      <ul className="req-list">
        {tasks.map((t) => (
          <li key={t.label} className={t.met ? 'met' : ''}>
            {t.label}
            {!t.met && t.need > 1 && (
              <span className="faint">
                {' '}
                ({fmtBar(t.have)} / {fmtBar(t.need)})
              </span>
            )}
          </li>
        ))}
      </ul>
      {/* Say plainly that no breakthrough waits on a trial (cultivation.ts never reads trials.done), the Foundations audit, 8 Dec 2026. */}
      <span className="text-xs">
        <span className="jade">Optional.</span>{' '}
        <span className="muted">Your next breakthrough does not wait on it, and it stays open for the rest of this life.</span>
      </span>
      <span className="faint text-xs">
        It gives +{TRIAL_CULTIVATION_PCT}% cultivation for this life and {TRIAL_IMPRINTS} more Dao Imprints when it ends
        {TRIAL_BOND_REALMS.includes(def.realm) ? ', and room for another natal treasure' : ''}.
      </span>
      <button className={ready ? 'primary' : ''} disabled={!ready} onClick={() => game.claimTrial(def.realm)}>
        {ready ? 'Complete the trial' : 'Finish all three tasks first'}
      </button>
    </section>
  );
}

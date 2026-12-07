import { DAO_LAWS, LAW_HOUR, lawLearnCost } from '../../data/daoLaws';
import { insightIsSurplus } from '../../engine/systems/dao';
import { lawCharges, lawDeedPreview, lawLearned, lawState, learnLawBlocker, wornLaw } from '../../engine/systems/daoLaws';
import { ConfirmButton } from '../components';
import { useGame } from '../useGame';

/** Surplus insight in words: the amount, and about how many hours of work it is. */
function sayInsight(n: number): string {
  const hours = n / LAW_HOUR;
  return `${Math.floor(n).toLocaleString()} (about ${hours < 10 ? hours.toFixed(1) : Math.round(hours)} hours of work)`;
}

/**
 * Dao Laws (data/daoLaws.ts): what surplus insight buys once every open Dao is at Unity and your own
 * Dao is full. Shown on the Dao page only from then, or once a Law is learned, so nobody still
 * climbing sees a wall of locked cards.
 */
export function DaoLawsSection() {
  const game = useGame();
  const s = game.state;
  const law = lawState(s);
  const surplus = insightIsSurplus(s);
  if (!surplus && law.learned.length === 0 && law.surplus <= 0) return null;
  const worn = wornLaw(s);
  const deed = lawDeedPreview(s);
  return (
    <section className="mt-4">
      <div className="section-title">Dao Laws</div>
      <p className="muted mb-3">
        {surplus
          ? 'Every Dao open to you stands at Unity and your own Dao is full: what you go on learning gathers here as surplus.'
          : 'A Dao below Unity, or your own Dao, can still learn: new insight goes there first, and only what none can hold gathers here.'}{' '}
        A Law is learned once and kept through every life. You wear one at a time; the worn Law turns surplus into its deed, as often as you
        like.
      </p>
      <div className="kv mb-3">
        <span>Surplus insight</span>
        <strong>{sayInsight(law.surplus)}</strong>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))' }}>
        {DAO_LAWS.map((def) => {
          const learned = lawLearned(s, def.id);
          const blocked = learnLawBlocker(s, def.id);
          const charges = lawCharges(s, def.id);
          return (
            <div key={def.id} className={`card ${learned ? '' : 'locked'}`}>
              <div className="spread wrap">
                <strong>
                  <span aria-hidden="true">{def.icon}</span> {def.name}
                </strong>
                {worn === def.id && <span className="text-sm">Worn</span>}
              </div>
              <div className="text-sm">{def.says}</div>
              <div className="faint text-xs">Each deed: {sayInsight(def.useHours * LAW_HOUR)}</div>
              {learned ? (
                <>
                  {charges > 0 && def.id !== 'space' && <div className="text-xs">{charges} ready{worn === def.id ? '' : ' (works while worn)'}</div>}
                  <button className={`small ${worn === def.id ? 'primary' : ''}`} aria-pressed={worn === def.id} disabled={worn === def.id} onClick={() => game.wearDaoLaw(def.id)}>
                    {worn === def.id ? 'Worn' : 'Wear this Law'}
                  </button>
                </>
              ) : blocked ? (
                <span className="faint text-xs">To learn: {sayInsight(lawLearnCost(def))}. {blocked}</span>
              ) : (
                <ConfirmButton
                  className="primary"
                  question={`Inscribe the ${def.name} for ${sayInsight(lawLearnCost(def))} of surplus insight? It is kept through every life. You will have ${Math.floor(law.surplus - lawLearnCost(def)).toLocaleString()} left.`}
                  confirm="Inscribe it"
                  onConfirm={() => game.learnDaoLaw(def.id)}
                >
                  Inscribe for {Math.round(lawLearnCost(def)).toLocaleString()}
                </ConfirmButton>
              )}
            </div>
          );
        })}
      </div>
      {deed && worn && (
        <div className="card mt-3">
          <div className="text-sm">
            <strong>{DAO_LAWS.find((d) => d.id === worn)!.deed}</strong>: {deed.does}
          </div>
          <div className="faint text-xs">
            Costs {Math.round(deed.cost).toLocaleString()} surplus; {Math.floor(Math.max(0, law.surplus - deed.cost)).toLocaleString()} left after.
          </div>
          {deed.blocker ? (
            <span className="faint text-xs">{deed.blocker}</span>
          ) : (
            <button className="primary small" onClick={() => game.useDaoLaw()}>
              {DAO_LAWS.find((d) => d.id === worn)!.deed}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

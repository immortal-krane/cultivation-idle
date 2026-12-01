import { useState } from 'react';
import { DAOS, type DaoId } from '../data/daos';
import { SKILLS } from '../data/skills';
import type { SkillId } from '../data/types';
import { craftCapBlocker, daosToEnlighten, ENLIGHTEN_CAP_STEP, ENLIGHTEN_DAO_SHARE, heldInsight, qiSpendText } from '../engine/systems/enlightenment';
import { SteadySelect } from './components';
import { duration } from './format';
import { useGame } from './useGame';

/**
 * An enlightenment held (roadmap stage 59, release 3): what brought it, how long before it fades, and
 * the three ways to spend it. Shown on the Overview and the Cultivation page while one is held, and
 * nowhere at all otherwise.
 */
export function EnlightenmentCard() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const held = heldInsight(s, now);
  const daos = daosToEnlighten(s);
  const crafts = (Object.keys(SKILLS) as SkillId[]).filter((k) => !craftCapBlocker(s, k));
  const [dao, setDao] = useState<DaoId | ''>('');
  const [craft, setCraft] = useState<SkillId | ''>('');
  if (!held) return null;
  const qiText = qiSpendText(s);
  const daoPick = dao && daos.includes(dao) ? dao : (daos[0] ?? '');
  const craftPick = craft && crafts.includes(craft) ? craft : (crafts[0] ?? '');
  return (
    <section className="panel col stack-2 enlightenment-card" aria-labelledby="enlightenment-h" style={{ borderColor: 'var(--gold)' }}>
      <div className="spread wrap">
        <h2 id="enlightenment-h" className="gold text-lg" style={{ margin: 0 }}>
          💡 An insight held
        </h2>
        <span className="faint text-sm">Fades in {duration((held.until - now) / 1000)}</span>
      </div>
      <div className="muted text-sm">{held.why}</div>
      <div className="col stack-1">
        <button className="primary" disabled={!qiText} onClick={() => game.spendInsight({ qi: true })}>
          {qiText ? `Into your qi: ${qiText}` : 'Into your qi: nothing left to fill at this peak'}
        </button>
        {daos.length > 0 && (
          <div className="row wrap">
            <SteadySelect aria-label="Dao to spend the insight on" value={daoPick} onChange={(e) => setDao(e.target.value as DaoId)}>
              {daos.map((id) => (
                <option key={id} value={id}>
                  {DAOS[id].name} (level {s.daos[id].level})
                </option>
              ))}
            </SteadySelect>
            <button disabled={!daoPick} onClick={() => daoPick && game.spendInsight({ dao: daoPick })}>
              Into this Dao: {Math.round(ENLIGHTEN_DAO_SHARE * 100)}% of a level
            </button>
          </div>
        )}
        {crafts.length > 0 && (
          <div className="row wrap">
            <SteadySelect aria-label="Craft whose ceiling to raise" value={craftPick} onChange={(e) => setCraft(e.target.value as SkillId)}>
              {crafts.map((k) => (
                <option key={k} value={k}>
                  {SKILLS[k].name}
                </option>
              ))}
            </SteadySelect>
            <button disabled={!craftPick} onClick={() => craftPick && game.spendInsight({ craft: craftPick })}>
              Raise its ceiling {ENLIGHTEN_CAP_STEP} levels, this life
            </button>
          </div>
        )}
      </div>
      <div className="faint text-xs">One insight at a time. It keeps while you are away, and fades at its hour unspent.</div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { playSfx } from '../audio/engine';
import { useSettings } from '../platform/settings';
import { Bar, Modal } from './components';
import { emitFx } from './fx/bus';
import { fmtInt } from './format';
import { useGame } from './useGame';
import './tribulation.css';

const STEP_MS = 700;

/** A jagged bolt from the top of the sky panel to a random point near the bottom. */
function boltPath(seed: number): string {
  let x = 30 + ((seed * 37) % 40);
  let d = `M ${x} 0`;
  for (let y = 12; y <= 100; y += 12) {
    x += (((seed * (y + 7)) % 17) - 8) * 1.2;
    d += ` L ${Math.max(4, Math.min(96, x))} ${y}`;
  }
  return d;
}

export function TribulationModal() {
  const game = useGame();
  const settings = useSettings();
  const r = game.tribulationReport!;
  const steps = r.bolts.length + (r.heartDemon ? 1 : 0) + 1;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown >= steps) return;
    const id = setTimeout(() => setShown((n) => n + 1), STEP_MS);
    return () => clearTimeout(id);
  }, [shown, steps]);

  const bolts = r.bolts.slice(0, shown);
  const hp = bolts.length ? bolts[bolts.length - 1].hpAfter : r.startHp;
  const showDemon = r.heartDemon && shown > r.bolts.length;
  const done = shown >= steps;

  // Each revealed bolt cracks thunder; the verdict rings out at the end.
  useEffect(() => {
    if (shown === 0) return;
    if (shown <= r.bolts.length) {
      playSfx('thunder');
      emitFx({ type: 'flash', tone: 'white' });
    } else if (shown === steps) {
      if (r.success) playSfx('gong');
      else {
        playSfx('danger');
        emitFx({ type: 'flash', tone: 'crimson' });
      }
    }
  }, [shown, steps, r.bolts.length, r.success]);

  const path = useMemo(() => boltPath(bolts.length + 3), [bolts.length]);

  return (
    <Modal title={`Tribulation of ${r.realmName}`} onClose={done ? () => game.dismissTribulation() : undefined}>
      <div key={bolts.length} className={`trib-sky ${bolts.length && !done ? 'flash' : ''} ${done && !r.success ? 'failed' : ''}`}>
        {settings.visualEffects && bolts.length > 0 && !done && (
          <svg className="trib-bolt" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={path} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        <span style={{ position: 'relative' }}>
          ⚡ {bolts.length} / {r.totalBolts}
        </span>
      </div>
      <Bar kind="hp" tall value={hp} max={r.maxHp} label={`${fmtInt(hp)} / ${fmtInt(r.maxHp)}`} />
      {r.companion && (
        <div className="muted text-sm">
          💞 {r.companion.name} stands in the storm beside you, taking {Math.round(r.companion.absorbPct * 100)}% of every bolt.
        </div>
      )}
      <div className="col text-sm" style={{ gap: 4 }}>
        {bolts.map((b) => (
          <div key={b.index} className="spread">
            <span>
              Bolt {b.index + 1}: <span className="danger-text">−{fmtInt(b.damage)}</span>
              {b.talisman && <span className="gold"> (talisman burned)</span>}
              {b.healed > 0 && <span className="jade"> +{fmtInt(b.healed)}</span>}
            </span>
            <span className="faint">{fmtInt(b.hpAfter)} left</span>
          </div>
        ))}
      </div>
      {showDemon && r.heartDemon && (
        <div className={r.heartDemon.passed ? 'jade' : 'danger-text'}>
          👤 Heart Demon, your resolve {r.heartDemon.resolve} against its hunger {r.heartDemon.demon}:{' '}
          {r.heartDemon.passed ? 'it dissolves.' : 'it devours your will.'}
        </div>
      )}
      {done && (
        <div className={`trib-result ${r.success ? 'jade' : 'danger-text'}`}>
          {r.success ? 'You have endured the judgement of heaven.' : 'The heavens have rejected you, for now.'}
        </div>
      )}
      <div className="row">
        {!done && <button onClick={() => setShown(steps)}>Skip</button>}
        {done && (
          <button className="primary" onClick={() => game.dismissTribulation()}>
            Continue
          </button>
        )}
      </div>
    </Modal>
  );
}

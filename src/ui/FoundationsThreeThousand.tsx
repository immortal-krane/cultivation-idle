// The Three Thousand in the order a player meets it (the Foundations audit, 8 Dec 2026). The words
// come from engine/systems/foundationsThreeThousand.ts.
import type { ReactNode } from 'react';
import { firstWorldsIntro, sanctuaryWhen, tendingGate } from '../engine/systems/foundationsThreeThousand';
import { DAOS } from '../data/daos';
import { useGame } from './useGame';

/** Before any world is worked: which of your Daos lit a world, with a way to open each. */
export function FirstWorldsIntro({ onWorld }: { onWorld: (key: string) => void }) {
  const s = useGame().state;
  const intro = firstWorldsIntro(s);
  if (!intro) return null;
  return (
    <section className="panel col mb-4" style={{ gap: 6 }} aria-label="Your first worlds">
      <span className="text-sm">{intro.text}</span>
      <div className="row wrap" style={{ gap: 6 }}>
        {intro.keys.map((id) => (
          <button key={id} type="button" className="small primary" onClick={() => onWorld(id)}>
            Open the {DAOS[id].name}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Tending, its steward and its rule, folded away while this world cannot be tended yet, with when it can. */
export function TendingGate({ worldKey, children }: { worldKey: string; children: ReactNode }) {
  const s = useGame().state;
  const gate = tendingGate(s, worldKey);
  if (gate.open) return <>{children}</>;
  return (
    <details className="section-fold">
      <summary className="text-sm">{gate.text ?? 'Tending, stewards and this world’s own rule'}</summary>
      <div className="col mt-2" style={{ gap: 8 }}>
        {children}
      </div>
    </details>
  );
}

/** What a sanctuary is, on a world not yet grown whole, and the realm its last step needs. */
export function SanctuaryWhen({ worldKey }: { worldKey: string }) {
  const s = useGame().state;
  const text = sanctuaryWhen(s, worldKey);
  return text ? <span className="faint text-xs">{text}</span> : null;
}

import { amount } from '../engine/numText';
import { useState } from 'react';
import { CURSE_CORES, CURSE_HUNT } from '../data/curses';
import { ITEMS } from '../data/items';
import { activeCurse, casterStats, curseCore, faceBlocker, huntProgress, offerBlocker } from '../engine/systems/curse';
import { itemCount } from '../engine/systems/inventory';
import { playerDuelStats } from '../engine/systems/rivals';
import { Bar } from './components';
import { DuelMatchup } from './Power';
import { useGame } from './useGame';

/**
 * A curse from above, and the quest to lift it (systems/curse.ts), at the top of The World page:
 * where it says to look, and where the steps are taken.
 */
export function CursePanel() {
  const game = useGame();
  const s = game.state;
  const [said, setSaid] = useState<string | null>(null);
  const c = activeCurse(s);
  if (!c || !s.curse) return null;
  const step = s.curse.step;
  const core = curseCore(s);
  return (
    <section className="panel col mb-4" aria-label={`Curse: ${c.name}`}>
      <h2 className="h3 danger-text">Curse: {c.name}</h2>
      <span className="text-sm">{c.effect}</span>
      <span className="muted text-sm">Laid by {c.caster}. It will not lift by itself.</span>
      <ol className="col text-sm" style={{ gap: 6, margin: 0, paddingLeft: 18 }}>
        <li className={step > 0 ? 'faint' : ''}>
          Find its signs: the beasts you fell carry its mark.
          {step === 0 && <Bar value={huntProgress(s)} max={CURSE_HUNT} label={`${huntProgress(s)} of ${CURSE_HUNT} beasts`} ariaLabel="Beasts felled for the curse's signs" />}
        </li>
        <li className={step > 1 ? 'faint' : step < 1 ? 'faint' : ''}>
          Draw it out: burn {CURSE_CORES} {ITEMS[core].name}s ({amount(itemCount(s, core))} in your ring), which the beasts of your realm drop.
          {step === 1 && (
            <div>
              <button className="small" disabled={!!offerBlocker(s)} title={offerBlocker(s) ?? undefined} onClick={() => game.offerCurseCores()}>
                Burn the cores
              </button>
            </div>
          )}
        </li>
        <li className={step < 2 ? 'faint' : ''}>
          Face whoever laid it, a little past your own strength. Win, and it lifts.
          {step === 2 && (
            <div className="col" style={{ gap: 4 }}>
              <DuelMatchup me={playerDuelStats(game)} them={casterStats(s)} />
              <button
                className="small"
                disabled={!!faceBlocker(s)}
                title={faceBlocker(s) ?? undefined}
                onClick={() => {
                  const r = game.faceCurseCaster();
                  if (r) setSaid(r.won ? 'The curse lifts.' : 'Thrown back. Mend, and go again tomorrow.');
                }}
              >
                Face them
              </button>
            </div>
          )}
        </li>
      </ol>
      {said && <span aria-live="polite">{said}</span>}
    </section>
  );
}

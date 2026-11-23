import { wholeOrZero } from './numberField';
import { useState } from 'react';
import { fmt } from './format';
import { useStillNeeded } from './stillNeeded';
import { useGame } from './useGame';

/**
 * Take as many as you like in one press (roadmap stage 40, flawzz: "in sect treasure vault if you
 * could choose amounts instead of having to spam it"): a count, a button that names the total, and
 * Most for as many as you can afford. `most` is what the purse allows now; 0 disables it all.
 */
export function QtyBuy({ name, price, unit, most, disabled, onBuy, itemId }: { name: string; price: number; unit: string; most: number; disabled?: boolean; onBuy: (n: number) => void; itemId?: string }) {
  const game = useGame();
  const [want, setWant] = useState(1);
  // What a tracked goal or the plan you left still needs of it (roadmap stage 52).
  const need = useStillNeeded(game.state, itemId ?? '');
  const cap = Math.max(0, Math.floor(most));
  const n = Math.max(1, Math.min(Math.floor(want) || 1, Math.max(1, cap)));
  const off = disabled || cap < 1;
  return (
    <span className="row qty-buy" style={{ gap: 4 }}>
      <input
        type="number"
        className="qty-buy-count"
        min={1}
        max={Math.max(1, cap)}
        value={n}
        aria-label={`How many ${name}`}
        disabled={off}
        onChange={(e) => setWant(wholeOrZero(e.target.value))}
      />
      <button type="button" className="small" disabled={off} aria-label={`Take ${n} ${name} for ${fmt(price * n)} ${unit}`} onClick={() => onBuy(n)}>
        Take {n} · {fmt(price * n)}
      </button>
      <button type="button" className="small" disabled={off || cap <= 1} title={`As many as you can afford: ${cap.toLocaleString()}`} onClick={() => setWant(cap)}>
        Most
      </button>
      {itemId && need && need.n !== n && (
        <button type="button" className="small" disabled={off} title={`${need.n.toLocaleString()} ${need.why}${need.n > cap ? `; you can afford ${cap.toLocaleString()}` : ''}`} onClick={() => setWant(Math.min(need.n, cap))}>
          {need.why.replace(/^for /, 'For ')} ({need.n.toLocaleString()})
        </button>
      )}
    </span>
  );
}

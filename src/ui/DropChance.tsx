import { dropOdds } from '../engine/systems/combat';
import { pct } from './format';
import { useGame } from './useGame';

const odds = (n: number) => (n >= 1 ? 'always' : pct(n, n < 0.05 ? 1 : 0));
const times = (n: number) => `×${n.toFixed(2)}`;

/**
 * A drop's real chance, with the working beside it (roadmap stage 40, Haru: "after adding in the loot
 * chance %, and be able to see the math behind the numbers"): the table's chance, fortune on a rare
 * drop, your loot chance bonus. The same numbers the roll uses (systems/combat.ts, dropOdds).
 */
export function DropChance({ base }: { base: number }) {
  const game = useGame();
  const d = dropOdds(game.state, game.mods(), base);
  const parts = [d.fortune !== 1 && `${times(d.fortune)} fortune`, d.loot !== 1 && `${times(d.loot)} loot chance`].filter(Boolean);
  return (
    <>
      <span className="faint">{odds(d.chance)}</span>
      {parts.length > 0 && (
        <span className="faint">
          {' '}
          ({odds(d.base)} {parts.join(' ')}
          {d.base * d.fortune * d.loot > 1 ? ', capped' : ''})
        </span>
      )}
    </>
  );
}

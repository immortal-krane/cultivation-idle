import { chancePct } from './oddsText';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import { CHALLENGE_REALMS, challengeBlocker, challengeName, challengeOdds, challengeReward, ELITE_GUARD, eliteSource } from '../engine/systems/challenges';
import { elementMultiplier } from '../engine/systems/combat';
import { MANUALS } from '../data/manuals';
import { fmt } from './format';
import { useGame } from './useGame';

// The Proving Grounds (engine/systems/challenges.ts): an optional elite at every realm you have
// reached, for the prepared. Nothing on the road onward asks for one.

export function ProvingGrounds() {
  const game = useGame();
  const s = game.state;
  const mine = MANUALS[s.player.manual]?.element ?? null;
  const realms = Array.from({ length: Math.min(CHALLENGE_REALMS, s.player.realm + 1) }, (_, r) => r).filter((r) => eliteSource(r)).reverse();
  if (!realms.length) return null;
  return (
    <section className="panel col stack-2" aria-labelledby="proving-h">
      <h3 id="proving-h">The Proving Grounds</h3>
      <span className="faint text-xs">
        Each realm&rsquo;s first boss, made elite: two and a half times its vitality, its blows 40% harder, and a guard: each strike deals{' '}
        {Math.round(ELITE_GUARD * 100)}% less damage while the guard holds. Your manual&rsquo;s element overcoming its own breaks the guard. Optional, once a day each. The first
        clear gives a special crafting material for forged traits; after that, cores and stones.
      </span>
      {realms.map((r) => {
        const m = eliteSource(r)!;
        const blocked = challengeBlocker(s, r);
        const odds = challengeOdds(game, r);
        const reward = challengeReward(r);
        const rec = s.challenges?.[r];
        const broken = elementMultiplier(mine, m.element ?? null) > 1;
        const first = !rec?.cleared;
        return (
          <div key={r} className="spread wrap" style={{ gap: 6 }}>
            <span className="col text-sm" style={{ flex: '1 1 260px', gap: 0 }}>
              <span>
                <strong>{challengeName(r)}</strong> <span className="faint text-xs">· {realmTitle(r)}</span>
              </span>
              <span className={broken ? 'jade text-xs' : 'warning-text text-xs'}>
                {broken ? 'Your manual overcomes its element: the guard is broken.' : `Each strike deals ${Math.round(ELITE_GUARD * 100)}% less damage while the guard holds.`}{' '}
                Your odds: {chancePct(odds)}.
              </span>
              <span className="faint text-xs">
                {first ? 'First clear: ' : `Cleared ${rec!.cleared}×. Again: `}
                {(first ? reward.first : reward.again).map((i) => `${i.qty} ${ITEMS[i.itemId]?.name}`).join(', ')}, {fmt(first ? reward.stones : reward.stones / 4)} stones
              </span>
            </span>
            <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.faceChallenge(r)}>
              {blocked && /today/.test(blocked) ? 'Tomorrow' : 'Face it'}
            </button>
          </div>
        );
      })}
    </section>
  );
}

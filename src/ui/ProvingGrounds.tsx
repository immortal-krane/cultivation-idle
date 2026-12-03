import { chancePct } from './oddsText';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import { CHALLENGE_REALMS, challengeBlocker, challengeName, challengeOdds, challengeReward, ELITE_GUARD, eliteSource, readyChallenges } from '../engine/systems/challenges';
import { elementMultiplier } from '../engine/systems/combat';
import { MANUALS } from '../data/manuals';
import { fmt } from './format';
import { useState } from 'react';
import { useGame } from './useGame';

// The Proving Grounds (engine/systems/challenges.ts): an optional elite at every realm you have
// reached, for the prepared. Nothing on the road onward asks for one. A fold, closed on arrival, with
// one press for every elite still open today (Agralian: half a page to scroll past, and a press each).

export function ProvingGrounds() {
  const game = useGame();
  const s = game.state;
  const mine = MANUALS[s.player.manual]?.element ?? null;
  const realms = Array.from({ length: Math.min(CHALLENGE_REALMS, s.player.realm + 1) }, (_, r) => r).filter((r) => eliteSource(r)).reverse();
  const [said, setSaid] = useState<string | null>(null);
  if (!realms.length) return null;
  const ready = readyChallenges(s).length;
  const faceAll = () => {
    const r = game.faceAllChallenges();
    setSaid(`Faced ${r.faced}: ${r.won} overcome${r.faced > r.won ? `, ${r.faced - r.won} held` : ''}. The Chronicle has each fight.`);
  };
  return (
    <details className="panel venue mb-3 proving-grounds">
      <summary>
        <span className="venue-title" id="proving-h">The Proving Grounds</span>
        <span className={`text-xs ${ready ? 'jade' : 'faint'}`}>{ready ? `${ready} ready today` : 'All faced today'}</span>
      </summary>
      <div className="col stack-2">
      <span className="faint text-xs">
        Each realm&rsquo;s first boss, made elite: two and a half times its vitality, its blows 40% harder, and a guard: each strike deals{' '}
        {Math.round(ELITE_GUARD * 100)}% less damage while the guard holds. Your manual&rsquo;s element overcoming its own breaks the guard. Optional, once a day each. The first
        clear gives a special crafting material for forged traits; after that, cores and stones.
      </span>
      <div className="row wrap" style={{ gap: 8 }}>
        <button className="primary small" disabled={ready === 0} onClick={faceAll}>
          {ready > 1 ? `Face all ${ready}` : ready === 1 ? 'Face the one waiting' : 'All faced today'}
        </button>
        <span className="muted text-xs" role="status">{said}</span>
      </div>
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
      </div>
    </details>
  );
}

import { MONSTERS } from '../data/combat';
import { INVASION_KINDS, invasionPurse } from '../data/invasions';
import { SETTLEMENT_BY_ID } from '../data/settlements';
import { invasionBlocker } from '../engine/systems/invasion';
import { regionName } from '../engine/systems/place';
import { duelPower, powerAgainst } from '../engine/systems/power';
import { monsterDuelStats } from '../engine/systems/quickFight';
import { playerDuelStats } from '../engine/systems/rivals';
import { duration, fmt } from './format';
import { PowerTag } from './Power';
import { useGame } from './useGame';
import './pages/overview.css';

/**
 * A town besieged (systems/invasion.ts), on the Combat page above the hunting grounds: who is at the
 * gate, how long the town has, what holding it pays, and the button to go out and meet them. The
 * leader's power against yours is the number that decides whether to try.
 */
export function InvasionPanel() {
  const game = useGame();
  const s = game.state;
  const a = s.invasion.active;
  if (!a) return null;
  const kind = INVASION_KINDS[a.kind];
  const town = SETTLEMENT_BY_ID[a.townId];
  const left = Math.max(0, (a.endsAt - Date.now()) / 1000);
  const fighting = s.action?.type === 'invasion';
  const blocked = invasionBlocker(game);
  const leader = MONSTERS[a.force[a.force.length - 1]];
  const me = playerDuelStats(game);
  const myPower = duelPower(me).power;
  return (
    <section className="panel col mb-4 invasion-panel" style={{ gap: 8 }}>
      <div className="spread wrap">
        <h2 className="h3">
          {kind.icon} {kind.name} at {town?.name}
        </h2>
        <span className="warning-text text-sm">{duration(left)} before it falls</span>
      </div>
      <span className="muted text-sm">
        {a.force.length - 1} of the creatures of {regionName(a.regionId)}, one after another with no rest between, and then {leader?.name ?? 'their leader'}. Hold the
        gate and the town pays 💠 {fmt(invasionPurse(a.force))} and the leader’s spoils; leave it and the town falls, its stalls and its hall shut until it is retaken.
      </span>
      {leader && (
        <div className="spread text-sm">
          <span className="faint">{leader.name}’s power against you</span>
          <PowerTag power={powerAgainst(me, monsterDuelStats(leader), true).theirs} mine={myPower} />
        </div>
      )}
      {/* The whole line before you go out (roadmap stage 38): the leader alone understated a gate
          where every wave's damage stays with you for the next. */}
      <details className="invasion-line">
        <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
          The whole line: {a.force.length} waves
        </summary>
        <ol className="invasion-waves">
          {a.force.map((id, i) => {
            const m = MONSTERS[id];
            if (!m) return null;
            const now = fighting && s.action?.type === 'invasion' && s.action.index === i;
            const done = fighting && s.action?.type === 'invasion' && s.action.index > i;
            return (
              <li key={i} className={`spread text-sm${done ? ' faint' : ''}`}>
                <span>
                  {i + 1}. {m.name}
                  {i === a.force.length - 1 && ' (the leader)'}
                  {now && <span className="jade"> · fighting now</span>}
                  {done && ' · beaten'}
                </span>
                <PowerTag power={powerAgainst(me, monsterDuelStats(m), true).theirs} mine={myPower} />
              </li>
            );
          })}
        </ol>
        <span className="faint text-xs">
          No rest between waves: the vitality one takes stays gone for the next, so your healing pills and auto-heal carry you through. Fall, and you
          come back to recover; the town still holds, and you may go out again, from the first wave, while there is time.
        </span>
      </details>
      <div className="row wrap">
        {fighting ? (
          <span className="jade text-sm">
            At the gate: {s.action?.type === 'invasion' ? s.action.index + 1 : 0} of {a.force.length}
          </span>
        ) : (
          <button className="small primary" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.defendTown()}>
            Go out to meet them
          </button>
        )}
        {blocked && !fighting && <span className="faint text-xs">{blocked}</span>}
      </div>
    </section>
  );
}

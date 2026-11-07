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
        <h3>
          {kind.icon} {kind.name} at {town?.name}
        </h3>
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

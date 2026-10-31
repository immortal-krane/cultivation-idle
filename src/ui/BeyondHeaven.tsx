import { ITEMS } from '../data/items';
import { RACES, raceOf } from '../data/races';
import { realmTitle } from '../data/realms';
import { PHYSIQUES, ROOT_GRADES } from '../data/roots';
import {
  AGELESS_REALM,
  DEFY_ANGER,
  DEFY_CUT,
  DEFY_REALM,
  FATE_COST,
  FATE_REALM,
  fateBlocker,
  quickenBlocker,
  QUICKENINGS,
  ROOT_REWRITTEN,
  rootRewriteBlocker,
  type Quickening,
} from '../engine/systems/beyond';
import { itemCount } from '../engine/systems/inventory';
import { pct } from './format';
import { useGame } from './useGame';

/**
 * What the realms that defy heaven have of their own (systems/beyond.ts), on the Cultivation page:
 * striking back at the tribulation from Heavenly Transcendent, rewriting fate from Fate Severing,
 * and stepping outside time from Eternal Sovereign. Each shows from its own realm.
 */
export function BeyondHeaven() {
  const game = useGame();
  const realm = game.state.player.realm;
  if (realm < DEFY_REALM) return null;
  return (
    <>
      <Defy />
      {realm >= FATE_REALM && <RewriteFate />}
      {realm >= AGELESS_REALM && <OutsideTime />}
    </>
  );
}

function Defy() {
  const game = useGame();
  const on = game.state.beyond.defy;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>Defying heaven</h3>
      <span className="text-sm">
        A {realmTitle(DEFY_REALM)} can strike back at the tribulation instead of only enduring it. Heaven takes offence and opens{' '}
        {pct(DEFY_ANGER - 1)} harder, but every bolt you stand through is answered, and each one after it comes {pct(DEFY_CUT)} weaker. Stand
        to the end, and heaven leaves a {ITEMS.heaven_defying_fruit.name} behind.
      </span>
      <label className="row text-sm" style={{ gap: 8, alignItems: 'center' }}>
        <input type="checkbox" checked={on} onChange={(e) => game.setDefyHeaven(e.target.checked)} />
        Strike back at my next tribulation
      </label>
      <span className="muted text-xs">The chances on the breakthrough panel count it either way.</span>
    </section>
  );
}

function RewriteFate() {
  const game = useGame();
  const s = game.state;
  const blocked = fateBlocker(s);
  const done = s.beyond.fateRewritten;
  const root = s.player.root;
  const rootTo = ROOT_REWRITTEN[root.grade];
  const rootBlocked = blocked ?? rootRewriteBlocker(s);
  const thread = ITEMS.severed_thread.name;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>Rewriting fate</h3>
      <span className="text-sm">
        Your thread is cut, and once in a life you can tie one thing you were born with differently: your race, your root (a grade better,
        letting its weakest element go), or your physique. It costs {FATE_COST} {thread}s; you have {itemCount(s, 'severed_thread')}.
      </span>
      {done ? (
        <span className="jade text-sm">This life&rsquo;s {done} has been rewritten.</span>
      ) : (
        <>
          <details>
            <summary className="text-sm">Race: {raceOf(s).name}</summary>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {RACES.filter((r) => r.id !== raceOf(s).id).map((r) => (
                <button key={r.id} className="small" disabled={!!blocked} title={blocked ?? r.strength} onClick={() => game.rewriteFateRace(r.id)}>
                  {r.icon} {r.name}
                </button>
              ))}
            </div>
          </details>
          <details>
            <summary className="text-sm">Root: {ROOT_GRADES[root.grade].name}</summary>
            <div style={{ marginTop: 6 }}>
              <button className="small" disabled={!!rootBlocked} title={rootBlocked ?? undefined} onClick={() => game.rewriteFateRoot()}>
                {rootTo ? `Rewrite it as a ${ROOT_GRADES[rootTo].name}` : 'No higher root'}
              </button>
            </div>
          </details>
          <details>
            <summary className="text-sm">Physique: {PHYSIQUES.find((p) => p.id === s.player.physique)?.name ?? 'none'}</summary>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {PHYSIQUES.filter((p) => p.id !== s.player.physique).map((p) => (
                <button key={p.id} className="small" disabled={!!blocked} title={blocked ?? p.description} onClick={() => game.rewriteFatePhysique(p.id)}>
                  {p.name}
                </button>
              ))}
            </div>
          </details>
          {blocked && <span className="muted text-sm">{blocked}</span>}
        </>
      )}
    </section>
  );
}

function OutsideTime() {
  const game = useGame();
  const blocked = quickenBlocker(game.state, Date.now());
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>Outside time</h3>
      <span className="text-sm">
        An {realmTitle(AGELESS_REALM)} no longer ages. Once a day you can step outside time, and one part of your life runs at twice the pace for
        two hours while the rest waits.
      </span>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {(Object.keys(QUICKENINGS) as Quickening[]).map((k) => (
          <button key={k} className="small" disabled={!!blocked} title={blocked ?? QUICKENINGS[k].says} onClick={() => game.stepOutsideTime(k)}>
            {QUICKENINGS[k].name}
          </button>
        ))}
      </div>
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

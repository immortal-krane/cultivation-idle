import { BODY_METHOD_BY } from '../../data/bodyMethods';
import { MANUALS } from '../../data/manuals';
import {
  ANSWERS,
  DEMON_TELL,
  FRAME_BLOW_SHARE,
  FRAME_BLOWS,
  FRAME_EASED,
  LANTERN_EASED,
  LANTERN_WRONG,
  RECAST_EASED,
  RECASTS_PER_TRIAL,
  ROUTES,
  type RouteDef,
} from '../../data/routes';
import { SOUL_METHOD_BY } from '../../data/soul';
import { purityCap } from '../../engine/systems/circulation';
import {
  commitBlocker,
  frameEased,
  lanternChance,
  nextClue,
  recastChance,
  recastCost,
  roadReady,
  roomDemon,
  routeFound,
  routeRun,
  stepBlocker,
  turnsCast,
  easedBy,
} from '../../engine/systems/routes';
import { methodName } from '../../engine/systems/soul';
import { ConfirmButton } from '../components';
import { fmt, pct } from '../format';
import { useGame } from '../useGame';

const ROAD_NAME = { qi: 'Qi road', body: 'Body road', soul: 'Soul road' } as const;

/** What eases a route's trials, by name. */
function easesName(def: RouteDef): string {
  if (def.eases === 'guard') return 'any guard body method';
  const names = def.eases.map((id) => MANUALS[id]?.name ?? SOUL_METHOD_BY[id]?.own?.name ?? BODY_METHOD_BY[id]?.own?.name ?? id);
  return names.join(' or ');
}

/**
 * Routes (roadmap stage 64, engine/systems/routes.ts), on the Legacy page where they are kept: the
 * clue each unfound one is at, everything a route asks and gives before it is taken up, and its trials
 * once it is. Shown once any road has come far enough for a route, or one is found.
 */
export function RoutesPanel() {
  const s = useGame().state;
  if (!ROUTES.some((d) => roadReady(s, d) || routeFound(s, d.id) || (s.legacy.routes?.clues[d.id]?.step ?? 0) > 0)) return null;
  return (
    <section className="panel col mt-4" aria-labelledby="routes-title">
      <h2 className="h3" id="routes-title">Routes</h2>
      <span className="muted text-sm">
        One route for each road, found once through three clues and kept for every life. Taken up, it holds its road&rsquo;s next breakthrough until its
        three trials are done or you set it aside. One route a road a life.
      </span>
      {ROUTES.map((def) => (
        <RouteCard key={def.id} def={def} />
      ))}
    </section>
  );
}

function RouteCard({ def }: { def: RouteDef }) {
  const game = useGame();
  const s = game.state;
  const run = routeRun(s, def.id);
  const found = routeFound(s, def.id);
  const clue = nextClue(s, def);
  const before = s.legacy.routes?.done[def.id];
  const status = run?.status === 'done' ? 'Finished in this life' : run?.status === 'active' ? 'Under way' : run?.status === 'suspended' ? 'Set aside' : found ? 'Found' : 'Not found';
  return (
    <div className="card col" style={{ gap: 6 }}>
      <div className="spread wrap">
        <strong>{def.name}</strong>
        <span className="text-sm">
          <span className="faint">{ROAD_NAME[def.road]} · </span>
          <span className={run?.status === 'done' ? 'jade' : run ? 'gold' : ''}>{status}</span>
        </span>
      </div>
      <span className="muted text-sm">{def.fantasy}</span>
      {clue && (
        <span className="text-sm">
          Clue {clue.step + 1} of 3: {clue.text}
          {clue.waiting && <span className="faint"> Its clues count from {def.opens}.</span>}
        </span>
      )}
      {found && !run && <RouteTerms def={def} />}
      {run && run.status !== 'done' && <RouteTrials def={def} />}
      {run?.status === 'done' && (
        <div className="col text-sm" style={{ gap: 2 }}>
          <span>{def.lifeReward}</span>
          <span>
            <span className="gold">{def.art.name}:</span> {def.art.text} It fires by itself, on any path.
          </span>
        </div>
      )}
      {before !== undefined && before < s.legacy.lives && <span className="faint text-xs">Finished in an earlier life: {def.rebirth}</span>}
    </div>
  );
}

/** Everything a route asks and gives, said before it is taken up. */
function RouteTerms({ def }: { def: RouteDef }) {
  const game = useGame();
  const s = game.state;
  const blocked = commitBlocker(s, def.id);
  return (
    <div className="col text-sm" style={{ gap: 4 }}>
      <div className="kv">
        <span>Taken up from</span>
        <span>{def.opens}</span>
        <span>Trials</span>
        <span>{def.trials.join(', ')}</span>
        <span>A failure costs</span>
        <span>{def.failure}</span>
        <span>Finished, this life</span>
        <span>{def.lifeReward}</span>
        <span>Signature art</span>
        <span>
          {def.art.name}: {def.art.text}
        </span>
        <span>Every later life</span>
        <span>{def.rebirth}</span>
        <span>Eased by</span>
        <span>{easesName(def)}, never needed</span>
      </div>
      {/* Three things are called a route; say which this is where it is chosen (the Foundations audit, 8 Dec 2026). */}
      <span className="muted text-xs">
        A cultivation route: a way through the {ROAD_NAME[def.road]}&rsquo;s trials. Not the qi circulation route, and not a road on the World map.
      </span>
      <span className="faint text-xs">While it is under way the road&rsquo;s next breakthrough waits. You can set it aside at any time, keeping every trial passed.</span>
      {blocked ? (
        <span className="muted">{blocked}</span>
      ) : (
        <ConfirmButton
          className="primary"
          question={`Take up ${def.name}? The ${ROAD_NAME[def.road]}'s next breakthrough waits until it is done or set aside.`}
          confirm="Take it up"
          onConfirm={() => game.commitRoute(def.id)}
        >
          Take it up
        </ConfirmButton>
      )}
    </div>
  );
}

/** The trial under way, what the next step costs and its odds, and the suspend or resume control. */
function RouteTrials({ def }: { def: RouteDef }) {
  const game = useGame();
  const s = game.state;
  const run = routeRun(s, def.id)!;
  const blocked = stepBlocker(game, def.id);
  const trialName = def.trials[run.trial];
  return (
    <div className="col text-sm" style={{ gap: 6 }}>
      <span>
        Trial {run.trial + 1} of 3: <strong>{trialName}</strong>
        {def.id === 'nineTurnCore' && ` · turn ${run.step + 1} of ${RECASTS_PER_TRIAL}`}
      </span>
      {run.status === 'suspended' ? (
        <button className="primary" onClick={() => game.resumeRoute(def.id)} style={{ alignSelf: 'flex-start' }}>
          Resume
        </button>
      ) : (
        <>
          {def.id === 'nineTurnCore' && (
            <>
              <span className="muted">
                Qi purity {Math.round(s.circulation.purity)} of a cap of {Math.round(purityCap(game))} ({turnsCast(s)} {turnsCast(s) === 1 ? 'turn' : 'turns'} cast). The cap rises as each turn is
                cast; purity fills toward it through circulation, as it always has.
              </span>
              <span>
                A recasting spends {fmt(recastCost(s))} qi of the {fmt(Math.floor(s.player.cultivation))} cultivated in this stage, and holds {pct(recastChance(s))} of the time.
                {easedBy(def, s.player.manual) ? ` ${MANUALS[s.player.manual]?.name ?? 'Your manual'} steadies it (+${pct(RECAST_EASED)}).` : ''}
              </span>
              <button className="primary" disabled={!!blocked} onClick={() => game.recastCore()} style={{ alignSelf: 'flex-start' }}>
                Recast the core
              </button>
            </>
          )}
          {def.id === 'unbrokenFrame' && (
            <>
              <span>
                A road boss lands {FRAME_BLOWS[run.trial]} blows, each about {pct(FRAME_BLOW_SHARE[run.trial])} of your vitality (from half that to half as much
                again). You do not strike back or heal; stand through the last of them.
                {frameEased(s) ? ` Your guard method softens each blow by ${pct(FRAME_EASED)}.` : ''}
              </span>
              <button className="primary" disabled={!!blocked} onClick={() => game.standFrame()} style={{ alignSelf: 'flex-start' }}>
                Stand the blows
              </button>
            </>
          )}
          {def.id === 'dreamingLantern' && <LanternRoom />}
          {blocked && <span className="faint">{blocked}</span>}
          <button className="small" onClick={() => game.suspendRoute(def.id)} style={{ alignSelf: 'flex-start' }}>
            Set aside
          </button>
        </>
      )}
    </div>
  );
}

/** The Lantern's room: the tell, then the three answers. */
function LanternRoom() {
  const game = useGame();
  const s = game.state;
  const trick = roomDemon(s);
  if (!trick) return null;
  const blocked = stepBlocker(game, 'dreamingLantern');
  const right = Math.max(...ANSWERS.map((a) => lanternChance(s, a.id)));
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="muted">{DEMON_TELL[trick]}</span>
      <span className="faint text-xs">
        The answer that fits its trick holds {pct(right)} of the time; any other, {pct(LANTERN_WRONG)}.
        {easedBy(ROUTES.find((d) => d.id === 'dreamingLantern')!, s.soul.method) ? ` ${methodName(s.soul.method!)} steadies you (+${pct(LANTERN_EASED)}).` : ''}
      </span>
      <div className="row wrap" style={{ gap: 6 }}>
        {ANSWERS.map((a) => (
          <button key={a.id} disabled={!!blocked} title={a.text} onClick={() => game.descendLantern(a.id)}>
            {a.label}
          </button>
        ))}
      </div>
      <span className="faint text-xs">{ANSWERS.map((a) => `${a.label}: ${a.text}`).join(' ')}</span>
    </div>
  );
}

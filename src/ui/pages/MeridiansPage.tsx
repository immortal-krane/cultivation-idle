import { chancePct } from '../oddsText';
import { Fragment, useState } from 'react';
import { Term } from '../Term';
import { ACUPOINT_COST_ESCALATION, ACUPOINTS, ASSAULT_DIVERT, BREACH_MAX_CHANCE, HEAVENLY_GATES, IMMORTAL_GATES, MAJOR_ACUPOINTS, MINOR_BENEFITS, REFINE_MAX, REFINE_REALMS, ROUTES } from '../../data/cycles';
import { ITEMS } from '../../data/items';
import { ROOT_GRADES } from '../../data/roots';
import { bornGenius, currentBody } from '../../engine/systems/ascent';
import { acupointCost, availableRoutes, firstBlockedIndex, lapSeconds, qiPerLap, routeDef } from '../../engine/systems/circulation';
import { realmTitle } from '../../data/realms';
import { assaultSwitchLoss, BREACH_PER_TRY, BREACH_TRY_CAP, breachChance, breachPills, breachReady, holdsBreachPill, gateCost, gateRequirements, isGateOpen, keptPressure, refineBlocker, refineCost, refinedRank, talentMultiplier } from '../../engine/systems/gates';
import { BodyMap } from '../BodyMap';
import { Bar, ConfirmButton, ModifierList, PageHeader } from '../components';
import { describeModifier, duration, fmt, pct } from '../format';
import { useGame } from '../useGame';
import './cultivation.css';
import { PageGlyph } from '../art/Art';

const MINOR_POINTS = Object.keys(MINOR_BENEFITS);

/** Whether the opened-acupoints fold is left open, kept in this browser (a per-device choice, not the save). */
const OPENED_FOLD_KEY = 'ascendant-dao:meridians-opened-fold';
function rememberedOpen(): boolean {
  try {
    return localStorage.getItem(OPENED_FOLD_KEY) === '1';
  } catch {
    return false;
  }
}
function rememberOpen(open: boolean) {
  try {
    if (open) localStorage.setItem(OPENED_FOLD_KEY, '1');
    else localStorage.removeItem(OPENED_FOLD_KEY);
  } catch {
    // Private windows refuse storage; the fold just is not remembered.
  }
}

export function MeridiansPage() {
  const game = useGame();
  const s = game.state;
  const opened = MINOR_POINTS.filter((p) => s.circulation.opened.includes(p)).length;
  const talent = talentMultiplier(s);
  const body = currentBody(s);
  // The gate to work on next, first on the page (the UI review, 2026-12-09): the one under assault,
  // else the first still sealed. Opened gates fold away under their list, as the acupoints do.
  const gates = s.player.realm >= 4 ? [...HEAVENLY_GATES, ...IMMORTAL_GATES] : HEAVENLY_GATES;
  const nextGate = s.gates.assault?.target ?? gates.find((g) => !s.gates.opened.includes(g.id))?.id ?? null;
  const gateList = (list: typeof HEAVENLY_GATES) => {
    const done = list.filter((g) => s.gates.opened.includes(g.id));
    return (
      <>
        {list
          .filter((g) => !s.gates.opened.includes(g.id) && g.id !== nextGate)
          .map((gate) => (
            <GateCard key={gate.id} gateId={gate.id} />
          ))}
        {done.length > 0 && (
          <details>
            <summary className="text-sm" style={{ cursor: 'pointer' }}>
              {done.length} opened
            </summary>
            <div className="col" style={{ gap: 8, marginTop: 8 }}>
              {done.map((gate) => (
                <GateCard key={gate.id} gateId={gate.id} />
              ))}
            </div>
          </details>
        )}
      </>
    );
  };

  const acupointCard = (id: string) => {
    const point = ACUPOINTS[id];
    const isOpen = s.circulation.opened.includes(id);
    const progress = s.circulation.openingProgress[id] ?? 0;
    const cost = acupointCost(s, id);
    return (
      <div key={id} className={`card ${isOpen ? '' : 'locked'}`} style={{ padding: 8, gap: 4 }} title={point.meaning}>
        <div className="spread">
          <strong className="text-sm">{point.name}</strong>
          <span className={`${isOpen ? 'jade' : 'faint'} text-xs`}>{isOpen ? 'Open' : 'Sealed'}</span>
        </div>
        <span className="jade text-xs detail-2">
          {MINOR_BENEFITS[id].map((m) => describeModifier(m.key, m.value * (1 + refinedRank(s, id)))).join(', ')}
        </span>
        {!isOpen && <Bar value={progress} max={cost} label={`${fmt(progress)} / ${fmt(cost)}`} />}
        {!isOpen && <RouteTo pointId={id} />}
        {isOpen && s.player.realm >= REFINE_REALMS[0] && <Refine pointId={id} />}
      </div>
    );
  };

  return (
    <div>
      <PageHeader icon={<PageGlyph name="meridians" size={32} />} title="Meridians & Heavenly Gates" subtitle="Minor acupoints open as you circulate, and refine further in the later realms. Heavenly Gates must be breached, and talent weighs heavily on the odds." />

      {nextGate && (
        <section className="panel col mb-4" aria-labelledby="next-gate">
          <h2 className="h3" id="next-gate">{s.gates.assault ? 'The gate under assault' : 'Your next gate'}</h2>
          <GateCard gateId={nextGate} />
        </section>
      )}

      <div className="two-col">
        <div className="col stack-4">
          <section className="panel circulation-panel">
            <div className="circulation-grid">
              <BodyMap seated />
              <div className="col text-sm">
                <span><span className="jade">●</span> Open minor acupoint</span>
                <span><span className="danger-text">●</span> Seal being hammered open</span>
                <span className="faint">● Sealed minor acupoint</span>
                <span><span className="gold">◆</span> Heavenly Gate (filled when open)</span>
                {opened < MINOR_POINTS.length && <div className="faint">Minor acupoints open on the route you circulate. Change route on the Cultivation page to reach new ones.</div>}
              </div>
            </div>
          </section>

          <section className="panel col">
            <div className="spread">
              <h2 className="h3">Minor Acupoints</h2>
              <span className="muted">{opened} / {MINOR_POINTS.length} open</span>
            </div>
            <NextOnRoute />
            {opened < MINOR_POINTS.length && (
              <div className="faint text-sm">
                Each opened minor acupoint adds {Math.round(ACUPOINT_COST_ESCALATION * 100)}% of the base qi cost to the next.
              </div>
            )}
            {/* Blackshard, 2026-11-27: collecting the cheap ranks meant pressing each acupoint in turn. */}
            {s.player.realm >= REFINE_REALMS[0] && (
              <label className="row text-sm" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={!!s.gates.refineLowest} onChange={(e) => game.setRefineLowest(e.target.checked)} />
                Refine the least refined acupoint first, moving on after each rank
              </label>
            )}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))' }}>
              {MINOR_POINTS.filter((id) => !s.circulation.opened.includes(id)).map((id) => acupointCard(id))}
            </div>
            {/* A phone: the finished ones folded away, so the unfinished are what you see. */}
            {opened > 0 && (
              <details open={rememberedOpen()} onToggle={(e) => rememberOpen(e.currentTarget.open)}>
                <summary className="text-sm" style={{ cursor: 'pointer' }}>
                  {opened} opened
                </summary>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))', marginTop: 8 }}>
                  {MINOR_POINTS.filter((id) => s.circulation.opened.includes(id)).map((id) => acupointCard(id))}
                </div>
              </details>
            )}
          </section>
        </div>

        <div className="col stack-4">
          <section className="panel col detail-2">
            <h2 className="h3">Talent</h2>
            <div className="kv">
              <span>Spirit root</span>
              <span>{ROOT_GRADES[s.player.root.grade].name}</span>
              <span>Physique</span>
              <span>
                {body.name}
                {bornGenius(s) ? ' · of heaven' : ''}
              </span>
              <span>Breach talent</span>
              <span className={talent >= 1.5 ? 'gold' : talent < 0.7 ? 'danger-text' : ''}>×{talent.toFixed(2)}</span>
              <span><Term k="qiPurity" /></span>
              <span>{s.circulation.purity.toFixed(1)}</span>
            </div>
            <div className="faint text-xs detail-2">Talent multiplies every breach attempt. Purity, luck and Meridian Breaking Pills help anyone.</div>
          </section>

          <section className="panel col">
            <div className="spread">
              <h2 className="h3">The Eight Heavenly Gates</h2>
              <span className="gold" style={{ whiteSpace: 'nowrap' }}>
                {HEAVENLY_GATES.filter((g) => s.gates.opened.includes(g.id)).length} / {HEAVENLY_GATES.length}
              </span>
            </div>
            {gateList(HEAVENLY_GATES)}
          </section>

          {/* Past the eight: shown from Nascent Soul, when the last of them is in reach, and not before. */}
          {s.player.realm >= 4 ? (
            <section className="panel col">
              <div className="spread">
                <h2 className="h3">The Immortal Gates</h2>
                <span className="gold">
                  {IMMORTAL_GATES.filter((g) => s.gates.opened.includes(g.id)).length} / {IMMORTAL_GATES.length}
                </span>
              </div>
              <div className="faint text-sm">Past the Primordial Dantian Gate, eight more, each behind the one before, to Dao Ancestor.</div>
              {gateList(IMMORTAL_GATES)}
            </section>
          ) : (
            <div className="faint text-xs">More gates wait past the eight, for those who open them all.</div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Which route reaches a sealed acupoint: it opens only on a route you circulate that passes through
 * it, and the page used to say only "change route", not to which. On your route: said so. On another
 * you have: a button to circulate it. On none you have yet: the first that will, and when.
 */
function RouteTo({ pointId }: { pointId: string }) {
  const game = useGame();
  const s = game.state;
  if (routeDef(s.circulation.route).points.includes(pointId)) return <span className="jade text-xs">On the route you circulate</span>;
  const have = availableRoutes(s).find((r) => r.points.includes(pointId));
  if (have) {
    return (
      <button className="small" onClick={() => game.setRoute(have.id)} title={`Open it by circulating the ${have.name}`}>
        Circulate {have.name}
      </button>
    );
  }
  const later = ROUTES.filter((r) => r.points.includes(pointId)).sort((a, b) => a.realmReq - b.realmReq)[0];
  return later ? <span className="faint text-xs">On the {later.name}, from {realmTitle(later.realmReq)}</span> : null;
}

function GateCard({ gateId }: { gateId: string }) {
  const game = useGame();
  const s = game.state;
  const gate = MAJOR_ACUPOINTS.find((m) => m.id === gateId)!;
  const [pills, setPills] = useState<string[]>([]);
  const open = isGateOpen(s, gate.id);
  const reqs = gateRequirements(s, gate);
  const unlocked = reqs.every((r) => r.met);
  const assault = s.gates.assault?.target === gate.id ? s.gates.assault : null;
  const switchLoss = assaultSwitchLoss(s, gate.id);
  const cost = gateCost(gate);
  // Looked for through the whole ring, so only for the one gate that lists them: eight gates looking ten
  // times a second was most of this page's work on a full save (2026-12-22).
  const available = assault ? breachPills(s) : [];
  const chosen = pills.filter((p) => holdsBreachPill(s, p));
  const preview = breachChance(game, gate, chosen);
  const bare = chosen.length ? breachChance(game, gate, []).raw : preview.raw;
  // Pressure a second of meditation builds: the gate's share of each lap's qi.
  const perSec = (qiPerLap(game) * ASSAULT_DIVERT) / lapSeconds(s);

  return (
    <div className={`card ${open ? 'active' : ''} ${!open && !unlocked ? 'locked' : ''}`}>
      <div className="spread">
        <strong className={open ? 'gold' : ''}>◆ {gate.name}</strong>
        <span className={`${open ? 'gold' : 'faint'} text-xs`}>{open ? 'OPEN' : assault ? 'Under assault' : unlocked ? 'Sealed' : 'Locked'}</span>
      </div>
      <div className="faint text-xs detail-2">{gate.meaning}</div>
      <ModifierList modifiers={gate.modifiers} layered={!!gate.layer} />
      {!open && (
        <ul className="req-list">
          {reqs.map((r) => (
            <li key={r.label} className={r.met ? 'met' : ''}>
              {r.label}
            </li>
          ))}
        </ul>
      )}
      {!open && unlocked && !assault && (
        <div className="row wrap">
          {switchLoss ? (
            <ConfirmButton
              className="small primary"
              question={`Begin the assault on ${gate.name}? ${switchLoss.gate} loses its ${fmt(switchLoss.pressure)} pressure.`}
              confirm="Begin assault"
              onConfirm={() => game.startAssault(gate.id)}
            >
              Begin assault
            </ConfirmButton>
          ) : (
            <button className="small primary" onClick={() => game.startAssault(gate.id)}>
              Begin assault
            </button>
          )}
          {/* At every detail level: a cost, deadline or result is never hidden (the Foundations audit, 8 Dec 2026). */}
          <span className="faint text-xs">Pressure needed: {fmt(cost)} qi · breach chance now {chancePct(preview.chance)}</span>
        </div>
      )}
      {assault && (
        <div className="col" style={{ gap: 6 }}>
          <Bar kind="gold" value={assault.pressure} max={cost} label={`Pressure ${fmt(assault.pressure)} / ${fmt(cost)}`} />
          {assault.pressure < cost && (
            <div className="faint text-xs detail-2">
              Meditate to build pressure: {Math.round(ASSAULT_DIVERT * 100)}% of every lap’s qi flows into the gate
              {perSec > 0 && `, full in about ${duration((cost - assault.pressure) / perSec)} of meditation`}.
            </div>
          )}
          <div className="kv detail-3">
            {preview.parts.map((p) => (
              <Fragment key={p.label}>
                <span className="text-xs">{p.label}</span>
                <span className={p.value < 0 ? 'danger-text' : ''}>{pct(p.value, 1)}</span>
              </Fragment>
            ))}
          </div>
          {/* The cap, said plainly: past it a pill changes nothing, and is kept rather than spent. */}
          {preview.capped && (
            <div className="warning-text text-xs">
              Your odds come to {pct(preview.raw)}, but {pct(BREACH_MAX_CHANCE)} is as high as any gate allows. A gate pill would add
              nothing{chosen.length ? ', so the ones you have ticked past that will be kept' : ''}.
            </div>
          )}
          {available.map((id) => {
            const useless = !chosen.includes(id) && bare >= BREACH_MAX_CHANCE;
            // What this pill changes on top of the others ticked, at the cap or not (the Foundations audit, 8 Dec 2026).
            const others = chosen.filter((x) => x !== id);
            const adds = breachChance(game, gate, [...others, id]).chance - breachChance(game, gate, others).chance;
            return (
              <label key={id} className="row text-sm" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={chosen.includes(id)} onChange={() => setPills(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])} />
                {ITEMS[id].icon} {ITEMS[id].name} <span className="faint">×{fmt(s.bank[id])}</span>
                {useless || adds <= 0 ? <span className="faint text-xs"> · would add nothing</span> : <span className="faint text-xs"> · +{pct(adds, 1)} to the breach</span>}
              </label>
            );
          })}
          <div className="row wrap">
            <button
              className={breachReady(s) ? 'primary' : ''}
              disabled={!breachReady(s)}
              onClick={() => {
                game.attemptBreach(chosen);
                setPills([]);
              }}
            >
              Attempt breach ({chancePct(preview.chance)})
            </button>
            <ConfirmButton
              className="small danger"
              question={`Abandon the assault on the ${gate.name}? The ${fmt(assault.pressure)} pressure built against it is lost.`}
              confirm="Abandon it"
              onConfirm={() => game.cancelAssault()}
            >
              Abandon assault
            </ConfirmButton>
          </div>
          <div className="faint text-xs detail-2">Failure keeps 40% of the pressure, tears your meridians and spikes turbulence, and steadies the next try at this gate: +{pct(BREACH_PER_TRY)} a try, up to +{pct(BREACH_TRY_CAP)}.</div>
        </div>
      )}
    </div>
  );
}

/**
 * Refining an open acupoint, a rank at a time (data/cycles.ts): what the next rank asks, its
 * pressure while it is being refined, and the button to begin or stop.
 */
function Refine({ pointId }: { pointId: string }) {
  const game = useGame();
  const s = game.state;
  const rank = refinedRank(s, pointId);
  const refining = s.gates.refining?.point === pointId ? s.gates.refining : null;
  const blocked = refineBlocker(s, pointId);
  const cost = refineCost(s, pointId);
  const kept = keptPressure(s, pointId);
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="text-xs">
        <span className={rank > 0 ? 'gold' : 'faint'}>Refined {rank} / {REFINE_MAX}</span>
      </span>
      {refining ? (
        <>
          <Bar kind="gold" value={refining.pressure} max={cost} label={`${fmt(refining.pressure)} / ${fmt(cost)}`} />
          {s.gates.assault && <span className="warning-text text-xs">Waits while a gate is under assault</span>}
          <button className="small" onClick={() => game.cancelRefine()}>
            Stop refining
          </button>
        </>
      ) : rank < REFINE_MAX ? (
        blocked ? (
          <span className="faint text-xs">{blocked}</span>
        ) : (
          <>
            {/* What was put in before you stopped or turned to another acupoint is still here. */}
            {kept > 0 && <span className="faint text-xs">{fmt(kept)} of {fmt(cost)} already put in</span>}
            <button className="small" onClick={() => game.startRefine(pointId)} title={`${fmt(cost)} qi pressure; never fails`}>
              {kept > 0 ? `Go on refining to rank ${rank + 1}` : `Refine to rank ${rank + 1}`}
            </button>
          </>
        )
      ) : null}
    </div>
  );
}

/**
 * The next sealed acupoint on the route you circulate, and how far it has been opened (the
 * Foundations audit, 8 Dec 2026): while it is sealed, half of every lap goes into opening it.
 */
function NextOnRoute() {
  const s = useGame().state;
  const route = routeDef(s.circulation.route);
  const i = firstBlockedIndex(s);
  if (i < 0) return <div className="jade text-sm">Every acupoint on {route.name} is open.</div>;
  const point = route.points[i];
  const done = s.circulation.openingProgress[point] ?? 0;
  return (
    <div className="warning-text text-sm">
      Next on {route.name}: {ACUPOINTS[point]?.name ?? point}, {fmt(done)} of {fmt(acupointCost(s, point))} qi. Until it opens, half of every lap opens it and less reaches your base.

    </div>
  );
}

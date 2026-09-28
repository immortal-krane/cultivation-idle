import { useState } from 'react';
import { ACUPOINT_COST_ESCALATION, ACUPOINTS, MAJOR_ACUPOINTS, MINOR_BENEFITS } from '../../data/cycles';
import { ITEMS } from '../../data/items';
import { PHYSIQUES, ROOT_GRADES } from '../../data/roots';
import { acupointCost } from '../../engine/systems/circulation';
import { breachChance, breachPills, gateCost, gateRequirements, isGateOpen, talentMultiplier } from '../../engine/systems/gates';
import { BodyMap } from '../BodyMap';
import { Bar, ModifierList, PageHeader } from '../components';
import { describeModifier, fmt, pct } from '../format';
import { useGame } from '../useGame';
import './cultivation.css';
import { PageGlyph } from '../art/Art';

const MINOR_POINTS = Object.keys(MINOR_BENEFITS);

export function MeridiansPage() {
  const game = useGame();
  const s = game.state;
  const opened = MINOR_POINTS.filter((p) => s.circulation.opened.includes(p)).length;
  const talent = talentMultiplier(s);
  const innate = PHYSIQUES.find((p) => p.id === s.player.physique);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="meridians" size={32} />} title="Meridians & Heavenly Gates" subtitle="Minor acupoints open to patient circulation. Only geniuses breach the Eight Heavenly Gates." />


      <div className="two-col">
        <div className="col stack-4">
          <section className="panel">
            <div className="circulation-grid">
              <BodyMap />
              <div className="col text-sm">
                <span><span className="jade">●</span> Open minor acupoint</span>
                <span><span className="danger-text">●</span> Seal being hammered open</span>
                <span className="faint">● Sealed minor acupoint</span>
                <span><span className="gold">◆</span> Heavenly Gate (filled when open)</span>
                <div className="faint">Minor acupoints open on the route you circulate. Change route on the Cultivation page to reach new ones.</div>
              </div>
            </div>
          </section>

          <section className="panel col">
            <div className="spread">
              <h3>Minor Acupoints</h3>
              <span className="muted">{opened} / {MINOR_POINTS.length} open</span>
            </div>
            <div className="faint text-sm">
              Each opened acupoint makes the next {Math.round(ACUPOINT_COST_ESCALATION * 100)}% harder to open.
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))' }}>
              {MINOR_POINTS.map((id) => {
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
                    <span className="jade text-xs detail-2">{MINOR_BENEFITS[id].map((m) => describeModifier(m.key, m.value)).join(', ')}</span>
                    {!isOpen && <Bar value={progress} max={cost} label={`${fmt(progress)} / ${fmt(cost)}`} />}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="col stack-4">
          <section className="panel col detail-2">
            <h3>Talent</h3>
            <div className="kv">
              <span>Spirit root</span>
              <span>{ROOT_GRADES[s.player.root.grade].name}</span>
              <span>Innate physique</span>
              <span>{innate ? innate.name : '·'}</span>
              <span>Breach talent</span>
              <span className={talent >= 1.5 ? 'gold' : talent < 0.7 ? 'danger-text' : ''}>×{talent.toFixed(2)}</span>
              <span>Qi Purity</span>
              <span>{s.circulation.purity.toFixed(1)}</span>
            </div>
            <div className="faint text-xs detail-2">Talent multiplies every breach attempt. Purity, luck and Meridian Breaking Pills help anyone.</div>
          </section>

          <section className="panel col">
            <div className="spread">
              <h3>The Eight Heavenly Gates</h3>
              <span className="gold">{s.gates.opened.length} / {MAJOR_ACUPOINTS.length}</span>
            </div>
            {MAJOR_ACUPOINTS.map((gate) => (
              <GateCard key={gate.id} gateId={gate.id} />
            ))}
          </section>
        </div>
      </div>
    </div>
  );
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
  const cost = gateCost(gate);
  const available = breachPills(s);
  const chosen = pills.filter((p) => available.includes(p));
  const preview = breachChance(game, gate, chosen);

  return (
    <div className={`card ${open ? 'active' : ''} ${!open && !unlocked ? 'locked' : ''}`}>
      <div className="spread">
        <strong className={open ? 'gold' : ''}>◆ {gate.name}</strong>
        <span className={`${open ? 'gold' : 'faint'} text-xs`}>{open ? 'OPEN' : assault ? 'Under assault' : unlocked ? 'Sealed' : 'Locked'}</span>
      </div>
      <div className="faint text-xs detail-2">{gate.meaning}</div>
      <ModifierList modifiers={gate.modifiers} />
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
          <button className="small primary" onClick={() => game.startAssault(gate.id)}>
            Begin assault
          </button>
          <span className="faint text-xs detail-2">Pressure needed: {fmt(cost)} qi · breach chance now {pct(preview.chance)}</span>
        </div>
      )}
      {assault && (
        <div className="col" style={{ gap: 6 }}>
          <Bar kind="gold" value={assault.pressure} max={cost} label={`Pressure ${fmt(assault.pressure)} / ${fmt(cost)}`} />
          {assault.pressure < cost && <div className="faint text-xs detail-2">Meditate to build pressure. Part of every lap’s qi flows into the gate.</div>}
          <div className="kv detail-3">
            {preview.parts.map((p) => (
              <span key={p.label} style={{ display: 'contents' }}>
                <span className="text-xs">{p.label}</span>
                <span className={p.value < 0 ? 'danger-text' : ''}>{pct(p.value, 1)}</span>
              </span>
            ))}
          </div>
          {available.map((id) => (
            <label key={id} className="row text-sm" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={chosen.includes(id)} onChange={() => setPills(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])} />
              {ITEMS[id].icon} {ITEMS[id].name} <span className="faint">×{s.bank[id]}</span>
            </label>
          ))}
          <div className="row wrap">
            <button
              className="primary"
              disabled={assault.pressure < cost}
              onClick={() => {
                game.attemptBreach(chosen);
                setPills([]);
              }}
            >
              Attempt breach ({pct(preview.chance)})
            </button>
            <button className="small danger" onClick={() => game.cancelAssault()}>
              Abandon assault
            </button>
          </div>
          <div className="faint text-xs detail-2">Failure keeps 40% of the pressure, tears your meridians and spikes turbulence.</div>
        </div>
      )}
    </div>
  );
}

import { ITEMS } from '../../data/items';
import { OPPORTUNITY_BY_ID, OPPORTUNITY_EXPIRE_MS, OPPORTUNITY_INBOX_MAX, type Choice } from '../../data/opportunities';
import { realmTitle } from '../../data/realms';
import type { OpportunityInstance } from '../../engine/state';
import { canAfford, choiceCost, describeCheck, fillText, opportunityChancePerMin } from '../../engine/systems/opportunities';
import { Modal, PageHeader, RealClock } from '../components';
import { duration, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';

export function OpportunitiesPage() {
  const game = useGame();
  const s = game.state;
  const inbox = [...s.opportunities.inbox].sort((a, b) => a.foundAt - b.foundAt);
  const result = game.lastOpportunity;

  return (
    <div>
      <PageHeader icon={<PageGlyph name="opportunities" size={32} />} title="Opportunities" subtitle="Fortune favours the diligent. Encounters found while meditating, exploring or fighting wait here for 24 hours." />

      <section className="panel spread wrap mb-4">
        <span>
          Chance while active: <span className="jade">{pct(opportunityChancePerMin(game), 1)} per minute</span>
          <span className="faint"> (luck raises it)</span>
        </span>
        <span className="muted">
          {inbox.length} / {OPPORTUNITY_INBOX_MAX} waiting · {s.stats.opportunitiesFound ?? 0} found in this life
        </span>
      </section>

      {inbox.length === 0 && (
        <section className="panel muted">No opportunities await. Keep meditating, gathering and fighting, fortune finds those who keep moving.</section>
      )}

      <div className="col stack-4">
        {inbox.map((inst) => (
          <OpportunityCard key={inst.uid} inst={inst} />
        ))}
      </div>

      {result && (
        <Modal title={result.title} onClose={() => game.clearOpportunityResult()}>
          <div className={result.success ? 'jade' : 'warning-text'}>{result.text}</div>
          {result.gained.length > 0 && (
            <ul className="mod-list">
              {result.gained.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          <button className="primary" onClick={() => game.clearOpportunityResult()}>
            Continue
          </button>
        </Modal>
      )}
    </div>
  );
}

function OpportunityCard({ inst }: { inst: OpportunityInstance }) {
  const game = useGame();
  const def = OPPORTUNITY_BY_ID[inst.id];
  if (!def) return null;
  const remaining = (inst.foundAt + OPPORTUNITY_EXPIRE_MS - Date.now()) / 1000;

  return (
    <section className="panel col">
      <div className="spread wrap">
        <h3>
          {def.icon} {fillText(inst, def.title)}
        </h3>
        <span className="faint text-xs">
          Found in {realmTitle(inst.realm)} · fades in {duration(remaining)} <RealClock />
        </span>
      </div>
      <div className="muted">{fillText(inst, def.text)}</div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(230px, 100%), 1fr))' }}>
        {def.choices.map((choice) => (
          <ChoiceCard key={choice.id} inst={inst} choice={choice} />
        ))}
      </div>
      <button className="small" style={{ alignSelf: 'flex-end' }} onClick={() => game.dismissOpportunity(inst.uid)}>
        Let it pass
      </button>
    </section>
  );
}

function ChoiceCard({ inst, choice }: { inst: OpportunityInstance; choice: Choice }) {
  const game = useGame();
  const cost = choiceCost(choice, inst.realm);
  const afford = canAfford(game, choice, inst.realm);
  const check = choice.check ? describeCheck(game, choice.check, inst) : null;
  const costParts = [
    cost.stones ? `💠 ${cost.stones}` : null,
    ...cost.items.map((i) => `${ITEMS[i.itemId].icon} ${i.qty}× ${ITEMS[i.itemId].name}`),
    cost.hpPct ? `❤️ ${Math.round(cost.hpPct * 100)}% vitality` : null,
  ].filter(Boolean);

  return (
    <div className="card">
      <button className="primary" disabled={!afford.ok} onClick={() => game.resolveOpportunity(inst.uid, choice.id)} style={{ textAlign: 'left' }}>
        {fillText(inst, choice.label)}
      </button>
      {costParts.length > 0 && <div className="faint text-xs">Cost: {costParts.join(' · ')}</div>}
      {check && (
        <div className={`text-xs ${check.met === false ? 'danger-text' : check.met ? 'jade' : 'muted'}`}>
          {check.label}
          {check.odds !== null && `, ${pct(check.odds)} to succeed`}
          {check.met === false && ', not met (will fail)'}
        </div>
      )}
      {!check && <div className="faint text-xs">No risk</div>}
      {!afford.ok && <div className="danger-text text-xs">{afford.reason}</div>}
    </div>
  );
}

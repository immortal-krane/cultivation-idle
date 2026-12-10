import { chancePct } from '../oddsText';
import { ChoiceKey } from '../choiceKeys';
import { oppKey, standingOffered } from '../../engine/systems/standing';
import { useState } from 'react';
import { ITEMS } from '../../data/items';
import { OPPORTUNITIES, OPPORTUNITY_BY_ID, OPPORTUNITY_EXPIRE_MS, OPPORTUNITY_INBOX_MAX, type Choice, type OpportunityDef } from '../../data/opportunities';
import { realmTitle } from '../../data/realms';
import type { OpportunityInstance } from '../../engine/state';
import { canAfford, choiceCost, describeCheck, fillText, opportunityStatus } from '../../engine/systems/opportunities';
import { Modal, PageHeader, RealClock, ConfirmButton } from '../components';
import { duration, fmt, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { meetingArt, momentArt } from '../art/gameArt';
import { deedOfKarma, deedOutlookLine } from '../../engine/systems/natures';
import { HeirloomStats } from './LifeRecord';
import { favourEncounterBlocker, favourEncounters, favourReady, HEAVEN_PERK } from '../../engine/systems/fortuneMarks';

export function OpportunitiesPage() {
  const game = useGame();
  const s = game.state;
  const inbox = [...s.opportunities.inbox].sort((a, b) => a.foundAt - b.foundAt);
  const result = game.lastOpportunity;
  const [tab, setTab] = useState<'waiting' | 'record'>('waiting');
  const coming = s.opportunities.pending.length;
  const status = opportunityStatus(game);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="opportunities" size={32} />} title="Opportunities" subtitle="Fortune favours the diligent. Encounters found while meditating, exploring or fighting wait here for 24 hours." />

      <section className="panel spread wrap mb-4">
        <span>
          Discovery rate: <span>{status.ratePerMin.toFixed(3)} encounters per active minute</span>
          <span className="faint"> (luck raises it) · {pct(status.anyPerMin, 1)} to find at least one in a minute</span>
          <div className="muted">{status.note}</div>
        </span>
        <span className="muted">
          {inbox.length} / {OPPORTUNITY_INBOX_MAX} waiting · {s.stats.opportunitiesFound ?? 0} found across every life
        </span>
      </section>

      <div className="tabs" role="tablist" aria-label="Opportunities">
        <button role="tab" aria-selected={tab === 'waiting'} className={tab === 'waiting' ? 'active' : ''} onClick={() => setTab('waiting')}>
          Waiting ({inbox.length})
        </button>
        <button role="tab" aria-selected={tab === 'record'} className={tab === 'record' ? 'active' : ''} onClick={() => setTab('record')}>
          Record
        </button>
      </div>

      {tab === 'waiting' && (
        <>
          {coming > 0 && (
            <section className="panel muted mb-4">
              ⏳ {coming === 1 ? 'Someone from an earlier encounter is' : `${coming} people from earlier encounters are`} on the way back to you.
            </section>
          )}
          <HeavensFavour />
          {/* With the favour to spend, the page is not empty: "none await" under it read as a contradiction (the UI review, 2026-12-09). */}
          {inbox.length === 0 && !favourOffered(game.state) && (
            <section className="panel muted">No opportunities await. Keep meditating, gathering and fighting, fortune finds those who keep moving.</section>
          )}

          <div className="col stack-4">
            {inbox.map((inst) => (
              <OpportunityCard key={inst.uid} inst={inst} />
            ))}
          </div>
        </>
      )}
      {tab === 'record' && <Record />}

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

/** Child of Heaven (Imprint Tree): once a realm, the next encounter chosen from three (systems/fortuneMarks.ts). */
/** Heaven's Favour is unspent and has encounters to offer: the card below draws. */
function favourOffered(s: ReturnType<typeof useGame>['state']): boolean {
  return (s.legacy.perks[HEAVEN_PERK] ?? 0) > 0 && favourReady(s) && favourEncounters(s).length > 0;
}

function HeavensFavour() {
  const game = useGame();
  const s = game.state;
  if (!favourOffered(s)) return null;
  const offers = favourEncounters(s);
  return (
    <details className="panel mb-4">
      <summary style={{ cursor: 'pointer' }}>
        ☀️ <strong>Heaven’s Favour</strong> <span className="muted text-sm">is unspent in this realm: choose an encounter, or keep it for a boss drop on the Combat page.</span>
      </summary>
      <div className="row wrap mt-2" style={{ gap: 8 }}>
        {offers.map((o) => {
          const why = favourEncounterBlocker(s, o.id);
          return (
            <ConfirmButton
              key={o.id}
              className="small"
              question={`Spend this realm’s Heaven’s Favour on ${o.title}? It comes to this page at once. The favour returns in the next realm.`}
              confirm="Spend the favour"
              onConfirm={() => game.callFavourEncounter(o.id)}
              disabled={!!why}
              title={why ?? undefined}
            >
              {o.icon} {o.title}
            </ConfirmButton>
          );
        })}
      </div>
    </details>
  );
}

function OpportunityCard({ inst }: { inst: OpportunityInstance }) {
  const game = useGame();
  const def = OPPORTUNITY_BY_ID[inst.id];
  if (!def) return null;
  const remaining = (inst.foundAt + OPPORTUNITY_EXPIRE_MS - Date.now()) / 1000;
  // Its own scene; one that brings a companion candidate falls back on the scene of meeting them.
  const own = momentArt(def.id);
  const art = own ?? (inst.companionId ? meetingArt(inst.companionId) : undefined);
  const heirloom = def.echo === 'heirloom' ? game.state.legacy.echoes.find((e) => e.uid === inst.echo && !e.met) : undefined;

  return (
    <section className="panel col">
      {/* A meeting painting's face sits near its top: a centred band cut it off (.scene-band.face). */}
      {art && <img className={`scene-band ${own ? '' : 'face'}`} src={art} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
      <div className="spread wrap">
        <h3>
          {def.icon} {fillText(inst, def.title)}
        </h3>
        <span className="faint text-xs">
          Found in {realmTitle(inst.realm)}
          {def.carried ? ' · it waits for you' : <> · fades in {duration(remaining)} <RealClock /></>}
        </span>
      </div>
      <div className="muted">{fillText(inst, def.text)}</div>
      {/* A past life's weapon shows what it would be before you take it (Legion, 2026-12-03). */}
      {heirloom && (
        <div className="card col stack-1">
          <HeirloomStats echo={heirloom} />
          <span className="faint text-xs">Leaving it lets it rest for good: no later encounter offers it again.</span>
        </div>
      )}
      <div className="grid" data-choices="" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(230px, 100%), 1fr))' }}>
        {def.choices.map((choice, i) => (
          <ChoiceCard key={choice.id} inst={inst} choice={choice} n={i + 1} />
        ))}
      </div>
      <div style={{ alignSelf: 'flex-end' }}>
        <ConfirmButton className="small" question="Let this encounter pass? It may come your way again, or it may not." confirm="Let it pass" onConfirm={() => game.dismissOpportunity(inst.uid)}>
          Let it pass
        </ConfirmButton>
      </div>
    </section>
  );
}

/** One answer to an encounter, here and in the walk's meetings (world3d/WildsFinds.tsx). */
export function ChoiceCard({ inst, choice, n }: { inst: OpportunityInstance; choice: Choice; n?: number }) {
  const game = useGame();
  const cost = choiceCost(choice, inst.realm);
  const afford = canAfford(game, choice, inst.realm);
  const check = choice.check ? describeCheck(game, choice.check, inst) : null;
  const costParts = [
    cost.stones ? `💠 ${fmt(cost.stones)}` : null,
    ...cost.items.map((i) => `${ITEMS[i.itemId].icon} ${i.qty}× ${ITEMS[i.itemId].name}`),
    cost.hpPct ? `❤️ ${Math.round(cost.hpPct * 100)}% vitality` : null,
  ].filter(Boolean);
  // Who close to you would mind it or be glad of it, and your own nature (roadmap stage 60).
  const deed = deedOfKarma(choice.success?.karma);
  const heard = deed ? deedOutlookLine(game.state, deed) : null;

  return (
    <div className="card">
      <button className={afford.ok ? 'primary' : ''} data-choice={n} disabled={!afford.ok} onClick={() => game.resolveOpportunity(inst.uid, choice.id)} style={{ textAlign: 'left' }}>
        {n !== undefined && n < 10 && <ChoiceKey n={n} />}
        {fillText(inst, choice.label)}
      </button>
      {costParts.length > 0 && <div className="faint text-xs">Cost: {costParts.join(' · ')}</div>}
      {heard && <div className="faint text-xs">{heard}</div>}
      {check && (
        <div className={`text-xs ${check.met === false ? 'danger-text' : check.met ? 'jade' : 'muted'}`}>
          {check.label}
          {check.odds !== null && `, ${chancePct(check.odds)} to succeed`}
          {check.met === false && ', not met (will fail)'}
        </div>
      )}
      {!check && <div className="faint text-xs">No risk</div>}
      {!afford.ok && <div className="danger-text text-xs">{afford.reason}</div>}
      {/* A standing answer, once you have made this free choice three times (roadmap stage 52). */}
      {standingOffered(game.state, inst.id, choice.id) && (
        <label className="row text-xs" style={{ gap: 4 }}>
          <input
            type="checkbox"
            checked={game.state.standing[oppKey(inst.id)] === choice.id}
            onChange={(e) => game.setStanding(oppKey(inst.id), e.target.checked ? choice.id : null)}
          />
          Always choose this when it comes again
        </label>
      )}
    </div>
  );
}

/** A title for the record, where no particular rival or companion fills the blanks. */
function recordTitle(def: OpportunityDef): string {
  return def.title
    .replaceAll('{rival}', 'a rival')
    .replaceAll('{companionTitle}', 'a wanderer')
    .replaceAll('{companion}', 'a wanderer')
    .replaceAll('{line}', 'a Family')
    .replaceAll('{disciple}', 'your disciple');
}

/**
 * Every encounter met and what you chose, the unmet ones kept as unknowns by the realm they wait
 * for; the ones that come back are listed only once met, since they follow from a choice.
 */
function Record() {
  const game = useGame();
  const s = game.state;
  const record = s.opportunities.record;
  // Another path's own encounters are not yours to meet, so they are not counted as waiting.
  // Echoes of past lives (roadmap stage 46) come only from what an earlier life left: listed once met.
  const drawn = OPPORTUNITIES.filter((o) => !o.followUpOnly && (!o.echo || record[o.id]) && (!o.path || o.path === s.player.activePath || record[o.id]));
  // Travellers met on foot in the walk (roadmap stage 46) are not ones that came back.
  const returns = OPPORTUNITIES.filter((o) => o.followUpOnly && !o.wanderer && (!o.carried || record[o.id]));
  const met = drawn.filter((o) => record[o.id]).length;
  const bands = [...new Set(drawn.map((o) => o.minRealm))].sort((a, b) => a - b);
  const returned = returns.filter((o) => record[o.id]);
  return (
    <div className="col stack-4">
      <section className="panel muted">
        {met} of {drawn.length} encounters met, and {returned.length} of {returns.length} that came back. Fortune remembers what you chose.
      </section>
      {bands.map((band) => {
        const list = drawn.filter((o) => o.minRealm === band);
        const seen = list.filter((o) => record[o.id]);
        const unseen = list.length - seen.length;
        return (
          <section key={band} className="panel col" style={{ gap: 6 }}>
            <h3>
              From {realmTitle(band)} <span className="faint text-sm">· {seen.length} of {list.length}</span>
            </h3>
            {seen.map((o) => (
              <RecordRow key={o.id} def={o} />
            ))}
            {unseen > 0 && <span className="faint text-xs">{unseen === list.length ? (unseen === 1 ? 'One encounter, not met yet.' : `${unseen} encounters, none met yet.`) : `${unseen} more not yet met.`}</span>}
          </section>
        );
      })}
      <section className="panel col" style={{ gap: 6 }}>
        <h3>The ones that came back</h3>
        {returned.length === 0 && <span className="faint">None yet. Some choices are remembered, and the people in them return.</span>}
        {returned.map((o) => (
          <RecordRow key={o.id} def={o} />
        ))}
        {returned.length < returns.length && <span className="faint text-xs">{returns.length - returned.length} more come back only after a particular choice.</span>}
      </section>
    </div>
  );
}

function RecordRow({ def }: { def: OpportunityDef }) {
  const game = useGame();
  const rec = game.state.opportunities.record[def.id];
  if (!rec) return null;
  const chose = Object.entries(rec.chose).map(([id, n]) => {
    const label = def.choices.find((c) => c.id === id)?.label ?? id;
    return { id, text: `${recordTitle({ ...def, title: label })}${n > 1 ? ` ×${n}` : ''}`, last: rec.last?.[id] };
  });
  // What each choice did the last time, once one is remembered: a line each, so the record reads as a codex.
  const remembered = chose.some((c) => c.last);
  return (
    <span className="col" style={{ gap: 0 }}>
      <span className="text-sm">
        {def.icon} {recordTitle(def)} <span className="faint">· met {rec.met}×</span>
      </span>
      {chose.length > 0 && !remembered && <span className="faint text-xs">You chose: {chose.map((c) => c.text).join(' · ')}</span>}
      {remembered && <span className="faint text-xs">You chose:</span>}
      {remembered &&
        chose.map((c) => (
          <span key={c.id} className="faint text-xs">
            · {c.text}
            {c.last && <>. Last time: {c.last}</>}
          </span>
        ))}
    </span>
  );
}

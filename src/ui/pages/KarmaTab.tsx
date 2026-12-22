import { BLOOD_MODES, BLOOD_REALM_FALLOFF, BLOOD_SEC, FURY, FURY_SEC, MEND_SEC, PEARL_MEASURES, PEARLS_MAX, RING_ORDER, RING_TURNS, RINGS, turnNeed, type BloodMode, type RingId } from '../../data/karmaRings';
import { NATURES, RING_NATURE_PER_TURN } from '../../data/blowNatures';
import { ALIGNMENT_INFO, alignmentOf } from '../../data/sects';
import { disfavourWord } from '../../engine/systems/disfavour';
import { bloodBlocker, bloodMode, bloodPearls, karmaRings, pearlBlocker, pearlProgress, pearlWound, ringLit, ringProgress, ringTurns } from '../../engine/systems/karmaRings';
import { Bar, ModifierList } from '../components';
import { useGame } from '../useGame';

/**
 * The Character page's Karma tab (docs/KARMIC-PATH-PLAN.md): where your karma stands, the two Rings of
 * Karma kept in every life and which of them burns, and Blood Refining for a Demonic cultivator.
 */
export function KarmaTab() {
  const s = useGame().state;
  const p = s.player;
  const align = ALIGNMENT_INFO[alignmentOf(p.karma)];
  return (
    <div className="col stack-4">
      <section className="panel col stack-2" aria-labelledby="karma-rings">
        <div className="spread wrap">
          <h2 className="h3" id="karma-rings">Rings of Karma</h2>
          <span className="tag" style={{ color: align.color, borderColor: align.color }}>
            ☯ Karma {p.karma > 0 ? '+' : ''}
            {Math.round(p.karma)} · {align.name}
          </span>
        </div>
        <div className="muted text-sm">
          Two rings are forged in your soul and kept in every life. Karma gained turns the golden one, karma lost the crimson. Only the ring of the road you walk burns:
          Righteous lights the golden, Demonic the crimson, and a Neutral heart holds both at half. Heaven now: {disfavourWord(p.karma)}.
        </div>
        <div className="two-col">
          {RING_ORDER.map((id) => (
            <RingCard key={id} id={id} />
          ))}
        </div>
      </section>
      <BloodRefiningPanel />
    </div>
  );
}

function RingCard({ id }: { id: RingId }) {
  const s = useGame().state;
  const def = RINGS[id];
  const points = karmaRings(s)[id];
  const turns = ringTurns(points);
  const lit = ringLit(s, id);
  const litTurns = turns * lit;
  // Merit judges, sin takes life (roadmap stage 65, data/blowNatures.ts).
  const nature = id === 'merit' ? 'karmic' : 'death';
  return (
    <div className="card col stack-1">
      <strong>
        {def.name}{' '}
        <span className="han" aria-hidden="true">
          {def.han}
        </span>
      </strong>
      <span className="text-sm">
        {turns} of {RING_TURNS} turns · {lit === 1 ? 'burning' : lit > 0 ? 'burning at half' : 'cold: not your road'}
      </span>
      <Bar
        value={ringProgress(points)}
        max={1}
        kind={id === 'merit' ? 'gold' : 'violet'}
        ariaLabel={`${def.name}: ${turns} of ${RING_TURNS} turns`}
        label={turns >= RING_TURNS ? 'Every turn' : `${Math.floor(points)} / ${turnNeed(turns + 1)} karma toward turn ${turns + 1}`}
      />
      <span className="faint text-xs">
        Grows from {def.grows}. Each turn lit: {Math.round(def.heavenPerTurn * 1000) / 10}% {def.heavenText},{' '}
        <span title={NATURES[nature].line}>
          {RING_NATURE_PER_TURN * 100}% of every blow lands as {nature === 'karmic' ? 'karma' : 'death'}
        </span>
        , and
      </span>
      <ModifierList modifiers={def.perTurn} />
      {litTurns > 0 && (
        <span className="text-xs">
          Now: {Math.round(litTurns * def.heavenPerTurn * 1000) / 10}% {def.heavenText}, {Math.round(litTurns * RING_NATURE_PER_TURN * 1000) / 10}% of every blow lands as{' '}
          {nature === 'karmic' ? 'karma' : 'death'} where the foe is open to it, and the gifts above ×{litTurns}.
        </span>
      )}
    </div>
  );
}

/** Blood Refining: shown once you are Demonic, or while it is still set. */
function BloodRefiningPanel() {
  const game = useGame();
  const s = game.state;
  const mode = bloodMode(s);
  const blocked = bloodBlocker(s);
  if (blocked && mode === 'off') return null;
  const now = BLOOD_MODES.find((m) => m.id === mode)!;
  return (
    <section className="panel col stack-2" aria-labelledby="blood-refining">
      <h2 className="h3" id="blood-refining">
        Blood Refining{' '}
        <span className="han" aria-hidden="true">
          血炼
        </span>
      </h2>
      <div className="muted text-sm">
        The demonic road: what you slay feeds your dantian. Each kill gives qi worth {BLOOD_SEC} seconds of your meditation, never faster than sitting would, and
        {` ${Math.round(BLOOD_REALM_FALLOFF * 100)}%`} as much for each realm the beast stands below you. It stirs turbulence and costs karma, and the lower your karma the fiercer heaven's storms.
      </div>
      <label className="col stack-1">
        <span className="faint text-xs">The blood of what you slay</span>
        <select value={mode} disabled={!!blocked} onChange={(e) => game.setBloodMode(e.target.value as BloodMode)}>
          {BLOOD_MODES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <span className="text-xs">{now.text}</span>
      <span className="text-xs">Turbulence now: {Math.round(s.circulation.turbulence)} of 100</span>
      {blocked && <span className="warning-text text-xs">{blocked}</span>}
      <BloodPearls />
    </section>
  );
}

/** What the road earns: pearls of refined blood, carried and spent by hand. */
function BloodPearls() {
  const s = useGame().state;
  const held = bloodPearls(s);
  return (
    <div className="col stack-1">
      <h3 className="section-title">Blood Pearls</h3>
      <div className="muted text-sm">
        Blood refined also sets into pearls: one for about {(PEARL_MEASURES * BLOOD_SEC) / 60} minutes of fighting things of your own realm, and longer on weaker blood. You can carry {PEARLS_MAX}.
        One raises attack by {FURY.value}% for {FURY_SEC / 60} minutes, or takes {MEND_SEC / 60} minutes off your longest injury.
      </div>
      <Bar
        value={pearlProgress(s)}
        max={1}
        kind="hp"
        ariaLabel="The next Blood Pearl"
        label={held >= PEARLS_MAX ? `${held} of ${PEARLS_MAX} carried` : `${held} of ${PEARLS_MAX} carried · next ${Math.floor(pearlProgress(s) * 100)}%`}
      />
      <PearlButtons />
    </div>
  );
}

function PearlButtons() {
  const game = useGame();
  const s = game.state;
  const wound = pearlWound(s);
  const why = pearlBlocker(s, 'fury');
  return (
    <span className="row wrap gap-2 text-sm">
      <button type="button" className="small" disabled={!!why} onClick={() => game.spendPearl('fury')}>
        Swallow one: +{FURY.value}% attack
      </button>
      {wound && (
        <button type="button" className="small" disabled={!!pearlBlocker(s, 'mend')} onClick={() => game.spendPearl('mend')}>
          Mend your {wound.name}
        </button>
      )}
      {why && <span className="faint text-xs">{why}</span>}
    </span>
  );
}

/** The Combat page's line for a Demonic cultivator: the same choice, in one row. */
export function BloodSwitch() {
  const game = useGame();
  const s = game.state;
  const mode = bloodMode(s);
  if (bloodBlocker(s) && mode === 'off') return null;
  return (
    <>
    <label className="row wrap gap-2 text-sm mb-3">
      <span>
        🩸 Blood Refining{' '}
        <span className="han" aria-hidden="true">
          血炼
        </span>
      </span>
      <select aria-label="Blood Refining" value={mode} disabled={!!bloodBlocker(s)} onChange={(e) => game.setBloodMode(e.target.value as BloodMode)} style={{ flex: '0 1 180px', minWidth: 0 }}>
        {BLOOD_MODES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      {mode !== 'off' && <span className="faint text-xs">turbulence {Math.round(s.circulation.turbulence)}</span>}
    </label>
    {bloodPearls(s) > 0 && (
      <div className="row wrap gap-2 text-sm mb-3">
        <span>
          Blood Pearls: {bloodPearls(s)} of {PEARLS_MAX}
        </span>
        <PearlButtons />
      </div>
    )}
    </>
  );
}

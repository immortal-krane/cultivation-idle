import { useMemo } from 'react';
import { AGE_ERAS, INNER_FLOW, INNER_LAND_MAX, INNER_WORLD_REALM, OWN_TOWN_MAX, PHASES, PRETENDER_ANSWER_DAYS } from '../data/arcs';
import { ERA_YEARS } from '../data/eras';
import { realmTitle } from '../data/realms';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { DAY_REAL_SEC } from '../data/time';
import {
  ageAt,
  coronationCost,
  growTownBlocker,
  innerCost,
  innerHarmony,
  innerStrength,
  innerWorldOpen,
  kingdomOf,
  ownTownCost,
  ownTownName,
  ownTownTaxPerDay,
  nextTownTier,
  tierGateBlocker,
  townTier,
  townTierSources,
  raiseBlocker,
  answerBlocker,
  throneBlocker,
  throneHeld,
  throneOdds,
  throneTaxPerDay,
} from '../engine/systems/arcs';
import { ConfirmButton, ModifierList } from './components';
import { duration, fmtInt } from './format';
import { useGame } from './useGame';

/**
 * The long arcs (roadmap stage 57, Release 4; systems/arcs.ts): the age on the Almanac, a land's
 * kingdom on its place sheet, and your town and the world inside you on the Cave Abode page.
 */

const pct = (p: number) => `${Math.round(p * 100)}%`;

/** On the Almanac, under the era: the age the world is in. */
export function AgeLine() {
  const s = useGame().state;
  const { age, leftSec, next } = ageAt(s.time.worldSec);
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="text-sm">
        {age.icon} <strong>{age.name}</strong>: {age.cultivationPct ? `${age.cultivationPct > 0 ? '+' : ''}${age.cultivationPct}% cultivation` : 'cultivation as usual'}
        {age.invasionGap !== 1 ? `, invasions ${age.invasionGap > 1 ? 'rarer' : 'more often'}` : ''}
        {age.taxMult !== 1 ? `, taxes ×${age.taxMult}` : ''}.
      </span>
      <span className="faint text-xs">
        {age.says} An age lasts {AGE_ERAS} eras ({AGE_ERAS * ERA_YEARS} real days); {next.name.replace(/^An? /, 'the ').replace(/^The /, 'the ')} comes in {duration(leftSec)}.
      </span>
    </div>
  );
}

/** On a mortal land's place sheet: the kingdom it belongs to, and its throne. */
export function KingdomPanel({ regionId }: { regionId: string }) {
  const game = useGame();
  const s = game.state;
  const k = kingdomOf(regionId);
  const held = throneHeld(s);
  const mine = held?.id === k?.id;
  const inCapital = k?.capital === regionId;
  const bucket = Math.round(Math.log10(Math.max(1, s.player.hp)) * 10);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const odds = useMemo(() => (k && inCapital ? throneOdds(game) : null), [game, k, inCapital, s.player.realm, s.player.stage, bucket]);
  if (!k) return null;
  const capital = SETTLEMENT_BY_REGION[k.capital];
  const blocker = throneBlocker(s, k);
  const pretender = mine ? s.arcs.pretender : null;
  const answer = answerBlocker(s);
  return (
    <section className="panel col stack-2">
      <div className="spread wrap">
        <strong>👑 {k.name}</strong>
        <span className="muted text-sm">Capital: {capital?.name}</span>
      </div>
      <span className="muted text-sm">
        {mine ? `You hold its throne, and it pays ${fmtInt(throneTaxPerDay(s, k))} spirit stones a day.` : `Ruled by ${k.ruler}.`}
      </span>
      {pretender && (
        <div className="row wrap">
          <span className="warning-text text-sm">
            A pretender contests your throne: answer them within {Math.max(0, pretender.untilDay - Math.floor(s.time.worldSec / DAY_REAL_SEC))} days, or it is theirs
            {odds ? ` (your odds now: about ${pct(odds.pretender)})` : ''}.
          </span>
          <ConfirmButton className="small primary" disabled={!!answer} title={answer ?? undefined} question="Answer the pretender? Win, and the throne is still yours; lose, and it is theirs." confirm="Answer them" onConfirm={() => game.answerPretender()}>
            Answer them
          </ConfirmButton>
        </div>
      )}
      {mine && (
        <label className="row stack-1 text-sm">
          <input type="checkbox" checked={!!s.arcs?.answerAway} onChange={(e) => game.setAnswerAway(e.target.checked)} />
          <span>If a pretender’s days run out unanswered, answer them myself as I am then (otherwise the throne is lost)</span>
        </label>
      )}
      {mine && !pretender && (
        <ConfirmButton className="small" question={`Give up the throne of ${k.name}? Its taxes stop, and the court finds someone else.`} confirm="Give it up" onConfirm={() => game.abdicate()}>
          Abdicate
        </ConfirmButton>
      )}
      {!mine && inCapital && (
        <div className="col stack-1">
          <span className="muted text-xs">
            Take it: a crown costs {fmtInt(coronationCost(s))} spirit stones, then you face the royal guard in the throne hall{odds ? ` (your odds now: about ${pct(odds.guard)})` : ''}. Lose, and the crown is
            lost with it. Hold it, and a pretender rises every month or two; answer each within {PRETENDER_ANSWER_DAYS} days.
          </span>
          <div className="row wrap">
            <ConfirmButton className="small" disabled={!!blocker} title={blocker ?? undefined} question={`Buy a crown for ${fmtInt(coronationCost(s))} spirit stones and face the guard of ${k.name}?`} confirm="Take the throne" onConfirm={() => game.claimThrone(k.id)}>
              Take the throne
            </ConfirmButton>
            {blocker && <span className="muted text-sm">{blocker}</span>}
          </div>
        </div>
      )}
    </section>
  );
}

/** On the Cave Abode page: the town on the slope below it. */
export function OwnTownPanel() {
  const game = useGame();
  const s = game.state;
  const town = s.arcs.town;
  const cost = ownTownCost(s);
  const blocker = growTownBlocker(s);
  const tier = townTier(town?.level ?? 0);
  const next = nextTownTier(s);
  const gate = next && tierGateBlocker(s, next);
  const kept = townTierSources(s);
  const name = ownTownName(s);
  return (
    <>
      <div className="section-title">Your {town ? (tier.id === 'world' ? 'world' : tier.name.toLowerCase()) : 'town'}</div>
      <section className="panel col mb-4" style={{ gap: 8 }}>
        <span className="muted text-sm">
          {town
            ? `${name[0].toUpperCase()}${name.slice(1)}${tier.id === 'town' ? ' on the slope below your cave' : ', grown from the hamlet below your cave'}, level ${town.level} of ${OWN_TOWN_MAX}. It pays ${fmtInt(ownTownTaxPerDay(s))} spirit stones a day in taxes, gathered while you are away too.`
            : 'Nobody lives on the slope below your cave yet. Found a hamlet there, and it will pay taxes every day, more as it grows. Grown far enough, it becomes a city, a kingdom, an empire and at last a world of your own.'}
        </span>
        {kept.map((k) => (
          <div key={k.source} className="col" style={{ gap: 2 }}>
            <span className="text-sm">{k.source}</span>
            <ModifierList modifiers={k.modifiers} layered />
          </div>
        ))}
        {next && (
          <div className="col" style={{ gap: 2 }}>
            <span className={gate ? 'faint text-xs' : 'jade text-xs'}>
              Next it becomes a {next.id === 'world' ? 'world' : next.name.toLowerCase()} (taxes ×{next.taxMult}): {next.gives}.{' '}
              {gate ?? 'You stand where it needs you to.'}
            </span>
            <ModifierList modifiers={next.modifiers} layered />
          </div>
        )}
        {cost !== null && (
          <div className="row wrap">
            <ConfirmButton className="small" disabled={!!blocker} title={blocker ?? undefined} question={`${town ? 'Grow your town' : 'Found a hamlet'} for ${fmtInt(cost)} spirit stones?`} confirm={town ? 'Grow it' : 'Found it'} onConfirm={() => game.growTown()}>
              {town ? 'Grow it' : 'Found a hamlet'} · 💠 {fmtInt(cost)}
            </ConfirmButton>
            {blocker && blocker !== gate && <span className="muted text-sm">{blocker}</span>}
          </div>
        )}
      </section>
    </>
  );
}

/** On the Cave Abode page, from True Immortal: the five lands of the world inside you. */
export function InnerWorldPanel() {
  const game = useGame();
  const s = game.state;
  if (!innerWorldOpen(s)) {
    return s.player.realm >= INNER_WORLD_REALM - 2 ? <div className="faint text-sm mb-4">At {realmTitle(INNER_WORLD_REALM)} a world opens inside you.</div> : null;
  }
  const harmony = innerHarmony(s);
  return (
    <>
      <div className="section-title">The world inside you</div>
      <section className="panel col mb-4" style={{ gap: 8 }}>
        <span className="muted text-sm">
          Five lands, one for each phase. Each feeds the next as water feeds wood and wood feeds fire: a land counts half of the one before it. Keep all five within a level of each other for harmony.
          {harmony ? ` In harmony now: +${harmony * 2}% Dao insight.` : ''}
        </span>
        {PHASES.map((p) => {
          const level = s.arcs.inner[p.id];
          const cost = innerCost(s, p.id);
          const blocker = raiseBlocker(s, p.id);
          const strength = innerStrength(s, p.id);
          return (
            <div key={p.id} className="spread wrap stall-row">
              <span className="col" style={{ gap: 2 }}>
                <span className="text-sm">
                  {p.icon} <strong>{p.land}</strong> · level {level} of {INNER_LAND_MAX}
                </span>
                <span className="muted text-xs">
                  +{Math.round(strength * p.per * 10) / 10}% {p.does} (its own {level}, and {INNER_FLOW * s.arcs.inner[p.from]} from {PHASES.find((x) => x.id === p.from)!.land})
                </span>
              </span>
              {cost !== null && (
                <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.raiseInnerLand(p.id)}>
                  Raise · 💠 {fmtInt(cost)}
                </button>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}

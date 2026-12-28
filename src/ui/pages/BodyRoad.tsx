import { chancePct } from '../oddsText';
import { usableSources } from '../../engine/systems/codex';
import { BloodlineLineage, StanceSwitchNote } from '../FoundationsBodySoulBeast'; // the Foundations audit, 8 Dec 2026
import { wholeOrZero } from '../numberField';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { RoadLine } from '../RoadLine';
import { bodyOutlook } from '../../engine/systems/roadOutlook';
import { WearForThis } from '../WearForThis';
import {
  BLEND_MAX,
  BLEND_SHARE,
  BLOODLINE_BY_ID,
  BLOODLINE_FAMILIES,
  BLOODLINES,
  FOUND_COST,
  FOUND_PURITY,
  FOUND_REALM,
  PURITY_GAIN,
  PURITY_MAX,
  PURITY_STEP_NAMES,
  PURITY_STEPS,
  DAO_BODY_REALM,
  INHERITANCES,
  inheritanceSlots,
  MASTERY_NAMES,
  MASTERY_XP,
  BLOODLINE_REALM,
  BODY_REALMS,
  BODY_STAGE_NAMES,
  BODY_STAGES,
  bodyRealmDef,
  GOOD_WINDOW_SEC,
  MARROW_TEMPERING,
  MIGHT_REALM,
  PERFECT_WINDOW_SEC,
  STANCE_BY_ID,
  STANCE_REALM,
  STANCES,
  stanceInTrial,
  TRIAL_PILL_SHARE,
  TRIAL_PILLS_MAX,
  TRIAL_WINDUP_SEC,
  type BloodlineDef,
  type StanceId,
  type TrialKind,
} from '../../data/bodyRoad';
import { ITEMS } from '../../data/items';
import { MONSTERS } from '../../data/combat';
import { realmTitle } from '../../data/realms';
import { TEMPER_SESSION_SEC } from '../../data/physiques';
import type { GuardQuality } from '../../engine/state';
import { playerStats } from '../../engine/stats';
import {
  awakenBlocker,
  awakenCost,
  bathBlocker,
  masteryXp,
  practisedInheritances,
  stanceLevel,
  stanceModifiers,
  stanceStrength,
  forecastOf,
  healRate,
  nextRoadRealm,
  rareStatus,
  retraining,
  ROAD_BODY,
  roadLedger,
  roadRealmDef,
  roadSessionCost,
  roadSessionsCovered,
  roadStageTarget,
  spendable,
  stanceBlocker,
  stancesOpen,
  trialBlocker,
  trialPillChoices,
  trialSetup,
  trialStones,
  bloodlineChoices,
  bloodlineDef,
  bloodlineFound,
  findProgress,
  bloodPurity,
  blendBlocker,
  blendChoices,
  foundBlocker,
  foundedName,
  foundingStance,
  purityStep,
  startPurity,
} from '../../engine/systems/bodyRoad';
import { RANKED_BY_ID } from '../../data/physiqueRanks';
import { haveForCost } from '../../engine/systems/inventory';
import { canTemper, progressPerSession, TEMPER_RESUME_HP_PCT, temperingPace } from '../../engine/systems/physique';
import { SKILL_ACTIONS } from '../../data/skills';
import { skillLevel } from '../../engine/systems/skills';
import { useGo } from '../go';
import { theName } from '../../engine/numText';
import { bodyRoadHeaderArt, trialArt } from '../art/gameArt';
import { TemperFood } from './TemperFood';
import { BodyFigure } from '../CultivatorFigure';
import { RoadSeat } from '../RoadSeat';
import { Bar, ConfirmButton, ItemQty, Modal, ModifierList } from '../components';
import { describeModifier, duration, fmt, fmtInt } from '../format';
import { SEASON_HAND_NOTE } from '../seasonHand';
import { useGame } from '../useGame';
import './world.css';

/**
 * The Body Road (data/bodyRoad.ts, docs/BODY-ROAD-PLAN.md): body refining as a second road beside the
 * qi realms. Its realms, the stage being tempered, the bath and the rare material, the trial of
 * endurance and its forecast, the stances and the bloodline.
 */
/** The trial pill counts to choose from, nought up. */
const PILL_COUNTS = Array.from({ length: TRIAL_PILLS_MAX + 1 }, (_, n) => n);

/** Bring a trial under way back on screen, from the page. */
const ReturnToTrial = createContext<() => void>(() => {});

export function BodyRoadTab({ onBody }: { onBody?: () => void } = {}) {
  const game = useGame();
  // A trial stepped away from (Escape) waits under way; the page brings it back.
  const [hidden, setHidden] = useState(false);
  const bringBack = useCallback(() => setHidden(false), []);
  return (
    <ReturnToTrial.Provider value={bringBack}>
      <div className="col stack-4">
        <div className="spread wrap" style={{ gap: 'var(--space-2)' }}>
          <RoadLine outlook={bodyOutlook(game)} />
          {/* The way back to the body it tempers (the UI review, 2026-12-09), as Your body leads here. */}
          {onBody && (
            <button type="button" className="small" onClick={onBody}>
              Back to Your body
            </button>
          )}
        </div>
        <RoadPanel />
        <StancePanel />
        <InheritancePanel />
        <TrialDialog hidden={hidden} setHidden={setHidden} />
      </div>
    </ReturnToTrial.Provider>
  );
}

const KIND_WORDS: Record<TrialKind, string> = {
  crushing: 'a few crushing blows',
  hail: 'a hail of lighter blows',
  grind: 'a long grind',
};

function RoadPanel() {
  const game = useGame();
  const s = game.state;
  const r = s.bodyRoad;
  const here = roadRealmDef(s);
  const next = nextRoadRealm(s);

  return (
    <section className="panel col" aria-labelledby="body-road">
      <div className="spread wrap">
        <h2 className="h3" id="body-road">The Body Road</h2>
        <span className="text-sm">
          {here ? (
            <>
              {here.name}{' '}
              <span className="han" aria-hidden="true">
                {here.han}
              </span>
            </>
          ) : (
            'Not yet begun'
          )}
        </span>
      </div>
      <div className="faint text-xs detail-2">
        A second road beside the qi realms: twelve body realms, each tempered in three stages and won by a trial of endurance. Your body&apos;s rank is the kind of body you
        have; the road is how deeply it is tempered.
      </div>
      <ul className="rank-ladder" aria-label="The realms of the Body Road">
        {BODY_REALMS.map((d) => (
          <li
            key={d.realm}
            className={d.realm === r.realm ? 'current' : d.realm < r.realm ? 'passed' : ''}
            title={`${d.realm} · ${d.name}, from ${realmTitle(d.qiRealm)}${d.open ? '' : ' (a later update)'}`}
            aria-label={`${d.name}${d.realm === r.realm ? ', yours' : d.realm < r.realm ? ', passed' : d.open ? '' : ', in a later update'}`}
          >
            {d.realm}
          </li>
        ))}
      </ul>

      {!next ? (
        <div className="gold">Your body has walked the whole road.</div>
      ) : !next.open ? (
        <div className="muted text-sm">
          Next: <strong>{next.name}</strong>, from {realmTitle(next.qiRealm)}. It opens in a later update.
        </div>
      ) : (
        <NextRealm />
      )}
    </section>
  );
}

function NextRealm() {
  const s = useGame().state;
  const r = s.bodyRoad;
  const next = nextRoadRealm(s)!;
  const atTrial = r.stage >= BODY_STAGES;
  const qiShort = s.player.realm < next.qiRealm;

  return (
    <div className="col stack-2">
      <h2 className="section-title">
        Toward {next.name}{' '}
        <span className="han" aria-hidden="true">
          {next.han}
        </span>{' '}
        <span className="faint text-xs">from {realmTitle(next.qiRealm)}</span>
      </h2>
      <div className="muted text-sm">{next.effect}</div>
      {qiShort && <div className="warning-text text-sm">Your {next.part} cannot take this tempering until {realmTitle(next.qiRealm)}.</div>}
      {retraining(s) && <div className="muted text-xs">A past life reached this realm: its stages retrain on half the tempering.</div>}

      {!atTrial && !qiShort && (
        <>
          <Materials />
          <TemperFood />
        </>
      )}

      <NextBath />
      <Rare />
      {atTrial && <TrialCard />}
    </div>
  );
}

/** The way to what a session is short of, beside the line that says so (DESIGN.md §4a). */
function ShortSupply() {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const short = roadSessionCost(s).find((m) => spendable(s, m.itemId) < m.qty);
  const src = short && usableSources(s, short.itemId).find((x) => x.ok && x.page);
  if (!short || !src) return null;
  const name = ITEMS[short.itemId]?.name ?? short.itemId;
  return (
    <button className="small" aria-label={`Get ${name}: ${src.hint}`} onClick={() => go(src.to ?? src.page!, src.focus)}>
      Get {name}
    </button>
  );
}

/**
 * The Body Road at the top of the page, laid out as the Cultivation page is (ui/RoadSeat.tsx): the
 * stage under way and its press, the body itself, and what it has. The rest is on the Body Road tab.
 */
export function BodySeat({ onTrial }: { onTrial: () => void }) {
  const game = useGame();
  const s = game.state;
  const r = s.bodyRoad;
  const here = roadRealmDef(s);
  const next = nextRoadRealm(s);
  const open = !!next?.open;
  const tempering = s.physique.focus === ROAD_BODY && s.action?.type === 'temper';
  const check = canTemper(game, ROAD_BODY);
  const goal = roadStageTarget(s);
  const atTrial = open && r.stage >= BODY_STAGES;
  const qiShort = !!next && s.player.realm < next.qiRealm;
  return (
    <RoadSeat
      art={bodyRoadHeaderArt()}
      artFocus="50% 33%"
      idle={!tempering}
      title={here ? here.name : 'Mortal Body'}
      stage={next && open ? `Toward ${next.name}` : next ? 'The next realm opens in a later update' : 'Your body has walked the whole road'}
      roadLabel={next ? `The stages of ${next.name}` : 'The Body Road'}
      steps={BODY_STAGE_NAMES.map((name, i) => ({ name, state: !open || i < r.stage ? (open ? 'done' : 'ahead') : i === r.stage ? 'here' : 'ahead' }))}
      gate={{ name: next ? `Trial: ${next.name}` : 'The end of the road', open: atTrial }}
      meter={
        next &&
        open && (
          <div className={`cult-meter ${atTrial ? 'ready' : ''}`}>
            <Bar kind="violet" tall value={atTrial ? goal : r.progress} max={goal} label={atTrial ? 'Every stage tempered' : `${BODY_STAGE_NAMES[r.stage]}: ${r.progress.toFixed(1)} / ${goal}`} />
            {atTrial && (
              <button className="gold-action" onClick={onTrial}>
                Go to the trial
              </button>
            )}
          </div>
        )
      }
      now={
        !next || !open ? (
          <span className="muted text-sm">Nothing to temper here yet.</span>
        ) : atTrial ? (
          <span className="muted text-sm">The stages are done. The trial into {next.name} is what is left.</span>
        ) : qiShort ? (
          <span className="warning-text text-sm">
            Your {next.part} cannot take this tempering until {realmTitle(next.qiRealm)}.
          </span>
        ) : (
          <>
            <div className="cult-decision">
              <button className={tempering ? 'danger cult-primary' : 'primary cult-primary'} disabled={!tempering && !check.ok} onClick={() => (tempering ? game.stopAction() : game.temper(ROAD_BODY))}>
                {tempering ? 'Stop tempering' : `Temper your ${next.part}`}
              </button>
              {!check.ok && !tempering && <span className="warning-text text-sm">{check.reason}</span>}
              {!check.ok && !tempering && <ShortSupply />}
            </div>
            <Session />
            <Bath />
          </>
        )
      }
      figure={<BodyFigure />}
      baseTitle="What You Have"
      base={<BodyHas />}
    />
  );
}

/** The supplies and the next trial, what the realms behind you gave, and an injury healing. */
function BodyHas() {
  const game = useGame();
  const s = game.state;
  const r = s.bodyRoad;
  const stats = playerStats(s, game.mods());
  const reached = BODY_REALMS.filter((d) => d.realm <= r.realm);
  return (
    <>
      {nextRoadRealm(s)?.open && <Ledger />}
      {reached.length === 0 && <span className="muted text-sm">No body realm reached yet.</span>}
      {reached.length > 0 && (
        <div className="col stack-1">
          {/* The realm you stand in, said; the ones behind it folded (the UI review, 2026-12-09). */}
          <div className="text-sm">
            <span className="gold">{reached[reached.length - 1].name}:</span> {reached[reached.length - 1].effect}
          </div>
          {reached.length > 1 && (
            <details className="text-sm">
              <summary className="muted text-xs">
                {reached.length - 1} earlier {reached.length === 2 ? 'realm' : 'realms'}
              </summary>
              <div className="col stack-1 mt-2">
                {reached.slice(0, -1).map((d) => (
                  <div key={d.realm}>
                    <span className="gold">{d.name}:</span> {d.effect}
                  </div>
                ))}
              </div>
            </details>
          )}
          {r.realm >= MIGHT_REALM && stats.might ? (
            <div className="text-sm">
              Body Might <strong>{fmt(stats.might)}</strong> <span className="faint text-xs">added to your Attack once{s.player.activePath === 'quan' ? ', doubled on the fist path' : ''}</span>
            </div>
          ) : null}
        </div>
      )}
      <Injury />
    </>
  );
}

/**
 * Sessions funded, the reserve kept and the next trial, said together (the Foundations audit,
 * 8 Dec 2026). The detail and every choice stay on the Body Road tab.
 */
function Ledger() {
  const s = useGame().state;
  const l = roadLedger(s);
  const atTrial = s.bodyRoad.stage >= BODY_STAGES;
  const parts: ReactNode[] = [];
  if (!atTrial) {
    parts.push(
      Number.isFinite(l.sessions) ? (
        <span key="s" className={l.sessions > 0 ? '' : 'warning-text'}>
          stock for {fmtInt(l.sessions)} {l.sessions === 1 ? 'session' : 'sessions'}
        </span>
      ) : (
        <span key="s">no materials needed</span>
      ),
    );
    if (l.baths && l.baths.need > 0) {
      parts.push(
        <span key="b" className={l.baths.have >= l.baths.need ? '' : 'warning-text'}>
          {fmtInt(Math.min(l.baths.have, l.baths.need))} of {fmtInt(l.baths.need)} baths
        </span>,
      );
    }
  }
  parts.push(
    <span key="k">
      {l.kept.length ? `keeping ${l.kept.map((k) => `${fmtInt(k.qty)} ${ITEMS[k.itemId]?.name ?? k.itemId}`).join(', ')}` : 'no reserve kept'}
    </span>,
  );
  if (l.trial) {
    parts.push(
      <span key="t">
        {atTrial ? 'now' : 'then'} the trial, {l.trial.name}, at {fmt(l.trial.stones)} spirit stones an attempt
      </span>,
    );
  }
  return (
    <div className="text-sm" aria-label="Supplies and the next trial">
      <span className="faint">Your road: </span>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="faint"> · </span>}
          {p}
        </span>
      ))}
    </div>
  );
}

function Injury() {
  const game = useGame();
  const s = game.state;
  const r = s.bodyRoad;
  if (r.injurySec <= 0) return null;
  const pills = trialPillChoices(s);
  return (
    <div className="card" role="status">
      <strong className="warning-text">Injured by the trial</strong>
      <Bar kind="hp" value={r.injuryFullSec - r.injurySec} max={r.injuryFullSec} ariaLabel="Injury healing" />
      <div className="text-sm">
        Heals in about {duration(r.injurySec / healRate(s))}
        {s.action ? <span className="faint">, faster resting with nothing under way</span> : <span className="faint">, resting</span>}. Until then Max vitality is lower,
        tempering is slower, and the trial waits.
      </div>
      {pills.length > 0 && (
        <div className="row wrap">
          {pills.map((id) => (
            <button key={id} className="small" onClick={() => game.treatInjury(id)}>
              Treat with a {ITEMS[id].name} ({fmtInt(haveForCost(s, id))})
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The session under way, or why it waits: resting back to TEMPER_RESUME_HP_PCT of vitality, which
 * looked frozen while the session bar and Stop tempering stood unchanged (a review, 2026-11-19).
 */
function Session() {
  const game = useGame();
  const s = game.state;
  const a = s.action;
  if (a?.type !== 'temper' || s.physique.focus !== ROAD_BODY) return null;
  if (a.resting) {
    const maxHp = playerStats(s, game.mods()).maxHp;
    const now = Math.floor((s.player.hp / Math.max(1, maxHp)) * 100);
    return (
      <div className="text-sm" role="status">
        <span className="warning-text">Resting</span>{' '}
        <span className="muted">
          · {now}% → {TEMPER_RESUME_HP_PCT}% vitality, then tempering goes on by itself
        </span>
      </div>
    );
  }
  return <Bar value={a.progressSec} max={TEMPER_SESSION_SEC} ariaLabel="This session" />;
}

/** Where a bath is brewed: its alchemy level, what goes into it, and a way to the recipe. */
function BathRecipe({ bath }: { bath: string }) {
  const game = useGame();
  const go = useGo();
  const recipe = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.outputs.some((o) => o.itemId === bath));
  if (!recipe) return null;
  const level = skillLevel(game.state, 'alchemy');
  return (
    <div className="col stack-1 text-xs">
      <div>
        <span className="faint">Brewed at </span>
        <span className={level < recipe.level ? 'warning-text' : ''}>Alchemy {recipe.level}</span>
        <span className="faint">
          {' '}
          (yours is {level}){recipe.realmReq ? `, from ${realmTitle(recipe.realmReq)}` : ''}:{' '}
        </span>
        {recipe.inputs.map((m) => (
          <ItemQty key={m.itemId} itemId={m.itemId} qty={m.qty} have={haveForCost(game.state, m.itemId)} />
        ))}
      </div>
      <div>
        <button className="small" onClick={() => go('skill:alchemy', `recipe:${recipe.id}`)}>
          Open the recipe
        </button>
      </div>
    </div>
  );
}

function Bath() {
  const game = useGame();
  const s = game.state;
  const next = nextRoadRealm(s)!;
  if (!next.bath) return <div className="faint text-xs">Skin Tempering needs no bath. From Flesh Tempering on, every stage does.</div>;
  const blocked = bathBlocker(s);
  const have = haveForCost(s, next.bath);
  if (s.bodyRoad.bath) return <span className="jade text-sm">The {ITEMS[next.bath].name} is soaking in for this stage.</span>;
  return (
    <div className="col stack-1">
      <div className="row wrap">
        <button className="small" disabled={!!blocked} onClick={() => game.takeBath()}>
          Take the {ITEMS[next.bath].name}
        </button>
        <span className="faint text-xs">You have {fmtInt(have)}. It lasts the whole stage, through rests and failed trials.</span>
      </div>
      {have < 1 && <BathRecipe bath={next.bath} />}
    </div>
  );
}

/**
 * In a realm's last stage, and at its trial, the bath the next realm will ask for, so the player can
 * brew it before they need it: the first, at Alchemy 32, surprised players who had never brewed.
 */
function NextBath() {
  const s = useGame().state;
  const r = s.bodyRoad;
  const after = bodyRealmDef(r.realm + 2);
  if (r.stage < BODY_STAGES - 1 || !after?.open || !after.bath) return null;
  if (haveForCost(s, after.bath) >= BODY_STAGES) return null;
  return (
    <div className="col stack-1">
      <div className="text-sm">
        <span className="faint">Ahead: </span>each stage of {after.name} needs a {ITEMS[after.bath].name}.
      </div>
      <BathRecipe bath={after.bath} />
    </div>
  );
}

/** Why the tempering goes at the pace it does: each part of a session's progress (physique.ts). */
function Pace() {
  const game = useGame();
  const p = temperingPace(game);
  const times = (v: number) => `×${v.toFixed(2).replace(/\.?0+$/, '')}`;
  const parts = [
    `qi realm ${times(p.realm)}`,
    `Body path level ${times(p.path)}`,
    `tempering bonuses +${fmtInt(p.bonusPct)}%`,
    ...(game.state.bodyRoad.realm >= 7 ? [`Marrow Washing ${times(MARROW_TEMPERING)}`] : []),
    ...(game.state.bodyRoad.injurySec > 0 ? [`an injury ${times(p.road / (game.state.bodyRoad.realm >= 7 ? MARROW_TEMPERING : 1))}`] : []),
  ];
  return (
    <div className="text-xs faint">
      Pace: {p.perSession.toFixed(2)} a session ({parts.join(', ')}). Tempering bonuses come from the Vessel, the abode's Tempering Pool, pills and gear.
    </div>
  );
}

/**
 * What stops a queued tempering first (the idle audit, phase 2): the one supply that runs out soonest,
 * when, and the nearest place to get more. Supplies take longer than the tempering itself on most of
 * the road (docs/BODY_ROAD_REPORT.md), so this, not the session count, is what a player needs to know.
 */
function RunsOutFirst() {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const first = roadSessionCost(s)
    .map((m) => ({ ...m, sessions: Math.floor(spendable(s, m.itemId) / m.qty) }))
    .sort((a, b) => a.sessions - b.sessions)[0];
  if (!first) return null;
  const name = ITEMS[first.itemId]?.name ?? first.itemId;
  const src = usableSources(s, first.itemId).find((x) => x.ok && x.page);
  return (
    <div>
      <span className="faint">
        {name} runs out first{first.sessions > 0 ? `, after ${fmtInt(first.sessions)} ${first.sessions === 1 ? 'session' : 'sessions'} (about ${duration(first.sessions * TEMPER_SESSION_SEC)})` : ': none left for a session'}.
        {src ? ` Nearest: ${src.text}${src.chance ? ' (not certain)' : ''}. ` : ' '}
      </span>
      {src && (
        <button className="small" aria-label={`Go for ${name}: ${src.hint}`} onClick={() => go(src.to ?? src.page!, src.focus)}>
          Go
        </button>
      )}
    </div>
  );
}

function Materials() {
  const game = useGame();
  const s = game.state;
  const cost = roadSessionCost(s);
  const covered = roadSessionsCovered(s);
  const left = Math.max(0, roadStageTarget(s) - s.bodyRoad.progress);
  const sessions = Math.ceil(left / progressPerSession(game));
  return (
    <div className="col stack-1">
      <div className="text-sm">
        <span className="faint">Each session spends: </span>
        {cost.map((m) => (
          <ItemQty key={m.itemId} itemId={m.itemId} qty={m.qty} have={spendable(s, m.itemId)} />
        ))}
      </div>
      <div className="text-xs">
        <span className="muted">About {duration(sessions * TEMPER_SESSION_SEC)} of tempering left in this stage</span>
        {covered < sessions ? (
          <>
            <span className="warning-text"> · supplies for {fmtInt(covered)} of {fmtInt(sessions)} sessions</span>
            <RunsOutFirst />
          </>
        ) : (
          <span className="faint"> · supplies for all of it</span>
        )}
      </div>
      <Pace />
      {sessions > 0 && (
        <div className="text-xs">
          <span className="faint">The rest of this stage needs, at your pace: </span>
          {cost.map((m) => (
            <ItemQty key={m.itemId} itemId={m.itemId} qty={m.qty * sessions} have={spendable(s, m.itemId)} />
          ))}
        </div>
      )}
      <details className="text-xs">
        <summary>Keep a reserve</summary>
        <div className="faint">A session never spends what you keep, so cores and food stay for other uses.</div>
        <div className="row wrap">
          {cost.map((m) => (
            <label key={m.itemId} className="row">
              <span>{ITEMS[m.itemId].name}</span>
              <input
                type="number"
                min={0}
                value={s.bodyRoad.keep[m.itemId] ?? 0}
                onChange={(e) => game.setRoadKeep(m.itemId, wholeOrZero(e.target.value))}
                style={{ width: 80 }}
              />
            </label>
          ))}
        </div>
      </details>
    </div>
  );
}

function Rare() {
  const game = useGame();
  const s = game.state;
  const rare = rareStatus(s);
  if (!rare) return null;
  const item = ITEMS[rare.itemId];
  const holder = MONSTERS[rare.holder]?.name ?? 'the king that holds it';
  return (
    <div className="text-sm">
      <span className="faint">Rare material: </span>
      {rare.absorbed ? (
        <span className="jade">{theName(item.name)} is in your body for this life.</span>
      ) : rare.have ? (
        <span className="jade">you hold {theName(item.name)}. It is absorbed when you face the trial.</span>
      ) : (
        <span>
          {theName(item.name)}, won from {theName(holder)}. Never sold: beat it while you walk toward this realm, and it leaves it, once a life.
        </span>
      )}
    </div>
  );
}

function TrialCard() {
  const game = useGame();
  const s = game.state;
  const r = s.bodyRoad;
  const next = nextRoadRealm(s)!;
  const setup = trialSetup(game);
  const blocked = trialBlocker(s);
  const pills = trialPillChoices(s);
  const returnToTrial = useContext(ReturnToTrial);
  if (!setup || !next.trial) return null;
  const chance = forecastOf(setup);
  const suited = STANCES.find((x) => x.suits === next.trial!.kind)!;
  const stones = trialStones(next.realm);
  return (
    <div id="body-trial" className="card col stack-2" style={{ background: 'var(--bg-2)' }}>
      <div className="spread wrap">
        <strong>
          Trial into {next.name}: {next.trial.name}
        </strong>
        <strong>{chancePct(chance)}</strong>
      </div>
      <WearForThis what="the trial" />
      <div className="muted text-sm">{next.trial.line}</div>
      <div className="faint text-xs">
        {setup.base.length} impacts, {KIND_WORDS[next.trial.kind]}, rising in force. The percentage is a forecast: how often a fair, automatic guard survives with what
        you bring. Played by hand, a better guard does better.
      </div>
      {stancesOpen(s) && (
        <div className="text-sm">
          {suited.name} suits this trial.{' '}
          {r.stance ? <span className="faint">You stand in {STANCE_BY_ID[r.stance].name}.</span> : <span className="warning-text">You hold no stance.</span>}
        </div>
      )}
      <div className="row wrap">
        <label className="row text-sm">
          <span>Bring</span>
          <select aria-label="Healing pill to bring" value={r.trialPill ?? ''} onChange={(e) => game.setTrialPills(e.target.value || null, r.trialPills || TRIAL_PILLS_MAX)}>
            <option value="">No pills</option>
            {pills.map((id) => (
              <option key={id} value={id}>
                {ITEMS[id].name} ({fmtInt(haveForCost(s, id))}), {Math.round(TRIAL_PILL_SHARE[id] * 100)}% vitality each
              </option>
            ))}
          </select>
        </label>
        {r.trialPill && (
          <label className="row text-sm">
            <span>How many</span>
            <select aria-label="How many pills to bring" value={r.trialPills} onChange={(e) => game.setTrialPills(r.trialPill, Number(e.target.value))}>
              {PILL_COUNTS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {setup.turns.length > 0 && (
        <div className="text-xs">
          <span className="faint">Turning every impact: </span>
          {setup.turns.map((t) => `${t.label} ${Math.round(t.share * 100)}%`).join(', ')}
        </div>
      )}
      {setup.giftSources.length > 0 && (
        <div className="text-xs">
          <span className="faint">Helping you: </span>
          {setup.giftSources.join('; ')}
        </div>
      )}
      <div className="text-sm">
        <span className="faint">Each attempt spends </span>
        {fmt(stones)} spirit stones<span className="faint">, kept or not. Only the pills you take are spent.</span>
      </div>
      <div className="faint text-xs">
        Failure keeps every stage you tempered, the bath and the rare material. It leaves an injury of about {next.injuryMin} minutes that has to heal before the next attempt.
      </div>
      {blocked && <div className="warning-text text-sm">{blocked}</div>}
      {r.trial ? (
        <div className="row wrap">
          <span className="text-sm">A trial is under way.</span>
          <button className="primary" onClick={returnToTrial}>
            Return to it
          </button>
          <button onClick={() => game.bodyTrialAuto()}>Let it run</button>
        </div>
      ) : (
        <div className="row wrap">
          <button
            className="primary"
            disabled={!!blocked}
            onClick={() => {
              returnToTrial();
              game.beginBodyTrial(true);
            }}
          >
            Face the trial
          </button>
          <button disabled={!!blocked} onClick={() => game.beginBodyTrial(false)}>
            Let it run
          </button>
        </div>
      )}
      <LastReport />
    </div>
  );
}

function LastReport() {
  const s = useGame().state;
  const last = s.bodyRoad.last;
  if (!last || s.bodyRoad.trial) return null;
  return (
    <div className="col stack-1" role="status">
      <strong className={last.won ? 'jade' : 'warning-text'}>{last.won ? 'The last trial: passed' : 'The last trial: broken'}</strong>
      {last.lines.map((l) => (
        <div key={l} className="text-sm">
          {l}
        </div>
      ))}
    </div>
  );
}

function StancePanel() {
  const game = useGame();
  const s = game.state;
  if (s.bodyRoad.realm < STANCE_REALM - 1) return null;
  const open = stancesOpen(s);
  const blocked = stanceBlocker(s);
  const kind = nextRoadRealm(s)?.trial?.kind ?? null;
  return (
    <section className="panel col" aria-labelledby="stances">
      <h2 className="h3" id="stances">Stances</h2>
      <div className="faint text-xs detail-2">
        {open
          ? 'There are three, by weight. Each changes how you fight, and how you stand through a trial. Switch outside a fight. A stance grows with use: a kill in it, or an impact guarded in it, teaches it. Mastery stays with you from life to life.'
          : `They open at Sinew Tempering. There are three, by weight: each changes how you fight, and how you stand through a trial.`}
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
        {STANCES.map((st) => {
          const worn = s.bodyRoad.stance === st.id;
          const level = stanceLevel(s, st.id);
          const xp = masteryXp(s, st.id);
          const nextAt = MASTERY_XP[level + 1];
          const inTrial = kind ? stanceInTrial(st.id, kind, level, s.bodyRoad.realm >= DAO_BODY_REALM) : null;
          return (
            <div key={st.id} className={`card ${worn && open ? 'active' : ''} ${open ? '' : 'locked'}`}>
              <div className="spread wrap">
                <strong>
                  {st.name}{' '}
                  <span className="han" aria-hidden="true">
                    {st.han}
                  </span>
                </strong>
                <span className="faint text-xs">{worn && open ? 'Worn' : st.weight}</span>
              </div>
              <div className="muted text-xs">{st.line}</div>
              <div className="text-xs">
                <span className="gold">{MASTERY_NAMES[level]}</span>
                {nextAt !== undefined ? (
                  <span className="faint">
                    {' '}
                    · {fmtInt(xp)} / {fmtInt(nextAt)} toward {MASTERY_NAMES[level + 1]}
                  </span>
                ) : (
                  <span className="faint"> · the stance can teach you nothing more</span>
                )}
              </div>
              {nextAt !== undefined && <Bar value={xp - MASTERY_XP[level]} max={nextAt - MASTERY_XP[level]} ariaLabel={`${st.name} mastery`} />}
              <ModifierList modifiers={stanceModifiers(st.id, stanceStrength(s, st.id))} />
              {st.stagger && <div className="text-xs">{chancePct(st.stagger.chance)} of plain strikes stagger the foe.</div>}
              <div className="text-xs">
                <span className="faint">In a trial: </span>
                {st.trialLine}
                {inTrial && <span className="faint"> Guard turns {Math.round(inTrial.guard.perfect * 100)}% perfect, {Math.round(inTrial.guard.good * 100)}% in time here.</span>}
              </div>
              {/* What switching does to the next trial (the Foundations audit, 8 Dec 2026). */}
              {open && <StanceSwitchNote to={worn ? null : (st.id as StanceId)} />}
              {open && (
                <button className="small" disabled={!!blocked} onClick={() => game.setStance(worn ? null : (st.id as StanceId))}>
                  {worn ? 'Stand down' : 'Take this stance'}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {open && blocked && <div className="faint text-xs">{blocked}.</div>}
    </section>
  );
}

/**
 * The Bloodlines tab (release 3): the six bloodlines, the one chosen at Blood Refining and its
 * awakening, a trait carried from birth, and the children who carry yours.
 */
export function BloodlineTab() {
  const s = useGame().state;
  const r = s.bodyRoad;
  const chosen = bloodlineDef(s, r.bloodline);
  const born = bloodlineDef(s, s.legacy.bodyRoad?.bornTrait);
  const carried = chosen ?? born;
  return (
    <div className="col stack-4">
      <section className="panel col" aria-labelledby="bloodline">
        <div className="spread wrap">
          <h2 className="h3" id="bloodline">Bloodline</h2>
          <span className="text-sm">{bloodlineStatus(chosen, born, r.awakened)}</span>
        </div>
        <div className="faint text-xs detail-2">
          Blood Refining, the fifth realm of the Body Road, lets you choose a bloodline. Its trait is yours as soon as you choose; awakening it gives the rest. A child can
          carry its trait, and a life born into your clan carries it from birth.
        </div>
        <BloodlineNotes />
        <ChosenBloodline />
        {carried && <PurityPanel b={carried} purity={bloodPurity(s)} />}
        {/* Where it came from and who can carry it on (the Foundations audit, 8 Dec 2026). */}
        <BloodlineLineage />
        <FoundPanel />
        <BloodCarriers />
      </section>
      <AllBloodlines />
    </div>
  );
}

/** The bloodline in a few words, beside the heading. */
function bloodlineStatus(chosen: BloodlineDef | null, born: BloodlineDef | null, awakened: boolean): string {
  if (chosen) return `${chosen.name}${awakened ? ', awakened' : ', not yet awakened'}`;
  return born ? `Born with ${born.trait.name}` : 'None yet';
}

/** Blood carried from birth, and a bloodline a past life awakened. */
function BloodlineNotes() {
  const s = useGame().state;
  const r = s.bodyRoad;
  const chosen = bloodlineDef(s, r.bloodline);
  const born = bloodlineDef(s, s.legacy.bodyRoad?.bornTrait);
  const past = bloodlineDef(s, s.legacy.bodyRoad?.bloodline);
  return (
    <>
      {born && !chosen && (
        <div className="text-sm">
          <span className="gold">{born.trait.name}</span> <span className="muted">is in your blood from birth: a child of the clan you were born into carried the {born.name}.</span>
        </div>
      )}
      {past && !r.awakened && (
        <div className="text-sm">
          <span className="muted">A past life awakened the {past.name}. Choose it again at Blood Refining and it awakens for nothing.</span>
        </div>
      )}
    </>
  );
}

/** The bloodline chosen this life and its awakening, or when you can choose one. */
function ChosenBloodline() {
  const s = useGame().state;
  const r = s.bodyRoad;
  const chosen = bloodlineDef(s, r.bloodline);
  if (!chosen) {
    if (r.realm >= BLOODLINE_REALM) return null;
    return <div className="muted text-sm">You choose at Blood Refining. Your body stands at {roadRealmDef(s)?.name ?? 'the start of the road'}.</div>;
  }
  return <BloodlineCard b={chosen}>{r.awakened ? <div className="jade text-xs">Awakened: all of it is yours for this life.</div> : <AwakenBloodline name={chosen.name} />}</BloodlineCard>;
}

/** What awakening the chosen bloodline spends, and the button. */
function AwakenBloodline({ name }: { name: string }) {
  const game = useGame();
  const s = game.state;
  const blocked = awakenBlocker(s);
  const cost = awakenCost(s);
  return (
    <div className="col stack-1">
      {cost.length > 0 ? (
        <div className="text-xs">
          <span className="faint">Awakening spends: </span>
          {cost.map((c) => (
            <ItemQty key={c.itemId} itemId={c.itemId} qty={c.qty} have={haveForCost(s, c.itemId)} />
          ))}
        </div>
      ) : (
        <div className="jade text-xs">A past life awakened it: awakening costs nothing.</div>
      )}
      <div className="row wrap">
        <button className="primary small" disabled={!!blocked} onClick={() => game.awakenBloodline()}>
          Awaken the {name}
        </button>
        {blocked && <span className="warning-text text-xs">{blocked}</span>}
      </div>
    </div>
  );
}

/** Your children who carry your blood, and how pure it runs in them. */
function BloodCarriers() {
  const s = useGame().state;
  const carriers = s.clan.children.filter((c) => c.trait);
  if (!carriers.length) return null;
  return (
    <div className="col stack-1">
      <strong className="text-sm">Your children who carry it</strong>
      {carriers.map((c) => (
        <div key={c.uid} className="text-sm">
          {c.name} inherited <span className="gold">{bloodlineDef(s, c.trait)?.trait.name}</span>
          <span className="faint">
            {' '}
            from you{c.traitPurity ? `, at purity ${c.traitPurity}` : ''}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Every bloodline there is, each with its choice while you may still make one. */
function AllBloodlines() {
  const game = useGame();
  const s = game.state;
  const canChoose = !s.bodyRoad.bloodline && s.bodyRoad.realm >= BLOODLINE_REALM;
  const hidden = BLOODLINES.filter((b) => b.find && !bloodlineFound(s, b));
  return (
    <section className="panel col" aria-labelledby="bloodlines-all">
      <h2 className="h3" id="bloodlines-all">The bloodlines</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))' }}>
        {bloodlineChoices(s).map((b) => (
          <BloodlineCard key={b.id} b={b}>
            {canChoose && (
              <ConfirmButton
                className="small"
                question={`Choose the ${b.name} bloodline for this life? It cannot be changed until your next life.`}
                confirm={`Choose the ${b.name}`}
                onConfirm={() => game.chooseBloodline(b.id)}
              >
                Choose the {b.name}
              </ConfirmButton>
            )}
          </BloodlineCard>
        ))}
      </div>
      {hidden.length > 0 && (
        <>
          <h3 className="h4">
            Still to be found ({hidden.length} of {BLOODLINES.length})
          </h3>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))' }}>
            {hidden.map((b) => (
              <div key={b.id} className="card col stack-1">
                <div className="spread wrap">
                  <strong>Not yet found</strong>
                  <span className="faint text-xs">{BLOODLINE_FAMILIES[b.family]}</span>
                </div>
                <div className="text-xs muted">{b.find!.hint}</div>
                {b.find!.count > 1 && (
                  <div className="text-xs faint">
                    {fmtInt(Math.min(b.find!.count, findProgress(s, b.find!)))} of {fmtInt(b.find!.count)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/**
 * How pure the blood runs (roadmap stage 54): the bar, the three gifts and what wakes them, and how
 * it grows purer. The gifts not yet awake are shown as the goal they are.
 */
function PurityPanel({ b, purity }: { b: BloodlineDef; purity: number }) {
  const s = useGame().state;
  const step = purityStep(purity);
  const kept = startPurity(s, b.id);
  return (
    <div className="col stack-1">
      <strong className="text-sm">Purity</strong>
      <Bar kind="hp" value={purity} max={PURITY_MAX} label={`Purity ${purity} of ${PURITY_MAX}`} />
      <ul className="plain-list col stack-1">
        {PURITY_STEPS.map((at, i) => (
          <li key={at} className="text-xs">
            <span className={i < step ? 'jade' : 'faint'}>
              {i < step ? '✓ ' : ''}
              {PURITY_STEP_NAMES[i]} at {at}:
            </span>{' '}
            <span className={i < step ? '' : 'muted'}>{b.purityGifts[i].map((m) => describeModifier(m.key, m.value)).join(', ')}</span>
          </li>
        ))}
      </ul>
      <div className="faint text-xs detail-2">
        The blood grows purer by {PURITY_GAIN.awaken} when awakened, {PURITY_GAIN.bathStage} for each stage of the road tempered in its bath, and {PURITY_GAIN.trial} for each body
        trial won. Your next life starts at half the purest you reach{kept > 0 ? ` (this life began at ${kept})` : ''}, and a child carries half of yours.
      </div>
    </div>
  );
}

/** Found a bloodline of your own (roadmap stage 54): what it asks, what it will be, and the button. */
function FoundPanel() {
  const game = useGame();
  const s = game.state;
  const founded = s.legacy.bodyRoad?.founded;
  if (founded) {
    return (
      <div className="text-sm">
        <span className="gold">The {founded.name}</span>{' '}
        <span className="muted">is founded: its {STANCE_BY_ID[founded.stance].name} Heritage and a share of the {RANKED_BY_ID[founded.body]?.name ?? 'body'} it began in pass to your children and later lives.</span>
        <BlendPanel />
      </div>
    );
  }
  if (s.bodyRoad.realm < BLOODLINE_REALM) return null;
  const blocked = foundBlocker(s);
  return (
    <div className="col stack-1">
      <strong className="text-sm">A bloodline of your own</strong>
      <div className="faint text-xs">
        From {bodyRealmDef(FOUND_REALM)?.name}, with an awakened bloodline at purity {FOUND_PURITY}, found your own: the {foundedName(s)}, its trait from the stance you have
        mastered furthest ({STANCE_BY_ID[foundingStance(s)].name}), with a fifth of your body&rsquo;s bonuses. It takes the place of the blood you carry now, awakened, at the purity you
        reached.
      </div>
      <div className="text-xs">
        <span className="faint">Founding spends: </span>
        {FOUND_COST.map((c) => (
          <ItemQty key={c.itemId} itemId={c.itemId} qty={c.qty} have={haveForCost(s, c.itemId)} />
        ))}
      </div>
      <div className="row wrap">
        <ConfirmButton
          className="small"
          disabled={!!blocked}
          question={`Found the ${foundedName(s)}? It takes the place of the bloodline you carry now, for this life and every life that chooses it.`}
          confirm="Found it"
          onConfirm={() => game.foundBloodline()}
        >
          Found the {foundedName(s)}
        </ConfirmButton>
        {blocked && <span className="warning-text text-xs">{blocked}</span>}
      </div>
    </div>
  );
}

/** Blend other bloodlines into your founded line (Zacksterkills): up to BLEND_MAX, each a share of its trait. */
function BlendPanel() {
  const game = useGame();
  const s = game.state;
  const founded = s.legacy.bodyRoad?.founded;
  if (!founded) return null;
  const blended = founded.blended ?? [];
  const choices = blendChoices(s);
  return (
    <div className="col stack-1 mt-2">
      <strong className="text-sm">
        Blended in ({blended.length} of {BLEND_MAX})
      </strong>
      {blended.length > 0 && <div className="text-xs">{blended.map((id) => BLOODLINE_BY_ID[id]?.name).join(', ')}</div>}
      {blended.length < BLEND_MAX && (
        <>
          <div className="faint text-xs">
            Any bloodline you carried to purity {FOUND_PURITY} in some life can run into your line: {Math.round(BLEND_SHARE * 100)}% of its trait goes to every carrier. Done in a life that carries
            your line, for what founding cost.
          </div>
          {choices.length === 0 ? (
            <div className="faint text-xs">No bloodline you have carried is pure enough yet.</div>
          ) : (
            <div className="row wrap">
              {choices.map((b) => {
                const blocked = blendBlocker(s, b.id);
                return (
                  <ConfirmButton
                    key={b.id}
                    className="small"
                    disabled={!!blocked}
                    title={blocked ?? undefined}
                    question={`Blend the ${b.name} into the ${founded.name}? It cannot be taken out again.`}
                    confirm="Blend it"
                    onConfirm={() => game.blendBloodline(b.id)}
                  >
                    Blend in the {b.name}
                  </ConfirmButton>
                );
              })}
            </div>
          )}
          {choices.length > 0 && blendBlocker(s, choices[0].id) && <span className="warning-text text-xs">{blendBlocker(s, choices[0].id)}</span>}
        </>
      )}
    </div>
  );
}

/** The inheritances of the body (release 2): found in the world, kept in every life, practised a few at a time. */
function InheritancePanel() {
  const game = useGame();
  const s = game.state;
  if (s.bodyRoad.realm < 1 && !(s.legacy.bodyRoad?.inheritances.length ?? 0)) return null;
  const learned = new Set(s.legacy.bodyRoad?.inheritances ?? []);
  const practised = new Set(practisedInheritances(s).map((d) => d.id));
  const slots = inheritanceSlots(s.bodyRoad.realm);
  return (
    <section className="panel col" aria-labelledby="inheritances">
      <div className="spread wrap">
        <h2 className="h3" id="inheritances">Inheritances</h2>
        <span className="text-sm">
          {practised.size} of {slots} practised
        </span>
      </div>
      <div className="faint text-xs detail-2">
        Body arts left where the strong fell. A king may leave one when it falls, once your body can understand it. Found once, they are yours in every life. Each gives a body art,
        and a skill of its own in a trial. A second can be practised from Golden Body, a third from the Saint Body.
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))' }}>
        {INHERITANCES.map((d) => {
          const known = learned.has(d.id);
          const on = practised.has(d.id);
          return (
            <div key={d.id} className={`card col stack-1 ${on ? 'active' : ''} ${known ? '' : 'locked'}`}>
              {known ? (
                <>
                  <div className="spread wrap">
                    <strong>
                      {d.name}{' '}
                      <span className="han" aria-hidden="true">
                        {d.han}
                      </span>
                    </strong>
                    <span className="faint text-xs">{on ? 'Practised' : 'Found'}</span>
                  </div>
                  <div className="muted text-xs">{d.art}</div>
                  <ModifierList modifiers={d.modifiers} />
                  <div className="text-xs">
                    <span className="faint">In a trial: </span>
                    {d.skill}
                  </div>
                  <button className="small" disabled={!on && practised.size >= slots} onClick={() => game.togglePractise(d.id)}>
                    {on ? 'Set it down' : practised.size >= slots ? 'Every slot is taken' : 'Practise it'}
                  </button>
                </>
              ) : (
                <>
                  <strong className="text-sm">Not yet found</strong>
                  <div className="muted text-xs">{d.hint}</div>
                  <div className="faint text-xs">
                    {s.bodyRoad.realm >= d.realm ? 'Your body could understand it now.' : `Your body could understand it from ${bodyRealmDef(d.realm)?.name}.`}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** A bloodline: its family, the trait a child can inherit, and what awakening it gives. */
function BloodlineCard({ b, children }: { b: BloodlineDef; children?: ReactNode }) {
  return (
    <div className="card col stack-1">
      <div className="spread wrap">
        <strong>
          {b.name}{' '}
          <span className="han" aria-hidden="true">
            {b.han}
          </span>
        </strong>
        <span className="faint text-xs">{BLOODLINE_FAMILIES[b.family]}</span>
      </div>
      <div className="text-xs">
        <span className="gold">{b.trait.name}.</span> <span className="muted">{b.trait.text}</span>
        <span className="faint"> A child can inherit it.</span>
      </div>
      <div className="text-xs">
        <span className="faint">Awakened: </span>
        {b.awakened}
      </div>
      {children}
    </div>
  );
}

// ── The trial, played ───────────────────────────────────────────────────────────────────────────

const GUARD_WORDS: Record<GuardQuality | 'dodge', string> = {
  perfect: 'A perfect guard',
  good: 'Guarded in time',
  miss: 'No guard',
  dodge: 'Slipped it',
};

/**
 * The trial on screen: played, stepped away from (Escape), or just ended. Whether one has just ended
 * is worked out while drawing, from whether one was under way the last time (React's way of keeping a
 * previous value), so no effect sets state.
 */
function TrialDialog({ hidden, setHidden }: { hidden: boolean; setHidden: (h: boolean) => void }) {
  const s = useGame().state;
  const run = s.bodyRoad.trial;
  const [result, setResult] = useState(false);
  const [had, setHad] = useState(!!run);
  if (had !== !!run) {
    setHad(!!run);
    // One that ends while on screen says how it went.
    if (!run && !hidden) setResult(true);
  }

  if (result && !run && s.bodyRoad.last) {
    const last = s.bodyRoad.last;
    const def = BODY_REALMS[last.realm - 1];
    return (
      <Modal title={last.won ? `${def.name} reached` : `${def.trial?.name ?? 'The trial'}: broken`} seal={def.han} onClose={() => setResult(false)}>
        <div className="col stack-2" role="status">
          {last.lines.map((l) => (
            <div key={l} className="text-sm">
              {l}
            </div>
          ))}
          <button className="primary" onClick={() => setResult(false)}>
            Close
          </button>
        </div>
      </Modal>
    );
  }
  if (!run || hidden) return null;
  return <TrialPlay onHide={() => setHidden(true)} />;
}

/**
 * The trial of endurance, played: each impact winds up across the bar, and a guard pressed in the last
 * moment before it lands turns the most. Escape steps away; it waits, under way, for you to return.
 */
function TrialPlay({ onHide }: { onHide: () => void }) {
  const game = useGame();
  const run = game.state.bodyRoad.trial!;
  const def = BODY_REALMS[run.realm - 1];
  const last = run.blows[run.blows.length - 1];

  return (
    <Modal title={def.trial?.name ?? 'The trial'} seal={def.han} onClose={onHide} art={trialArt(run.realm)}>
      <div className="col stack-2">
        <div className="muted text-sm">{def.trial?.line}</div>
        <Bar kind="hp" tall trail value={run.hp} max={run.maxHp} label={`Vitality ${fmtInt(Math.max(0, run.hp))} / ${fmtInt(run.maxHp)}`} />
        {/* A fresh windup for every impact: its timer and its guard start again with it. */}
        <Impact key={run.index} />
        <div className="text-sm" role="status" aria-live="polite">
          {last ? (
            <>
              {GUARD_WORDS[last.guard]}: {last.guard === 'dodge' ? 'it missed you entirely.' : `took ${fmtInt(last.taken)} of ${fmtInt(last.force)}.`}
              {last.restored ? ` River gave back ${fmtInt(last.restored)}.` : ''}
            </>
          ) : (
            game.state.legacy.seasonal ? SEASON_HAND_NOTE : 'Press Guard as the bar reaches the marked end: the closer to the impact, the more it turns.'
          )}
        </div>
        <div className="faint text-xs">Escape steps away; the trial waits, under way, until you return or let it run.</div>
      </div>
    </Modal>
  );
}

/** One impact: a breath, then its windup; it lands when the bar fills, met with the guard pressed. */
function Impact() {
  // Each impact's guard takes the focus as it begins, so Space or Enter answers the blow without a
  // click; the button is never disabled, so the focus stays on it from one impact to the next.
  const guardButton = useRef<HTMLButtonElement>(null);
  useEffect(() => guardButton.current?.focus(), []);
  const game = useGame();
  const run = game.state.bodyRoad.trial!;
  const [elapsed, setElapsed] = useState(0);
  const [breath, setBreath] = useState(true);
  const [pressed, setPressed] = useState<GuardQuality | null>(null);
  const start = useRef(0);
  const pressedRef = useRef<GuardQuality | null>(null);

  useEffect(() => {
    let frame = 0;
    const pause = window.setTimeout(() => {
      setBreath(false);
      start.current = performance.now();
      const step = () => {
        const t = (performance.now() - start.current) / 1000;
        if (t >= TRIAL_WINDUP_SEC) {
          game.bodyTrialGuard(pressedRef.current ?? 'miss');
          return;
        }
        setElapsed(t);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, 900);
    return () => {
      window.clearTimeout(pause);
      cancelAnimationFrame(frame);
    };
  }, [game]);

  function guard() {
    // Pressed while still breathing, or pressed already: nothing. Pressed too early: the guard drops.
    if (breath || pressedRef.current) return;
    const left = TRIAL_WINDUP_SEC - (performance.now() - start.current) / 1000;
    // After the impact has landed (a press the next frame had not yet resolved), it is too late, not perfect.
    const q: GuardQuality = left < 0 ? 'miss' : left <= PERFECT_WINDOW_SEC ? 'perfect' : left <= GOOD_WINDOW_SEC ? 'good' : 'miss';
    pressedRef.current = q;
    setPressed(q);
  }

  const force = run.forces[run.index];
  const heavy = !!run.heavy?.[run.index];
  const perfectAt = 1 - PERFECT_WINDOW_SEC / TRIAL_WINDUP_SEC;
  const goodAt = 1 - GOOD_WINDOW_SEC / TRIAL_WINDUP_SEC;

  return (
    <>
      <div className="spread wrap text-sm">
        <span>
          Impact {run.index + 1} of {run.forces.length}
          {run.stance ? <span className="faint">, in {STANCE_BY_ID[run.stance].name}</span> : null}
        </span>
        <span>
          Coming: <strong className={heavy ? 'warning-text' : ''}>{fmtInt(force)}</strong>
          {heavy ? <span className="warning-text">, a heavy blow</span> : null}
        </span>
      </div>
      <div className="trial-windup" aria-hidden="true">
        <div className="zone good" style={{ left: `${goodAt * 100}%` }} />
        <div className="zone perfect" style={{ left: `${perfectAt * 100}%` }} />
        <div className="fill" style={{ transform: `scaleX(${breath ? 0 : elapsed / TRIAL_WINDUP_SEC})` }} />
      </div>
      <div className="spread text-xs faint" aria-hidden="true">
        <span>{breath ? 'Breathe' : 'It winds up'}</span>
        <span>In time, then perfect</span>
      </div>
      <div className="row wrap">
        {/* Never disabled, so it keeps the focus from one impact to the next. */}
        <button ref={guardButton} className="primary" onClick={guard} aria-label={pressed ? GUARD_WORDS[pressed] : `Guard against impact ${run.index + 1}`}>
          {pressed ? GUARD_WORDS[pressed] : breath ? 'Ready' : 'Guard'}
        </button>
        {run.pill && run.pills > 0 && (
          <button onClick={() => game.bodyTrialPill()} disabled={run.hp >= run.maxHp}>
            Take a {ITEMS[run.pill].name} ({run.pills} left, +{Math.round((TRIAL_PILL_SHARE[run.pill] ?? 0) * 100)}%)
          </button>
        )}
        <button onClick={() => game.bodyTrialAuto()}>Let it run</button>
      </div>
    </>
  );
}

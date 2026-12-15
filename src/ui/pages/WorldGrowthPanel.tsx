import { lazy, Suspense, useState } from 'react';
import { ALL_DAO_ORDER, DAOS } from '../../data/daos';
import { MAIN_DAO_REGION } from '../../data/worlds';
import { ITEMS } from '../../data/items';
import {
  BOLT_EVERY_SEC, DREAM_MAX_SEC, DRIFT_MAX, DRIFT_PACE, GARDEN_BEDS, GARDEN_GOODS, GARDEN_PACE, OMEN_NAMES, SPIRIT_BOUND_PACE, SPIRITS_MAX,
  EXPEDITION_FROM_STAGE, MONUMENTS, RULE_INFO, SANCTUARY, STEP_REALM, TIDE_STORES_MAX, TIME_LANDS, WORLD_KIND_NAMES, WORLD_STAGE_SAYS, WORLD_STAGES,
} from '../../data/worldGrowth';
import { realmTitle } from '../../data/realms';
import { itemCount } from '../../engine/systems/inventory';
import {
  canStoreTide, currentPaces, MONUMENT_SWORD_REALM, monumentSwords, stewardOf, stewardShare, offeringFor, smallWorldKey, stepBlocker, stepProgress, stewardLedger, tendingPace,
  heldWholePace, tideLevel, worldDev, worldName, worldRule, worldStage,
} from '../../engine/systems/worldGrowth';
import { updateSettings, useSettings } from '../../platform/settings';
import type { WorldEntry } from '../../world3d/galaxy/catalogue';
import { worldKind } from '../../world3d/galaxy/planet';
import { canDrawGalaxy } from '../../world3d/galaxy/view';
import { Bar } from '../components';
import { describeModifier, duration, fmtInt } from '../format';
import { activeSanctuaries, sanctuaryBonus, sanctuaryName, sanctuarySlots } from '../../engine/systems/sanctuaries';
import { expeditionBlocker, expeditionCost, expeditionHaul, expeditionHours, expeditionSlots } from '../../engine/systems/expeditions';
import { mainWorldLit } from '../../engine/systems/worlds';
import { useGame } from '../useGame';
import { useGo } from '../go';
import { setCameFrom } from '../cameFrom';
import { SanctuaryWhen, TendingGate } from '../FoundationsThreeThousand'; // the Foundations audit, 8 Dec 2026
import { anySanctuary } from '../../engine/systems/foundationsThreeThousand';

const WorldPlanet = lazy(() => import('../../world3d/galaxy/WorldPlanet'));

/**
 * A lit world up close (roadmap stage 42, release 3): the planet itself, how far it has grown, its
 * next offering, tending it, and the four worlds' own rules.
 */
export function WorldGrowthPanel({ world }: { world: WorldEntry }) {
  const game = useGame();
  const s = game.state;
  const { lightWalk, reducedMotion, planetHidden } = useSettings();
  const key = world.daoId ?? smallWorldKey(world.small ?? 0);
  const region = world.region;
  const stage = worldStage(s, key);
  const dev = worldDev(s, key);
  const tending = s.action?.type === 'tendWorld' && s.action.world === key;
  const blocker = stepBlocker(s, key);
  const offering = offeringFor(s, key, region);
  const { done, need } = stepProgress(s, key);
  const now = Date.now();
  const pace = tendingPace(s, key, now);
  const rule = worldRule(key);
  const haveGoods = offering ? itemCount(s, offering.itemId) : 0;
  const canPay = !!offering && haveGoods >= offering.qty && s.spiritStones >= offering.stones;

  return (
    <div className="col" style={{ gap: 8 }}>
      {canDrawGalaxy() && !planetHidden && (
        <Suspense fallback={<div className="galaxy-planet galaxy-waiting">The world turns toward you…</div>}>
          <WorldPlanet world={world} stage={stage} light={lightWalk} still={reducedMotion} />
        </Suspense>
      )}
      {/* Kept on this device, like the galaxy's "List only": a slower laptop need not draw it. */}
      {canDrawGalaxy() && (
        <button type="button" className="small" style={{ alignSelf: 'flex-start' }} onClick={() => updateSettings({ planetHidden: !planetHidden })}>
          {planetHidden ? 'Show the planet' : 'Hide the planet'}
        </button>
      )}
      <span className="text-sm muted">{WORLD_KIND_NAMES[worldKind(world)]}.</span>

      <ol className="world-steps" aria-label="How far this world has grown">
        {WORLD_STAGES.map((name, i) => (
          <li key={name} className={i < stage ? 'done' : i === stage ? 'here' : ''} aria-current={i === stage ? 'step' : undefined}>
            {name}
          </li>
        ))}
      </ol>
      <span className="text-sm">{WORLD_STAGE_SAYS[stage]}</span>

      {stage < SANCTUARY && (
        <div className="col" style={{ gap: 6 }}>
          <strong className="text-sm">Toward {WORLD_STAGES[stage + 1]}</strong>
          {blocker && <span className="text-sm muted">{blocker}</span>}
          {!blocker && !dev?.paid && offering && (
            <>
              <span className="text-sm">
                Offering: {fmtInt(offering.qty)} {ITEMS[offering.itemId]?.name ?? offering.itemId} (you have {fmtInt(haveGoods)}) and {fmtInt(offering.stones)} spirit stones.
              </span>
              <div className="row wrap" style={{ gap: 6 }}>
                <button type="button" className={canPay ? 'small primary' : 'small'} disabled={!canPay} onClick={() => game.offerToWorld(key, region)}>
                  Make the offering
                </button>
              </div>
            </>
          )}
          {!blocker && dev?.paid && (
            <>
              <Bar
                kind="gold"
                value={done}
                max={need}
                label={`${duration(done)} of ${duration(need)}${tending ? ` · ${duration((need - done) / Math.max(0.01, pace))} at this pace` : ''}`}
                ariaLabel="Tending toward the next step"
              />
              <div className="row wrap" style={{ gap: 6 }}>
                <button type="button" className={`small ${tending ? 'danger' : 'primary'}`} onClick={() => (tending ? game.stopAction() : game.tendWorld(key))}>
                  {tending ? 'Stop tending' : 'Tend this world'}
                </button>
                {pace !== 1 && <span className="text-sm muted">Pace now: ×{pace.toFixed(2)}</span>}
                {/* The Dao of the World, at the place it works (a player, 2026-11-21). */}
                <span className="faint text-xs">
                  {heldWholePace(s) > 1
                    ? `Dao of the World, Held Whole: ×${heldWholePace(s).toFixed(2)} of that pace.`
                    : 'The Dao of the World, slotted at Dao Seed or beyond, would quicken this (Held Whole).'}
                </span>
              </div>
            </>
          )}
          {stage + 1 < SANCTUARY && <span className="text-sm muted">The step after needs {realmTitle(STEP_REALM[stage + 1])}.</span>}
        </div>
      )}

      {/* Folded away until this world can be tended, saying when (the Foundations audit, 8 Dec 2026). */}
      <TendingGate worldKey={key}>
        {stage < SANCTUARY && <Steward worldKey={key} region={region} />}
        {rule && stage < SANCTUARY && <RulePanel worldKey={key} region={region} tending={tending || (dev?.steward !== undefined && !!dev.paid)} now={now} />}
      </TendingGate>
      <SanctuaryWhen worldKey={key} />
      {stage >= SANCTUARY && <Sanctuary worldKey={key} />}
      {stage >= EXPEDITION_FROM_STAGE && <Harbour worldKey={key} now={now} />}
    </div>
  );
}

/** A disciple to tend this world for you (release 4). */
function Steward({ worldKey: key, region }: { worldKey: string; region: string }) {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  const dev = worldDev(s, key);
  const disciples = s.lineage.disciples;
  const current = disciples.find((d) => d.uid === dev?.steward);
  const [pick, setPick] = useState<number | null>(null);
  const chosen = pick ?? disciples.find((d) => !stewardOf(s, d.uid))?.uid ?? disciples[0]?.uid ?? null;
  return (
    <div className="col" style={{ gap: 4 }}>
      <strong className="text-sm">Steward</strong>
      {current ? (
        <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
          <span className="text-sm">
            {current.name} tends it for you at {Math.round(stewardShare(s, current.uid) * 100)}% of your pace{dev?.paid ? '' : ', once the offering is made'}.
          </span>
          <button type="button" className="small" onClick={() => game.setSteward(key, region, null)}>
            Call {current.name} back
          </button>
        </div>
      ) : disciples.length === 0 ? (
        // By the page's own name, with the way there and back: it said "the Lineage page", which no
        // page is called, to a sect master with 44 disciples and none of their own (a review, 2026-11-28).
        <div className="col" style={{ gap: 4 }}>
          <span className="text-sm muted">
            A disciple of your own could tend this world while you do other things. A sect&rsquo;s disciples serve the sect: a steward is one you have taken on yourself,
            at your door on Master &amp; Disciples.
          </span>
          <div>
            <button
              type="button"
              className="small"
              onClick={() => {
                setCameFrom({ to: 'lineage', page: 'galaxy', focus: `world:${key}`, label: worldName(key) });
                go('lineage', 'lineage:door');
              }}
            >
              Recruit a personal disciple
            </button>
          </div>
        </div>
      ) : (
        <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
          <select aria-label="Disciple to send" value={chosen ?? ''} onChange={(e) => setPick(Number(e.target.value))}>
            {disciples.map((d) => {
              const away = stewardOf(s, d.uid);
              return (
                <option key={d.uid} value={d.uid}>
                  {d.name}, {Math.round(stewardShare(s, d.uid) * 100)}% of your pace{away ? ' (tending another world)' : ''}
                </option>
              );
            })}
          </select>
          <button type="button" className="small" disabled={chosen === null} onClick={() => chosen !== null && game.setSteward(key, region, chosen)}>
            Send them to tend it
          </button>
        </div>
      )}
    </div>
  );
}

/** A sanctuary made active, or rested (release 4). */
function Sanctuary({ worldKey: key }: { worldKey: string }) {
  const game = useGame();
  const s = game.state;
  const active = activeSanctuaries(s);
  const on = active.includes(key);
  const full = active.length >= sanctuarySlots(s);
  return (
    <div className="card col world-rule" style={{ gap: 6 }}>
      <strong>{on ? 'An active sanctuary' : 'A sanctuary at rest'}</strong>
      <span className="text-sm">While active: {sanctuaryBonus(s, key).map((m) => describeModifier(m.key, m.value)).join(', ')}.</span>
      <span className="text-sm muted">
        {active.length} of {sanctuarySlots(s)} sanctuaries active. Your realm allows more at Earth Immortal and at Dao Ancestor; changing them is free.
      </span>
      <div className="row wrap" style={{ gap: 6 }}>
        <button type="button" className={`small ${on ? '' : 'primary'}`} disabled={!on && full} onClick={() => game.setSanctuary(key, !on)}>
          {on ? 'Let it rest' : 'Make it active'}
        </button>
        {!on && full && <span className="text-sm muted">Rest another first.</span>}
      </div>
    </div>
  );
}

/** The worlds a ship can go to: your great Daos' lit worlds and the worlds you have grown. */
function destinations(s: ReturnType<typeof useGame>['state'], from: string): { key: string; name: string; region: string }[] {
  const out: { key: string; name: string; region: string }[] = [];
  for (const id of ALL_DAO_ORDER) if (id !== from && mainWorldLit(s, id)) out.push({ key: id, name: DAOS[id].name, region: MAIN_DAO_REGION[id] });
  for (const [k, d] of Object.entries(s.legacy.worlds ?? {})) {
    if (k === from || k in DAOS || d.stage <= 0) continue;
    // Its own name, so two grown worlds of one region are told apart (a review, 2026-11-18).
    out.push({ key: k, name: worldName(k), region: d.region });
  }
  return out;
}

/** Send a ship from this world (release 4). */
function Harbour({ worldKey: key, now }: { worldKey: string; now: number }) {
  const game = useGame();
  const s = game.state;
  const out = (s.legacy.expeditions ?? []).find((e) => e.from === key);
  const options = destinations(s, key);
  const [pick, setPick] = useState('');
  const target = options.find((o) => o.key === pick) ?? options[0];
  const home = worldDev(s, key)?.region ?? '';
  const hours = target ? expeditionHours(home, target.region) : 0;
  const blocker = target ? expeditionBlocker(s, key, target.key, target.region) : 'There is no other lit world to sail to yet.';
  const haul = target ? expeditionHaul(s, worldStage(s, key), target.region) : null;
  return (
    <div className="col" style={{ gap: 4 }}>
      <strong className="text-sm">Expedition</strong>
      {out ? (
        <span className="text-sm">
          Its ship is out to {out.toRegion}, home in {duration((out.back - now) / 1000)}.
        </span>
      ) : (
        <>
          {options.length > 0 && (
            <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
              <select aria-label="Where the ship goes" value={target?.key ?? ''} onChange={(e) => setPick(e.target.value)}>
                {options.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.name} · {o.region} · {expeditionHours(home, o.region)} h there and back
                  </option>
                ))}
              </select>
              <button type="button" className="small" disabled={!!blocker} onClick={() => target && game.sendExpedition(key, target.key, target.region)}>
                Send a ship
              </button>
            </div>
          )}
          <span className="text-sm muted">
            {target ? `${hours} hours there and back, for ${fmtInt(expeditionCost(s, hours))} spirit stones. It brings back ${haul ? `${haul.qty} ${ITEMS[haul.itemId]?.name ?? haul.itemId}` : `goods of ${target.region}`}, insight into its Dao, and sometimes a rare find.` : ''}
            {blocker ? ` ${blocker}` : ''}
          </span>
        </>
      )}
    </div>
  );
}

/**
 * Your sanctuaries, your ships and your stewards (release 4). `onWorld` opens a world by its key: the
 * steward ledger's names are buttons to it, those waiting on you first.
 */
export function WorldsSummary({ onWorld }: { onWorld?: (key: string) => void } = {}) {
  const s = useGame().state;
  const ledger = stewardLedger(s);
  const sanctuaries = activeSanctuaries(s);
  const ships = s.legacy.expeditions ?? [];
  const stewards = Object.values(s.legacy.worlds ?? {}).filter((d) => d.steward !== undefined).length;
  const grown = Object.values(s.legacy.worlds ?? {}).filter((d) => d.stage > 0).length;
  // Shown from the first steward on, Seed worlds and all: that is when a player most needs to find it (a review).
  if (!grown && !ships.length && !ledger.length) return null;
  const now = Date.now();
  return (
    <div className="card col" style={{ gap: 4 }}>
      <strong>Your worlds</strong>
      <span className="text-sm">
        {/* Sanctuaries counted once one is grown (the Foundations audit, 8 Dec 2026). */}
        {grown} grown past Seed · {anySanctuary(s) ? `${sanctuaries.length} of ${sanctuarySlots(s)} sanctuaries active · ` : ''}{ships.length} of {expeditionSlots(s)} ships out · {stewards}{' '}
        {stewards === 1 ? 'steward' : 'stewards'} at work
      </span>
      {sanctuaries.length > 0 && <span className="text-sm muted">Active: {sanctuaries.map((k) => sanctuaryName(s, k)).join(', ')}.</span>}
      {ships.map((e, i) => (
        <span key={i} className="text-sm muted">
          A ship to {e.toRegion}, home in {duration((e.back - now) / 1000)}.
        </span>
      ))}
      {ledger.length > 0 && (
        <ul className="steward-ledger col" aria-label="Your stewards" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
          {ledger.map((l) => (
            <li key={l.uid} className="text-sm">
              <strong>{l.name}</strong> ·{' '}
              {onWorld ? (
                <button type="button" className="link-button" onClick={() => onWorld(l.key)}>
                  {l.world}
                </button>
              ) : (
                l.world
              )}{' '}
              · {l.stage} · <span className={l.waiting ? 'warning-text' : 'muted'}>{l.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RulePanel({ worldKey: key, region, tending, now }: { worldKey: string; region: string; tending: boolean; now: number }) {
  const game = useGame();
  const s = game.state;
  const rule = worldRule(key)!;
  const dev = worldDev(s, key);
  const info = RULE_INFO[rule];
  const stage = worldStage(s, key);
  return (
    <div className="card col world-rule" style={{ gap: 6 }}>
      <strong>{info.name}</strong>
      <span className="text-sm muted">{info.says}</span>

      {rule === 'eruptions' && stage < SANCTUARY && (
        <div className="col" style={{ gap: 4 }}>
          {[0, 1, 2].map((i) => {
            const p = dev?.vents?.[i] ?? 0;
            return (
              <div key={i} className="row" style={{ gap: 8, alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <Bar kind="hp" value={p} max={100} label={`Vent ${i + 1}: ${Math.floor(p)}%`} ariaLabel={`Vent ${i + 1} pressure`} />
                </div>
                <button type="button" className="small" aria-label={`Send vent ${i + 1} down a valley`} disabled={!tending || p < 1} onClick={() => game.worldRuleAct({ kind: 'vent', vent: i }, key, region)}>
                  Send it down a valley
                </button>
              </div>
            );
          })}
          {!tending && <span className="text-sm muted">The vents fill only while you tend this world.</span>}
        </div>
      )}

      {rule === 'monuments' && <Monuments worldKey={key} region={region} />}

      {rule === 'bolts' && (
        <div className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            {(dev?.boltOpen ?? 0) > 0
              ? `A bolt is coming down: ${Math.ceil(dev!.boltOpen!)} seconds of tending to catch it.`
              : tending
                ? `The next bolt in about ${duration(dev?.boltIn ?? BOLT_EVERY_SEC)} of tending.`
                : 'Bolts come down only while the world is tended.'}
          </span>
          <div className="row wrap" style={{ gap: 6 }}>
            <button type="button" className={(!tending || (dev?.boltOpen ?? 0) <= 0) ? 'small' : 'small primary'} disabled={!tending || (dev?.boltOpen ?? 0) <= 0} onClick={() => game.worldRuleAct({ kind: 'catchBolt' }, key, region)}>
              Catch the bolt
            </button>
          </div>
        </div>
      )}

      {rule === 'gardens' && (
        <div className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            Beds planted: {dev?.beds ?? 0} of {GARDEN_BEDS}
            {(dev?.beds ?? 0) > 0 ? ` · tending this step ${Math.round((dev?.beds ?? 0) * GARDEN_PACE * 100)}% faster` : ''}
          </span>
          {dev?.paid ? (
            <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
              <button
                type="button"
                className="small"
                disabled={(dev.beds ?? 0) >= GARDEN_BEDS || itemCount(s, offeringFor(s, key, region)?.itemId ?? '') < GARDEN_GOODS}
                onClick={() => game.worldRuleAct({ kind: 'plantBed' }, key, region)}
              >
                Plant a bed
              </button>
              <span className="text-sm muted">
                {GARDEN_GOODS} {ITEMS[offeringFor(s, key, region)?.itemId ?? '']?.name ?? 'goods'} a bed (you have {fmtInt(itemCount(s, offeringFor(s, key, region)?.itemId ?? ''))}).
              </span>
            </div>
          ) : (
            <span className="text-sm muted">The beds can be planted once this step&apos;s offering is made.</span>
          )}
        </div>
      )}

      {rule === 'spirits' && (
        <div className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            Restless spirits waiting: {dev?.spirits ?? 0} of {SPIRITS_MAX} · bound for the next step: {dev?.bound ?? 0}
            {(dev?.boundNow ?? 0) > 0 ? ` · ${dev!.boundNow} bound spirits speed this step ${Math.round(dev!.boundNow! * SPIRIT_BOUND_PACE * 100)}%` : ''}
          </span>
          <div className="row wrap" style={{ gap: 6 }}>
            <button type="button" className="small" disabled={!dev?.paid || (dev?.spirits ?? 0) <= 0} onClick={() => game.worldRuleAct({ kind: 'restSpirit' }, key, region)}>
              Lay one to rest
            </button>
            <button type="button" className="small" disabled={!dev?.paid || (dev?.spirits ?? 0) <= 0 || (dev?.bound ?? 0) >= SPIRITS_MAX} onClick={() => game.worldRuleAct({ kind: 'bindSpirit' }, key, region)}>
              Bind one to the world
            </button>
          </div>
        </div>
      )}

      {rule === 'omens' && (
        <div className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            {dev?.omen ? `In the sky: ${OMEN_NAMES[dev.omen]}.` : 'Nothing in the sky yet.'}
            {(dev?.clearSec ?? 0) > 0 ? ` A clear sky for ${duration(dev!.clearSec!)} more of tending.` : ''}
            {(dev?.extraGoods ?? 0) > 0 ? ` Wandering stars will bring ${dev!.extraGoods} goods when the world grows.` : ''}
          </span>
          <div className="row wrap" style={{ gap: 6 }}>
            <button type="button" className={dev?.omen ? 'small primary' : 'small'} disabled={!dev?.omen} onClick={() => game.worldRuleAct({ kind: 'readOmen' }, key, region)}>
              Read the omen
            </button>
          </div>
        </div>
      )}

      {rule === 'dreams' && (
        <div className="col" style={{ gap: 4 }}>
          <Bar kind="violet" value={dev?.dreams ?? 0} max={DREAM_MAX_SEC} label={`Dreamed: ${duration(dev?.dreams ?? 0)} of tending`} ariaLabel="What the world has dreamed" />
          <div className="row wrap" style={{ gap: 6 }}>
            <button type="button" className={(!dev?.paid || (dev?.dreams ?? 0) < 1) ? 'small' : 'small primary'} disabled={!dev?.paid || (dev?.dreams ?? 0) < 1} onClick={() => game.worldRuleAct({ kind: 'wakeDream' }, key, region)}>
              Wake the world
            </button>
            {!dev?.paid && <span className="text-sm muted">It dreams once this step&apos;s offering is made.</span>}
          </div>
        </div>
      )}

      {rule === 'fragments' && (
        <div className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            Fragments drifted off: {dev?.drifted ?? 0} of {DRIFT_MAX}
            {(dev?.drifted ?? 0) > 0 ? ` · tending ${Math.round((dev?.drifted ?? 0) * DRIFT_PACE * 100)}% slower` : ''}
          </span>
          <div className="row wrap" style={{ gap: 6 }}>
            <button type="button" className="small" disabled={!dev?.paid || (dev?.drifted ?? 0) <= 0} onClick={() => game.worldRuleAct({ kind: 'pullFragment' }, key, region)}>
              Pull one back
            </button>
          </div>
        </div>
      )}

      {rule === 'currents' && stage < SANCTUARY && (
        <div className="col" style={{ gap: 4 }}>
          {TIME_LANDS.map((name, i) => {
            const paces = dev ? currentPaces(dev, key) : TIME_LANDS.map(() => 1);
            const each = stepProgress(s, key).need / TIME_LANDS.length;
            const here = (dev?.land ?? 0) === i;
            return (
              <div key={name} className="row" style={{ gap: 8, alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <Bar kind="violet" value={Math.min(each, dev?.lands?.[i] ?? 0)} max={each} label={`${name} · current ×${paces[i].toFixed(1)}`} ariaLabel={`The land of ${name}`} />
                </div>
                <button type="button" className={`small ${here ? 'active' : ''}`} aria-label={`Tend the land of ${name}`} aria-pressed={here} onClick={() => game.worldRuleAct({ kind: 'land', land: i }, key, region)}>
                  {here ? 'Tending' : 'Tend'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {rule === 'tides' && (
        <div className="col" style={{ gap: 4 }}>
          <Bar kind="qi" value={tideLevel(now)} max={1} label={`The tide: ${Math.round(tideLevel(now) * 100)}%`} ariaLabel="The tide" />
          <span className="text-sm">
            Stored: {dev?.tides ?? 0} of {TIDE_STORES_MAX}
            {(dev?.releaseSec ?? 0) > 0 ? ` · a tide running out, ${duration(dev!.releaseSec!)} left` : ''}
          </span>
          <div className="row wrap" style={{ gap: 6 }}>
            <button type="button" className="small" disabled={!dev ? tideLevel(now) < 0.8 : !canStoreTide(dev, now)} onClick={() => game.worldRuleAct({ kind: 'storeTide' }, key, region)}>
              Store this tide
            </button>
            <button type="button" className="small" disabled={!dev || (dev.tides ?? 0) <= 0 || (dev.releaseSec ?? 0) > 0} onClick={() => game.worldRuleAct({ kind: 'releaseTide' }, key, region)}>
              Let a tide out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Monuments({ worldKey: key, region }: { worldKey: string; region: string }) {
  const game = useGame();
  const s = game.state;
  const restored = worldDev(s, key)?.restored ?? 0;
  const swords = monumentSwords(s, key);
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="text-sm">
        Restored: {restored} of {MONUMENTS}
        {restored > 0 ? ` · tending here ${restored * 10}% faster` : ''}
      </span>
      {restored < MONUMENTS &&
        (swords.length > 0 ? (
          <div className="row wrap" style={{ gap: 6 }}>
            {swords.slice(0, 4).map((id) => (
              <button key={id} type="button" className="small" onClick={() => game.worldRuleAct({ kind: 'monument', itemId: id }, key, region)}>
                Restore with {ITEMS[id].name}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-sm muted">
            The next monument needs a sword{MONUMENT_SWORD_REALM[restored] > 0 ? ` made for ${realmTitle(MONUMENT_SWORD_REALM[restored])} or later` : ''} in your storage ring.
          </span>
        ))}
    </div>
  );
}

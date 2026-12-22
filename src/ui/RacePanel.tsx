import { useState, type ReactNode } from 'react';
import { RACE_NUMBERS, raceOf } from '../data/races';
import { amount } from '../engine/numText';
import { beastName } from '../engine/systems/beasts';
import {
  embersHurryBlocker,
  embersHurryCost,
  embersReady,
  embersRegrowIn,
  ghostSenseCap,
  packMoveOf,
  packMoveText,
  packStep,
  pearlCount,
  pearlIn,
  rootBlocker,
  STONE_ORES,
  stoneBlocker,
  stoneIngots,
  stoneSmelt,
  swarmAway,
  inscribeBlocker,
  PAPER_TRIGGERS,
  rehearsedArt,
  reforgeBlocker,
  reforgeCost,
  STORM_TALISMAN,
  VESSELS,
} from '../engine/systems/races';
import { TECHNIQUES } from '../data/combat';
import type { PaperTrigger } from '../engine/state';
import { CROP_BY_ID } from '../data/farming';
import { ITEMS } from '../data/items';
import { REGIONS } from '../data/combat';
import { plotCount } from '../engine/systems/farming';
import { itemCount } from '../engine/systems/inventory';
import { guDef } from '../engine/systems/gu';
import { duration } from './format';
import { useGame } from './useGame';

/**
 * What a race found in the world is doing for you now (roadmap stage 63): the Sense a Ghost's soul arts
 * have built, a Phoenixkin's feathers, where a Moon Hare splits pills, a Beastkin's packmate, and the
 * controls of batch 2: a Verdant Spirit's roots, a Stoneborn's ore, a Jiaoren's pearls, a Gu Spirit's swarm. Nothing
 * for the first four races, whose gifts are only numbers on the Bonuses tab.
 */
export function RacePanel() {
  const game = useGame();
  const s = game.state;
  const race = raceOf(s);
  const r = s.raceLife;
  let body: ReactNode = null;
  switch (race.id) {
    case 'ghost':
      body = (
        <span className="text-sm">
          Soul arts have built <strong>{Math.floor(r.sense)}</strong> Spiritual Sense this life, at most {ghostSenseCap(s)} by your realm.{' '}
          <span className="muted">
            Today {r.senseToday.toFixed(2).replace(/\.?0+$/, '')} of {RACE_NUMBERS.ghostSensePerDay}.
          </span>
        </span>
      );
      break;
    case 'phoenix': {
      const ready = embersReady(s);
      const blocked = embersHurryBlocker(s);
      body = (
        <span className="text-sm row wrap" style={{ gap: 8, alignItems: 'center' }}>
          {ready ? (
            <span>Your ember feathers are grown: the next blow that would end you on a hunt burns them instead.</span>
          ) : (
            <span>
              Your ember feathers are burnt. They grow back in <strong>{duration(embersRegrowIn(s))}</strong> of play.
            </span>
          )}
          {!ready && (
            <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.hurryEmbers()}>
              Grow them now ({amount(embersHurryCost(s))} spirit stones)
            </button>
          )}
        </span>
      );
      break;
    }
    case 'hare':
      body = <span className="text-sm">Split a healing pill into {RACE_NUMBERS.hareDoses} doses from the Storage Ring: open the pill and press Split.</span>;
      break;
    case 'beastkin': {
      const mate = s.beasts.owned.find((b) => b.uid === r.packmate);
      const step = packStep(s);
      const next = RACE_NUMBERS.packSteps[step];
      body = mate ? (
        <span className="text-sm">
          Your packmate is <strong>{beastName(mate)}</strong>.{' '}
          {step > 0 ? `In a fight it ${packMoveText(packMoveOf(mate.species), step)}.` : `It learns its move with you: it ${packMoveText(packMoveOf(mate.species), 1)}.`}{' '}
          {next !== undefined && (
            <span className="muted">
              {r.bond} of {next} foes slain together to the next step.
            </span>
          )}
        </span>
      ) : (
        <span className="text-sm">No packmate yet. Choose one of the beasts at your side on the Beasts page.</span>
      );
      break;
    }
    case 'verdant': {
      const plots = plotCount(s);
      const at = r.rootedPlot;
      const cropOf = (i: number) => {
        const c = s.farming.plots[i]?.crop;
        return c ? (CROP_BY_ID[c]?.name ?? c) : 'empty';
      };
      body =
        at !== null ? (
          <span className="text-sm row wrap" style={{ gap: 8, alignItems: 'center' }}>
            <span>
              Rooted beside field {at + 1} ({cropOf(at)}). While you cultivate at home it grows at {RACE_NUMBERS.rootGrowth}× pace
              {r.rootedWhole ? ', and this crop has grown wholly rooted: half again at harvest' : ''}.
            </span>
            <button className="small" onClick={() => game.pullRoots()}>
              Pull up your roots
            </button>
          </span>
        ) : (
          <span className="col" style={{ gap: 4 }}>
            <span className="text-sm">Not rooted. Take root beside a field and cultivate at home; a hunt, a journey or a secret realm pulls the roots up.</span>
            <span className="row wrap" style={{ gap: 6 }}>
              {Array.from({ length: plots }, (_, i) => {
                const why = rootBlocker(s, i, plots);
                return (
                  <button key={i} className="small" disabled={!!why} title={why ?? undefined} onClick={() => game.takeRoot(i)}>
                    Root beside field {i + 1} ({cropOf(i)})
                  </button>
                );
              })}
            </span>
          </span>
        );
      break;
    }
    case 'stoneborn': {
      const held = r.stoneOre;
      const ores = Object.keys(STONE_ORES).filter((id) => itemCount(s, id) >= stoneSmelt(id));
      body = held ? (
        <span className="text-sm">
          Your body holds <strong>{held.qty}</strong> {ITEMS[held.itemId]?.name}. When this Body Road stage is done you draw out{' '}
          <strong>{stoneIngots(held)}</strong> {ITEMS[STONE_ORES[held.itemId].id]?.name}. Tempering goes {RACE_NUMBERS.stoneTemperPct}% faster while it is held.
        </span>
      ) : (
        <span className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            No ore held. Up to {RACE_NUMBERS.stoneLoads} smelts go in, and come out as half again the smith's ingots when the stage is done.
          </span>
          {ores.length ? (
            <span className="row wrap" style={{ gap: 6 }}>
              {ores.map((id) => {
                const loads = Math.min(RACE_NUMBERS.stoneLoads, Math.floor(itemCount(s, id) / stoneSmelt(id)));
                const why = stoneBlocker(s, id, loads);
                return (
                  <button key={id} className="small" disabled={!!why} title={why ?? undefined} onClick={() => game.holdOre(id, loads)}>
                    Hold {loads * stoneSmelt(id)} {ITEMS[id]?.name}
                  </button>
                );
              })}
            </span>
          ) : (
            <span className="text-sm muted">You hold no ore the smith smelts.</span>
          )}
        </span>
      );
      break;
    }
    case 'jiaoren': {
      const n = pearlCount(s);
      body = (
        <span className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            <strong>{n}</strong> of {RACE_NUMBERS.pearlMax} pearls.{' '}
            {n < RACE_NUMBERS.pearlMax && <span className="muted">The next forms in {duration(pearlIn(s))} of play.</span>}
          </span>
          <label className="row text-sm" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={r.pearlsForStorms} onChange={(e) => game.setPearlsForStorms(e.target.checked)} />
            Keep pearls for tribulations (no pearled shields on a hunt)
          </label>
        </span>
      );
      break;
    }
    case 'guspirit': {
      const away = swarmAway(s);
      const grounds = REGIONS.filter((reg) => s.map.visited.includes(reg.id) || reg.id === r.swarm.scout);
      body = (
        <span className="col" style={{ gap: 6 }}>
          <span className="text-sm">
            {away} of {RACE_NUMBERS.swarmShares} shares of your swarm away{away ? `: ${away * RACE_NUMBERS.swarmHpPct}% less maximum vitality` : ''}.
          </span>
          <label className="col stack-1">
            <span className="faint text-xs">Tend a Gu: it eats nothing of yours</span>
            <select value={r.swarm.tend ?? ''} onChange={(e) => game.sendSwarm('tend', e.target.value === '' ? null : Number(e.target.value))}>
              <option value="">Tend no Gu</option>
              {s.gu.held.map((x) => (
                <option key={x.uid} value={x.uid}>
                  {guDef(x)?.name ?? x.defId}
                </option>
              ))}
            </select>
          </label>
          <label className="col stack-1">
            <span className="faint text-xs">Scout a hunting ground: its foes start each fight with {RACE_NUMBERS.scoutShredPct}% torn from their defence</span>
            <select value={r.swarm.scout ?? ''} onChange={(e) => game.sendSwarm('scout', e.target.value === '' ? null : e.target.value)}>
              <option value="">Scout nowhere</option>
              {grounds.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {reg.name}
                </option>
              ))}
            </select>
          </label>
          <label className="row text-sm" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={r.swarm.fight} onChange={(e) => game.sendSwarm('fight', e.target.checked)} />
            Fight beside me
          </label>
        </span>
      );
      break;
    }
    case 'dragonkin':
      body = (
        <span className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            {RACE_NUMBERS.dragonShare * 100}% of the qi your arts spend gathers in your dragon pearl, up to {RACE_NUMBERS.dragonCapPct}% of your maximum qi. Full, it breaks into your next attack art and makes it up to{' '}
            {Math.round(RACE_NUMBERS.dragonPower * RACE_NUMBERS.dragonCapPct)}% stronger.
          </span>
          <label className="row text-sm" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={r.dragonForBosses} onChange={(e) => game.setDragonForBosses(e.target.checked)} />
            Keep a full pearl for a boss
          </label>
        </span>
      );
      break;
    case 'dreamborn': {
      const art = rehearsedArt(s);
      const belt = s.player.loadout.filter((id): id is string => !!id && !!TECHNIQUES[id]);
      body = (
        <span className="col" style={{ gap: 4 }}>
          <span className="text-sm">
            {art ? (
              <>
                Rehearsing <strong>{TECHNIQUES[art].name}</strong>. {r.rehearsedReady ? 'It is ready: its next cast is sure.' : 'Serve a seclusion to its end to ready it.'}
              </>
            ) : (
              'No art rehearsed. Choose one on your belt; a seclusion served to its end readies it.'
            )}
          </span>
          <label className="col stack-1">
            <span className="faint text-xs">Rehearse an art on your belt (changing it loses a readied one)</span>
            <select value={art ?? ''} onChange={(e) => game.rehearse(e.target.value === '' ? null : e.target.value)}>
              <option value="">Rehearse nothing</option>
              {belt.map((id) => (
                <option key={id} value={id}>
                  {TECHNIQUES[id].name}
                </option>
              ))}
            </select>
          </label>
        </span>
      );
      break;
    }
    case 'paper':
      body = <PaperInscription />;
      break;
    case 'artifact': {
      const v = VESSELS.find((x) => x.id === r.vessel);
      const cost = reforgeCost(s);
      const why = reforgeBlocker(s);
      body = v ? (
        <span className="text-sm row wrap" style={{ gap: 8, alignItems: 'center' }}>
          <span>
            Your vessel is the <strong>{v.name.toLowerCase()}</strong>, reforged {r.vesselStep} of {RACE_NUMBERS.vesselSteps} times
            {r.vesselStep > 0 ? `: it ${v.gift(r.vesselStep)}` : ''}. It fills one treasure slot.
          </span>
          {cost && (
            <button className="small" disabled={!!why} title={why ?? undefined} onClick={() => game.reforgeVessel()}>
              Reforge ({amount(cost.stones)} spirit stones, {cost.qty} {ITEMS[cost.itemId]?.name})
            </button>
          )}
        </span>
      ) : (
        <span className="col" style={{ gap: 4 }}>
          <span className="text-sm">Remember what you were. The choice holds for this life, and the vessel fills one treasure slot.</span>
          <span className="row wrap" style={{ gap: 6 }}>
            {VESSELS.map((x) => (
              <button key={x.id} className="small" title={`Reforged: ${x.gift(1)} a step`} onClick={() => game.chooseVessel(x.id)}>
                {x.name}
              </button>
            ))}
          </span>
        </span>
      );
      break;
    }
    default:
      return null;
  }
  return (
    <section className="panel col" style={{ gap: 4 }} aria-label={`${race.name}: what it does now`}>
      <h2 className="h3">
        {race.icon} {race.name}
      </h2>
      {body}
    </section>
  );
}

/** A Paper Spirit's inscription: what is on the body, and inscribing a talisman you hold. */
function PaperInscription() {
  const game = useGame();
  const s = game.state;
  const ins = s.raceLife.inscribed;
  const held = Object.keys(s.bank).filter((id) => (s.bank[id] ?? 0) > 0 && (id === STORM_TALISMAN || !!ITEMS[id]?.talisman?.combat));
  const [itemId, setItemId] = useState('');
  const [trigger, setTrigger] = useState<PaperTrigger>('low');
  const pick = held.includes(itemId) ? itemId : (held[0] ?? '');
  const why = pick ? inscribeBlocker(s, pick, trigger) : 'You hold no talisman';
  return (
    <span className="col" style={{ gap: 6 }}>
      <span className="text-sm">
        {ins ? (
          <>
            Inscribed: <strong>{ITEMS[ins.itemId]?.name}</strong>, to fire {PAPER_TRIGGERS.find((x) => x.id === ins.trigger)?.text}.
          </>
        ) : (
          'Nothing inscribed. A talisman inscribed fires by itself, once, and takes no place on the belt.'
        )}
      </span>
      <span className="row wrap" style={{ gap: 6, alignItems: 'end' }}>
        <label className="col stack-1">
          <span className="faint text-xs">Talisman</span>
          <select value={pick} onChange={(e) => setItemId(e.target.value)}>
            {held.length === 0 && <option value="">None held</option>}
            {held.map((id) => (
              <option key={id} value={id}>
                {ITEMS[id]?.name}
              </option>
            ))}
          </select>
        </label>
        <label className="col stack-1">
          <span className="faint text-xs">Fires</span>
          <select value={trigger} onChange={(e) => setTrigger(e.target.value as PaperTrigger)}>
            {PAPER_TRIGGERS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.text}
              </option>
            ))}
          </select>
        </label>
        <button className="small" disabled={!!why} title={why ?? undefined} onClick={() => game.inscribe(pick, trigger)}>
          {ins ? 'Inscribe over it' : 'Inscribe'}
        </button>
      </span>
    </span>
  );
}

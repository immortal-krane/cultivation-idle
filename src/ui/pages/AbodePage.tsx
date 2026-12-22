import { DiscipleReturn } from './CarryPanel';
import { OnFootNote } from '../OnFootNotes'; // the Foundations audit, 8 Dec 2026
import { PuppetPostNote } from '../FoundationsNotes'; // the Foundations audit, 8 Dec 2026
import { RoomNextLine } from '../RoomNextLine'; // what a room's next level opens (the Foundations audit, 8 Dec 2026)
import { chancePct } from '../oddsText';
import { masked } from '../../engine/systems/maskFace';
import { InnerWorldPanel, OwnTownPanel } from '../Arcs';
import { lazy, useState } from 'react';
import { nextRoomUpgrade } from '../../engine/systems/abode';
import { haveForCost } from '../../engine/systems/inventory';
import { useCave } from '../../platform/edition';
import { ABODE_LOCATIONS, expansionCost, MAX_EXPANSIONS, RAID_MIN_REALM, roomCapAt, ROOMS, type RoomDef } from '../../data/abode';
import { realmTitle } from '../../data/realms';
import {
  abodeGuard,
  ANSWER_SELF,
  answerOdds,
  answerPuppets,
  raidAnswerer,
  caveHeavenDensity,
  currentLocation,
  defendBlocker,
  defendOdds,
  expansionBlocker,
  guardHold,
  holdChance,
  qiDensity,
  raiderKind,
  raidsBegun,
  relocationCheck,
  roomCap,
  roomLevel,
  roomUpgradeCheck,
} from '../../engine/systems/abode';
import { formationSlotCount } from '../../engine/systems/formations';
import { AGEING_BY_ID, AGEINGS } from '../../data/ageing';
import { ageingBlocker, ageingSlots, ageingStage, moonBlades } from '../../engine/systems/ageing';
// What leaving something commits, before it is left (the Foundations audit, 8 Dec 2026).
import { ageingStakes } from '../../engine/systems/craftStakes';
import { commitWords } from '../CraftStakes';
import { FISH } from '../../data/fishing';
import { pondBlocker, pondBreedSec, pondBrood, pondMax, pondOpen } from '../../engine/systems/fishing';
import { ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM } from '../../data/puppets';
import { ConfirmButton, ItemQty, ModifierList, PageHeader, SteadySelect } from '../components';
import { duration, fmt, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { LoadingThree } from '../LoadingScroll';

/** The rooms in 3D (roadmap stage 5): its own download, fetched only when you step inside. */
/** A multiplier to two places at most: ×3.7, not ×3.6960000000000006. */
const fmtMult = (x: number) => String(Math.round(x * 100) / 100);

const RoomMode = lazy(() => import('../../world3d/RoomMode'));

export function AbodePage() {
  const game = useGame();
  const s = game.state;
  const loc = currentLocation(s);
  const heaven = caveHeavenDensity(s);
  const locIndex = ABODE_LOCATIONS.indexOf(loc);
  // Off with the walk (Settings): a player who has turned 3D off is not offered it here either.
  // The rooms in 3D are every edition's, itch included (platform/edition.ts).
  const walkOn = useCave();
  const [inside, setInside] = useState(false);

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="abode" size={32} />}
        title="Cave Abode"
        subtitle="Your seat of cultivation. Expand its rooms with spirit stones and materials, and move to richer spirit veins as your realm rises."
      />

      <DiscipleReturn origin="abode" />

      <section className="panel col mb-4">
        <div className="spread wrap">
          <h2 className="h3">
            {loc.icon} {loc.name}
          </h2>
          {/* The density cultivation really uses, cave heaven and all (review F20). */}
          <span title={heaven > 1 ? `×${loc.qiDensity} here, ×${fmtMult(heaven)} from your cave heaven` : undefined}>
            Qi density ×{fmtMult(qiDensity(s))}
          </span>
        </div>
        <span className="faint">{loc.description}</span>
        {masked(s) && (
          <span className="warning-text text-sm">
            🎭 In a mask you cannot come home: you cultivate in an open hillside's thin qi, and the rooms, furniture and formations here give nothing until you take it off.
          </span>
        )}
        {walkOn && (
          <button type="button" className="primary" onClick={() => setInside(true)}>
            Enter your abode
          </button>
        )}
        {/* the Foundations audit, 8 Dec 2026: what only the rooms in 3D offer, and where leaving returns you. */}
        {walkOn && <OnFootNote place="abode" />}
        <span className="faint text-sm">
          Rooms can reach level {roomCap(s, ROOMS.find((r) => r.id !== 'spiritVein')!)} here (Spirit Vein {roomCap(s, ROOMS.find((r) => r.id === 'spiritVein')!)}). {formationSlotCount(s)} formation {formationSlotCount(s) === 1 ? 'slot' : 'slots'} active.
        </span>
        <Expansion />
        <div className="grid">
          {ABODE_LOCATIONS.slice(locIndex + 1).map((l) => {
            const check = relocationCheck(s, l.id);
            return (
              <div key={l.id} className={`card ${check.ok ? '' : 'locked'}`}>
                <strong>
                  {l.icon} {l.name}
                </strong>
                <span className="faint text-xs">{l.description}</span>
                {/* Each fact whole, wrapping as a unit: squeezed three abreast, each broke in two. */}
                <div className="spread wrap faint text-xs">
                  <span className="nowrap">Qi ×{fmtMult(l.qiDensity * heaven)}</span>
                  <span className="nowrap">Rooms Lv {roomCapAt(l, ROOMS.find((r) => r.id !== 'spiritVein')!, s.abode.expansions ?? 0)}</span>
                  <span className="nowrap">{realmTitle(l.realmReq)}</span>
                </div>
                <ConfirmButton className={check.ok ? 'small primary' : 'small'} disabled={!check.ok} title={check.reason} question={`Move your cave abode to ${l.name} for ${fmt(l.cost)} spirit stones?`} confirm="Move here" onConfirm={() => game.relocateAbode(l.id)}>
                  Move here (💠 {fmt(l.cost)})
                </ConfirmButton>
                {!check.ok && <span className="danger-text text-xs">{check.reason}</span>}
              </div>
            );
          })}
        </div>
      </section>

      <RaidPanel />

      {/* The rooms, what you build, before what you collect and tend (the UI review, 2026-12-09):
          they were under the pond, the town and the world inside you. */}
      <h2 className="section-title">Rooms</h2>
      <NextRoom />
      <div className="grid mb-4">
        {ROOMS.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>

      {/* A town of your own, and the world inside you (roadmap stage 57, Release 4). */}
      <AgeingPanel />
      <PondPanel />
      <OwnTownPanel />
      <InnerWorldPanel />
      {inside && (
        <LoadingThree label="Stepping inside…">
          <RoomMode onLeave={() => setInside(false)} />
        </LoadingThree>
      )}
    </div>
  );
}

function RoomCard({ room }: { room: RoomDef }) {
  const game = useGame();
  const s = game.state;
  const level = roomLevel(s, room.id);
  const cap = roomCap(s, room);
  const check = roomUpgradeCheck(s, room.id);

  return (
    // data-focus: an egg with no Beast Pen goes straight to its card (the Foundations audit, 8 Dec 2026).
    <div className={`card ${level > 0 ? 'active' : ''}`} data-focus={`room:${room.id}`}>
      <div className="spread">
        <strong>
          {room.icon} {room.name}
        </strong>
        <span className="tag">
          Lv {level}/{room.maxLevel}
        </span>
      </div>
      <div className="faint text-xs">{room.description}</div>
      {room.perLevel.length > 0 && (
        <>
          <span className="faint text-xs">{level > 0 ? 'Now:' : 'Per level:'}</span>
          <ModifierList modifiers={room.perLevel.map((m) => ({ key: m.key, value: m.value * Math.max(1, level) }))} />
          {/* What the next level would make of it, beside its price. */}
          {level > 0 && level < room.maxLevel && (
            <>
              <span className="faint text-xs">At Lv {level + 1}:</span>
              <ModifierList modifiers={room.perLevel.map((m) => ({ key: m.key, value: m.value * (level + 1) }))} />
            </>
          )}
        </>
      )}
      {room.id === 'guardianArray' && (
        <span className="faint text-xs">With your guard, the door holds about {chancePct(holdChance(s))} of raids.</span>
      )}
      {room.unlocks && (
        <div className="text-xs">
          {room.unlocks.map((u, i) => (
            <div key={i} className={i < level ? 'jade' : 'faint'}>
              {i < level ? '✓' : `Lv ${i + 1}`} {u}
            </div>
          ))}
        </div>
      )}
      {/* What the next level opens, tied to what waits on it (the Foundations audit, 8 Dec 2026). */}
      <RoomNextLine id={room.id} />
      {check.cost && level < room.maxLevel && (
        <div>
          <span className={`item-qty ${s.spiritStones < check.cost.stones ? 'short' : ''}`}>💠 {fmt(check.cost.stones)}</span>
          {check.cost.items.map((i) => (
            <ItemQty key={i.itemId} itemId={i.itemId} qty={i.qty} have={haveForCost(s, i.itemId)} />
          ))}
        </div>
      )}
      {level < room.maxLevel && (
        <button className={check.ok ? 'small primary' : 'small'} disabled={!check.ok} onClick={() => game.upgradeRoom(room.id)}>
          {level === 0 ? 'Build' : `Expand to Lv ${level + 1}`}
          <span className="sr-only">: {room.name}</span>
        </button>
      )}
      {!check.ok && check.reason && level < room.maxLevel && (
        <span className={`${level >= cap ? 'warning-text' : 'danger-text'} text-xs`}>
          {check.reason}
        </span>
      )}
    </div>
  );
}

/** Widening the grounds (a player's ask): stones only, each time a level more for every room. */
function Expansion() {
  const game = useGame();
  const s = game.state;
  const done = s.abode.expansions ?? 0;
  if (done >= MAX_EXPANSIONS) return <span className="jade text-sm">The grounds are as wide as they go: every room can go {MAX_EXPANSIONS} levels past what this place allows, up to its own limit.</span>;
  const cost = expansionCost(done);
  const blocked = expansionBlocker(s);
  return (
    <div className="row wrap">
      <ConfirmButton
        className="small"
        disabled={!!blocked}
        title={blocked ?? undefined}
        question={`Widen the grounds for 💠 ${fmt(cost)}? Every room can then go one level higher than this place allows, up to its own limit (${done + 1} of ${MAX_EXPANSIONS}).`}
        confirm="Widen them"
        onConfirm={() => game.expandGrounds()}
      >
        Widen the grounds (💠 {fmt(cost)})
      </ConfirmButton>
      <span className="faint text-xs">
        {done} of {MAX_EXPANSIONS} done. Each lets every room go a level higher, the Spirit Vein two, up to the room’s own limit.
      </span>
    </div>
  );
}

/**
 * Raiders and who keeps them out: the Guardian Array, a disciple on guard, and you. Shown once raids
 * have begun (Foundation Establishment, and a place better than the first hollow).
 */
function RaidPanel() {
  const game = useGame();
  const s = game.state;
  if (!raidsBegun(s)) {
    return (
      <div className="faint text-xs mb-4">
        From {realmTitle(RAID_MIN_REALM)}, once you have moved out of the first hollow, raiders will now and then come for what you keep.
      </div>
    );
  }
  const raid = s.abode.raid;
  const guard = abodeGuard(s);
  const hold = holdChance(s);
  const now = s.time.worldSec;
  return (
    <section className="panel col mb-4" aria-label="Your abode's defence">
      <div className="spread wrap">
        <h2 className="h3">Defence</h2>
        <span className="text-sm">
          The door holds about <span className={hold >= 0.7 ? 'jade' : 'warning-text'}>{pct(hold, 0)}</span> of raids
        </span>
      </div>
      {raid && raid.leavesAt === null && (
        <div className="warning-text text-sm" role="status">
          {raiderKind(raid).icon} {raiderKind(raid).party[0].toUpperCase()}
          {raiderKind(raid).party.slice(1)} are on their way, and reach your door in {duration(Math.max(0, raid.dueAt - now))}.
        </div>
      )}
      {raid && raid.leavesAt !== null && <Breach />}
      {!raid && s.abode.lastRaid && <div className="faint text-sm">Last time: {s.abode.lastRaid}</div>}
      <label className="col stack-1">
        <span className="faint text-xs">A personal disciple on guard adds to the door, more the nearer your realm they stand</span>
        <select value={guard?.uid ?? ''} onChange={(e) => game.setAbodeGuard(e.target.value === '' ? null : Number(e.target.value))}>
          <option value="">Nobody on guard</option>
          {s.lineage.disciples.map((d) => (
            <option key={d.uid} value={d.uid}>
              {d.name}, {realmTitle(d.realm)}
              {s.lineage.atSide === d.uid ? ' (at your side now)' : ''}
            </option>
          ))}
        </select>
      </label>
      {guard && <span className="faint text-xs">{guard.name} adds {pct(guardHold(s), 0)}. The Guardian Array adds the rest.</span>}
      <RaidAnswerer />
      <span className="faint text-xs detail-2">
        Raiders who get through stay an hour, and leave with a little of your stones and materials. Rooms are never damaged. Raids come every few hours, warned twenty minutes ahead.
      </span>
    </section>
  );
}

/**
 * Who answers raiders inside when you have not gone home by the time they leave (Xie Yang, 2026-12-03:
 * at Grade 4 there are no disciples to set on guard): yourself, a combat puppet from your ring, or nobody.
 */
function RaidAnswerer() {
  const game = useGame();
  const s = game.state;
  const who = raidAnswerer(s);
  const puppets = answerPuppets(s).filter((id) => id !== who);
  const odds = answerOdds(game);
  const name = (id: string) => PUPPET_BY_ITEM[id]?.name ?? ITEMS[id]?.name ?? id;
  return (
    <>
      <label className="col stack-1">
        <span className="faint text-xs">If raiders get in and you have not gone home by the time they leave, who answers them</span>
        <select value={who ?? ''} onChange={(e) => game.setRaidAnswerer(e.target.value === '' ? null : e.target.value)}>
          <option value="">Nobody: they take what they came for</option>
          <option value={ANSWER_SELF}>I answer it myself</option>
          {who && who !== ANSWER_SELF && <option value={who}>{name(who)}</option>}
          {puppets.map((id) => (
            <option key={id} value={id}>
              {name(id)}
            </option>
          ))}
        </select>
      </label>
      {/* Who stands here, what changing it costs, and where your other combat puppets are (the Foundations audit, 8 Dec 2026). */}
      <PuppetPostNote post={{ kind: 'abode' }} />
      {who && (
        <span className="faint text-xs">
          {who === ANSWER_SELF ? 'You fight their leader as if you had gone home, unless you are on the road.' : `The ${name(who)} stays at home and fights their leader with its own strength. It does not also fight beside you.`}
          {odds !== null && <> Against these raiders it wins about {pct(odds, 0)} of the time.</>} Answered for you, a raid leaves half the spoils of going home in person.
        </span>
      )}
    </>
  );
}

/** Raiders inside: go home and face the one leading them, or let them take what they came for. */
function Breach() {
  const game = useGame();
  const s = game.state;
  const raid = s.abode.raid!;
  const blocked = defendBlocker(s);
  const odds = defendOdds(game);
  const answerer = raidAnswerer(s);
  return (
    <div className="card col" style={{ borderColor: 'var(--crimson)' }}>
      <strong className="danger-text">
        {raiderKind(raid).icon} The {raiderKind(raid).party} are inside your abode.
      </strong>
      <span className="text-sm">
        They leave in {duration(Math.max(0, (raid.leavesAt ?? 0) - s.time.worldSec))} with what they can carry. Go home and face {raiderKind(raid).leader}: you win about{' '}
        <span className={odds >= 0.6 ? 'jade' : 'warning-text'}>{pct(odds, 0)}</span> of the time. One try; lose and they go at once.
        {answerer && <> If you do not, {answerer === ANSWER_SELF ? 'you answer them yourself' : `your ${PUPPET_BY_ITEM[answerer]?.name ?? 'puppet'} answers them`} as they make to leave.</>}
      </span>
      <button className={blocked ? 'small' : 'primary small'} disabled={!!blocked} onClick={() => game.defendAbode()} style={{ alignSelf: 'flex-start' }}>
        Go home and drive them out
      </button>
    </div>
  );
}

/** The room you can build up next, named first (roadmap stage 52), with its one press. */
function NextRoom() {
  const game = useGame();
  const next = nextRoomUpgrade(game.state);
  if (!next) return null;
  const room = ROOMS.find((r) => r.id === next.id)!;
  return (
    <div className="row wrap text-sm mb-3" style={{ gap: 6 }}>
      <span className="muted">Next to build up:</span>
      <strong>{room.name}</strong>
      {next.ok ? (
        <button className="small primary" onClick={() => game.upgradeRoom(next.id)}>
          Upgrade it
        </button>
      ) : (
        <span className="faint text-xs">{next.reason}</span>
      )}
    </div>
  );
}

/**
 * Leave it and it changes (roadmap stage 58, systems/ageing.ts): three places in the abode where
 * something left becomes something else, by where it is and how long. Each slot says what it will be
 * and when; take it out whenever you like.
 */
function AgeingPanel() {
  const game = useGame();
  const s = game.state;
  const slots = ageingSlots(s);
  const [choice, setChoice] = useState<Record<number, string>>({});
  const [blade, setBlade] = useState('');
  const blades = moonBlades(s);
  return (
    <section className="panel col stack-2 mb-4" aria-label="Left to change">
      <h2 className="h3">Left to change</h2>
      <span className="muted text-sm">Ore in the spring, herbs in the sun, wine in the cellar, a blade under the moon. Where you leave a thing decides what it becomes, and how long decides how far.</span>
      {slots.map((slot, i) => {
        if (slot) {
          const def = AGEING_BY_ID[slot.id];
          const { reached, next, waitHours } = ageingStage(s, slot);
          return (
            <div key={i} className="spread wrap text-sm">
              <span>
                {def.icon} {def.name}: {reached ? `now ${reached.words}` : 'not changed yet'}
                {next && <span className="faint"> · {next.words} in {duration(waitHours * 3600)}</span>}
              </span>
              <button className="small" onClick={() => game.takeOutAged(i)}>
                Take it out
              </button>
            </div>
          );
        }
        const id = choice[i] ?? '';
        const def = id ? AGEING_BY_ID[id] : undefined;
        const why = id ? ageingBlocker(s, i, id, blade) : null;
        return (
          <div key={i} className="col stack-1">
            <div className="row wrap">
              <SteadySelect aria-label={`Place ${i + 1}`} value={id} onChange={(e) => setChoice({ ...choice, [i]: e.target.value })}>
                <option value="">Empty · choose what to leave</option>
                {AGEINGS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.icon} {a.name}
                  </option>
                ))}
              </SteadySelect>
              {def && 'weapon' in def.input && (
                <SteadySelect aria-label="Weapon to leave under the moon" value={blade} onChange={(e) => setBlade(e.target.value)}>
                  <option value="">Choose a weapon…</option>
                  {blades.map((b) => (
                    <option key={b} value={b}>
                      {ITEMS[b].icon} {ITEMS[b].name}
                    </option>
                  ))}
                </SteadySelect>
              )}
              <button className="small" disabled={!id || !!why} onClick={() => game.leaveToAge(i, id, blade || undefined)}>
                Leave it
              </button>
            </div>
            {def && (
              <span className="faint text-xs">
                {def.description} {def.stages.map((st) => `${st.hours}${def.nightOnly ? ' night' : ''} h: ${st.words}`).join(' · ')}.{why ? ` ${why}` : ''}
              </span>
            )}
            {/* What leaves the ring, and what comes back if taken out early (the Foundations audit, 8 Dec 2026). */}
            {(() => {
              const c = def ? ageingStakes(id, blade || undefined) : null;
              return c ? <span className="faint text-xs">{commitWords(c)}</span> : null;
            })()}
          </div>
        );
      })}
    </section>
  );
}

/**
 * The pond in the Spirit Spring room (roadmap stage 58, systems/fishing.ts): a pair of spirit fish
 * breeds one more every six hours, up to eight; take the young out and keep the pair, or take all.
 */
function PondPanel() {
  const game = useGame();
  const s = game.state;
  const [pick, setPick] = useState('');
  if (!pondOpen(s)) return null;
  const pond = s.fishing?.pond ?? null;
  const pairs = FISH.filter((f) => f.spirit && (s.bank[f.id] ?? 0) >= 2);
  return (
    <section className="panel col stack-2 mb-4" aria-label="The pond">
      <h2 className="h3">The pond</h2>
      {pond ? (
        <>
          <span className="text-sm">
            {ITEMS[pond.fishId].icon} {pond.count} {ITEMS[pond.fishId].name}
            {' '}of {pondMax(s)}
            {pond.count < pondMax(s) ? (
              <span className="faint">
                {' '}
                · {pondBrood(pond.count)} more in {duration(Math.max(0, pond.lastSec + pondBreedSec(s) - s.time.worldSec))}
              </span>
            ) : (
              <span className="faint"> · full</span>
            )}
          </span>
          <div className="row wrap">
            <button className="small" disabled={pond.count <= 2} onClick={() => game.emptyPond(true)}>
              Take the young, keep the pair
            </button>
            <button className="small" onClick={() => game.emptyPond(false)}>
              Take them all
            </button>
          </div>
        </>
      ) : (
        <div className="row wrap">
          <SteadySelect aria-label="Spirit fish to let into the pond" value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Choose a pair of spirit fish…</option>
            {pairs.map((f) => (
              <option key={f.id} value={f.id}>
                {f.icon} {f.name} ({(s.bank[f.id] ?? 0).toLocaleString()})
              </option>
            ))}
          </SteadySelect>
          <button className="small" disabled={!pick || !!pondBlocker(s, pick)} onClick={() => game.stockPond(pick)}>
            Let a pair in
          </button>
          <span className="faint text-xs">{pairs.length ? `Every pair breeds one more every ${duration(pondBreedSec(s))}, up to ${pondMax(s)} fish.` : 'Two spirit fish of a kind, caught at Fishing, breed here.'}</span>
        </div>
      )}
    </section>
  );
}

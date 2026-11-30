import { chancePct } from '../oddsText';
import { InnerWorldPanel, OwnTownPanel } from '../Arcs';
import { lazy, useState } from 'react';
import { nextRoomUpgrade } from '../../engine/systems/abode';
import { haveForCost } from '../../engine/systems/inventory';
import { useSettings } from '../../platform/settings';
import { ABODE_LOCATIONS, expansionCost, MAX_EXPANSIONS, RAID_MIN_REALM, roomCapAt, ROOMS, type RoomDef } from '../../data/abode';
import { realmTitle } from '../../data/realms';
import {
  abodeGuard,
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
import { ConfirmButton, ItemQty, ModifierList, PageHeader } from '../components';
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
  const walkOn = useSettings().walking;
  const [inside, setInside] = useState(false);

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="abode" size={32} />}
        title="Cave Abode"
        subtitle="Your seat of cultivation. Expand its rooms with spirit stones and materials, and move to richer spirit veins as your realm rises."
      />

      <section className="panel col mb-4">
        <div className="spread wrap">
          <h3>
            {loc.icon} {loc.name}
          </h3>
          {/* The density cultivation really uses, cave heaven and all (review F20). */}
          <span title={heaven > 1 ? `×${loc.qiDensity} here, ×${fmtMult(heaven)} from your cave heaven` : undefined}>
            Qi density ×{fmtMult(qiDensity(s))}
          </span>
        </div>
        <span className="faint">{loc.description}</span>
        {walkOn && (
          <button type="button" className="primary" onClick={() => setInside(true)}>
            Enter your abode
          </button>
        )}
        <span className="faint text-sm">
          Rooms can reach level {roomCap(s, ROOMS.find((r) => r.id !== 'spiritVein')!)} here (Spirit Vein {roomCap(s, ROOMS.find((r) => r.id === 'spiritVein')!)}). {formationSlotCount(s)} formation slot(s) active.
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

      {/* A town of your own, and the world inside you (roadmap stage 57, Release 4). */}
      <OwnTownPanel />
      <InnerWorldPanel />

      <div className="section-title">Rooms</div>
      <NextRoom />
      <div className="grid">
        {ROOMS.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>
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
    <div className={`card ${level > 0 ? 'active' : ''}`}>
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
  if (done >= MAX_EXPANSIONS) return <span className="jade text-sm">The grounds are as wide as they go: every room can stand {MAX_EXPANSIONS} levels past where you live.</span>;
  const cost = expansionCost(done);
  const blocked = expansionBlocker(s);
  return (
    <div className="row wrap">
      <ConfirmButton
        className="small"
        disabled={!!blocked}
        title={blocked ?? undefined}
        question={`Widen the grounds for 💠 ${fmt(cost)}? Every room can then go one level higher than this place allows (${done + 1} of ${MAX_EXPANSIONS}).`}
        confirm="Widen them"
        onConfirm={() => game.expandGrounds()}
      >
        Widen the grounds (💠 {fmt(cost)})
      </ConfirmButton>
      <span className="faint text-xs">
        {done} of {MAX_EXPANSIONS} done. Each lets every room go a level higher, the Spirit Vein two.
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
        <h3>Defence</h3>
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
      <span className="faint text-xs detail-2">
        Raiders who get through stay an hour, and leave with a little of your stones and materials: never a room. Raids come every few hours, warned twenty minutes ahead.
      </span>
    </section>
  );
}

/** Raiders inside: go home and face the one leading them, or let them take what they came for. */
function Breach() {
  const game = useGame();
  const s = game.state;
  const raid = s.abode.raid!;
  const blocked = defendBlocker(s);
  const odds = defendOdds(game);
  return (
    <div className="card col" style={{ borderColor: 'var(--crimson)' }}>
      <strong className="danger-text">
        {raiderKind(raid).icon} The {raiderKind(raid).party} are inside your abode.
      </strong>
      <span className="text-sm">
        They leave in {duration(Math.max(0, (raid.leavesAt ?? 0) - s.time.worldSec))} with what they can carry. Go home and face {raiderKind(raid).leader}: you win about{' '}
        <span className={odds >= 0.6 ? 'jade' : 'warning-text'}>{pct(odds, 0)}</span> of the time. One try; lose and they go at once.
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

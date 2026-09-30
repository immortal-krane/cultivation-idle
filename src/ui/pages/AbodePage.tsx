import { haveForCost } from '../../engine/systems/inventory';
import { ABODE_LOCATIONS, roomCapAt, ROOMS, type RoomDef } from '../../data/abode';
import { realmTitle } from '../../data/realms';
import { currentLocation, relocationCheck, roomLevel, roomUpgradeCheck } from '../../engine/systems/abode';
import { formationSlotCount } from '../../engine/systems/formations';
import { ItemQty, ModifierList, PageHeader } from '../components';
import { fmt } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';

export function AbodePage() {
  const game = useGame();
  const s = game.state;
  const loc = currentLocation(s);
  const locIndex = ABODE_LOCATIONS.indexOf(loc);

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
          <span className="jade">Qi density ×{loc.qiDensity}</span>
        </div>
        <span className="faint">{loc.description}</span>
        <span className="faint text-sm">
          Rooms can reach level {loc.roomCap} here (Spirit Vein {Math.min(10, loc.roomCap * 2)}). {formationSlotCount(s)} formation slot(s) active.
        </span>
        <div className="grid">
          {ABODE_LOCATIONS.slice(locIndex + 1).map((l) => {
            const check = relocationCheck(s, l.id);
            return (
              <div key={l.id} className={`card ${check.ok ? '' : 'locked'}`}>
                <strong>
                  {l.icon} {l.name}
                </strong>
                <span className="faint text-xs">{l.description}</span>
                <div className="spread faint text-xs">
                  <span>Qi ×{l.qiDensity}</span>
                  <span>Rooms Lv {l.roomCap}</span>
                  <span>{realmTitle(l.realmReq)}</span>
                </div>
                <button className="small primary" disabled={!check.ok} onClick={() => game.relocateAbode(l.id)} title={check.reason}>
                  Move here (💠 {fmt(l.cost)})
                </button>
                {!check.ok && <span className="danger-text text-xs">{check.reason}</span>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="section-title">Rooms</div>
      <div className="grid">
        {ROOMS.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>
    </div>
  );
}

function RoomCard({ room }: { room: RoomDef }) {
  const game = useGame();
  const s = game.state;
  const level = roomLevel(s, room.id);
  const cap = roomCapAt(currentLocation(s), room);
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
        <button className="small primary" disabled={!check.ok} onClick={() => game.upgradeRoom(room.id)}>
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

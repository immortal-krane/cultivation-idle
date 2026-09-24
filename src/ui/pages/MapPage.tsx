import { ITEMS } from '../../data/items';
import { REGION_MAP, REGION_MAP_BY_ID, regionDanger, TRAVEL_SUPPLY_COST_PER_DAY } from '../../data/map';
import { REALMS } from '../../data/realms';
import {
  currentRegion,
  currentRegionId,
  isTravelling,
  regionHolder,
  regionName,
  travelBlocker,
  travelDaysLeft,
} from '../../engine/systems/map';
import { regionArt } from '../art/gameArt';
import { Bar, ConfirmButton } from '../components';
import { useGame } from '../useGame';

export function TravelPanel() {
  const game = useGame();
  const s = game.state;
  const here = currentRegion(s);
  const travelling = isTravelling(s);

  return (
    <div>
      {travelling ? <OnTheRoad /> : <Standing />}

      <div className="section-title">Where you could go</div>
      <div className="grid">
        {REGION_MAP.map((r) => {
          const isHere = r.id === currentRegionId(s);
          const blocked = travelBlocker(s, r.id);
          const known = s.map.visited.includes(r.id);
          const neighbour = here.neighbours.includes(r.id);
          return (
            <section key={r.id} className={`card${isHere ? ' active' : ''}${!neighbour && !isHere ? ' locked' : ''}`}>
              {(known || isHere) && <RegionBanner id={r.id} />}
              <div className="spread">
                <strong>{regionName(r.id)}</strong>
                <span className={r.danger >= 4 ? 'danger-text text-sm' : 'muted text-sm'}>{regionDanger(r.danger)}</span>
              </div>
              <span className="muted text-sm">{r.terrain}</span>
              {known || isHere ? (
                <>
                  <span className="faint text-xs">{r.weather}</span>
                  <div className="kv detail-2">
                    <span>Needs</span>
                    <span>{REALMS[r.realmReq].name}</span>
                    <span>On the road</span>
                    <span>{r.travelDays} days</span>
                    <span>Supplies</span>
                    <span className="gold">{(r.travelDays * TRAVEL_SUPPLY_COST_PER_DAY).toLocaleString()}</span>
                  </div>
                  <div className="row wrap">
                    {r.natives.map((n) => (
                      <span key={n.itemId} className="item-qty">
                        {ITEMS[n.itemId]?.icon} {ITEMS[n.itemId]?.name ?? n.itemId}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <span className="muted text-sm">You have not been here. Ask somebody who has, or go and look.</span>
              )}

              {isHere ? (
                <span className="jade text-sm">You are standing here.</span>
              ) : blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="primary"
                  question={`Set out for ${regionName(r.id)}? ${r.travelDays} days on the road, and you cannot act until you arrive.`}
                  confirm="Set out"
                  onConfirm={() => game.travelTo(r.id)}
                >
                  Travel ({r.travelDays} days)
                </ConfirmButton>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Standing() {
  const game = useGame();
  const s = game.state;
  const here = currentRegion(s);
  const holder = regionHolder(s);

  return (
    <div className="two-col mb-4">
      <section className="panel col">
        <RegionBanner id={currentRegionId(s)} tall />
        <h3>{regionName(currentRegionId(s))}</h3>
        <p className="muted">{here.atmosphere}</p>
        <div className="kv detail-2">
          <span>Terrain</span>
          <span>{here.terrain}</span>
          <span>Weather</span>
          <span>{here.weather}</span>
          <span>Danger</span>
          <span className={here.danger >= 4 ? 'danger-text' : ''}>{regionDanger(here.danger)}</span>
          <span>Held by</span>
          <span>{holder ?? 'Nobody, and that is the problem'}</span>
        </div>
      </section>

      <section className="panel col">
        <h3>What grows here</h3>
        <span className="muted text-sm">
          Gathering in this region sometimes turns up what only this region has. It is the reason to
          make the journey rather than stay where it is safe.
        </span>
        <div className="row wrap">
          {here.natives.map((n) => (
            <span key={n.itemId} className="item-qty">
              {ITEMS[n.itemId]?.icon} {ITEMS[n.itemId]?.name ?? n.itemId}
            </span>
          ))}
        </div>
        <div className="kv detail-3">
          <span>Places seen</span>
          <span>
            {s.map.visited.length} of {REGION_MAP.length}
          </span>
          <span>Journeys made</span>
          <span>{s.map.journeys}</span>
          <span>Ambushes</span>
          <span>
            {s.map.ambushed} sprung, {s.map.ambushesAvoided} seen coming
          </span>
        </div>
      </section>
    </div>
  );
}

function OnTheRoad() {
  const game = useGame();
  const s = game.state;
  const to = s.map.travellingTo!;
  const left = travelDaysLeft(s);
  // The whole journey is the destination's road length; what is left counts down from it.
  const total = REGION_MAP_BY_ID[to]?.travelDays ?? Math.max(1, left);

  return (
    <section className="panel col mb-4">
      <h3>On the road to {regionName(to)}</h3>
      <Bar
        kind="gold"
        value={Math.max(0, total - left)}
        max={Math.max(1, total)}
        label={`${left} ${left === 1 ? 'day' : 'days'} still to walk`}
        ariaLabel="Journey progress"
        tall
      />
      <p className="muted">
        You cannot gather, forge, fight or cultivate while walking. The road is the cost of the place
        you are going to.
      </p>
    </section>
  );
}

/**
 * The picture of a place. Absent until `npm run art` has produced one, in which case the page
 * renders exactly as it did before rather than leaving a hole.
 */
function RegionBanner({ id, tall = false }: { id: string; tall?: boolean }) {
  const src = regionArt(id);
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      className={`region-banner${tall ? ' tall' : ''}`}
      loading="lazy"
      decoding="async"
    />
  );
}

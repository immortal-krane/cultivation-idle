import { MONSTERS, REGIONS } from '../data/combat';
import { LANDMARKS } from '../data/explore';
import { ITEMS } from '../data/items';
import { REGION_MAP, TRAVEL_FASTER_MAX, TRAVEL_FASTER_PER_REALM } from '../data/map';
import { realmTitle } from '../data/realms';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_REGION } from '../data/settlements';

/** The world page of the wiki (src/wiki/wikiPages.ts): the regions of the mortal world, one by one. */

const regionName = (id: string) => REGIONS.find((r) => r.id === id)?.name ?? id;

export function World() {
  const mapped = new Set(REGION_MAP.map((r) => r.id));
  const beyond = REGIONS.filter((r) => !mapped.has(r.id));
  return (
    <>
      <p className="wiki-lede">
        The mortal world is {REGION_MAP.length} regions joined by roads. Each has a town, most are held by a sect, and each
        has beasts to hunt, goods found nowhere else, and landmarks to walk up to.
      </p>
      <p>
        Travel happens on The World page and takes days of in-game time, though you keep cultivating as you walk. A road
        only opens once you are strong enough to
        survive it, and every road gets shorter as you climb: each realm above Body Tempering takes{' '}
        {Math.round(TRAVEL_FASTER_PER_REALM * 100)}% off, up to {Math.round(TRAVEL_FASTER_MAX * 100)}%. The days below
        are for a beginner. You can also walk a region in 3D from the same page.
      </p>
      <nav aria-label="Regions" className="wiki-toc">
        <ul>
          {REGION_MAP.map((m) => (
            <li key={m.id}>
              <a href={`#${m.id}`}>{regionName(m.id)}</a>
            </li>
          ))}
        </ul>
      </nav>

      {REGION_MAP.map((m) => {
        const region = REGIONS.find((r) => r.id === m.id);
        const town = SETTLEMENT_BY_REGION[m.id];
        const sect = m.heldBy ? SECT_BY_ID[m.heldBy] : null;
        const landmarks = LANDMARKS.filter((l) => l.regionId === m.id);
        return (
          <section key={m.id} aria-labelledby={m.id}>
            <h2 id={m.id}>{regionName(m.id)}</h2>
            {region && <p>{region.description}</p>}
            <p className="wiki-quote">{m.atmosphere}</p>
            <dl className="wiki-facts">
              {town && (
                <div>
                  <dt>Town</dt>
                  <dd>
                    {town.name}: {town.description}
                  </dd>
                </div>
              )}
              <div>
                <dt>Held by</dt>
                <dd>{sect ? sect.name : 'No sect'}</dd>
              </div>
              <div>
                <dt>To travel here</dt>
                <dd>
                  {m.realmReq > 0 ? `Reach ${realmTitle(m.realmReq)}. ` : 'Open from the start. '}
                  {m.travelDays} {m.travelDays === 1 ? 'day' : 'days'} from a neighbour, danger {m.danger} of 5.
                </dd>
              </div>
              <div>
                <dt>Roads to</dt>
                <dd>{m.neighbours.map(regionName).join(', ')}</dd>
              </div>
              <div>
                <dt>Weather</dt>
                <dd>{m.weather}</dd>
              </div>
              {region && (
                <div>
                  <dt>Cultivators here</dt>
                  <dd>{region.realmBand}</dd>
                </div>
              )}
              <div>
                <dt>Found only here</dt>
                <dd>{m.natives.map((n) => ITEMS[n.itemId]?.name ?? n.itemId).join(', ')}</dd>
              </div>
              {town && town.specialty.length > 0 && (
                <div>
                  <dt>Sold only here</dt>
                  <dd>
                    {town.specialty.map((id) => ITEMS[id]?.name ?? id).join(', ')}. {town.specialtyNote}
                  </dd>
                </div>
              )}
              {region && (
                <div>
                  <dt>Beasts</dt>
                  <dd>{region.monsters.map((id) => MONSTERS[id]?.name ?? id).join(', ')}</dd>
                </div>
              )}
              {landmarks.length > 0 && (
                <div>
                  <dt>Landmarks</dt>
                  <dd>{landmarks.map((l) => l.name).join(', ')}</dd>
                </div>
              )}
            </dl>
          </section>
        );
      })}

      {beyond.length > 0 && (
        <>
          <h2 id="beyond">Higher hunting grounds</h2>
          <p>Further up the ladder, the hunt goes to places off the map, each for cultivators of its own realms:</p>
          <ul>
            {beyond.map((r) => (
              <li key={r.id}>
                <strong>{r.name}</strong> ({r.realmBand}): {r.description}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

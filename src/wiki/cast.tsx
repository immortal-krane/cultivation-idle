import { PATHS } from '../data/combat';
import { COMPANIONS, type CompanionDef } from '../data/companions';
import { CLOSE_FRIEND_AFFINITY, FRIEND_AFFINITY, MAX_FRIEND_BONUSES, TRADE_EVERY_DAYS } from '../data/friendship';
import { ITEMS } from '../data/items';
import { REGIONS } from '../data/combat';
import { REGION_MAP } from '../data/map';
import { ELEMENT_INFO, ROOT_GRADES } from '../data/roots';
import { RIVALS } from '../data/rivals';
import { SECT_BY_ID } from '../data/sects';

/** The cast page of the wiki (src/wiki/wikiPages.ts): who they are, and how to win them over. */

const RIVAL_SECT: Record<string, string> = Object.fromEntries(RIVALS.map((r) => [r.id, r.sect]));

/** The region a sect holds, where its rivals stand in the courtyard. */
function sectRegion(sectId: string): string | null {
  const region = REGION_MAP.find((r) => r.heldBy === sectId);
  return region ? (REGIONS.find((r) => r.id === region.id)?.name ?? null) : null;
}

const plural = (s: string) => (s.endsWith('s') ? s : `${s}s`);

function Person({ c }: { c: CompanionDef }) {
  const sect = RIVAL_SECT[c.id];
  const where = sect ? sectRegion(sect) : null;
  return (
    <section className="wiki-card" aria-labelledby={`cast-${c.id}`}>
      <h3 id={`cast-${c.id}`}>
        {c.name}, {c.title}
      </h3>
      <p>{c.personality}</p>
      <dl className="wiki-facts">
        {sect && (
          <div>
            <dt>Sect</dt>
            <dd>
              {SECT_BY_ID[sect]?.name}
              {where ? `, in the ${where}` : ''}
            </dd>
          </div>
        )}
        <div>
          <dt>Path</dt>
          <dd>
            {PATHS[c.path].name}
            {c.element ? `, ${ELEMENT_INFO[c.element].name}` : ''}
          </dd>
        </div>
        <div>
          <dt>Spirit root</dt>
          <dd>{ROOT_GRADES[c.root].name}</dd>
        </div>
        {c.meetHint && (
          <div>
            <dt>Where to look</dt>
            <dd>{c.meetHint}</dd>
          </div>
        )}
        <div>
          <dt>Treasures</dt>
          <dd>{c.loves.map((id) => ITEMS[id]?.name ?? id).join(', ')}</dd>
        </div>
        <div>
          <dt>Likes</dt>
          <dd>{c.likes.map(plural).join(', ')}</dd>
        </div>
        <div>
          <dt>Dislikes</dt>
          <dd>{c.dislikes.map(plural).join(', ')}</dd>
        </div>
      </dl>
    </section>
  );
}

export function Cast() {
  const rivals = COMPANIONS.filter((c) => c.kind === 'rival');
  const wanderers = COMPANIONS.filter((c) => c.kind === 'wanderer');
  return (
    <>
      <p className="wiki-lede">
        The cast are the {COMPANIONS.length} people you can know by name: {rivals.length} rivals who belong to the great
        sects, and {wanderers.length} wanderers who belong to nobody. Each one cultivates and climbs the realms as you do.
      </p>
      <p>
        You can court any of them of the opposite gender on the Dao Companion page, and a bond with your Dao companion gives you bonuses. A rival has
        to warm to you first. You can give each person one gift a day. Something they treasure counts three times over, something
        they like twice, and a dearer gift counts for more; a gift they dislike sets you back.
      </p>
      <p>
        Only one can be your Dao companion, but anyone can be a friend. At {FRIEND_AFFINITY} affinity a friend trades
        with you every {TRADE_EVERY_DAYS} in-game days, about half an hour: something they treasure for something from their own path, a scroll or manual you have not
        learned or a seed of their Dao. At {CLOSE_FRIEND_AFFINITY} a close friend also lends you a small bonus of their
        path, and your {MAX_FRIEND_BONUSES} closest friends’ bonuses count. Your Dao companion can
        grow jealous of a close friend.
      </p>

      <h2 id="rivals">Rivals</h2>
      <p>
        Every rival belongs to a sect and waits in its courtyard, in the region the sect holds. They are the names on the
        ranking stele, and they will challenge you for your place on it.
      </p>
      {rivals.map((c) => (
        <Person key={c.id} c={c} />
      ))}

      <h2 id="wanderers">Wanderers</h2>
      <p>
        Wanderers live in the world, not in a sect. You meet each one by chance, and the hint under their name says
        where to look.
      </p>
      {wanderers.map((c) => (
        <Person key={c.id} c={c} />
      ))}
    </>
  );
}

import { useState } from 'react';
import { ALL_DAO_ORDER, DAOS, type DaoId } from '../data/daos';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import { SKILLS } from '../data/skills';
import {
  AVATAR_REALM,
  AVATAR_SPEED,
  avatarChoices,
  LECTURE_MIN_LEVEL,
  LECTURE_REALM,
  lectureBlocker,
  lectureCrowd,
  RIFT_BEASTS,
  RIFT_REALM,
  riftBeasts,
  riftBlocker,
  riftRegions,
} from '../engine/systems/immortal';
import { currentRegionId, regionName } from '../engine/systems/place';
import { useGame } from './useGame';

/**
 * What the immortal realms have of their own (systems/immortal.ts), on the Cultivation page: Void
 * Rifts from Void Refinement, an avatar from Body Integration, Dao lectures from Great Ascension.
 * Each shows from its own realm, as the realms past Dao Ancestor's do (BeyondHeaven.tsx).
 */
export function ImmortalPowers() {
  const game = useGame();
  const realm = game.state.player.realm;
  if (realm < RIFT_REALM) return null;
  return (
    <>
      <VoidRifts />
      {realm >= AVATAR_REALM && <Avatar />}
      {realm >= LECTURE_REALM && <Lectures />}
    </>
  );
}

function VoidRifts() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const open = riftRegions(s, now);
  const here = currentRegionId(s);
  const blocked = riftBlocker(s, now);
  const warden = riftBeasts(s)[RIFT_BEASTS - 1];
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>Void rifts</h3>
      <span className="text-sm">
        From {REALMS[RIFT_REALM].name} a cultivator sees where the void has worn thin. Today rifts are open in{' '}
        <strong>{open.map(regionName).join(' and ')}</strong>. Standing in one, step in once and fight its {RIFT_BEASTS} void beasts one after another,
        your wounds carried from each to the next, to {warden.name.replace(/^The /, 'the ')}. They leave {ITEMS.void_iron.name}, which nothing else
        this side of Heaven Immortal does, and the rare materials of your realm.
      </span>
      <span className="text-sm">
        You are in {regionName(here)}
        {open.includes(here) ? ', where a rift is open.' : '. Travel to a rift on The World.'}
      </span>
      <div>
        <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.stepIntoRift()}>
          Step into the rift
        </button>
      </div>
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function Avatar() {
  const game = useGame();
  const s = game.state;
  const working = s.immortal.avatar.actionId;
  const choices = avatarChoices(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>Your avatar</h3>
      <span className="text-sm">
        Body and soul made one can be made two again for a while. Your avatar works one gathering profession at {Math.round(AVATAR_SPEED * 100)}% of
        your pace while you cultivate, fight or travel. What it gathers is plain, as a puppet&rsquo;s is, and what it learns is yours.
      </span>
      <label className="col text-sm" style={{ gap: 4 }}>
        Its work
        <select value={working ?? ''} onChange={(e) => game.setAvatarWork(e.target.value || null)}>
          <option value="">Resting within you</option>
          {choices.map((a) => (
            <option key={a.id} value={a.id}>
              {SKILLS[a.skill].name}: {a.name}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}

function Lectures() {
  const game = useGame();
  const s = game.state;
  const known = ALL_DAO_ORDER.filter((id) => (s.daos[id]?.level ?? 0) >= LECTURE_MIN_LEVEL).sort((a, b) => (s.daos[b]?.level ?? 0) - (s.daos[a]?.level ?? 0));
  const [dao, setDao] = useState<DaoId | ''>(known[0] ?? '');
  const chosen = dao && known.includes(dao) ? dao : (known[0] ?? null);
  const blocked = chosen ? lectureBlocker(s, chosen, Date.now()) : `Bring a Dao to level ${LECTURE_MIN_LEVEL} to have something to lecture on.`;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>Dao lectures</h3>
      <span className="text-sm">
        Once a day a cultivator of {REALMS[LECTURE_REALM].name} can lecture on a Dao they know well. The better you know it, and the more Daos you have mastered, the
        bigger the crowd. You come away understanding it better, with their donations, and with renown for your sect if you lead one.
      </span>
      {known.length > 0 && chosen && (
        <div className="row" style={{ gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
          <label className="col text-sm" style={{ gap: 4 }}>
            Lecture on
            <select value={chosen} onChange={(e) => setDao(e.target.value as DaoId)}>
              {known.map((id) => (
                <option key={id} value={id}>
                  {DAOS[id].name} (level {s.daos[id].level})
                </option>
              ))}
            </select>
          </label>
          <span className="muted text-sm">About {lectureCrowd(s, chosen).toLocaleString()} would come.</span>
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.lectureOn(chosen)}>
            Give the lecture
          </button>
        </div>
      )}
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

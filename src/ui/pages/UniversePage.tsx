import { EPOCHS, UNIVERSE_REALM } from '../../data/universe';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { beginBlocker, chosenShapes, currentEpoch, epochDaoNames, epochLevels, epochReady, shaping } from '../../engine/systems/universe';
import { itemCount } from '../../engine/systems/inventory';
import { PageGlyph } from '../art/Art';
import { Bar, ModifierList, PageHeader } from '../components';
import { duration } from '../format';
import { useGame } from '../useGame';

/**
 * Your universe (systems/universe.ts): beyond Dao Ancestor, nine epochs of genesis, each begun by
 * your understanding and Dao Fragments, shaped by your cultivation, and finished by choosing how
 * it formed. It is kept through every life, and so is what it gives.
 */
export function UniversePage() {
  const game = useGame();
  const s = game.state;
  const u = s.legacy.universe;
  const epoch = currentEpoch(s);
  const shapes = chosenShapes(s);
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="universe" size={32} />}
        title="Your Universe"
        subtitle="Past the last realm there is nothing left to climb, so you make something to stand on: a world of your own, epoch by epoch. It is kept through every life you live."
      />

      {epoch ? <EpochUnderway /> : (
        <section className="panel col mb-4">
          <h3>Your universe is whole</h3>
          <span className="text-sm">From the first light to sects rising in it, every epoch is shaped. It gives you everything below in every life.</span>
        </section>
      )}

      <div className="section-title">The nine epochs</div>
      <ol className="col mb-4" style={{ gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
        {EPOCHS.map((e, i) => {
          const done = shapes[i];
          const now = i === u.epoch;
          return (
            <li key={e.id} className={`card col ${now ? 'active' : ''}`} style={{ gap: 4 }}>
              <div className="spread">
                <strong>
                  <span className="han gold" aria-hidden="true">
                    {e.han}
                  </span>{' '}
                  {i + 1}. {e.name}
                </strong>
                <span className={`text-sm ${done ? 'jade' : 'muted'}`}>{done ? done.shape.name : now ? (u.begun ? 'Taking shape' : 'Next') : 'To come'}</span>
              </div>
              <span className="muted text-sm">{e.description}</span>
              {done && <ModifierList modifiers={done.shape.modifiers} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function EpochUnderway() {
  const game = useGame();
  const s = game.state;
  const u = s.legacy.universe;
  const epoch = currentEpoch(s)!;
  const ready = epochReady(s);
  const blocked = beginBlocker(s);
  const have = epochLevels(s, epoch);
  return (
    <section className="panel col mb-4" style={{ gap: 8 }} aria-label={epoch.name}>
      <div className="spread">
        <h3 style={{ margin: 0 }}>
          <span className="han gold" aria-hidden="true">
            {epoch.han}
          </span>{' '}
          {epoch.name}
        </h3>
        <span className="muted text-sm">
          Epoch {u.epoch + 1} of {EPOCHS.length}
        </span>
      </div>
      <span className="text-sm">{epoch.description}</span>

      {ready ? (
        <div className="col" style={{ gap: 6 }}>
          <span className="jade text-sm">It is whole. Choose how it formed: the choice is made once, and gives its bonus in every life.</span>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
            {epoch.shapes.map((sh) => (
              <button key={sh.id} className="card clickable col" style={{ gap: 4, textAlign: 'left' }} onClick={() => game.chooseUniverseShape(sh.id)}>
                <strong>{sh.name}</strong>
                <span className="muted text-sm">{sh.description}</span>
                <ModifierList modifiers={sh.modifiers} />
              </button>
            ))}
          </div>
        </div>
      ) : u.begun ? (
        <div className="col" style={{ gap: 6 }}>
          <Bar value={u.hours} max={epoch.hours} label={`${duration((epoch.hours - u.hours) * 3600)} of cultivation left`} ariaLabel={`${epoch.name} taking shape`} />
          <span className={`text-sm ${shaping(s) ? 'jade' : 'muted'}`}>
            {shaping(s)
              ? 'Taking shape as you cultivate.'
              : s.player.realm < UNIVERSE_REALM
                ? `It waits for you to reach ${realmTitle(UNIVERSE_REALM)} again.`
                : 'It takes shape while you meditate or sit in seclusion.'}
          </span>
        </div>
      ) : (
        <div className="col" style={{ gap: 6 }}>
          <div className="kv text-sm">
            <span>Understanding</span>
            <span className={have >= epoch.levels ? 'jade' : ''}>
              {have} of {epoch.levels} levels across: {epochDaoNames(epoch)}
            </span>
            <span>Offering</span>
            <span className={itemCount(s, 'dao_fragment') >= epoch.fragments ? 'jade' : ''}>
              {epoch.fragments} {ITEMS.dao_fragment.name}s ({itemCount(s, 'dao_fragment')} in your ring)
            </span>
            <span>Shaping</span>
            <span>{duration(epoch.hours * 3600)} of cultivation</span>
          </div>
          <div>
            <button className="primary" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.beginEpoch()}>
              Begin the {epoch.name}
            </button>
          </div>
          {blocked && <span className="muted text-sm">{blocked}</span>}
        </div>
      )}
    </section>
  );
}

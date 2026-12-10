import { smallDaoAt } from '../../data/smallDaos';
import { MYRIAD_BONUS_EVERY, MYRIAD_BONUS_PCT, MYRIAD_DAOS_TOTAL, SMALL_DAOS_TOTAL, UNIVERSE_REALM, UNIVERSES, type UniverseKey } from '../../data/universe';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import {
  beginBlocker,
  chosenShapes,
  currentEpoch,
  epochDaoNames,
  epochLevels,
  epochOffering,
  epochHours,
  epochReady,
  myriadDaos,
  smallDaos,
  REMAKE_COST,
  REMAKE_REALM,
  remakeBlocker,
  remakeSpent,
  epochProject,
  PROJECT_WORK_PCT,
  shapingSlowed,
  shapingSpeed,
} from '../../engine/systems/universe';
import { itemCount } from '../../engine/systems/inventory';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, ModifierList, PageHeader } from '../components';
import { duration } from '../format';
import { useGo } from '../go';
import { useGame } from '../useGame';
import { EpochAcrossLives } from '../FoundationsUniverse'; // the Foundations audit, 8 Dec 2026

/**
 * Your universe (systems/universe.ts): beyond Dao Ancestor, nine epochs of genesis, each begun by
 * your understanding and Dao Fragments, shaped by your cultivation, and finished by choosing how
 * it formed. From Origin Emperor a second beside it, of six epochs begun with shards of chaos law;
 * and from Genesis Supreme an epoch already formed can be unmade and made again. Both are kept
 * through every life, and so is what they give.
 */
export function UniversePage() {
  const game = useGame();
  const s = game.state;
  const second = s.player.realm >= UNIVERSES.second.realm || s.legacy.universe2.epoch > 0 || s.legacy.universe2.begun;
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="universe" size={32} />}
        title="Your Universe"
        subtitle="At Dao Ancestor you can begin a universe of your own, and shape it epoch by epoch as you go on climbing. It is kept through every life you live, and an epoch already begun goes on taking shape in the next."
      />
      {s.player.realm >= REMAKE_REALM && (
        <section className="panel col mb-4" style={{ gap: 4 }}>
          <h3 style={{ margin: 0 }}>Unmaking and remaking</h3>
          <span className="text-sm">
            A {realmTitle(REMAKE_REALM)} can unmake an epoch already formed, in either universe, and choose again how it formed: once a day, for{' '}
            {REMAKE_COST} {ITEMS.law_shard.name}s ({itemCount(s, 'law_shard')} in your ring). The choices are under each epoch below.
          </span>
          {/* Why every choice below is greyed, said once and in words: a phone has no tooltip to ask. */}
          {remakeSpent(s, Date.now()) ? (
            <span className="muted text-sm">You have unmade an epoch today. The next can be remade tomorrow.</span>
          ) : itemCount(s, 'law_shard') < REMAKE_COST ? (
            <span className="muted text-sm">
              You need {REMAKE_COST} {ITEMS.law_shard.name}s to remake an epoch.
            </span>
          ) : (
            <span className="jade text-sm">Today&rsquo;s remake is still yours to use. You are asked before anything is spent.</span>
          )}
        </section>
      )}
      {/* The epoch now, its time left, and what the next life asks again (the Foundations audit, 8 Dec 2026). */}
      <section className="panel col mb-4" style={{ gap: 6 }}>
        <h3 style={{ margin: 0 }}>Now, and in your next life</h3>
        <EpochAcrossLives />
      </section>
      <MyriadDaos />
      <Universe which="first" />
      {second && <Universe which="second" />}
    </div>
  );
}

/** The three thousand small Daos: how many have taken their places, and the last few to come. */
function MyriadDaos() {
  const s = useGame().state;
  const go = useGo();
  const count = myriadDaos(s);
  if (count <= 0) return null;
  const pct = Math.floor(count / MYRIAD_BONUS_EVERY) * MYRIAD_BONUS_PCT;
  const small = smallDaos(s);
  const latest = Array.from({ length: Math.min(3, small) }, (_, i) => smallDaoAt(small - 1 - i).name);
  return (
    <section className="panel col mb-4" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>The Three Thousand Daos</h3>
      <Bar kind="gold" value={count} max={MYRIAD_DAOS_TOTAL} label={`${count.toLocaleString()} of ${MYRIAD_DAOS_TOTAL.toLocaleString()}`} ariaLabel="Small Daos in your universe" />
      <span className="text-sm">
        {small < SMALL_DAOS_TOTAL ? `Now filling: ${smallDaoAt(small).theme}. ` : ''}Lately: {latest.join(', ')}.
      </span>
      <span className="muted text-sm">
        Every epoch formed, every realm past {realmTitle(UNIVERSE_REALM)} and every Dao at Unity brings more. Now +{pct}% to attack, vitality and cultivation.
      </span>
      <div>
        <button type="button" className="small" onClick={() => go('galaxy')}>
          See them in the galaxy
        </button>
      </div>
    </section>
  );
}

function Universe({ which }: { which: UniverseKey }) {
  const game = useGame();
  const s = game.state;
  const def = UNIVERSES[which];
  const u = which === 'first' ? s.legacy.universe : s.legacy.universe2;
  const epoch = currentEpoch(s, which);
  const shapes = chosenShapes(s, which);
  const remaking = s.player.realm >= REMAKE_REALM;
  const now = Date.now();
  return (
    <>
      {which === 'second' && (
        <section className="panel col mb-4" style={{ gap: 4 }}>
          <h3 style={{ margin: 0 }}>A second universe</h3>
          <span className="text-sm">
            An {realmTitle(def.realm)} can make another beside the first, with epochs of its own, begun with {ITEMS[def.offering].name}s instead of Dao
            Fragments. It takes shape as you cultivate, alongside the first.
          </span>
        </section>
      )}
      {epoch ? (
        <EpochUnderway which={which} />
      ) : (
        <section className="panel col mb-4">
          <h3>{def.name} is whole</h3>
          <span className="text-sm">Every epoch is shaped. It gives you everything below in every life.</span>
        </section>
      )}

      <div className="section-title">
        {which === 'first' ? 'The nine epochs' : 'The six epochs of the second universe'}
      </div>
      <ol className="col mb-4" style={{ gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
        {def.epochs.map((e, i) => {
          const done = shapes[i];
          const here = i === u.epoch;
          return (
            <li key={e.id} className={`card col ${here ? 'active' : ''}`} style={{ gap: 4 }}>
              <div className="spread">
                <strong>
                  <span className="han gold" aria-hidden="true">
                    {e.han}
                  </span>{' '}
                  {i + 1}. {e.name}
                </strong>
                <span className={`text-sm ${done ? 'jade' : 'muted'}`}>{done ? done.shape.name : here ? (u.begun ? 'Taking shape' : 'Next') : 'To come'}</span>
              </div>
              <span className="muted text-sm">{e.description}</span>
              {done && <ModifierList modifiers={done.shape.modifiers} layered />}
              {done && remaking && (
                <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                  {e.shapes
                    .filter((sh) => sh.id !== done.shape.id)
                    .map((sh) => {
                      const blocked = remakeBlocker(s, which, i, sh.id, now);
                      // Asked first, with what is given up and what is gained: one press used to swap the
                      // bonus, spend the shards and use up the day's remake for both universes (a review, 2026-11-28).
                      return (
                        <ConfirmButton
                          key={sh.id}
                          className="small"
                          disabled={!!blocked}
                          title={blocked ?? sh.description}
                          confirm="Unmake and remake"
                          onConfirm={() => game.remakeEpoch(which, i, sh.id)}
                          question={
                            <div className="col stack-2">
                              <span>
                                {/* Which universe, by name (the UI review, 2026-12-09): both have epochs, and the remake is shared. */}
                                In {def.name}, unmake the {e.name} and make it again as {sh.name.toLowerCase()}?
                              </span>
                              <div className="col stack-1">
                                <span className="muted text-sm">You give up {done.shape.name.toLowerCase()}</span>
                                <ModifierList modifiers={done.shape.modifiers} layered />
                              </div>
                              <div className="col stack-1">
                                <span className="muted text-sm">You gain {sh.name.toLowerCase()}</span>
                                <ModifierList modifiers={sh.modifiers} layered />
                              </div>
                              <span className="text-sm">
                                It costs {REMAKE_COST} {ITEMS.law_shard.name}s of the {itemCount(s, 'law_shard').toLocaleString()} in your ring, and it is today&rsquo;s one remake, for both
                                universes: no other epoch can be remade until tomorrow.
                              </span>
                            </div>
                          }
                        >
                          Remake as {sh.name.toLowerCase()}
                        </ConfirmButton>
                      );
                    })}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

/**
 * The three works of a forming world (systems/universe.ts): each given once an epoch, each shaping a
 * fixed share of it at once. Asked first, with exactly what leaves the ring and what it buys.
 */
function EpochWorks({ which }: { which: UniverseKey }) {
  const game = useGame();
  const s = game.state;
  const project = epochProject(s, which);
  const u = which === 'first' ? s.legacy.universe : s.legacy.universe2;
  const epoch = currentEpoch(s, which);
  if (!project || !epoch) return null;
  const left = project.works.filter((w) => !w.given).length;
  const each = duration(project.hoursEach * 3600);
  return (
    <div className="col" style={{ gap: 6 }} role="group" aria-label="Works for this epoch">
      <h4 style={{ margin: 0 }}>Works for the forming world</h4>
      <span className="muted text-sm">
        It comes whole on its own, whatever you do. Three works can hurry it, each once an epoch and each shaping {PROJECT_WORK_PCT}% of it ({each}) at
        once. {left === 0 ? 'All three are given.' : `${left} still to give.`}
      </span>
      <ul className="overview-list">
        {project.works.map((w) => {
          const after = Math.min(epochHours(s, epoch), u.hours + project.hoursEach);
          return (
            <li key={w.id} className="spread wrap" style={{ gap: 8 }}>
              <span className="col">
                <strong>{w.name}</strong>
                <span className="muted text-sm">
                  {w.given ? 'Given.' : `Asks ${w.cost}.`} {!w.given && w.blocker ? w.blocker : ''}
                </span>
              </span>
              {!w.given && (
                <ConfirmButton
                  className="small"
                  disabled={!!w.blocker}
                  title={w.blocker ?? w.description}
                  confirm="Give it"
                  onConfirm={() => game.giveToEpoch(which, w.id)}
                  question={
                    <div className="col stack-2">
                      <span>{w.description}</span>
                      <span className="text-sm">
                        You give up {w.cost}
                        {w.takes.length > 0 && <>: {w.takes.map((t) => `${t.qty} ${ITEMS[t.itemId].name}`).join(', ')}</>}.
                      </span>
                      <span className="text-sm">
                        The {epoch.name} takes {each} of its shape at once: {duration(((epochHours(s, epoch) - u.hours) * 3600) / shapingSpeed(s))} left becomes{' '}
                        {duration(((epochHours(s, epoch) - after) * 3600) / shapingSpeed(s))}. It cannot be given twice to one epoch, and nothing is returned.
                      </span>
                    </div>
                  }
                >
                  Give
                </ConfirmButton>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function EpochUnderway({ which }: { which: UniverseKey }) {
  const game = useGame();
  const s = game.state;
  const def = UNIVERSES[which];
  const u = which === 'first' ? s.legacy.universe : s.legacy.universe2;
  const epoch = currentEpoch(s, which)!;
  const ready = epochReady(s, which);
  const blocked = beginBlocker(s, which);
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
          Epoch {u.epoch + 1} of {def.epochs.length}
        </span>
      </div>
      <span className="text-sm">{epoch.description}</span>

      {ready ? (
        <div className="col" style={{ gap: 6 }}>
          <span className="jade text-sm">It is whole. Choose how it formed: the choice gives its bonus in every life.</span>
          {s.player.realm < def.realm && <span className="muted text-sm">The epoch after it can be begun once you are a {realmTitle(def.realm)} again.</span>}
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
            {epoch.shapes.map((sh) => (
              <button key={sh.id} className="card clickable col" style={{ gap: 4, textAlign: 'left' }} onClick={() => game.chooseUniverseShape(sh.id, which)}>
                <strong>{sh.name}</strong>
                <span className="muted text-sm">{sh.description}</span>
                <ModifierList modifiers={sh.modifiers} layered />
              </button>
            ))}
          </div>
        </div>
      ) : u.begun ? (
        <div className="col" style={{ gap: 6 }}>
          <Bar value={u.hours} max={epochHours(s, epoch)} label={`${duration(((epochHours(s, epoch) - u.hours) * 3600) / shapingSpeed(s))} left`} ariaLabel={`${epoch.name} taking shape`} />
          <span className="text-sm jade">Taking shape, whatever you are doing, even while you are away, and through reincarnation.</span>
          {shapingSlowed(s) && <span className="muted text-sm">{shapingSlowed(s)}</span>}
          {s.player.realm < def.realm && (
            <span className="muted text-sm">
              When it is whole you can choose its shape at any realm. The epoch after it can be begun once you are a {realmTitle(def.realm)} again.
            </span>
          )}
          <EpochWorks which={which} />
        </div>
      ) : (
        <div className="col" style={{ gap: 6 }}>
          <div className="kv text-sm">
            <span>Understanding</span>
            <span className={have >= epoch.levels ? 'jade' : ''}>
              {have} of {epoch.levels} levels across: {epochDaoNames(epoch)}
            </span>
            <span>Offering</span>
            <span className={itemCount(s, def.offering) >= epochOffering(s, epoch) ? 'jade' : ''}>
              {epochOffering(s, epoch)} {ITEMS[def.offering].name}s ({itemCount(s, def.offering)} in your ring)
            </span>
            <span>Shaping</span>
            <span>{duration((epochHours(s, epoch) * 3600) / shapingSpeed(s))} of cultivation</span>
          </div>
          <div>
            <button className={blocked ? '' : 'primary'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.beginEpoch(which)}>
              Begin the {epoch.name}
            </button>
          </div>
          {blocked && <span className="muted text-sm">{blocked}</span>}
        </div>
      )}
    </section>
  );
}

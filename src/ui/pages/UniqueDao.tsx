import { chancePct } from '../oddsText';
import { FUSED_EFFECTS } from '../../data/daoUnity';
import { DAO_LEVEL_NAMES, DAOS, MAX_DAO_LEVEL, UNIQUE_DAOS, UNIQUE_LEVEL_NAMES, UNIQUE_LEVEL_REALM_REQ, type UniqueDaoDef } from '../../data/daos';
import { realmTitle } from '../../data/realms';
import { daoLevel, uniqueBreakthroughPreview, uniqueDaoBlocker, uniqueDaoDef, uniqueDaoPower } from '../../engine/systems/dao';
import { Bar, ConfirmButton, ModifierList } from '../components';
import { useGame } from '../useGame';

/**
 * Your own Dao (data/daos.ts, "Unique Daos"): past Unity with the Dao, two Daos taken all the way
 * fuse into one. One for the rest of this life. Shown on the Dao page under the eight Daos, once any
 * Dao has reached Unity, so it never appears as a wall of locked cards to somebody at level 2.
 */
export function UniqueDaoSection() {
  const s = useGame().state;
  const mastered = (Object.keys(DAOS) as (keyof typeof DAOS)[]).filter((id) => daoLevel(s, id) >= MAX_DAO_LEVEL);
  if (!s.uniqueDao.id && mastered.length === 0) return null;
  return (
    <section className="mt-4">
      <h2 className="section-title">Your Own Dao</h2>
      {s.uniqueDao.id ? <OwnDao /> : <ChooseDao />}
    </section>
  );
}

function ChooseDao() {
  const s = useGame().state;
  // The ones within reach first: both halves mastered, then one, then neither.
  const ready = (d: UniqueDaoDef) => d.parents.filter((p) => daoLevel(s, p) >= MAX_DAO_LEVEL).length;
  const list = [...UNIQUE_DAOS].sort((a, b) => ready(b) - ready(a));
  return (
    <>
      <p className="muted mb-3">
        Two Daos taken to {DAO_LEVEL_NAMES[MAX_DAO_LEVEL]} can become one of your own. You take one for the rest of this life; a new life
        chooses again. It climbs its own nine levels, each worth far more than a level of either half, and every insight your mastered Daos
        can no longer hold flows into it.
      </p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))' }}>
        {list.map((d) => (
          <UniqueCard key={d.id} def={d} />
        ))}
      </div>
    </>
  );
}

function UniqueCard({ def }: { def: UniqueDaoDef }) {
  const game = useGame();
  const s = game.state;
  const blocked = uniqueDaoBlocker(s, def.id);
  return (
    <div className={`card ${blocked ? 'locked' : ''}`}>
      <div className="spread wrap">
        <strong>{def.name}</strong>
        <span className="han gold" aria-hidden="true" style={{ fontSize: 20 }}>
          {def.han}
        </span>
      </div>
      <div className="text-sm">
        {def.parents.map((p, i) => (
          <span key={p}>
            {i > 0 && ' + '}
            <span className={daoLevel(s, p) >= MAX_DAO_LEVEL ? 'jade' : 'faint'}>
              {DAOS[p].icon} {DAOS[p].name} {daoLevel(s, p)}/{MAX_DAO_LEVEL}
            </span>
          </span>
        ))}
      </div>
      <div className="muted text-sm">{def.description}</div>
      {FUSED_EFFECTS[def.id] && (
        // Said before you choose (the connections audit, 2026-11-30): a fused effect can lean on
        // another piece of your build, as Fire Under Water needs your burns on the foe.
        <div className="text-sm">
          <span className="gold">{FUSED_EFFECTS[def.id].name}:</span> {FUSED_EFFECTS[def.id].says} It also wakes the abilities of both its
          Daos, with no slot of its own.
        </div>
      )}
      <div className="faint text-xs">Per level:</div>
      <ModifierList modifiers={def.perLevel} />
      {blocked ? (
        <span className="faint text-xs">{blocked}</span>
      ) : (
        <ConfirmButton
          className="primary"
          question={`Take the ${def.name} as your own Dao? It is yours for the rest of this life, and no other can be taken until you are reborn.`}
          confirm="Take it"
          onConfirm={() => game.takeUniqueDao(def.id)}
        >
          Take this as your Dao
        </ConfirmButton>
      )}
    </div>
  );
}

function OwnDao() {
  const game = useGame();
  const s = game.state;
  const def = uniqueDaoDef(s)!;
  const u = s.uniqueDao;
  const done = u.level >= MAX_DAO_LEVEL;
  const comprehending = s.action?.type === 'comprehendUnique';
  const trial = uniqueBreakthroughPreview(game);
  const power = uniqueDaoPower(s);
  return (
    <div className="panel col" style={{ borderColor: 'var(--gold)' }}>
      <div className="spread wrap">
        <h2 className="h3">
          {u.name ?? def.name}{' '}
          <span className="han gold" aria-hidden="true" style={{ fontSize: 22 }}>
            {def.han}
          </span>
        </h2>
        <span className="gold">
          {UNIQUE_LEVEL_NAMES[u.level]} ({u.level}/{MAX_DAO_LEVEL})
        </span>
      </div>
      <div className="muted text-sm">
        Fused from the {DAOS[def.parents[0]].name} and the {DAOS[def.parents[1]].name}. {def.description}
      </div>
      {power > 0 && (
        <>
          <div className="faint text-xs">Now giving:</div>
          <ModifierList modifiers={def.perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * power * 100) / 100 }))} />
        </>
      )}
      {FUSED_EFFECTS[u.id!] && (
        <div className="text-sm">
          It holds the abilities of both its Daos, with no slot of its own. <span className="gold">{FUSED_EFFECTS[u.id!].name}:</span> {FUSED_EFFECTS[u.id!].says}
        </div>
      )}
      {!done && (
        <>
          <Bar kind="gold" tall value={u.percent} max={100} label={`${Math.floor(u.percent)}% comprehended`} ariaLabel="Comprehension of your own Dao" />
          <div className="row wrap">
            <button className={comprehending ? 'danger' : 'primary'} onClick={() => (comprehending ? game.stopAction() : game.comprehendUnique())}>
              {comprehending ? 'Stop comprehending' : 'Comprehend'}
            </button>
            {u.epiphany && <span className="gold text-sm">Epiphany: the next breakthrough is assured.</span>}
          </div>
          <div className="card" style={{ background: 'var(--bg-2)' }}>
            <div className="spread">
              <strong>Breakthrough → {UNIQUE_LEVEL_NAMES[trial.target]}</strong>
              <span className="gold">{chancePct(trial.chance)}</span>
            </div>
            <div className="faint text-xs">Opens at {realmTitle(UNIQUE_LEVEL_REALM_REQ[trial.target] ?? 0)}. Luck and Dao Heart shift the odds.</div>
            {trial.reason && <div className="warning-text text-sm">{trial.reason}</div>}
            <button className={trial.ready ? 'primary' : ''} disabled={!trial.ready} onClick={() => game.attemptUniqueBreakthrough()}>
              Break through
            </button>
          </div>
        </>
      )}
      {done && <div className="gold">Your Dao, whole. There is nothing left of it that is not you.</div>}
    </div>
  );
}

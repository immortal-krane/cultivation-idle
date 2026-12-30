import { ABILITY_LEVEL, ABILITY_SLOT_REALMS, ABILITY_SLOTS_MAX, DAO_ABILITY_BY_DAO, SHADOW_CLONE_MAX, SHADOW_CLONE_PER_REALM, SHADOW_CLONE_POWER, SHADOW_CLONE_REALM, type DaoAbilityDef, type DaoAbilitySlot } from '../../data/daoAbilities';
import { shadowClone } from '../../engine/systems/allies';
import { DAO_LEVEL_NAMES, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { DAO_UNITY } from '../../data/daoUnity';
import { realmTitle } from '../../data/realms';
import { abilitiesOpen, abilityAwake, atUnity, abilitySlotBlocker, abilitySlotCount, abilityText, abilityStatus, abilityValue, groupSideJobs, sideJobs, stepAheadBlocker } from '../../engine/systems/daoAbilities';
import { favouritesFirst, isFavourite } from '../../engine/systems/presets';
import { useState } from 'react';
import { SteadySelect } from '../components';
import { useGame } from '../useGame';
import { DaoFightPreview } from './DaoFightPreview'; // the Foundations audit, 8 Dec 2026

const SLOT_NAMES: Record<DaoAbilitySlot, string> = { combat: 'Combat', utility: 'Utility' };

function SlotRow({ slot, index }: { slot: DaoAbilitySlot; index: number }) {
  const game = useGame();
  const s = game.state;
  // Daos you starred on their cards come first, and say so (hentaiko and Legion, 2026-11-26: the
  // list of every ability had to be read through each time).
  const open = favouritesFirst(s, abilitiesOpen(s, slot), (a) => `dao:${a.dao}`);
  const id = s.legacy.daoBuild[slot][index] ?? null;
  const def: DaoAbilityDef | undefined = id ? DAO_ABILITY_BY_DAO[id] : undefined;
  return (
    <div className="col" style={{ gap: 4 }}>
      <select
        aria-label={`${SLOT_NAMES[slot]} ability slot ${index + 1}`}
        value={id ?? ''}
        disabled={!!abilitySlotBlocker(s, slot, index, null)}
        onChange={(e) => game.setDaoAbility(slot, index, (e.target.value || null) as DaoId | null)}
      >
        <option value="">Empty</option>
        {open.map((a) => (
          <option key={a.dao} value={a.dao}>
            {isFavourite(s, `dao:${a.dao}`) ? '★ ' : ''}
            {a.name} ({DAOS[a.dao].name})
          </option>
        ))}
        {/* Kept from another life: shown, though this life has not woken it yet. */}
        {id && !open.some((a) => a.dao === id) && <option value={id}>{def?.name} (not awake yet)</option>}
      </select>
      {def && (
        <div className={`text-sm ${abilityAwake(s, def.dao) ? '' : 'faint'}`}>
          <strong className="compact-selection">{def.name} · {DAOS[def.dao].name}</strong>
          {abilityText(s, def)}
          {atUnity(s, def.dao) && ` ${DAO_UNITY[def.dao].name}: ${DAO_UNITY[def.dao].says}`}
          <AbilityStatusLine id={def.dao} />
        </div>
      )}
    </div>
  );
}

/**
 * No Master's picker: the profession first, then the job, as a puppet's slot chooses it (one list of
 * every gathering job was too long to read), with a search over both.
 */
function SideJobPicker({ jobs }: { jobs: ReturnType<typeof sideJobs> }) {
  const game = useGame();
  const side = game.state.daoPowers.side ?? '';
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const groups = groupSideJobs(jobs, query);
  const current = jobs.find((a) => a.id === side);
  const group = groups.find((g) => g.skill === picked) ?? groups.find((g) => g.skill === current?.skill) ?? groups[0];
  // The best first, as a puppet's tasks are.
  const tasks = [...(group?.jobs ?? [])].sort((a, b) => b.level - a.level);
  const shown = tasks.some((a) => a.id === side);
  return (
    <div className="col text-sm" style={{ gap: 4 }}>
      <label className="col" style={{ gap: 4 }}>
        <span className="muted">No Master: search the jobs</span>
        <input type="search" value={query} placeholder="Search jobs or professions" onChange={(e) => setQuery(e.target.value)} />
      </label>
      {group && (
        <label className="col" style={{ gap: 4 }}>
          <span className="muted">No Master: the profession</span>
          <SteadySelect value={group.skill} onChange={(e) => setPicked(e.target.value)}>
            {groups.map((g) => (
              <option key={g.skill} value={g.skill}>
                {g.name}
              </option>
            ))}
          </SteadySelect>
        </label>
      )}
      <label className="col" style={{ gap: 4 }}>
        <span className="muted">No Master: the job beside what you are doing</span>
        <SteadySelect value={side} onChange={(e) => game.setDaoSideJob(e.target.value || null)}>
          <option value="">None</option>
          {/* The chosen job stays listed under another profession or a search, so the box never shows a wrong value. */}
          {current && !shown && <option value={current.id}>Now: {current.name}</option>}
          {tasks.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </SteadySelect>
      </label>
      {query.trim() && !groups.length && <span className="faint">No gathering job matches that.</span>}
    </div>
  );
}

/** What two of the abilities ask you to choose or press. */
function AbilityControls() {
  const game = useGame();
  const s = game.state;
  const freedom = abilityValue(s, 'freedom');
  const step = abilityValue(s, 'spacetime');
  if (!freedom && !step) return null;
  const blocker = step ? stepAheadBlocker(s) : null;
  const jobs = freedom ? sideJobs(s) : [];
  return (
    <div className="col" style={{ gap: 6 }}>
      {freedom > 0 && (
        <SideJobPicker jobs={jobs} />
      )}
      {step > 0 && (
        <div className="row wrap" style={{ gap: 8 }}>
          <button disabled={!!blocker} onClick={() => game.stepAhead()}>
            Step {step} minutes ahead
          </button>
          {blocker && <span className="faint text-sm">{blocker}</span>}
        </div>
      )}
    </div>
  );
}

/** The ability slots on the Dao page, once a Dao has reached Dao Seed. */
export function DaoAbilitySlots() {
  const s = useGame().state;
  const kinds = (['combat', 'utility'] as const).filter((slot) => abilitiesOpen(s, slot).length > 0);
  if (!kinds.length) return null;
  const count = abilitySlotCount(s);
  const nextRealm = ABILITY_SLOT_REALMS[count];
  const held = abilitySlotBlocker(s, 'combat', 0, null);
  return (
    <section className="card col" aria-labelledby="dao-ability-slots">
      <h2 id="dao-ability-slots" className="card-title">
        Dao abilities
      </h2>
      <div className="muted text-sm">
        A Dao at {DAO_LEVEL_NAMES[ABILITY_LEVEL]} gives an ability, and it works while it sits in a slot. {DAO_LEVEL_NAMES[ABILITY_LEVEL + 1]} and{' '}
        {DAO_LEVEL_NAMES[ABILITY_LEVEL + 2]} strengthen it. Your choices are kept from life to life.
      </div>
      {/* the Foundations audit, 8 Dec 2026: the next fight, slots and cooldowns in sight. */}
      <DaoFightPreview />
      {kinds.map((slot) => (
        <div key={slot} className="col" style={{ gap: 6 }}>
          <strong className="text-sm">{SLOT_NAMES[slot]}</strong>
          {Array.from({ length: count }, (_, i) => (
            <SlotRow key={i} slot={slot} index={i} />
          ))}
        </div>
      ))}
      <AbilityControls />
      {held && <div className="faint text-sm">{held}</div>}
      {count < ABILITY_SLOTS_MAX && <div className="faint text-sm">Another slot of each kind at {realmTitle(nextRealm)}.</div>}
    </section>
  );
}

/** A Dao's own ability, on its card. */
export function DaoCardAbility({ id }: { id: DaoId }) {
  const s = useGame().state;
  const def = DAO_ABILITY_BY_DAO[id];
  if (!def) return null;
  const reached = s.daos[id].level >= ABILITY_LEVEL;
  return (
    <div className="text-sm detail-2">
      <span className={reached ? 'gold' : 'faint'}>
        {def.name}
        {!reached && ` (at ${DAO_LEVEL_NAMES[ABILITY_LEVEL]})`}:
      </span>{' '}
      {abilityText(s, def)}
      <AbilityStatusLine id={id} />
      <div>
        <span className={s.daos[id].level >= MAX_DAO_LEVEL ? 'gold' : 'faint'}>
          {DAO_UNITY[id].name}
          {s.daos[id].level < MAX_DAO_LEVEL && ` (at ${DAO_LEVEL_NAMES[MAX_DAO_LEVEL]})`}:
        </span>{' '}
        {DAO_UNITY[id].says}
      </div>
      {/* Darkness's own reward (stage 66): the shadow clone, for those who walk it. */}
      {id === 'darkness' && (
        <div>
          <span className={shadowClone(s) ? 'gold' : 'faint'}>
            Your shadow{!shadowClone(s) && ` (at ${DAO_LEVEL_NAMES[ABILITY_LEVEL]}, from ${realmTitle(SHADOW_CLONE_REALM)})`}:
          </span>{' '}
          it stands up and strikes beside you as an ally, with {Math.round(SHADOW_CLONE_POWER * 100)}% of your attack, {Math.round(SHADOW_CLONE_PER_REALM * 100)}% more each realm
          after, up to {Math.round(SHADOW_CLONE_MAX * 100)}%. It never crits.
        </div>
      )}
    </div>
  );
}

/** Working and how much, or why not, and what the next level brings (engine/systems/daoAbilities.ts, abilityStatus). */
function AbilityStatusLine({ id }: { id: DaoId }) {
  const st = abilityStatus(useGame().state, id);
  return (
    <span className="col text-xs" style={{ gap: 0 }}>
      {st.active ? <span className="jade">Working now.</span> : <span className="warning-text">{st.why}</span>}
      {st.note && <span className="faint">{st.note}</span>}
      {st.next && <span className="faint">Next: {st.next}</span>}
    </span>
  );
}

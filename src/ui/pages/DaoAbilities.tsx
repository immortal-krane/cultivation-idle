import { ABILITY_LEVEL, ABILITY_SLOT_REALMS, ABILITY_SLOTS_MAX, DAO_ABILITY_BY_DAO, type DaoAbilityDef } from '../../data/daoAbilities';
import { DAO_LEVEL_NAMES, DAOS, type DaoId } from '../../data/daos';
import { realmTitle } from '../../data/realms';
import { abilitiesOpen, abilityAwake, abilitySlotBlocker, abilitySlotCount, abilityText } from '../../engine/systems/daoAbilities';
import { useGame } from '../useGame';

/** The combat slots on the Dao page, once a Dao has reached Dao Seed. */
export function DaoAbilitySlots() {
  const game = useGame();
  const s = game.state;
  const open = abilitiesOpen(s, 'combat');
  if (!open.length) return null;
  const count = abilitySlotCount(s);
  const build = s.legacy.daoBuild.combat;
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
      {Array.from({ length: count }, (_, i) => {
        const id = build[i] ?? null;
        const def: DaoAbilityDef | undefined = id ? DAO_ABILITY_BY_DAO[id] : undefined;
        return (
          <div key={i} className="col" style={{ gap: 4 }}>
            <select
              aria-label={`Combat ability slot ${i + 1}`}
              value={id ?? ''}
              disabled={!!held}
              onChange={(e) => game.setDaoAbility('combat', i, (e.target.value || null) as DaoId | null)}
            >
              <option value="">Empty</option>
              {open.map((a) => (
                <option key={a.dao} value={a.dao}>
                  {a.name} ({DAOS[a.dao].name})
                </option>
              ))}
              {/* Kept from another life: shown, though this life has not woken it yet. */}
              {id && !open.some((a) => a.dao === id) && <option value={id}>{def?.name} (not awake yet)</option>}
            </select>
            {def && (
              <div className={`text-sm ${abilityAwake(s, def.dao) ? '' : 'faint'}`}>
                {abilityText(s, def)}
                {!abilityAwake(s, def.dao) && ` Wakes when the ${DAOS[def.dao].name} reaches ${DAO_LEVEL_NAMES[ABILITY_LEVEL]}.`}
              </div>
            )}
          </div>
        );
      })}
      {held && <div className="faint text-sm">{held}</div>}
      {count < ABILITY_SLOTS_MAX && <div className="faint text-sm">Another slot at {realmTitle(nextRealm)}.</div>}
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
      {reached && !abilityAwake(s, id) && <span className="faint"> Not in a slot.</span>}
    </div>
  );
}

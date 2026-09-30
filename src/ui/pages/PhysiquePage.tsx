import { haveForCost } from '../../engine/systems/inventory';
import { ITEMS } from '../../data/items';
import {
  ACQUIRED_BY_ID,
  ACQUIRED_PHYSIQUES,
  BODY_SLOTS_MAX,
  ELEMENT_PHYSIQUES,
  PHYSIQUE_STAGE_NAMES,
  STAGE_BONUS_FRACTION,
  TEMPER_HP_DRAIN_PCT,
  TEMPER_MIN_HP_PCT,
  TEMPER_SESSION_SEC,
  VARIANT_VIA_BASE,
  type AcquiredPhysiqueDef,
  FUSED_BODIES,
  FUSED_BY_ID,
  PHYSIQUE_TOP,
} from '../../data/physiques';
import { REALMS, realmTitle } from '../../data/realms';
import { INNATE_TALENT_MULT } from '../../data/cycles';
import { ELEMENT_INFO, PHYSIQUES } from '../../data/roots';
import {
  affinity,
  affinityNote,
  beginBlocker,
  bodyOf,
  canTemper,
  knowsMethod,
  progressPerSession,
  progressTarget,
  fuseBlocker,
  fusedModifierSource,
  slotCount,
  slotsUsed,
  trialPreview,
} from '../../engine/systems/physique';
import type { GameState } from '../../engine/state';
import { Bar, ConfirmButton, ItemQty, ModifierList, PageHeader } from '../components';
import { pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';

/**
 * Physiques: the body heaven gave you, and the bodies you forge (data/physiques.ts).
 *
 * You carry several forged bodies at once, a slot for every major realm, and temper one at a time.
 * The element bodies come with your spirit root; the others are methods found in the world.
 */
export function PhysiquePage() {
  const game = useGame();
  const s = game.state;
  const innate = PHYSIQUES.find((p) => p.id === s.player.physique);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="physique" size={32} />} title="Physiques" subtitle="Innate physiques are gifts of heaven. Acquired physiques are forged through torment." />

      <div className="two-col">
        <div className="col stack-4">
          <section className="panel col" style={innate ? { borderColor: 'var(--gold)' } : undefined}>
            <h3>Innate Physique</h3>
            {innate ? (
              <>
                <div className="gold">✨ {innate.name}</div>
                <div className="muted">{innate.description}</div>
                <ModifierList modifiers={innate.modifiers} />
                <div className="faint text-xs">
                  Always at full power, and stronger than any body forged by hand. Counts as genius talent: ×{INNATE_TALENT_MULT} when breaching Heavenly Gates.
                </div>
              </>
            ) : (
              <div className="muted">Heaven gave you no special body. Nothing stops you from forging several.</div>
            )}
          </section>

          <BodiesPanel />
        </div>

        <MethodsPanel />
      </div>
    </div>
  );
}

/** The next realm at which another body slot opens, or null at the most there are. */
function nextSlotRealm(s: GameState): number | null {
  const slots = slotCount(s);
  if (slots >= BODY_SLOTS_MAX) return null;
  return Math.min(REALMS.length - 1, slots + 1);
}

function BodiesPanel() {
  const game = useGame();
  const s = game.state;
  const slots = slotCount(s);
  const used = slotsUsed(s);
  const empty = Math.max(0, slots - used);
  const next = nextSlotRealm(s);
  return (
    <section className="panel col">
      <div className="spread wrap">
        <h3>Bodies You Carry</h3>
        <span className="muted text-sm">
          {used} of {slots} {slots === 1 ? 'slot' : 'slots'}
        </span>
      </div>
      <div className="faint text-sm">
        A slot for every major realm, {BODY_SLOTS_MAX} at most. Temper one body at a time; each keeps its own progress and its own trials.
      </div>
      <FusedPanel />
      {s.physique.bodies.map((b) => (
        <BodyCard key={b.id} id={b.id} />
      ))}
      {Array.from({ length: empty }, (_, i) => (
        <div key={`empty-${i}`} className="card locked">
          <span className="muted">An empty slot. Begin a body from the methods beside.</span>
        </div>
      ))}
      {next !== null && <div className="faint text-xs">Another slot opens at {realmTitle(next)}.</div>}
    </section>
  );
}

function BodyCard({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  const b = bodyOf(s, id)!;
  const def = ACQUIRED_BY_ID[id];
  const aff = affinity(s, def);
  const focused = s.physique.focus === id;
  const tempering = focused && s.action?.type === 'temper';
  const target = progressTarget(s, id);
  const check = canTemper(game, id);
  const trial = trialPreview(game, id);
  const done = b.stage >= 3;

  return (
    <div className={`card body-card ${focused ? 'active' : ''}`}>
      <div className="spread wrap">
        <strong>
          {def.icon} {def.name}
          {def.han && (
            <span className="han faint body-han" aria-hidden="true">
              {' '}
              {def.han}
            </span>
          )}
        </strong>
        <span className="violet text-sm">{PHYSIQUE_STAGE_NAMES[b.stage]}</span>
      </div>
      {aff < 1 && <div className="warning-text text-xs">{affinityNote(s, def)}</div>}
      <div className="phase-steps">
        {PHYSIQUE_STAGE_NAMES.slice(1).map((name, i) => (
          <span key={name} className={b.stage === i + 1 ? 'active' : ''} style={b.stage > i ? { color: 'var(--gold)', borderColor: 'var(--gold)' } : undefined}>
            {name}
          </span>
        ))}
      </div>

      {b.stage > 0 && (
        <>
          <div className="faint text-xs">Now giving ({Math.round(STAGE_BONUS_FRACTION[b.stage] * aff * 100)}% of full):</div>
          <ModifierList modifiers={def.fullModifiers.map((m) => ({ key: m.key, value: m.value * STAGE_BONUS_FRACTION[b.stage] * aff }))} />
        </>
      )}

      {!done && (
        <>
          <Bar kind="violet" tall value={b.progress} max={target} label={`Tempering ${b.progress.toFixed(1)} / ${target}`} />
          {tempering && s.action?.type === 'temper' && <Bar value={s.action.progressSec} max={TEMPER_SESSION_SEC} />}
          <div className="text-sm">
            <span className="faint">Each {TEMPER_SESSION_SEC}s session: </span>
            {def.materials.map((m) => (
              <ItemQty key={m.itemId} itemId={m.itemId} qty={m.qty} have={haveForCost(s, m.itemId)} />
            ))}
          </div>
          <div className="faint text-xs detail-2">
            +{progressPerSession(game).toFixed(2)} progress per session (realm and Body path level) · drains {TEMPER_HP_DRAIN_PCT}% vitality · stops below {TEMPER_MIN_HP_PCT}%
          </div>
          <div className="row wrap">
            <button className={tempering ? 'danger' : 'primary'} disabled={!tempering && !check.ok} onClick={() => (tempering ? game.stopAction() : game.temper(id))}>
              {tempering ? 'Stop tempering' : 'Temper this body'}
            </button>
            {!check.ok && !tempering && <span className="warning-text text-sm">{check.reason}</span>}
          </div>

          {b.progress >= target && (
            <div className="card" style={{ background: 'var(--bg-2)' }}>
              <div className="spread">
                <strong>Tempering Trial → {PHYSIQUE_STAGE_NAMES[b.stage + 1]}</strong>
                <span className="gold">{pct(trial.chance)}</span>
              </div>
              <div className="faint text-xs">Requires {realmTitle(trial.realmReq)}. Luck and Dao Heart shift the odds.</div>
              {trial.reason && <div className="warning-text text-sm">{trial.reason}</div>}
              <button className="primary" disabled={!trial.ready} onClick={() => game.attemptTrial(id)}>
                Face the trial
              </button>
              <div className="faint text-xs">Failure unravels half your progress and inflicts Tempering Backlash for 30 minutes.</div>
            </div>
          )}
        </>
      )}
      {done && <div className="gold">Grade 3. This body has been wholly reforged.</div>}
      <ConfirmButton
        className="small danger"
        question={`Abandon the ${def.name}? Everything tempered into it fades, and its slot is free.`}
        confirm="Abandon it"
        onConfirm={() => game.abandonBody(id)}
      >
        Abandon
      </ConfirmButton>
    </div>
  );
}

function MethodsPanel() {
  const s = useGame().state;
  return (
    <section className="panel col">
      <h3>Forging Methods</h3>
      <div className="section-title" style={{ marginTop: 4 }}>
        Element bodies
      </div>
      <div className="faint text-sm">
        Known to anyone whose spirit root holds the element. Thunder, Ice and Wind are also open through Metal, Water and Wood, at{' '}
        {Math.round(VARIANT_VIA_BASE * 100)}% of their strength. About half what the innate body of the same element gives.
      </div>
      {ELEMENT_PHYSIQUES.map((def) => (
        <MethodCard key={def.id} def={def} />
      ))}
      <div className="section-title">Found methods</div>
      <div className="faint text-sm">Found only through Opportunities, ruins and inheritances. Open to any root.</div>
      {ACQUIRED_PHYSIQUES.map((def) => (
        <MethodCard key={def.id} def={def} />
      ))}
      {s.physique.bodies.length === 0 && <div className="faint text-xs">Begin a body and it appears under Bodies You Carry.</div>}
    </section>
  );
}

function MethodCard({ def }: { def: AcquiredPhysiqueDef }) {
  const game = useGame();
  const s = game.state;
  const known = knowsMethod(s, def);
  const carried = !!bodyOf(s, def.id);
  const blocked = beginBlocker(s, def.id);
  // A found method nobody has found yet is a secret; an element body is shown, with what it needs.
  const hidden = !def.element && !known;
  return (
    <div className={`card ${carried ? 'active' : ''} ${known ? '' : 'locked'}`}>
      <div className="spread wrap">
        <strong>
          {def.icon} {hidden ? '???' : def.name}
          {!hidden && def.han && (
            <span className="han faint body-han" aria-hidden="true">
              {' '}
              {def.han}
            </span>
          )}
        </strong>
        {def.element && (
          <span className="tag" style={{ color: ELEMENT_INFO[def.element].color, borderColor: ELEMENT_INFO[def.element].color }}>
            {ELEMENT_INFO[def.element].icon} {ELEMENT_INFO[def.element].name}
          </span>
        )}
        {carried && <span className="jade text-xs">Carried</span>}
      </div>
      {hidden ? (
        <div className="faint text-xs">An unknown forging method. Seek it in ruins, inheritances and heaven-struck places.</div>
      ) : (
        <>
          <div className="faint text-xs">{def.methodName}</div>
          <div className="muted text-sm">{def.description}</div>
          <div className="text-xs faint">At Grade 3:</div>
          <ModifierList modifiers={def.fullModifiers} />
          <div className="faint text-xs detail-2">Trials require: {def.stageRealms.map((r) => realmTitle(r)).join(' → ')}</div>
          <div className="faint text-xs detail-2">Tempered with: {def.materials.map((m) => ITEMS[m.itemId].name).join(', ')}</div>
          {def.element && <div className={`text-xs ${affinity(s, def) === 1 ? 'jade' : affinity(s, def) > 0 ? 'warning-text' : 'faint'}`}>{affinityNote(s, def)}</div>}
          {!carried &&
            (blocked ? (
              known && <span className="faint text-xs">{blocked}</span>
            ) : (
              <button className="small" onClick={() => game.beginForging(def.id)}>
                Begin forging
              </button>
            ))}
        </>
      )}
    </div>
  );
}

/**
 * The fused body (data/physiques.ts, FUSED_BODIES): once taken, its card; before that, the fusions
 * within reach, shown only when some element body has reached Grade 3 so it is never a wall of
 * locked cards to somebody just starting.
 */
function FusedPanel() {
  const game = useGame();
  const s = game.state;
  const fused = s.physique.fused ? FUSED_BY_ID[s.physique.fused] : null;
  if (fused) {
    const source = fusedModifierSource(s);
    return (
      <div className="card active fused-card">
        <div className="spread wrap">
          <strong>
            {fused.icon} {fused.name}{' '}
            <span className="han gold body-han" aria-hidden="true">
              {fused.han}
            </span>
          </strong>
          <span className="gold text-sm">Fused</span>
        </div>
        <div className="muted text-sm">
          {fused.description} Fused from the {ACQUIRED_BY_ID[fused.parents[0]].name} and the {ACQUIRED_BY_ID[fused.parents[1]].name}; yours for this life.
        </div>
        {source && <ModifierList modifiers={source.modifiers} />}
      </div>
    );
  }
  const ready = FUSED_BODIES.filter((f) => f.parents.some((p) => (bodyOf(s, p)?.stage ?? 0) >= PHYSIQUE_TOP));
  if (!ready.length) return null;
  const sorted = [...ready].sort((a, b) => Number(!!fuseBlocker(s, a.id)) - Number(!!fuseBlocker(s, b.id)));
  return (
    <details className="card fused-choices">
      <summary className="spread wrap" style={{ cursor: 'pointer' }}>
        <strong>Fuse two bodies</strong>
        <span className="faint text-xs">
          {sorted.filter((f) => !fuseBlocker(s, f.id)).length} within reach
        </span>
      </summary>
      <div className="faint text-sm">
        Two element bodies at {PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]} fuse into one rare body, one a life. The two are gone, and the fused body takes one slot.
      </div>
      {sorted.map((f) => {
        const blocked = fuseBlocker(s, f.id);
        return (
          <div key={f.id} className={`card ${blocked ? 'locked' : ''}`}>
            <div className="spread wrap">
              <strong>
                {f.icon} {f.name}{' '}
                <span className="han faint body-han" aria-hidden="true">
                  {f.han}
                </span>
              </strong>
              <span className="text-xs faint">
                {ACQUIRED_BY_ID[f.parents[0]].name} + {ACQUIRED_BY_ID[f.parents[1]].name}
              </span>
            </div>
            <div className="muted text-sm">{f.description}</div>
            <ModifierList modifiers={f.modifiers} />
            {blocked ? (
              <span className="faint text-xs">{blocked}</span>
            ) : (
              <ConfirmButton
                className="primary small"
                question={`Fuse the two into the ${f.name}? The two bodies are gone, and no other body can be fused until you are reborn.`}
                confirm="Fuse them"
                onConfirm={() => game.fuseBodies(f.id)}
              >
                Fuse into the {f.name}
              </ConfirmButton>
            )}
          </div>
        );
      })}
    </details>
  );
}


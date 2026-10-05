import { MASTERY_TIERS, PATHS, TECHNIQUE_LIST, TECHNIQUE_SLOTS } from '../../data/combat';
import { GameIcon } from '../art/GameIcon';
import { elementArt, pathArt } from '../art/gameArt';
import { ITEMS } from '../../data/items';
import { MANUAL_LIST } from '../../data/manuals';
import { howToAwaken, howToLearn } from '../../data/techniqueSources';
import { REALMS } from '../../data/realms';
import { ELEMENT_INFO } from '../../data/roots';
import type { PathId, TechniqueDef } from '../../data/types';
import { pathLevel } from '../../engine/modifiers';
import { loadoutEconomy } from '../../engine/systems/loadout';
import { playerStats } from '../../engine/stats';
import { weaponMismatch } from '../../engine/systems/weaponStyle';
import { WeaponWarning } from './CombatPage';
import { isPathAwakened, masteryCooldownMult, masteryCostMult, masteryEffectMult, masteryTier, techniqueReached } from '../../engine/systems/combat';
import { manualCompatibility } from '../../engine/systems/cultivation';
import { levelProgress } from '../../engine/xp';
import { Bar, ElementTag, GradeTag, ModifierList, PageHeader } from '../components';
import { describeModifier, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import './cultivation.css';

const PATH_ORDER: PathId[] = ['jian', 'dao', 'qiang', 'gun', 'bian', 'shan', 'quan', 'soul', 'spell', 'poison', 'formation'];

export function TechniquesPage() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const mismatch = weaponMismatch(s);
  const available = TECHNIQUE_LIST.filter(
    (t) => t.path === p.activePath && p.learnedTechniques.includes(t.id) && techniqueReached(s, t),
  );

  return (
    <div>
      <PageHeader icon={<PageGlyph name="techniques" size={32} />} title="Techniques & Manuals" subtitle="Your main cultivation method, combat path and martial arts." />

      <PathSummary />

      <div className="section-title">Technique Loadout</div>
      {mismatch && <WeaponWarning mismatch={mismatch} />}
      <LoadoutPanel />

      <div className="section-title">What {PATHS[p.activePath].name} Knows</div>
      <div className="muted text-sm mb-3">
        Everything this path has taught you and your level allows. Belt one to put it in the first empty slot.
      </div>
      <div className="grid">
        {available.map((t) => (
          <TechniqueCard key={t.id} t={t} beltable />
        ))}
        {available.length === 0 && <span className="muted">Nothing yet. A path teaches its own arts as its level and your realm rise, and scrolls teach the rest.</span>}
      </div>

      <details className="section-fold">
        <summary className="section-title">Other Combat Paths</summary>
        <div className="muted text-sm mb-3">
          A path you have awakened can be switched to at any time. Each keeps its own belt, so switching back
          finds it as you left it.
        </div>
        <div className="grid">
          {PATH_ORDER.filter((id) => id !== p.activePath).map((id) => (
            <PathCard key={id} id={id} />
          ))}
        </div>
      </details>

      <details className="section-fold">
        <summary className="section-title">Every Martial Art</summary>
        {PATH_ORDER.map((pathId) => {
          const arts = TECHNIQUE_LIST.filter((t) => t.path === pathId);
          const known = arts.filter((t) => s.player.learnedTechniques.includes(t.id)).length;
          return (
            // Each path folds on its own, and all of them start closed. The one you are walking
            // is named rather than opened — see the note in SkillPage's bandsFor.
            <details key={pathId} className="art-fold">
              <summary className="muted">
                <GameIcon src={pathArt(pathId)} fallback={PATHS[pathId].icon} size={24} /> {PATHS[pathId].name}
                {pathId === p.activePath && <span className="fold-here"> your path</span>}
                <span className="faint text-xs"> · {known} of {arts.length} comprehended</span>
              </summary>
              <div className="grid">
                {arts.map((t) => (
                  <TechniqueCard key={t.id} t={t} />
                ))}
              </div>
            </details>
          );
        })}
      </details>

      <div className="section-title">Cultivation Manuals</div>
      <div className="muted text-sm" style={{ marginBottom: 10 }}>
        Switching your main method reverses your qi flow and scatters 10% of your current stage progress.
      </div>
      <div className="grid">
        {MANUAL_LIST.map((m) => {
          const learned = p.learnedManuals.includes(m.id);
          const active = p.manual === m.id;
          const compat = manualCompatibility(p.root, m.id);
          return (
            <div key={m.id} className={`card ${active ? 'active' : ''} ${learned ? '' : 'locked'}`}>
              <div className="spread">
                <strong>{learned ? m.name : '???'}</strong>
                <GradeTag grade={m.grade} />
              </div>
              {learned && (
                <>
                  <div className="row wrap">
                    <ElementTag element={m.element} />
                    <span className="tag">×{m.cultivationMult} cultivation</span>
                  </div>
                  <div className={`${compat.mult > 1 ? 'jade' : compat.mult < 1 ? 'danger-text' : 'muted'} text-xs`}>
                    {compat.label} (×{compat.mult})
                  </div>
                  <div className="muted text-sm">{m.description}</div>
                  <ModifierList modifiers={m.modifiers} />
                  {active ? (
                    <span className="jade">Main method</span>
                  ) : (
                    <button className="small" onClick={() => game.setManual(m.id)}>
                      Switch to this method
                    </button>
                  )}
                </>
              )}
              {!learned && <div className="faint text-xs">Manual scrolls drop from enemies and dungeons.</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The path you are actually walking, given the room the other ten used to take up. */
function PathSummary() {
  const game = useGame();
  const s = game.state;
  const path = PATHS[s.player.activePath];
  const cap = REALMS[s.player.realm].skillCap;
  const lvl = pathLevel(s, path.id);

  return (
    <section className="panel path-summary">
      <div className="path-summary-head">
        <GameIcon src={pathArt(path.id)} fallback={path.icon} size={40} />
        <div>
          <h3>{path.name}</h3>
          <span className="muted text-sm">
            Level {lvl} / {cap} · {path.resourceName} · basic attacks deal {path.damageType} damage
          </span>
        </div>
      </div>
      <Bar kind="gold" value={levelProgress(s.paths[path.id].xp, cap)} max={1} />
      <p className="muted text-sm path-summary-text">{path.description}</p>
      <div className="faint text-xs">Per level: {path.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}</div>
    </section>
  );
}

function PathCard({ id }: { id: PathId }) {
  const game = useGame();
  const s = game.state;
  const path = PATHS[id];
  const awakened = isPathAwakened(s, id);
  const lvl = pathLevel(s, id);
  const cap = REALMS[s.player.realm].skillCap;

  return (
    <div className={`card ${awakened ? '' : 'locked'}`}>
      <div className="spread">
        <strong>
          <GameIcon src={pathArt(path.id)} fallback={path.icon} /> {path.name}
        </strong>
        {awakened && <span className="tag">Lv {lvl}</span>}
      </div>
      {awakened && <Bar kind="gold" value={levelProgress(s.paths[id].xp, cap)} max={1} />}
      <div className="muted text-sm">{path.description}</div>
      <div className="faint text-xs">Per level: {path.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}</div>
      {awakened ? (
        <button className="small" onClick={() => game.setActivePath(id)}>
          Walk this path instead
        </button>
      ) : (
        <span className="warning-text text-sm">{howToAwaken(id)}</span>
      )}
    </div>
  );
}

/**
 * The belt, and what it costs to run.
 *
 * Order is the whole point. Techniques cast top to bottom, so slot 1 gets first call on the path's
 * resource — which is how Formation's level-34 array and Soul's finisher both spent the game unable
 * to afford themselves while the combat screen cheerfully reported them as "Ready". The arithmetic
 * that would have shown it is now on the page instead of in a simulation.
 */
function LoadoutPanel() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const stats = playerStats(s, game.mods());
  const econ = loadoutEconomy(s, stats);
  const available = TECHNIQUE_LIST.filter(
    (t) => t.path === p.activePath && p.learnedTechniques.includes(t.id) && techniqueReached(s, t),
  );
  const over = econ.resourceDemandPerMin > econ.resourceIncomePerMin || econ.qiDemandPerMin > econ.qiIncomePerMin;

  return (
    <>
      <div className="muted text-sm mb-3">
        Techniques cast in slot order, top first, whenever they are off cooldown and you can pay for them. Every cast
        deepens mastery.
        {p.activePath === 'spell' && ' Order spells along the generating cycle — Wood → Fire → Earth → Metal → Water — to chain them.'}
      </div>

      <div className="grid">
        {econ.slots.map((slot) => (
          <div key={slot.slot} className={`card slot-card ${slot.starvedOfResource || slot.starvedOfQi ? 'slot-starved' : ''}`}>
            <div className="spread">
              <span className="faint">Slot {slot.slot + 1}</span>
              <div className="row slot-move">
                <button
                  className="small"
                  aria-label={`Move slot ${slot.slot + 1} earlier`}
                  disabled={slot.slot === 0}
                  onClick={() => game.moveLoadoutSlot(slot.slot, slot.slot - 1)}
                >
                  ↑
                </button>
                <button
                  className="small"
                  aria-label={`Move slot ${slot.slot + 1} later`}
                  disabled={slot.slot === TECHNIQUE_SLOTS - 1}
                  onClick={() => game.moveLoadoutSlot(slot.slot, slot.slot + 1)}
                >
                  ↓
                </button>
              </div>
            </div>

            <select
              aria-label={`Technique slot ${slot.slot + 1}`}
              value={p.loadout[slot.slot] ?? ''}
              onChange={(e) => game.setLoadoutSlot(slot.slot, e.target.value || null)}
            >
              <option value="">· Empty ·</option>
              {available.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            {slot.technique && (
              <>
                <div className="muted text-xs">{slot.technique.description}</div>
                <div className="faint text-xs">
                  Every {slot.cooldownSec.toFixed(1)}s
                  {slot.resourcePerMin > 0 && ` · ${Math.round(slot.resourcePerMin)} ${econ.resourceName}/min`}
                  {slot.qiPerMin > 0 && ` · ${Math.round(slot.qiPerMin)} qi/min`}
                  {slot.flagsPerMin && ` · ${slot.flagsPerMin.qty.toFixed(1)} ${ITEMS[slot.flagsPerMin.itemId].name}/min`}
                  {slot.conditional && ' · only in the right moment'}
                </div>
                {(slot.starvedOfResource || slot.starvedOfQi) && (
                  <div className="danger-text text-xs">
                    Starved. The slots above spend everything the path earns, so this one rarely fires. Move it up, or
                    take one of them off.
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <div className={`card loadout-ledger ${over ? 'loadout-ledger-over' : ''}`}>
        <div className="spread">
          <strong>What this belt costs</strong>
          <span className="faint text-xs">estimated from cooldowns</span>
        </div>
        <Ledger label={econ.resourceName} income={econ.resourceIncomePerMin} demand={econ.resourceDemandPerMin} />
        <Ledger label="Qi" income={econ.qiIncomePerMin} demand={econ.qiDemandPerMin} />
        <div className="faint text-xs">
          {over
            ? 'The belt wants more than the path brings in, so whatever sits lowest will go hungry. That can be the right trade — a cheap opener firing constantly may beat a finisher that never lands — but it should be a choice.'
            : 'The path earns more than the belt spends, so every slot can pay its way.'}
        </div>
      </div>
    </>
  );
}

function Ledger({ label, income, demand }: { label: string; income: number; demand: number }) {
  if (income === 0 && demand === 0) return null;
  const over = demand > income;
  return (
    <div className="spread text-sm">
      <span className="muted">{label}</span>
      <span className={over ? 'danger-text' : 'jade'}>
        {Math.round(demand)} spent / {Math.round(income)} earned per minute
      </span>
    </div>
  );
}

function TechniqueCard({ t, beltable = false }: { t: TechniqueDef; beltable?: boolean }) {
  const game = useGame();
  const s = game.state;
  const learned = s.player.learnedTechniques.includes(t.id);
  const lvl = pathLevel(s, t.path);
  const uses = s.techniqueMastery[t.id] ?? 0;
  const tier = masteryTier(s, t.id);
  const next = MASTERY_TIERS[tier + 1];
  const onBelt = s.player.loadout.includes(t.id);
  const beltFull = !s.player.loadout.includes(null);

  return (
    <div className={`card ${learned ? '' : 'locked'}`}>
      <div className="spread">
        <strong>{learned ? t.name : '???'}</strong>
        <GradeTag grade={t.grade} />
      </div>
      <div className="faint text-xs">
        Lv {t.pathLevel}
        {t.element && (
          <>
            {' · '}
            <GameIcon src={elementArt(t.element)} fallback={ELEMENT_INFO[t.element].icon} size={16} />{' '}
            {ELEMENT_INFO[t.element].name}
          </>
        )}
        {learned && lvl < t.pathLevel && <span className="danger-text"> (your level: {lvl})</span>}
      </div>
      <div className="muted text-sm">
        {learned ? t.description : `Not yet comprehended. ${t.innate && !isPathAwakened(s, t.path) ? `${howToAwaken(t.path).replace('Unawakened. ', '')} ` : ''}${howToLearn(t)}`}
      </div>
      {learned && (
        <>
          <div className="faint text-xs">
            Cooldown {(t.cooldownSec * masteryCooldownMult(tier)).toFixed(1)}s
            {t.qiCost > 0 && ` · ${Math.round(t.qiCost * masteryCostMult(tier))} qi`}
            {t.flagCost && ` · ${t.flagCost.qty}× ${ITEMS[t.flagCost.itemId].name}`}
          </div>
          <div className="spread text-xs">
            <span className={tier > 0 ? 'gold' : 'faint'}>{MASTERY_TIERS[tier].name}</span>
            <span className="faint">{tier > 0 && `effect ${pct(masteryEffectMult(tier) - 1)} · `}{uses} casts</span>
          </div>
          {next && <Bar kind="violet" value={uses - MASTERY_TIERS[tier].uses} max={next.uses - MASTERY_TIERS[tier].uses} />}
          {beltable &&
            (onBelt ? (
              <span className="jade text-xs">On your belt</span>
            ) : (
              <button className="small" disabled={beltFull} onClick={() => game.beltTechnique(t.id)}>
                {beltFull ? 'Belt is full' : 'Belt it'}
              </button>
            ))}
        </>
      )}
    </div>
  );
}

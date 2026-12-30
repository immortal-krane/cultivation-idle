import { artFitsPath } from '../../engine/systems/sixPaths';
import { NATURES } from '../../data/blowNatures';
import { methodSource, modifierChange } from '../MethodSource';
import { MASTERY_TIERS, PATHS, TECHNIQUE_LIST, TECHNIQUES } from '../../data/combat';
import { JOB_LINES, jobOf, milestoneGift } from '../../data/moments';
import { roleOf } from '../../data/techniqueRole';
import { combosWith } from '../../engine/systems/moments';
import type { ArtRuleKind } from '../../engine/state';
import { GameIcon } from '../art/GameIcon';
import { elementArt, pathArt } from '../art/gameArt';
import { ITEMS } from '../../data/items';
import { MANUAL_LIST, MANUALS } from '../../data/manuals';
import { howToAwaken, howToLearn, manualScrollFor, scrollFor } from '../../data/techniqueSources';
import { usableSources } from '../../engine/systems/codex';
import { useFocusRequest } from '../focus';
import { useGo } from '../go';
import { setReturnTrip } from '../returnTrip';
import { carriedFrom, FAMILIES, FAMILY_OF, ROLES } from '../../data/techniqueFamilies';
import { REALMS, realmTitle } from '../../data/realms';
import { itemCount } from '../../engine/systems/inventory';
import { SECT_BY_ID, SECT_INHERITANCE_RANK, SECT_RANKS } from '../../data/sects';
import { potentialOf, SUPREME_ARTS, SUPREME_BY_ID, supremePassive, TRIAL_STEPS, type SupremeArtDef } from '../../data/supremeArts';
import { beltedSupreme, guardianOdds, nextStageNeeds, stageName, supremeEffectLine, trialBlocker, trialPrice, trialQuestion, trialStep } from '../../engine/systems/supreme';
import { domainChoices, domainFor, DOMAIN_COOLDOWN_SEC, DOMAIN_REALM } from '../../engine/systems/domain';
import { DAOS } from '../../data/daos';
import { daoLevel } from '../../engine/systems/dao';
import { useRef, useState, type ReactNode } from 'react';
import { BASE_ELEMENTS, ELEMENT_INFO } from '../../data/roots';
import { manualsShown, type ManualElementFilter } from '../manualOrder';
import type { PathId, TechniqueDef } from '../../data/types';
import { pathLevel } from '../../engine/modifiers';
import { loadoutEconomy } from '../../engine/systems/loadout';
// the Foundations audit, 8 Dec 2026: a stalled slot's shortfall, and which belts an art fits.
import { beltSlotShortfall } from '../../engine/systems/loadout';
import { artBeltsLine } from '../../engine/systems/secondPath';
import { playerStats } from '../../engine/stats';
import { weaponMismatch } from '../../engine/systems/weaponStyle';
import { WeaponWarning } from './CombatPage';
import { ArtBrowser, byArtProgression } from './ArtBrowser';
import { byGradeThenName } from './techniqueOrder';
import { isPathAwakened, pathDaos, masteryCooldownMult, masteryCostMult, masteryEffectMult, masteryTier, masteryUses, techniqueReached } from '../../engine/systems/combat';
import { manualCompatibility } from '../../engine/systems/cultivation';
import { compatRoot, originElement } from '../../engine/systems/namedRoots';
import { levelProgress } from '../../engine/xp';
import { Bar, ElementTag, GradeTag, ModifierList, PageHeader, PageTabs } from '../components';
import { usePageTab } from '../usePageTab';
import { describeModifier, fmt, pct, pctDown } from '../format';
import { damagePerSecondLine, masteryRateLine, techniqueEffects } from '../techniqueEffects';
import { atUnity } from '../../engine/systems/daoAbilities';
import { masteryStep } from '../../engine/systems/disciplines';
import { useGame } from '../useGame';
import { DaoFightPreview } from './DaoFightPreview'; // the Foundations audit, 8 Dec 2026
import { PageGlyph } from '../art/Art';
import './cultivation.css';
import { AMMO } from '../../data/ammo';
import { FORM_TIER, FORM_USES, formable, FORMS, type FormKind } from '../../data/artForms';
import { formProgress, formsOffered, ownArts, slipBlocker } from '../../engine/systems/artForms';
import { SLIP_COST, SLIP_TIER } from '../../data/jadeSlips';
import { SECOND_BELT_SIZE, SECOND_PATH_REALM, SECOND_PATH_SHARE, SECOND_PATH_XP_SHARE } from '../../data/deeperFights';
import { secondArts, secondArtsWaiting, secondPathChoices, secondPathOpen } from '../../engine/systems/secondPath';

const PATH_ORDER: PathId[] = ['jian', 'dao', 'qiang', 'gun', 'bian', 'shan', 'quan', 'gong', 'kuilei', 'hua', 'shu', 'soul', 'spell', 'poison', 'formation'];

const TECHNIQUE_TAB_IDS = ['belt', 'inheritances', 'paths', 'methods'] as const;
const TECHNIQUE_TABS = [
  ['belt', 'Your belt'],
  ['inheritances', 'Inheritances'],
  ['paths', 'Paths and arts'],
  ['methods', 'Methods'],
] as const;

export function TechniquesPage() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const mismatch = weaponMismatch(s);
  const [tab, setTab] = usePageTab('techniques', TECHNIQUE_TAB_IDS, 'belt');
  const [manualElement, setManualElement] = useState<ManualElementFilter>('all');
  // Back from where an art is taught (ArtSource) finds its card among every martial art.
  useFocusRequest((key) => {
    if (key.startsWith('art:')) setTab('paths');
  });
  const available = [...TECHNIQUE_LIST, ...ownArts(s)].filter(
    (t) => artFitsPath(t, p.activePath) && p.learnedTechniques.includes(t.id) && techniqueReached(s, t),
  ).sort(byArtProgression);
  // Known but out of reach: most often arts a past life remembered (Remembered Arts), which ask
  // the realm and path level again. They used to be left off the belt with no word why (cerel).
  const waiting = [...TECHNIQUE_LIST, ...ownArts(s)].filter(
    (t) => artFitsPath(t, p.activePath) && p.learnedTechniques.includes(t.id) && !techniqueReached(s, t),
  ).sort(byArtProgression);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="techniques" size={32} />} title="Techniques & Manuals" subtitle="Your main cultivation method, combat path and martial arts." />

      <PageTabs label="Techniques" tabs={TECHNIQUE_TABS} value={tab} onChange={setTab} />

      {tab === 'belt' && (
        <>
      {/* The ordered belt first (the UI review, 2026-12-09): it is what fights for you. The path it draws on follows. */}
      <h2 className="section-title">Technique Loadout</h2>
      {mismatch && <WeaponWarning mismatch={mismatch} />}
      <LoadoutPanel />

      <PathSummary />

      <div className="beside mb-4">
        <SupremeSlot />
        <DomainPanel />
      </div>
      <SecondPathPanel />

      <h2 className="section-title">What {PATHS[p.activePath].name} Knows</h2>
      <div className="muted text-sm mb-3 detail-2">
        Everything this path has taught you and your level allows. Belt one to put it in the first empty slot.
      </div>
      <div className="grid">
        {available.map((t) => (
          <TechniqueCard key={t.id} t={t} beltable />
        ))}
        {available.length === 0 && <span className="muted">Nothing yet. A path teaches its own arts as its level and your realm rise, and scrolls teach the rest.</span>}
      </div>
      {waiting.length > 0 && (
        <details className="section-fold">
          <summary className="section-title">Known, Not Yet Within Reach ({waiting.length})</summary>
          <div className="muted text-sm mb-3">
            Arts you know that ask more than you have now: a realm, or a level on this path. Each can be belted the moment you reach it.
          </div>
          <div className="grid">
            {waiting.map((t) => (
              <TechniqueCard key={t.id} t={t} />
            ))}
          </div>
        </details>
      )}
        </>
      )}

      {tab === 'paths' && (
        <>

      <details className="section-fold">
        <summary className="section-title">Other Combat Paths</summary>
        <div className="muted text-sm mb-3 detail-2">
          A path you have awakened can be switched to at any time. Each keeps its own belt, so switching back
          finds it as you left it.
        </div>
        <div className="grid">
          {PATH_ORDER.filter((id) => id !== p.activePath).map((id) => (
            <PathCard key={id} id={id} />
          ))}
        </div>
      </details>

      <h2 className="section-title">Every Martial Art</h2>
      <div className="muted text-sm mb-3 detail-2">
        By realm, for one path or all of them. Pick a role to see a family: each new art in it starts with half the mastery of the best earlier one.
      </div>
      <ArtBrowser order={PATH_ORDER} Card={TechniqueCard} />

        </>
      )}

      {tab === 'inheritances' && <Inheritances />}

      {tab === 'methods' && (
        <>
      <h2 className="section-title">Cultivation Manuals</h2>
      {/* Which scroll does what (the Foundations audit, 8 Dec 2026). */}
      <div className="text-sm">A cultivation manual changes your meditation rate. A martial scroll teaches a combat art for your belt instead.</div>
      <div className="muted text-sm" style={{ marginBottom: 10 }}>
        Switching your main method reverses your qi flow and scatters 10% of your current stage progress while the level is still filling.
      </div>
      {/* Lowest grade first, and an element to narrow it to, as the art browser has (Adorian, 2026-12-05). */}
      <div className="row wrap" style={{ gap: 12, marginBottom: 10 }}>
        <label className="row text-sm" style={{ gap: 6 }}>
          <span className="muted">Element</span>
          <select aria-label="Element" value={manualElement} onChange={(e) => setManualElement(e.target.value as ManualElementFilter)}>
            <option value="all">Every element</option>
            {BASE_ELEMENTS.map((el) => (
              <option key={el} value={el}>
                {ELEMENT_INFO[el].name}
              </option>
            ))}
            <option value="several">Several elements</option>
          </select>
        </label>
        {manualElement !== 'all' && <span className="faint text-xs">Only the manuals you have read show their element.</span>}
      </div>
      <div className="grid">
        {manualsShown(MANUAL_LIST, (id) => p.learnedManuals.includes(id), manualElement).map((m) => {
          const learned = p.learnedManuals.includes(m.id);
          const active = p.manual === m.id;
          const compat = manualCompatibility(p.root, m.id, compatRoot(game.state), originElement(game.state));
          return (
            <div key={m.id} className={`card ${active ? 'active' : ''} ${learned ? '' : 'locked'}`} data-focus={`manual:${m.id}`}>
              <div className="spread">
                {/* The routes' manuals (stage 64) are named before they are found, with where to find them. */}
                <strong>{learned || m.own ? m.name : '???'}</strong>
                {active && <span className="tag state-tag">In use</span>}
                <GradeTag grade={m.grade} />
              </div>
              {learned && (
                <>
                  <div className="row wrap">
                    <ElementTag element={m.element} />
                    <span className="tag">×{m.cultivationMult} cultivation</span>
                  </div>
                  <div className={`${compat.mult > 1 ? 'jade' : compat.mult < 1 ? 'danger-text' : 'muted'} text-xs`}>
                    {compat.label}{compat.label.includes("(×") ? ", in all" : ""} ×{Math.round(compat.mult * 100) / 100}
                  </div>
                  <div className="muted text-sm">{m.description}</div>
                  <ModifierList modifiers={m.modifiers} />
                  {m.own && <span className="warning-text text-xs">Costs: {m.own.drawback}</span>}
                  {m.own && !active && MANUALS[p.manual] && <span className="faint text-xs">Against yours: {modifierChange(m.modifiers, MANUALS[p.manual].modifiers)}</span>}
                  {active ? (
                    <span className="jade">Main method</span>
                  ) : (
                    <button className="small" onClick={() => game.setManual(m.id)}>
                      Switch to this method
                    </button>
                  )}
                </>
              )}
              {!learned && !m.own && <ManualSource manualId={m.id} />}
              {!learned && m.own && (
                <>
                  <div className="muted text-xs">
                    A {m.own.style} manual. Costs: {m.own.drawback}
                  </div>
                  <div className="faint text-xs">{methodSource(m.id)}</div>
                </>
              )}
            </div>
          );
        })}
      </div>
        </>
      )}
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
          <h2 className="h3">{path.name}</h2>
          <span className="muted text-sm">
            Level {lvl} / {cap} · {path.resourceName} · basic attacks deal {path.damageType} damage
          </span>
        </div>
      </div>
      <Bar kind="gold" value={levelProgress(s.paths[path.id].xp, cap)} max={1} label={lvl >= cap ? 'Level cap reached' : `${pctDown(levelProgress(s.paths[path.id].xp, cap))} to level ${lvl + 1}`} />
      <p className="muted text-sm path-summary-text detail-2">{path.description}</p>
      <div className="faint text-xs">Per level: {path.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}</div>
      {/* Which Dao its kills feed, said plainly: each path its own Dao since stage 42 (Haru looked for a Dao of the Fan). */}
      <div className="faint text-xs">Kills feed the {pathDaos(path.id).map((d) => DAOS[d].name).join(' and the ')}</div>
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
      {/* Which Dao its kills feed, said plainly: each path its own Dao since stage 42 (Haru looked for a Dao of the Fan). */}
      <div className="faint text-xs">Kills feed the {pathDaos(path.id).map((d) => DAOS[d].name).join(' and the ')}</div>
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
/** What each rule is called, and what its number means, for the picker. */
const RULES: { when: ArtRuleKind; name: string; unit?: string; start?: number }[] = [
  { when: 'always', name: 'Whenever it is ready' },
  { when: 'hpBelow', name: 'Only below this vitality', unit: '%', start: 50 },
  { when: 'qiAbove', name: 'Only with qi above', unit: '%', start: 60 },
  { when: 'bosses', name: 'Only against bosses and lords' },
  { when: 'stacks', name: 'Only once stacks reach', unit: 'stacks', start: 5 },
  { when: 'windup', name: 'As the foe gathers for its blow' },
  { when: 'finisher', name: 'Just before a finisher is ready' },
];

/**
 * When this art is cast (roadmap stage 35): save qi for a finisher, heal only when it is needed, keep
 * a great art for a boss. Still automatic; the rule is chosen once (systems/combat.ts, ruleAllows).
 */
function ArtRulePicker({ techniqueId }: { techniqueId: string }) {
  const game = useGame();
  const t = TECHNIQUES[techniqueId];
  // A heal with no rule of its own waits until you are hurt (combat.ts, techniqueReady). The picker
  // says so, so that "Whenever it is ready" is a choice that can be made (a player, 2026-12-16).
  const healsOnly = !!t && ((!!t.healPctMaxHp && !t.damageMult) || t.beastArt === 'mend');
  const own = game.state.player.artRules?.[techniqueId];
  const rule = own ?? { when: 'always' as const };
  const def = RULES.find((r) => r.when === rule.when) ?? RULES[0];
  const name = t?.name ?? 'this art';
  return (
    <div className="row wrap text-sm" style={{ gap: 6 }}>
      <span className="muted">Cast</span>
      <select
        aria-label={`When to cast ${name}`}
        value={healsOnly && !own ? 'hurt' : rule.when}
        onChange={(e) => {
          const next = RULES.find((r) => r.when === e.target.value);
          if (!next) return;
          game.setArtRule(techniqueId, { when: next.when, ...(next.start !== undefined ? { value: next.start } : {}) });
        }}
      >
        {healsOnly && !own && <option value="hurt">When you are hurt (below 60% vitality)</option>}
        {RULES.map((r) => (
          <option key={r.when} value={r.when}>
            {r.name}
          </option>
        ))}
      </select>
      {def.unit && (
        <label className="row" style={{ gap: 4 }}>
          <input
            type="number"
            aria-label={`${def.name} (${def.unit})`}
            min={0}
            max={def.unit === '%' ? 100 : 999}
            value={rule.value ?? def.start ?? 0}
            onChange={(e) => game.setArtRule(techniqueId, { when: rule.when, value: Number(e.target.value) || 0 })}
            style={{ width: '4.5em' }}
          />
          <span className="muted">{def.unit}</span>
        </label>
      )}
    </div>
  );
}

function LoadoutPanel() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const stats = playerStats(s, game.mods());
  const econ = loadoutEconomy(s, stats);
  const available = byGradeThenName(
    [...TECHNIQUE_LIST, ...ownArts(s)].filter((t) => artFitsPath(t, p.activePath) && p.learnedTechniques.includes(t.id) && techniqueReached(s, t)),
  );
  const over = econ.resourceDemandPerMin > econ.resourceIncomePerMin || econ.qiDemandPerMin > econ.qiIncomePerMin;
  // A move says what moved and where, once, and the press stays with the technique it moved
  // (the UI review, 2026-12-09): the belt is the order combat casts in, top first.
  const [moved, setMoved] = useState<string | null>(null);
  const moveButtons = useRef(new Map<string, HTMLButtonElement | null>());
  const slotName = (i: number) => {
    const id = p.loadout[i];
    return id ? (TECHNIQUES[id]?.name ?? ownArts(s).find((t) => t.id === id)?.name ?? 'a technique') : 'the empty slot';
  };
  const move = (from: number, to: number, dir: 'up' | 'down') => {
    const name = slotName(from);
    const other = slotName(to);
    game.moveLoadoutSlot(from, to);
    setMoved(`${name} moved to slot ${to + 1}${to === 0 ? ', cast first' : ''}. ${other} is now slot ${from + 1}.`);
    // Follow the technique to its new slot; at an end of the belt, the press that still works there.
    const last = p.loadout.length - 1;
    const keep = (dir === 'up' && to === 0) || (dir === 'down' && to === last) ? (dir === 'up' ? 'down' : 'up') : dir;
    requestAnimationFrame(() => moveButtons.current.get(`${to}:${keep}`)?.focus());
  };

  return (
    <>
      <span className="sr-only" role="status" aria-live="polite">
        {moved}
      </span>
      <div className="faint text-xs mb-3">
        Techniques cast in slot order, top first, whenever they are off cooldown and you can pay for them. Every cast
        deepens mastery.
        {p.activePath === 'spell' && ' Order spells along the generating cycle (Wood, Fire, Earth, Metal, Water) to chain them.'}
      </div>

      <div className="grid">
        {econ.slots.map((slot) => (
          <div key={slot.slot} className={`card slot-card ${slot.starvedOfResource || slot.starvedOfQi ? 'slot-starved' : ''}`}>
            <div className="spread">
              <span className="faint">Slot {slot.slot + 1}</span>
              <div className="row slot-move">
                <button
                  className="small"
                  ref={(b) => void moveButtons.current.set(`${slot.slot}:up`, b)}
                  aria-label={slot.slot === 0 ? `Move ${slotName(slot.slot)} up: it is cast first` : `Move ${slotName(slot.slot)} up to slot ${slot.slot}`}
                  disabled={slot.slot === 0}
                  onClick={() => move(slot.slot, slot.slot - 1, 'up')}
                >
                  ↑
                </button>
                <button
                  className="small"
                  ref={(b) => void moveButtons.current.set(`${slot.slot}:down`, b)}
                  aria-label={slot.slot === p.loadout.length - 1 ? `Move ${slotName(slot.slot)} down: it is the last slot` : `Move ${slotName(slot.slot)} down to slot ${slot.slot + 2}`}
                  disabled={slot.slot === p.loadout.length - 1}
                  onClick={() => move(slot.slot, slot.slot + 1, 'down')}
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
                <ArtRulePicker techniqueId={slot.technique.id} />
                <ArtDescription t={slot.technique} />
                <TechniqueEffectLines t={slot.technique} eff={masteryEffectMult(masteryTier(s, slot.technique.id))} />
                <div className="faint text-xs">
                  Every {slot.cooldownSec.toFixed(1)}s
                  {slot.resourcePerMin > 0 && ` · ${fmt(slot.resourcePerMin)} ${econ.resourceName}/min`}
                  {slot.qiPerMin > 0 && ` · ${fmt(slot.qiPerMin)} qi/min`}
                  {slot.flagsPerMin && ` · ${slot.flagsPerMin.qty.toFixed(1)} ${ITEMS[slot.flagsPerMin.itemId].name}/min`}
                  {slot.conditionalWhy && ` · ${slot.conditionalWhy}`}
                </div>
                {(slot.starvedOfResource || slot.starvedOfQi) && (
                  <div className="danger-text text-xs">
                    Starved. The slots above spend everything the path earns, so this one rarely fires. Move it up, or
                    take one of them off.
                  </div>
                )}
                <SlotWaiting t={slot.technique} />
              </>
            )}
          </div>
        ))}
      </div>

      <div className={`card loadout-ledger ${over ? 'loadout-ledger-over' : ''}`}>
        <div className="spread">
          <strong>What this belt costs</strong>
          <span className="faint text-xs">
            estimated from cooldowns{econ.fifthCastFree && '; every fifth cast is free, so qi is a fifth lower'}
            {econ.slots.some((x) => x.conditional) && '; arts that wait for a rule or a moment are not counted'}
          </span>
        </div>
        <Ledger label={econ.resourceName} income={econ.resourceIncomePerMin} demand={econ.resourceDemandPerMin} />
        <Ledger label="Qi" income={econ.qiIncomePerMin} demand={econ.qiDemandPerMin} />
        <div className={`faint text-xs${over ? '' : ' detail-2'}`}>
          {over
            ? 'The belt spends more than the path brings in, so the arts lowest on it will go hungry. That can be worth it: a cheap opener firing often may beat a finisher that never lands.'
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
      <span className={over ? 'danger-text' : ''}>
        {fmt(demand)} spent / {fmt(income)} earned per minute
      </span>
    </div>
  );
}

/** Keep the original scroll text available without repeating its base numbers above the live effects. */
function ArtDescription({ t }: { t: TechniqueDef }) {
  if (/^[\d,.]+% damage\.$/.test(t.description)) return null;
  if (!/\d/.test(t.description)) return <div className="muted text-sm">{t.description}</div>;
  return (
    <details className="muted text-sm">
      <summary>Original description before mastery</summary>
      <span>{t.description}</span>
    </details>
  );
}

/** What it does, from its own numbers. */
function TechniqueEffectLines({ t, eff }: { t: TechniqueDef; eff: number }) {
  return (
    <ul className="text-xs" style={{ margin: 0, paddingLeft: '1.1em' }}>
      {techniqueEffects(t, eff).map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

/** An art's job, the gift its next mastery tier brings, and the combos found with it (roadmap stage 61). */
function ArtMoments({ t, tier }: { t: TechniqueDef; tier: number }) {
  const s = useGame().state;
  const role = roleOf(t);
  const job = jobOf(role);
  const next = MASTERY_TIERS[tier + 1];
  const gift = next ? milestoneGift(tier + 1, role) : null;
  const combos = combosWith(s, t.id);
  if (!job && !gift && combos.length === 0) return null;
  return (
    <div className="col text-xs" style={{ gap: 2 }}>
      {job && <span className="muted">{JOB_LINES[job]}</span>}
      {gift && (
        <span className="faint detail-2">
          At {next!.name}, {gift}.
        </span>
      )}
      {combos.map((x) => (
        <span key={x.name} className="jade">
          🎴 {x.name}: {x.first}, then {x.second}
        </span>
      ))}
    </div>
  );
}

/**
 * A changed form (roadmap stage 61): how far the art is toward one, and once it is offered, a button
 * for each form. The original is kept.
 */
function FormLine({ t }: { t: TechniqueDef }) {
  const game = useGame();
  const s = game.state;
  if (!formable(t)) return null;
  const offered = formsOffered(s, t);
  if (offered.length) {
    return (
      <div className="col" style={{ gap: 4 }}>
        <span className="jade text-xs">🌀 Used in earnest, it offers a changed form. The original is kept.</span>
        <div className="row wrap" style={{ gap: 6 }}>
          {offered.map((k: FormKind) => (
            <button key={k} className="small" onClick={() => game.learnForm(t.id, k)} title={FORMS[k].says}>
              {FORMS[k].name}: {FORMS[k].says}
            </button>
          ))}
        </div>
      </div>
    );
  }
  const { uses, perfected } = formProgress(s, t);
  if (!uses && !perfected) return null;
  if ((Object.keys(FORMS) as FormKind[]).every((k) => s.player.learnedTechniques.includes(`form:${k}:${t.id}`))) return null;
  return (
    <span className="faint text-xs detail-2">
      🌀 Toward a changed form: {Math.min(uses, FORM_USES)} of {FORM_USES} blows landed on bosses or foes above you{perfected ? '' : `, and ${MASTERY_TIERS[FORM_TIER].name}`}.
    </span>
  );
}

/** Write a Perfected art into a jade slip that carries your name (roadmap stage 61). */
function SlipButton({ t }: { t: TechniqueDef }) {
  const game = useGame();
  const s = game.state;
  if (t.innate || t.id.startsWith('form:') || masteryTier(s, t.id) < SLIP_TIER) return null;
  const blocked = slipBlocker(s, t);
  return (
    <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
      <button className="small" disabled={!!blocked} onClick={() => game.writeSlip(t.id)}>
        🀄 Write a jade slip
      </button>
      <span className="faint text-xs">{blocked ?? `${SLIP_COST.map((c) => `${c.qty} ${ITEMS[c.itemId]?.name}`).join(', ')}: it teaches the art under your name`}</span>
    </div>
  );
}

/**
 * An art set against what a belt slot holds (roadmap stage 52), opened on the card itself so the list,
 * its filters and its search stay as they are. It starts on the slot holding an art of the same role,
 * else the first empty one, else the last; any slot can be chosen, and the art put in it from here.
 */
function SlotCompare({ t, tier, children }: { t: TechniqueDef; tier: number; children?: ReactNode }) {
  const game = useGame();
  const s = game.state;
  const belt = s.player.loadout;
  // Arts you made yourself are not in the list of every art.
  const art = (id: string | null) => (id ? (TECHNIQUES[id] ?? ownArts(s).find((x) => x.id === id) ?? null) : null);
  const sameRole = belt.findIndex((id) => art(id) && roleOf(art(id)!) === roleOf(t));
  const fallback = sameRole >= 0 ? sameRole : belt.indexOf(null) >= 0 ? belt.indexOf(null) : belt.length - 1;
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState(fallback);
  const at = Math.min(slot, belt.length - 1);
  const heldId = belt[at];
  const held = art(heldId);
  const heldTier = held ? masteryTier(s, held.id) : 0;
  const cd = (x: TechniqueDef, k: number) => x.cooldownSec * masteryCooldownMult(k);
  const qi = (x: TechniqueDef, k: number) => x.qiCost * masteryCostMult(k);
  const line = (label: string, mine: number, theirs: number, show: (n: number) => string) => (
    <li className={mine === theirs ? 'faint' : mine < theirs ? 'jade' : 'danger-text'}>
      {label}: {show(theirs)} → {show(mine)}
    </li>
  );
  return (
    <div className="col" style={{ gap: 4 }}>
      <div className="row wrap" style={{ gap: 6 }}>
        {children}
        <button className="small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {/* Named for the art to a screen reader, which hears the same press on every manual (the UI review, 2026-12-09). */}
          {open ? 'Hide compare' : 'Compare with your belt'}
          <span className="sr-only">: {t.name}</span>
        </button>
      </div>
      {open && belt.length > 0 && (
        <div className="col" style={{ gap: 4, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
          <label className="row text-sm" style={{ gap: 6 }}>
            <span className="muted">Against</span>
            <select aria-label={`Compare ${t.name} with a belt slot`} value={at} onChange={(e) => setSlot(Number(e.target.value))}>
              {belt.map((id, i) => (
                <option key={i} value={i}>
                  Slot {i + 1}: {art(id)?.name ?? 'empty'}
                </option>
              ))}
            </select>
          </label>
          {held ? (
            <>
              <ul className="mod-list">
                {line('Cooldown', cd(t, tier), cd(held, heldTier), (n) => `${n.toFixed(1)}s`)}
                {line('Qi a cast', qi(t, tier), qi(held, heldTier), (n) => fmt(n))}
                <li className="faint">
                  Role: {ROLES[roleOf(held)].name} → {ROLES[roleOf(t)].name} · mastery: {MASTERY_TIERS[heldTier].name} → {MASTERY_TIERS[tier].name}
                </li>
              </ul>
              <span className="muted text-xs">{held.name} now does:</span>
              <TechniqueEffectLines t={held} eff={masteryEffectMult(heldTier)} />
            </>
          ) : (
            <span className="faint text-xs">Slot {at + 1} is empty: this art would only add to your belt.</span>
          )}
          <button className="small" style={{ alignSelf: 'flex-start' }} onClick={() => game.setLoadoutSlot(at, t.id)}>
            Put it in slot {at + 1}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Where an art you do not know is taught, as a button (roadmap stage 52): the first source of its
 * scroll you can use now (the beast or boss that drops it, the dungeon, the sect shelf), and a bar on
 * every page after with the way back to this card. Arts a path teaches by walking it have no scroll.
 */
function ArtSource({ t }: { t: TechniqueDef }) {
  const game = useGame();
  const go = useGo();
  const scroll = scrollFor(t.id);
  if (!scroll) return null;
  if (itemCount(game.state, scroll) > 0) return <span className="jade text-xs">You hold its scroll: read it from the Storage Ring.</span>;
  const src = usableSources(game.state, scroll).find((x) => x.ok && x.page);
  if (!src) return null;
  const goThere = () => {
    setReturnTrip({ label: 'your martial arts', page: 'techniques', focus: `art:${t.id}`, itemId: scroll, need: 1 });
    go(src.to ?? src.page!, src.focus);
  };
  return (
    <button className="small" style={{ alignSelf: 'flex-start' }} title={src.text} onClick={goThere}>
      Go: {src.hint}
    </button>
  );
}

/**
 * Where an unfound manual's scroll comes from (idle audit, Phase 3 row 8): the engine knows for 53 of
 * the 54, and the card used to say only that scrolls drop from enemies and dungeons. The nearest source
 * you can use, with Go and the way back; else the nearest, with what stands in the way.
 */
function ManualSource({ manualId }: { manualId: string }) {
  const game = useGame();
  const go = useGo();
  const scroll = manualScrollFor(manualId);
  const sources = scroll ? usableSources(game.state, scroll) : [];
  if (!scroll || !sources.length) return <div className="faint text-xs">Manual scrolls drop from enemies and dungeons.</div>;
  if (itemCount(game.state, scroll) > 0) return <span className="jade text-xs">You hold its scroll: read it from the Storage Ring.</span>;
  const src = sources.find((x) => x.ok && x.page) ?? sources[0];
  const more = sources.length - 1;
  const goThere = () => {
    setReturnTrip({ label: 'your cultivation manuals', page: 'techniques', focus: `manual:${manualId}`, itemId: scroll, need: 1 });
    go(src.to ?? src.page!, src.focus);
  };
  return (
    <div className="col text-xs" style={{ gap: 2 }}>
      <span className="muted">
        Its scroll: {src.text}
        {src.chance ? ' (a chance)' : ''}
        {more > 0 ? `, and ${more} more ${more === 1 ? 'place' : 'places'} in the Codex` : ''}.
      </span>
      {src.ok && src.page ? (
        <button className="small" style={{ alignSelf: 'flex-start' }} onClick={goThere}>
          Go: {src.hint}
        </button>
      ) : (
        src.why && <span className="faint">{src.why}</span>
      )}
    </div>
  );
}

function TechniqueCard({ t, beltable = false }: { t: TechniqueDef; beltable?: boolean }) {
  const game = useGame();
  const s = game.state;
  const learned = s.player.learnedTechniques.includes(t.id);
  const lvl = pathLevel(s, t.path);
  const uses = masteryUses(s, t.id);
  const tier = masteryTier(s, t.id);
  const family = FAMILY_OF[t.id];
  const fam = family && FAMILIES[family.family];
  const carried = learned ? carriedFrom(s.techniqueMastery, t.id) : null;
  const next = MASTERY_TIERS[tier + 1];
  // The same step a cast adds in the fight (systems/combat.ts).
  const rate = learned && techniqueReached(s, t) ? masteryRateLine(t, uses, tier, masteryStep(s, t.id, atUnity(s, 'calligraphy') ? 2 : 1)) : null;
  const onBelt = s.player.loadout.includes(t.id);
  const beltFull = !s.player.loadout.includes(null);

  return (
    <div className={`card ${learned ? '' : 'locked'}`} data-focus={`art:${t.id}`}>
      <div className="spread">
        {/* Great Perfection writes the art's name in gold (roadmap stage 61). */}
        <strong className={learned && tier >= MASTERY_TIERS.length - 1 ? 'gold' : undefined}>{learned ? t.name : '???'}</strong>
        <GradeTag grade={t.grade} />
      </div>
      <div className="faint text-xs">
        {/* The realm, always: it showed only while a learned art was still out of reach (2026-11-11). */}
        {REALMS[t.realm ?? 0].name} · Lv {t.pathLevel}
        {t.element && (
          <>
            {' · '}
            <GameIcon src={elementArt(t.element)} fallback={ELEMENT_INFO[t.element].icon} size={16} />{' '}
            {ELEMENT_INFO[t.element].name}
          </>
        )}
        {/* Three things apart (stage 65): what armour it meets (its damage type), its element, and the
            nature karma or death gives it on top. */}
        {(t.damageType ?? PATHS[t.path]?.damageType) && ` · ${t.damageType ?? PATHS[t.path].damageType} damage`}
        {t.nature && <span title={NATURES[t.nature].line}>{` · ${NATURES[t.nature].icon} ${NATURES[t.nature].name} nature`}</span>}
        {fam && ` · ${ROLES[fam.role].name}, chapter ${family.chapter} of ${fam.chapters.length}`}
      </div>
      {/* What it still asks, by name, before anything is clicked (the UI review, 2026-11-30). */}
      {learned && (s.player.realm < (t.realm ?? 0) || lvl < t.pathLevel) && (
        <div className="warning-text text-xs">
          Requires {[s.player.realm < (t.realm ?? 0) && realmTitle(t.realm ?? 0), lvl < t.pathLevel && `path level ${t.pathLevel} (yours: ${lvl})`].filter(Boolean).join(' and ')}
        </div>
      )}
      {/* An art whose words are only its damage says it once, in the lines below. */}
      <div className="muted text-sm">
        {learned ? <ArtDescription t={t} /> : `Not yet comprehended. ${t.innate && !isPathAwakened(s, t.path) ? `${howToAwaken(t.path).replace('Unawakened. ', '')} ` : ''}${howToLearn(t)}`}
      </div>
      {!learned && <ArtSource t={t} />}
      {!learned && <ArtBeltsNote t={t} />}
      {learned && (
        <>
          <TechniqueEffectLines t={t} eff={masteryEffectMult(tier)} />
          <div className="faint text-xs">
            Cooldown {(t.cooldownSec * masteryCooldownMult(tier)).toFixed(1)}s
            {t.qiCost > 0 && ` · ${fmt(t.qiCost * masteryCostMult(tier))} qi`}
            {t.flagCost && ` · ${t.flagCost.qty}× ${ITEMS[t.flagCost.itemId].name} (you hold ${fmt(itemCount(s, t.flagCost.itemId))})`}
            {t.ammo && AMMO[t.path] && ` · ${t.ammo} ${t.ammo === 1 ? AMMO[t.path]!.one : AMMO[t.path]!.many}`}
          </div>
          {damagePerSecondLine(t, masteryEffectMult(tier), masteryCooldownMult(tier)) && (
            <div className="faint text-xs">{damagePerSecondLine(t, masteryEffectMult(tier), masteryCooldownMult(tier))}</div>
          )}
          <div className="spread wrap text-xs">
            <span className={tier > 0 ? '' : 'faint'}>{MASTERY_TIERS[tier].name}</span>
            <span className="faint">{tier > 0 && `effect ${pct(masteryEffectMult(tier) - 1)} · `}{fmt(Math.floor(uses))} {Math.floor(uses) === 1 ? 'cast' : 'casts'}</span>
          </div>
          {next && <Bar kind="violet" value={uses - MASTERY_TIERS[tier].uses} max={next.uses - MASTERY_TIERS[tier].uses} />}
          {rate && <div className="faint text-xs">{rate}</div>}
          <ArtMoments t={t} tier={tier} />
          <FormLine t={t} />
          <SlipButton t={t} />
          {carried && (
            <span className="faint text-xs">
              Starts from half of {TECHNIQUES[carried.id].name}’s mastery, an earlier chapter of its family.
            </span>
          )}
          {beltable && onBelt && <span className="jade text-xs">On your belt</span>}
          {!onBelt && artFitsPath(t, s.player.activePath) && techniqueReached(s, t) && (
            <SlotCompare t={t} tier={tier}>
              {beltable && !beltFull && (
                <button className="small" onClick={() => game.beltTechnique(t.id)}>
                  Belt it
                </button>
              )}
            </SlotCompare>
          )}
        </>
      )}
    </div>
  );
}

// ── Supreme Inheritance Arts and the Nine Sages (systems/supreme.ts) ─────────

/** The slot for a Supreme Inheritance Art, held on any path. */
/**
 * A second path from Nascent Soul (roadmap stage 61, Release 3): its arts on a belt of three of their
 * own, cast beside yours at part strength. Before then, one line says when it opens.
 */
function SecondPathPanel() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  if (!secondPathOpen(s)) {
    return (
      <section className="panel mb-4">
        <span className="faint text-sm">A second path opens at {REALMS[SECOND_PATH_REALM].name}: a few of another path's arts, cast beside your own.</span>
      </section>
    );
  }
  const second = p.secondPath && p.secondPath !== p.activePath ? p.secondPath : null;
  const arts = byGradeThenName(secondArts(s));
  const waiting = second ? secondArtsWaiting(s) : [];
  const belt = p.secondBelt ?? [];
  return (
    <section className="panel col mb-4" style={{ gap: 6 }}>
      <div className="spread wrap">
        <strong>Second Path</strong>
        <select aria-label="Second path" value={second ?? ''} onChange={(e) => game.setSecondPath((e.target.value || null) as PathId | null)} style={{ maxWidth: '100%' }}>
          <option value="">· None ·</option>
          {secondPathChoices(s).map((id) => (
            <option key={id} value={id}>
              {PATHS[id].name} (level {pathLevel(s, id)})
            </option>
          ))}
        </select>
      </div>
      <span className="muted text-sm">
        Its arts strike, mend, strengthen and hold at {Math.round(SECOND_PATH_SHARE * 100)}% strength, paid in your qi. Each kill teaches it {Math.round(SECOND_PATH_XP_SHARE * 100)}% of what it teaches your own path, and opens its arts as it grows. Arts that need their path's own fight (a resource, stacks, arrows, beasts) cannot go on it.
      </span>
      {second &&
        (arts.length ? (
          <div className="col" style={{ gap: 4 }}>
            {Array.from({ length: SECOND_BELT_SIZE }, (_, i) => (
              <select key={i} aria-label={`Second path slot ${i + 1}`} value={belt[i] ?? ''} onChange={(e) => game.setSecondBelt(i, e.target.value || null)} style={{ maxWidth: '100%' }}>
                <option value="">· Empty ·</option>
                {arts.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            ))}
          </div>
        ) : (
          <span className="faint text-sm">No art of {PATHS[second].name} fits yet. Fight with it held and its level opens them.</span>
        ))}
      {waiting.length > 0 && (
        <span className="muted text-sm">
          Known but not yet within reach, so they do not fire: {waiting.map((t) => `${t.name} (${REALMS[t.realm ?? 0].name}, level ${t.pathLevel})`).join(', ')}.
        </span>
      )}
    </section>
  );
}

function SupremeSlot() {
  const game = useGame();
  const s = game.state;
  const owned = Object.keys(s.supreme.owned).filter((id) => SUPREME_BY_ID[id]);
  if (!owned.length) return null;
  const b = beltedSupreme(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <div className="spread wrap">
        <strong>Supreme Inheritance Art</strong>
        <select aria-label="Supreme Inheritance Art" value={s.supreme.belted ?? ''} onChange={(e) => game.beltSupreme(e.target.value || null)} style={{ maxWidth: '100%' }}>
          <option value="">· Empty ·</option>
          {owned.map((id) => (
            <option key={id} value={id}>
              {SUPREME_BY_ID[id].name} ({stageName(s.supreme.owned[id].stage)})
            </option>
          ))}
        </select>
      </div>
      {b ? (
        <>
          <strong className="compact-selection">{b.def.name}</strong>
          <span className="muted text-sm">{supremeEffectLine(s, b.def, b.stage)}</span>
          <ModifierList modifiers={supremePassive(b.def, b.stage)} />
          <StageProgress id={b.def.id} />
        </>
      ) : (
        <span className="faint text-sm">Hold one here, on whatever path you walk. It grows only while it is held.</span>
      )}
    </section>
  );
}

/** Mastery toward the next stage, and the realm it asks for. */
function StageProgress({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  const own = s.supreme.owned[id];
  const next = nextStageNeeds(s, id);
  if (!own) return null;
  if (!next) return <span className="gold text-xs">{stageName(own.stage)}: the last of its stages.</span>;
  return (
    <div className="col" style={{ gap: 2 }}>
      <Bar tall value={Math.min(own.mastery, next.mastery)} max={next.mastery} label={`${fmt(Math.min(own.mastery, next.mastery), 0)} / ${fmt(next.mastery, 0)} to ${stageName(next.stage)}`} />
      {s.player.realm >= next.realm ? (
        <span className="faint text-xs detail-2">Mastery grows with every foe that falls while it is held; a boss counts for ten.</span>
      ) : (
        <span className="warning-text text-xs">{stageName(next.stage)} also asks for {realmTitle(next.realm)}.</span>
      )}
    </div>
  );
}

/** The Dao Domain, explained where the arts are (systems/domain.ts). */
function DomainPanel() {
  const game = useGame();
  const d = domainFor(game.state);
  const choices = domainChoices(game.state);
  if (game.state.player.realm < DOMAIN_REALM) return null;
  return (
    <section className={`panel col ${d ? '' : 'detail-2'}`} style={{ gap: 4 }}>
      <strong>Dao Domain{d ? `: ${d.name}` : ''}</strong>
      {d ? (
        <>
          <span className="muted text-sm">
            Unfolds when a foe appears, for {d.durationSec}s: the foe {d.suppressPct}% weaker and {d.shredPct}% easier to wound. Then it gathers for {DOMAIN_COOLDOWN_SEC}s.
          </span>
          <ModifierList modifiers={d.self} />
          {/* the Foundations audit, 8 Dec 2026: what this domain will do in the next fight. */}
          <DaoFightPreview slots={false} />
          {choices.length > 1 && (
            <label className="row wrap">
              <span className="muted text-sm">Shaped by</span>
              <select aria-label="The Dao your domain is shaped by" value={game.state.domainDao ?? ''} onChange={(e) => game.chooseDomainDao(e.target.value || null)}>
                <option value="">Your best Dao</option>
                {choices.map((id) => (
                  <option key={id} value={id}>
                    {DAOS[id].name} (level {daoLevel(game.state, id)})
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="faint text-xs detail-2">Its shape follows the Dao you choose, your best if you choose none, and it deepens with that Dao&rsquo;s level.</span>
        </>
      ) : (
        <span className="faint text-sm">Understand a Dao to its first level and a domain of it will unfold in your fights.</span>
      )}
    </section>
  );
}

/** Every inheritance: the Nine Sages and the Supreme Arts, with their trials. */
function Inheritances() {
  const game = useGame();
  const s = game.state;
  const [message, setMessage] = useState<string | null>(null);
  const sages = SUPREME_ARTS.filter((a) => a.sage);
  const supreme = SUPREME_ARTS.filter((a) => !a.sage && !a.sect);
  // The six sects' founding inheritances: only a sect's own may seek its art (the Sect page has it too).
  const sectArts = SUPREME_ARTS.filter((a) => a.sect);
  const held = Object.keys(s.supreme.owned).length;
  return (
    <>
      <h2 className="section-title">Inheritances</h2>
      <div className="muted text-sm mb-3">
        Arts that define a whole path, each won through a trial: a guardian, a question and a price.
        <span className="detail-2"> Hold one in the Supreme slot on any path; it begins Fragile and opens stage by stage as you fight with it and your realm rises.</span>
        {held > 0 && ` You hold ${held}.`}
      </div>
      {message && <section className="panel mb-3">{message}</section>}
      {(
        [
          ['The Nine Sages', sages],
          ['Supreme Inheritance Arts', supreme],
          ['The Sects’ Founding Inheritances', sectArts],
        ] as [string, SupremeArtDef[]][]
      ).map(([title, list]) => (
        <details key={title} className="section-fold">
          <summary className="section-title">
            {title} <span className="faint text-xs">· {list.filter((a) => s.supreme.owned[a.id]).length} of {list.length}</span>
          </summary>
          <div className="grid">
            {list.map((a) => (
              <InheritanceCard key={a.id} def={a} onMessage={setMessage} />
            ))}
          </div>
        </details>
      ))}
    </>
  );
}

/** An inheritance's effect and passive bonuses, at a stage, or at its first and last when not yet yours. */
function InheritanceStats({ def, stage }: { def: SupremeArtDef; stage: number | null }) {
  const s = useGame().state;
  const last = potentialOf(def).stages;
  if (stage !== null) {
    return (
      <div className="col" style={{ gap: 2 }}>
        <span className="jade text-sm">
          {stageName(stage)}. {supremeEffectLine(s, def, stage)}
        </span>
        <ModifierList modifiers={supremePassive(def, stage)} />
      </div>
    );
  }
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="text-xs">
        <span className="faint">At {stageName(1)}: </span>
        {supremeEffectLine(s, def, 1)}
      </span>
      <ModifierList modifiers={supremePassive(def, 1)} />
      <span className="text-xs">
        <span className="faint">At {stageName(last)}: </span>
        {supremeEffectLine(s, def, last)}
      </span>
      <ModifierList modifiers={supremePassive(def, last)} />
    </div>
  );
}

export function InheritanceCard({ def, onMessage }: { def: SupremeArtDef; onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const own = s.supreme.owned[def.id];
  const step = trialStep(s, def.id);
  const reachable = s.player.realm >= def.realm;
  const blocked = trialBlocker(game, def.id);
  const { stages } = potentialOf(def);
  // Keeper of Legacies: an art a past life held, sealed until its realm (systems/legacyPassive.ts).
  const kept = (s.legacy.perks.keeperOfLegacies ?? 0) > 0 ? s.legacy.marks?.keptArts?.[def.id] : undefined;
  return (
    <div className={`card col ${own ? 'active' : reachable ? '' : 'locked'}`} style={{ gap: 4 }}>
      <div className="spread">
        <strong>{def.name}</strong>
        <GradeTag grade={def.grade} />
      </div>
      <span className="muted text-sm">{def.text}</span>
      <span className="faint text-xs detail-2">
        {stages} stages · its trial opens at {realmTitle(def.realm)}
        {def.sect && `, to the ${SECT_BY_ID[def.sect]?.name}’s ${SECT_RANKS[SECT_INHERITANCE_RANK].name.toLowerCase()}s and above, with the founder’s treasure`}
      </span>
      {/* What it gives, on every card (roadmap stage 40, flawzz: "add the stats for them so we dont
          have to select one at a time"): at your stage once it is yours, else at its first and last. */}
      <InheritanceStats def={def} stage={own?.stage ?? null} />
      {!own && <SupremeBeltNote />}
      {own ? (
        <>
          <StageProgress id={def.id} />
          {s.supreme.belted !== def.id && (
            <button className="small" onClick={() => game.beltSupreme(def.id)}>
              Hold it
            </button>
          )}
        </>
      ) : reachable ? (
        <>
          <span className="text-sm detail-2">{def.trial}</span>
          <ol className="text-xs" style={{ margin: 0, paddingLeft: 18 }}>
            {TRIAL_STEPS.map((name, i) => (
              <li key={name} className={i < step ? 'jade' : i === step ? '' : 'faint'}>
                {name}
                {i === step && i === 0 && ` · your odds about ${pct(guardianOdds(game, def.id))}`}
                {i === step && i === 1 && ` · a Dao Heart of ${trialQuestion(def).heart}, or a Dao at level ${trialQuestion(def).daoLevel}`}
                {i === step && i === 2 && ` · 💠 ${fmt(trialPrice(def).stones)} and ${trialPrice(def).items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`).join(', ')}`}
                {i === step && i === 2 && trialPrice(def).contribution ? `, and 🎖️ ${fmt(trialPrice(def).contribution!)} contribution` : ''}
              </li>
            ))}
          </ol>
          <button className={blocked ? 'small' : 'small primary'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => onMessage(game.attemptSupremeTrial(def.id).text)}>
            {step === 0 ? 'Face the guardian' : step === 1 ? 'Answer the question' : 'Pay, and comprehend it'}
          </button>
          {blocked && <span className="faint text-xs">{blocked}</span>}
        </>
      ) : kept ? (
        <span className="text-xs">📿 Sealed by Keeper of Legacies: it wakes at {realmTitle(def.realm)}, {stageName(kept.stage)}, its mastery whole.</span>
      ) : (
        <span className="faint text-xs">Its inheritance has not shown itself to you yet.</span>
      )}
    </div>
  );
}

/**
 * A belted art that cannot fire now, and exactly what it is short of (the Foundations audit, 8 Dec
 * 2026): "Waiting: needs 40 qi, you have 12", "Waiting: no arrows left". Nothing when it can pay.
 */
function SlotWaiting({ t }: { t: TechniqueDef }) {
  const s = useGame().state;
  const why = beltSlotShortfall(s, t);
  return why ? <div className="warning-text text-xs">{why}</div> : null;
}

/** Which belts an art fits, on its card before it is learned or paid for (the Foundations audit, 8 Dec 2026). */
function ArtBeltsNote({ t }: { t: TechniqueDef }) {
  const s = useGame().state;
  return <div className="faint text-xs">{artBeltsLine(s, t)}</div>;
}

/** Where a Supreme Inheritance Art is held, before its trial is paid (the Foundations audit, 8 Dec 2026). */
function SupremeBeltNote() {
  return <span className="faint text-xs">Held in its own Supreme slot, beside the belt of any path.</span>;
}

import { useState } from 'react';
import { WearForThis } from '../WearForThis';
import { goalHave } from '../../engine/systems/presets';
import { haveForCost } from '../../engine/systems/inventory';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import { actionsForSkill, SKILL_ACTIONS, SKILLS, CAPPED_XP_RATE, nextSkillTitle, professionCap, skillTitle } from '../../data/skills';
import { knowsRecipe } from '../../engine/systems/roads';
import type { GameState } from '../../engine/state';
import type { SkillActionDef, SkillId } from '../../data/types';
import { bonusChance, canPerform, comprehension, effectiveInterval, madeTwoAtATime, nextLevelEta, skillCap, skillLevel } from '../../engine/systems/skills';
import { ActivityQueue } from '../ActivityQueue';
import { CraftQueueControl } from '../CardQueue';
import { BatchPlan } from '../BatchPlan';
import { planBatch, runsToHold } from '../../engine/systems/batchPlan';
import { takeRestore } from '../returnTrip';
import { levelProgress, MAX_COMPREHENSION, MAX_LEVEL, xpForLevel } from '../../engine/xp';
import { Bar, ItemQty, PageHeader } from '../components';
import { duration, fmt, fmtInt, pct } from '../format';
import { useGame } from '../useGame';
import { SkillGlyph } from '../art/Art';
import { skillArt } from '../art/gameArt';
import { isQualitySkill, professionLevelBonus } from '../../engine/systems/crafting';
import { sourcePageOf } from '../../engine/systems/skills';
import { isUnlocked } from '../../engine/systems/tutorial';
import { useGo } from '../go';
import { ItemName } from '../ItemTip';
import { CRAFT_JOB_MAX, MASTERED_COMPREHENSION } from '../../data/crafting';
import { recipeKind, recipeKinds, recipeMatches } from '../recipeFind';
import { CraftingSetup, FarmPanel, FormationSlots, QualityPreview } from './ArtisanPanels';
import { BeastPanel, DivinationPanel, PuppetPanel } from './M6Panels';
import { EnchantingPanel, GatherToolPanel } from '../EnchantingPanel';
import { GearForge } from '../GearForge';
import { GATHER_TOOLS } from '../../data/gatheringTools';
import { FavStar } from '../FavStar';
import { favouritesFirst, isFavourite } from '../../engine/systems/presets';

export function SkillPage({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const def = SKILLS[skill];
  const cap = skillCap(s);
  const level = skillLevel(s, skill);
  const xp = s.skills[skill].xp;
  const capped = level >= cap;
  // The next realm that lifts the ceiling, and what to: past 99 in the immortal realms (data/skills.ts, professionCap).
  const nextRealm = REALMS.find((r) => professionCap(r.index) > cap);
  const eta = nextLevelEta(game, skill);

  return (
    <div>
      {/* The profession's painted icon beside its seal, once it has been made (art/skills); until
          then the seal stands alone, as on every other page. */}
      <PageHeader
        emblem={!!skillArt(skill)}
        icon={skillArt(skill) ? <img className="skill-art" src={skillArt(skill)} alt="" /> : <SkillGlyph id={skill} size={32} />}
        title={def.name}
        subtitle={def.description}
      />

      <section className="panel col mb-4">
        <div className="spread">
          <strong>
            Level {level} <span className="faint">/ {cap}</span>
            {/* The title the level carries, and the next one up. */}
            <span className="gold skill-title"> · {skillTitle(skill, level)}</span>
          </strong>
          <span className="muted detail-2">
            {capped ? `${fmtInt(xp)} xp (banked)` : `${fmtInt(xp)} / ${fmtInt(xpForLevel(level + 1))} xp`}
          </span>
        </div>
        <Bar value={capped ? 1 : levelProgress(xp, cap)} max={1} kind="gold" />
        {eta !== null && <div className="muted text-xs">Level {level + 1} in about {duration(eta)} at this pace</div>}
        {nextSkillTitle(skill, level) && (
          <div className="faint text-xs">
            {nextSkillTitle(skill, level)!.title} at level {nextSkillTitle(skill, level)!.level}
          </div>
        )}
        <LevelBonus skill={skill} />
        {capped && nextRealm && (
          <div className="warning-text text-sm">
            Your realm limits your comprehension. Reach {realmTitle(nextRealm.index)} to raise the cap to {professionCap(nextRealm.index)}. Until
            then this skill banks only {Math.round(CAPPED_XP_RATE * 100)}% of what it earns.
          </div>
        )}
      </section>

      <NowWorking skill={skill} />
      {def.kind !== 'passive' && <WearForThis what={def.name} />}
      {def.kind !== 'passive' && <WorkQueue skill={skill} />}

      {skill === 'farming' && <FarmPanel />}
      {isQualitySkill(skill) && <CraftingSetup skill={skill} />}
      {GATHER_TOOLS[skill] && <GatherToolPanel skill={skill} />}
      {skill === 'formations' && <FormationSlots />}
      {skill === 'beastTaming' && <BeastPanel />}
      {skill === 'puppetry' && <PuppetPanel />}
      {skill === 'divination' && <DivinationPanel />}
      {skill === 'enchanting' && <EnchantingPanel />}
      {skill === 'forging' && <GearForge />}

      {/* Every profession in the same level sections, so each page reads the same way (the owner
          asked for Woodcutting to look like Herb Gathering). Short lists were once shown whole; since
          every profession runs to 99 and past it none is short. */}
      <RecipeList key={skill} skill={skill} level={level} />
    </div>
  );
}

/** The kind of recipe last chosen on each profession's page, kept in this browser. */
const kindKey = (skill: SkillId) => `ascendant-dao:recipe-kind:${skill}`;

function savedKind(skill: SkillId, kinds: string[]): string | null {
  try {
    const v = localStorage.getItem(kindKey(skill));
    return v && kinds.includes(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * The recipes: found by a word, a kind or what you can make now, else in their level folds. While
 * anything is asked for, every match is shown in one list, so a recipe is never hidden in a fold.
 * The kind chosen is remembered for the profession, so a puppeteer who works on combat puppets
 * comes back to them rather than hunting for them again (a player, 2026-10-31).
 */
/** This profession's recipes, with a lost one only once a torn page has taught it (roadmap stage 46). */
function recipesFor(s: GameState, skill: SkillId) {
  return actionsForSkill(skill).filter((a) => !a.lost || knowsRecipe(s, a.id));
}

function RecipeList({ skill, level }: { skill: SkillId; level: number }) {
  const game = useGame();
  const s = game.state;
  const all = recipesFor(s, skill);
  const kinds = recipeKinds(all);
  const [query, setQuery] = useState('');
  const [kind, setKindState] = useState<string | null>(() => savedKind(skill, kinds));
  const [ready, setReady] = useState(false);
  // Two more ways to narrow the list (roadmap stage 52): recipes one ingredient away, and recipes for
  // something you are after (a tracked goal or a low-stock suggestion).
  const [oneShort, setOneShort] = useState(false);
  const [forGoal, setForGoal] = useState(false);
  const wanted = new Set([...s.goals.map((g) => g.itemId), ...s.restock.map((r) => r.itemId)]);
  const makesWanted = (a: SkillActionDef) => a.outputs.some((o) => wanted.has(ITEMS[o.itemId]?.baseId ?? o.itemId));
  const isOneShort = (a: SkillActionDef) => {
    const short = a.inputs.filter((i) => haveForCost(s, i.itemId) < i.qty).length;
    return short === 1 && skillLevel(s, skill) >= a.level && (a.realmReq === undefined || s.player.realm >= a.realmReq);
  };
  const setKind = (k: string | null) => {
    setKindState(k);
    try {
      if (k) localStorage.setItem(kindKey(skill), k);
      else localStorage.removeItem(kindKey(skill));
    } catch {
      // Private windows refuse storage; the choice just is not remembered.
    }
  };
  const asked = query.trim() !== '' || kind !== null || ready || oneShort || forGoal;
  const found = asked
    ? all.filter(
        (a) =>
          recipeMatches(a, query) &&
          (kind === null || recipeKind(a) === kind) &&
          (!ready || canPerform(s, a).ok) &&
          (!oneShort || isOneShort(a)) &&
          (!forGoal || makesWanted(a)),
      )
    : [];
  if (all.length === 0) return null;

  return (
    <div>
      <section className="panel col stack-2 mb-3 recipe-find" aria-label="Find a recipe">
        <div className="row wrap">
          {/* A placeholder is not a label (DESIGN.md 5a): it is gone the moment the player types. */}
          <label className="row stack-1 text-sm">
            Find a recipe
            <input
              type="search"
              aria-label="Find a recipe"
              placeholder="by name, or what it makes or takes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="row stack-1 text-sm">
            <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} />
            Only what I can make now
          </label>
          <label className="row stack-1 text-sm">
            <input type="checkbox" checked={oneShort} onChange={(e) => setOneShort(e.target.checked)} />
            One ingredient short
          </label>
          {wanted.size > 0 && (
            <label className="row stack-1 text-sm">
              <input type="checkbox" checked={forGoal} onChange={(e) => setForGoal(e.target.checked)} />
              For a goal
            </label>
          )}
        </div>
        {kinds.length > 0 && (
          <div className="tabs" role="group" aria-label="What it makes">
            <button className={kind === null ? 'active' : ''} aria-pressed={kind === null} onClick={() => setKind(null)}>
              Everything
            </button>
            {kinds.map((k) => (
              <button key={k} className={kind === k ? 'active' : ''} aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}>
                {k}
              </button>
            ))}
          </div>
        )}
      </section>

      {asked ? (
        <section className="panel venue mb-3">
          <div className="faint text-xs mb-2" role="status">
            {found.length === 0 ? 'No recipe here answers to that.' : `${found.length} ${found.length === 1 ? 'recipe' : 'recipes'}`}
          </div>
          <div className="grid">
            {found.map((a) => (
              <ActionCard key={a.id} skill={skill} action={a} />
            ))}
          </div>
        </section>
      ) : (
        <>
          <FavouriteRecipes skill={skill} />
          <Bands skill={skill} level={level} />
        </>
      )}
    </div>
  );
}

/** The recipes of this profession you starred, kept above the bands (roadmap stage 40, Haru). */
function FavouriteRecipes({ skill }: { skill: SkillId }) {
  const s = useGame().state;
  const starred = recipesFor(s, skill).filter((a) => isFavourite(s, `recipe:${a.id}`));
  if (!starred.length) return null;
  return (
    <section className="panel col mb-3" aria-label="Favourite recipes">
      <h3>★ Favourites</h3>
      <div className="grid">
        {starred.map((a) => (
          <ActionCard key={a.id} skill={skill} action={a} />
        ))}
      </div>
    </section>
  );
}

function Bands({ skill, level }: { skill: SkillId; level: number }) {
  const s = useGame().state;
  return (
    <>
      {bandsFor(recipesFor(s, skill), level, s.player.realm).map((band) => (
        <details key={band.floor} className="panel venue mb-3">
          <summary>
            <span className="venue-title">
              Levels {band.floor + 1}&ndash;{Math.min(MAX_SKILL_LEVEL, band.floor + BAND_SIZE)}
              {band.here && <span className="fold-here"> you are here</span>}
            </span>
            <span className={`detail-2 ${band.available === 0 ? 'faint text-xs' : 'muted text-xs'}`}>
              {band.available === 0
                ? `${band.actions.length} still out of reach`
                : `${band.available} of ${band.actions.length} open to you`}
            </span>
          </summary>
          <div className="grid">
            {band.actions.map((a) => (
              <ActionCard key={a.id} skill={skill} action={a} />
            ))}
          </div>
        </details>
      ))}
    </>
  );
}

/**
 * The queue (ui/ActivityQueue.tsx), with this profession's recipes to add to it: those you can take
 * on now by level and realm, best first.
 */
function WorkQueue({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const open = favouritesFirst(
    s,
    recipesFor(s, skill)
      .filter((a) => skillLevel(s, skill) >= a.level && (a.realmReq === undefined || s.player.realm >= a.realmReq))
      .sort((a, b) => b.level - a.level),
    (a) => `recipe:${a.id}`,
  );
  // Back from fetching what a plan was missing (ui/returnTrip.ts): the same recipe, amount and reserve.
  const [restore] = useState(() => {
    const r = takeRestore('adder');
    if (r && open.some((a) => a.id === r.actionId)) return { ...r, back: true };
    // Else as you last left this profession's adder (roadmap stage 52), while you can still make it.
    const last = s.lastRecipe[skill];
    return last && open.some((a) => a.id === last.actionId) ? { ...last, where: 'adder' as const, back: false } : null;
  });
  const [pick, setPick] = useState(restore?.actionId ?? '');
  const [qty, setQty] = useState(restore?.qty ?? 10);
  const [mode, setMode] = useState<'times' | 'until'>(restore?.mode ?? 'times');
  const [keep, setKeep] = useState(restore?.keep ?? 0);
  const chosen = open.some((a) => a.id === pick) ? pick : (open[0]?.id ?? '');
  const hasInputs = (SKILL_ACTIONS[chosen]?.inputs.length ?? 0) > 0;
  // The batch you were planning here, short of something (the interface review, 2026-11-24): the
  // queue and the plan open as you arrive, with the missing ingredient's Go in sight. Worked out once,
  // so a fold the player closes stays closed.
  const [trackedShort] = useState(() => {
    if (!restore || restore.back) return false;
    const runs = restore.mode === 'until' ? runsToHold(s, restore.actionId, restore.qty) : restore.qty;
    return runs > 0 && planBatch(s, restore.actionId, runs, restore.keep).lines.some((l) => l.short > 0 && l.depth === 0);
  });
  const adder = open.length > 0 && (
    <div className="col stack-1" data-focus="queue-adder">
      <div className="row wrap">
        <select aria-label="Recipe to queue" value={chosen} onChange={(e) => setPick(e.target.value)}>
          {open.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} (level {a.level})
            </option>
          ))}
        </select>
        <select aria-label="How long" value={mode} onChange={(e) => setMode(e.target.value as 'times' | 'until')}>
          <option value="times">times</option>
          <option value="until">until I hold</option>
        </select>
        <input
          type="number"
          aria-label={mode === 'times' ? 'How many times' : 'How many to hold'}
          min={1}
          max={CRAFT_JOB_MAX}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          style={{ width: '6em' }}
        />
        <button
          disabled={!chosen || !(qty >= 1)}
          onClick={() => {
            game.queueCraft(chosen, qty, { ...(mode === 'until' ? { until: qty } : {}), ...(hasInputs && keep > 0 ? { keep } : {}) });
            game.setLastRecipe(skill, { actionId: chosen, mode, qty, keep });
          }}
        >
          Add the recipe
        </button>
      </div>
      {hasInputs && (
        <label className="row text-sm" style={{ gap: 6 }}>
          <span className="muted">Keep at least</span>
          <input type="number" min={0} max={CRAFT_JOB_MAX} value={keep} onChange={(e) => setKeep(Math.max(0, Number(e.target.value) || 0))} style={{ width: '5em' }} />
          <span className="muted">of each ingredient</span>
        </label>
      )}
      {chosen && <BatchPlan actionId={chosen} qty={mode === 'times' ? qty : null} hold={mode === 'until' ? qty : null} keep={hasInputs ? keep : 0} startOpen={!!restore?.back || trackedShort} />}
    </div>
  );
  return <ActivityQueue adder={adder} startOpen={trackedShort} />;
}

/**
 * The craft under way on this page, kept in sight while the recipes are scrolled (a review,
 * 2026-11-10: the header, the level and the queue pushed the recipe being made off the first screen).
 * Sticky on a wide screen (layout.css, .now-working); on a phone it sits under the header.
 */
function NowWorking({ skill }: { skill: SkillId }) {
  const game = useGame();
  const a = game.state.action;
  if (a?.type !== 'skill') return null;
  const def = SKILL_ACTIONS[a.actionId];
  if (!def || def.skill !== skill) return null;
  const interval = effectiveInterval(game, def);
  return (
    <div className="now-working panel" aria-label={`Making ${def.name}`}>
      <span className="now-working-name">
        {def.icon} {def.name}
        {a.queued && <span className="faint text-xs"> · from the queue</span>}
      </span>
      <span className="now-working-bar">
        <Bar value={Math.min(a.progressSec, interval)} max={interval} />
      </span>
      <button className="small" onClick={() => game.stopAction()}>
        Stop
      </button>
    </div>
  );
}

/** Levels per fold. Twenty is one realm's worth of cap at the low end and a readable group at the top. */
const BAND_SIZE = 20;
/** The last level any profession reaches (120, past Dao Ancestor), so the top fold ends there. */
const MAX_SKILL_LEVEL = MAX_LEVEL;

interface Band {
  /** Lowest level in the band, minus one — so the label reads 1–20, 21–40. */
  floor: number;
  actions: SkillActionDef[];
  available: number;
  /** The band holding your current level. Marked in the summary, not opened. */
  here: boolean;
}

/**
 * Recipes, grouped into level bands and folded.
 *
 * Artifact Forging was a 7,413-pixel wall of 116 cards in one grid, and every other profession
 * page was the same shape at a smaller size. The Techniques page already solved this: it holds 478
 * cards in 2,023 pixels because everything is behind a `<details>`. This is that, applied here.
 *
 * Every band starts closed. The one holding your current level says so in its summary rather
 * than opening itself: a page that arrives already unfolded is a page that decided for you, and
 * with twelve professions and a Codex and a Techniques page all doing it, "closed unless you asked"
 * is the only rule that stays predictable. One extra click to reach a recipe; a page you can take
 * in at a glance every time you open it.
 */
/** What this profession's level is worth in its own work (systems/crafting.ts, professionLevelBonus). */
function LevelBonus({ skill }: { skill: SkillId }) {
  const game = useGame();
  const b = professionLevelBonus(game.state, skill);
  const parts = [
    b.speedPct > 0 && `+${b.speedPct}% speed`,
    b.yieldPct > 0 && `+${b.yieldPct}% chance of a double haul`,
    b.quality > 0 && `+${b.quality} quality`,
  ].filter(Boolean);
  if (!parts.length) return null;
  return <div className="faint text-xs detail-2">Your level is worth {parts.join(', ')} here, and more with every level.</div>;
}

function bandsFor(actions: SkillActionDef[], level: number, realm: number): Band[] {
  // Recipes for a higher realm sit at lower levels than some for yours: forging 52 is Grade 7 and
  // forging 56 is Grade 4. They go last in each band, and do not count as something you can do.
  const open = (a: SkillActionDef) => a.realmReq === undefined || realm >= a.realmReq;
  const byFloor = new Map<number, SkillActionDef[]>();
  for (const a of actions) {
    const floor = Math.floor((a.level - 1) / BAND_SIZE) * BAND_SIZE;
    byFloor.set(floor, [...(byFloor.get(floor) ?? []), a]);
  }

  const bands = [...byFloor.entries()]
    .sort(([a], [b]) => a - b)
    .map(([floor, list]) => ({
      floor,
      actions: [...list].sort((a, b) => Number(open(b)) - Number(open(a))),
      available: list.filter((a) => level >= a.level && open(a)).length,
      here: false,
    }));

  // The band you are standing in, or — when your level has outrun the content, or the band you are
  // in happens to be empty — the highest one that still has something you can do.
  const standing = bands.findIndex((b) => level > b.floor && level <= b.floor + BAND_SIZE);
  const fallback = bands.map((b) => b.available > 0).lastIndexOf(true);
  const mark = standing >= 0 && bands[standing].available > 0 ? standing : fallback;
  if (bands[mark]) bands[mark].here = true;
  return bands;
}

function ActionCard({ skill, action: a }: { skill: SkillId; action: SkillActionDef }) {
  const game = useGame();
  const go = useGo();
  // Shown once you have tried a recipe you are short for, not on every card you are short for.
  const [tried, setTried] = useState(false);
  const s = game.state;
  const canMake = a.inputs.length ? Math.min(...a.inputs.map((i) => Math.floor(haveForCost(s, i.itemId) / i.qty))) : 0;
  const def = SKILLS[skill];
  const level = skillLevel(s, skill);
  const check = canPerform(s, a);
  const active = s.action?.type === 'skill' && s.action.actionId === a.id;
  const locked = level < a.level || (a.realmReq !== undefined && s.player.realm < a.realmReq);
  const comp = comprehension(s, a);
  const compXp = s.skills[skill].comprehension[a.id] ?? 0;
  const interval = effectiveInterval(game, a);
  const progress = active && s.action?.type === 'skill' ? s.action.progressSec / interval : 0;

  if (locked) {
    return (
      <div className="card locked" data-focus={`recipe:${a.id}`}>
        <div className="row">
          <span className="icon">🔒</span>
          <strong>{a.name}</strong>
        </div>
        {/* Level reached and only the realm short: said outright, or it reads as a level that did not unlock (Ashi). */}
        <div className="faint">
          {level >= a.level && a.realmReq !== undefined
            ? `Your level is enough. Opens when you reach ${realmTitle(a.realmReq)}.`
            : `Level ${a.level}${a.realmReq !== undefined ? ` · ${realmTitle(a.realmReq)}` : ''}`}
        </div>
      </div>
    );
  }

  // The card IS the control: clicking it starts the action. That makes it a button, not a div
  // with a click handler — a keyboard could not reach this, which meant a keyboard could not
  // gather, mine, forge or cook at all. axe does not catch it: it cannot tell a click handler
  // from a decoration.
  const card = (
    <button
      type="button"
      data-focus={`recipe:${a.id}`}
      className={`card clickable ${active ? 'active' : ''}`}
      aria-pressed={active}
      onClick={() => {
        if (active) return game.stopAction();
        if (!check.ok) setTried(true);
        game.startSkill(a.id);
      }}
    >
      <div className="spread">
        <div className="row">
          <span className="icon">{a.icon}</span>
          <strong>{a.name}</strong>
        </div>
        <span className="tag">Lv {a.level}</span>
      </div>
      <div className="spread faint text-xs detail-2">
        <span>{interval.toFixed(2)}s</span>
        <span>{fmt(a.xp)} xp</span>
        <span className="detail-3" title={def.kind === 'gathering' ? 'Chance to double output' : 'Chance to preserve ingredients'}>
          {def.kind === 'gathering' ? '×2' : 'Preserve'} {pct(bonusChance(game, a), 1)}
        </span>
      </div>
      {a.inputs.length > 0 && (
        <div>
          {a.inputs.map((i) => (
            <ItemQty key={i.itemId} itemId={i.itemId} qty={i.qty} have={haveForCost(s, i.itemId)} />
          ))}
          {/* How many times what you hold would make it (the roadmap's how many you can make). */}
          <span className={`text-xs ${canMake > 0 ? 'jade' : 'faint'}`}> · enough for {canMake.toLocaleString()}</span>
        </div>
      )}
      <div>
        {a.outputs.map((o) => (
          <span key={o.itemId} className="item-qty">
            ➜ {ITEMS[o.itemId].icon} {o.qty}× <ItemName id={o.itemId} focusable={false} />
            {o.chance !== undefined && <span className="muted detail-2"> ({pct(o.chance, 0)})</span>}
            {/* How many you already hold, every grade of it, so the ring is not a trip away (☯ Fĕ̈r ☯). */}
            {goalHave(s, o.itemId) > 0 && <span className="faint text-xs"> (hold {goalHave(s, o.itemId).toLocaleString()})</span>}
          </span>
        ))}
      </div>
      {isQualitySkill(skill) && (
        <span className="detail-3">
          <QualityPreview def={a} />
        </span>
      )}
      <Bar value={progress} max={1} />
      <div className="spread faint text-xs detail-3">
        <span>
          Comprehension {comp}/{MAX_COMPREHENSION}
          {madeTwoAtATime(s, a) ? <span className="jade"> · mastered, made two at a time</span> : SKILLS[a.skill].kind === 'artisan' && comp >= MASTERED_COMPREHENSION - 10 ? ` · two at a time from ${MASTERED_COMPREHENSION}` : ''}
        </span>
        <span style={{ width: 90 }}>
          <Bar value={comp >= MAX_COMPREHENSION ? 1 : levelProgress(compXp * 4, MAX_COMPREHENSION)} max={1} kind="violet" />
        </span>
      </div>
      {!check.ok && <div className="danger-text text-xs">{check.reason}</div>}
    </button>
  );
  // A missing material made or found elsewhere: a way straight there, beside the card (a button
  // cannot sit inside the card, which is itself the button that starts the craft).
  const missing = a.inputs.find((i) => haveForCost(s, i.itemId) < i.qty);
  const from = missing ? sourcePageOf(missing.itemId) : null;
  // A star to keep the recipe at the top (roadmap stage 40, Haru), laid over the card's corner beside
  // it rather than in it, since the card is itself a button.
  const starred = (
    <div className="recipe-wrap">
      {card}
      <FavStar fav={`recipe:${a.id}`} name={a.name} />
      <OtherWays a={a} />
    </div>
  );
  const queueIt = <CraftQueueControl actionId={a.id} />;
  if (!tried || !missing || !from || from.page === `skill:${skill}` || !isUnlocked(s, from.page))
    return (
      <div className="col stack-1">
        {starred}
        {queueIt}
      </div>
    );
  return (
    <div className="col stack-1">
      {starred}
      {queueIt}
      <button className="small" onClick={() => go(from.page)}>
        Get {ITEMS[missing.itemId]?.name ?? missing.itemId}: {from.name}
      </button>
    </div>
  );
}

/**
 * The other recipes that make the same thing (roadmap stage 52: compare the ways to one output),
 * beside the card: each with its level, how many a run makes, the time each one takes you, and
 * whether you can make it now. A line, not a fold, so the page's bands stay the only folds.
 */
function OtherWays({ a }: { a: SkillActionDef }) {
  const game = useGame();
  const s = game.state;
  const out = a.outputs[0];
  if (!out || (out.chance !== undefined && out.chance < 1)) return null;
  const base = ITEMS[out.itemId]?.baseId ?? out.itemId;
  const others = (makersByOutput()[base] ?? []).filter((b) => b.id !== a.id);
  if (others.length === 0) return null;
  const each = (b: SkillActionDef) => {
    const o = b.outputs.find((x) => (ITEMS[x.itemId]?.baseId ?? x.itemId) === base)!;
    const sec = effectiveInterval(game, b) / Math.max(1, o.qty);
    const open = canPerform(s, b).ok;
    return `${b.name} (${SKILLS[b.skill].name} ${b.level}, ${o.qty} a run, ${sec < 10 ? sec.toFixed(1) : Math.round(sec)}s each${open ? ', can make now' : ''})`;
  };
  return <span className="faint text-xs other-ways">Also made by: {others.slice(0, 3).map(each).join('; ')}{others.length > 3 ? ` and ${others.length - 3} more` : ''}.</span>;
}

let makers: Record<string, SkillActionDef[]> | null = null;
/** Every recipe by what it surely makes (base item), worked out once: the recipe list is fixed. */
function makersByOutput(): Record<string, SkillActionDef[]> {
  if (makers) return makers;
  const m: Record<string, SkillActionDef[]> = {};
  for (const b of Object.values(SKILL_ACTIONS)) {
    if (b.lost) continue;
    for (const o of b.outputs) {
      if (o.chance !== undefined && o.chance < 1) continue;
      const k = ITEMS[o.itemId]?.baseId ?? o.itemId;
      if (!(m[k] ??= []).includes(b)) m[k].push(b);
    }
  }
  return (makers = m);
}

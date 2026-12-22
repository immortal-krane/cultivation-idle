import { DraftNumber } from '../DraftNumber';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { itemName } from '../../data/itemNames';
import { WearForThis } from '../WearForThis';
import { KeepUpSeat } from '../KeepUp';
import { roomLevel } from '../../engine/systems/abode';
import { goalHave } from '../../engine/systems/presets';
import { haveForCost } from '../../engine/systems/inventory';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import { actionsForSkill, SKILL_ACTIONS, SKILLS, CAPPED_XP_RATE, nextSkillTitle, professionCap, skillTitle } from '../../data/skills';
import { recipeKnown, recipeOpen } from '../recipeFound';
import type { GameState } from '../../engine/state';
import type { SkillActionDef, SkillId } from '../../data/types';
import { bonusChance, canPerform, overflowChance, preserveChances, rareOutputChance, comprehension, effectiveInterval, madeTwoAtATime, nextLevelEta, skillCap, skillLevel } from '../../engine/systems/skills';
import { ActivityQueue } from '../ActivityQueue';
import { jobEstimate, jobName, jobProgress, queuePaused, queueWaiting } from '../../engine/systems/activityQueue';
import { CraftQueueControl } from '../CardQueue';
import { RecipeStakes } from '../FoundationsLines'; // the Foundations audit, 8 Dec 2026
import { ActionSkyLine } from '../SeasonNow'; // the season or hour on a gathering card (the Foundations audit, 8 Dec 2026)
import { BatchPlan } from '../BatchPlan';
// What a batch surely spends, apart from what may come out (the Foundations audit, 8 Dec 2026).
import { CraftStakes, commitWords } from '../CraftStakes';
import { experimentStakes } from '../../engine/systems/craftStakes';
import { planBatch, runsToHold } from '../../engine/systems/batchPlan';
import { takeRestore } from '../returnTrip';
import { levelProgress, MAX_COMPREHENSION, MAX_LEVEL, xpForLevel } from '../../engine/xp';
import { Bar, ItemQty, ModifierList, PageHeader, SteadySelect } from '../components';
import { ELIXIR_SECONDS, elixirId, INVENTION_LEVEL, PROPERTIES, REFINED } from '../../data/refined';
import { brewBlocker, inventions, inventionWait, keyOf } from '../../engine/systems/refined';
import { HIDDEN_RECIPES } from '../../data/hiddenRecipes';
import { blanksFor, experimentBlocker } from '../../engine/systems/hiddenRecipes';
import { examBlocker, examFor, examGradeName, examHeld, HALLMARK_SELL_MULT, joinBlocker, joinFee, union, UNION_NAMES, unionMarket } from '../../engine/systems/unions';
import { duration, fmt, fmtInt, pct, rarePct } from '../format';
import { useGame } from '../useGame';
import { muscleMemory } from '../../engine/systems/memory';
import { byHandBatch, byHandProgress, mainWaitsForHand } from '../../engine/systems/handcraft';
import { caughtHere } from '../../engine/systems/fishing';
import { SkillGlyph } from '../art/Art';
import './profession.css';
import { skillArt } from '../art/gameArt';
import { isQualitySkill, professionLevelBonus } from '../../engine/systems/crafting';
import { sourcePageOf } from '../../engine/systems/skills';
import { isUnlocked } from '../../engine/systems/tutorial';
import { useGo } from '../go';
import { useFocusRequest } from '../focus';
import { ItemName, UpgradeTag } from '../ItemTip';
import { CRAFT_JOB_MAX, MASTERED_COMPREHENSION } from '../../data/crafting';
import { byUnlockLevel, inKind, recipeKinds, recipeMatches } from '../recipeFind';
import { CraftingSetup, FarmPanel, FormationSlots, GatherSetup, QualityPreview } from './ArtisanPanels';
import { BeastPanel, DivinationPanel, PuppetPanel } from './M6Panels';
import { EnchantingPanel } from '../EnchantingPanel';
import { JumpLinks, type JumpLink } from '../JumpLinks';
import { GearForge } from '../GearForge';
import { GATHER_TOOLS } from '../../data/gatheringTools';
import { FavStar } from '../FavStar';
import { favouritesFirst, isFavourite } from '../../engine/systems/presets';
// The Foundations audit, 8 Dec 2026: what a gathered material or a caught fish is for.
import { GatherUse } from '../MaterialUse';

export function SkillPage({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const def = SKILLS[skill];
  const cap = skillCap(s, skill);
  const level = skillLevel(s, skill);
  const xp = s.skills[skill].xp;
  const capped = level >= cap;
  // The next realm that lifts the ceiling, and what to: past 99 in the immortal realms (data/skills.ts, professionCap).
  const nextRealm = REALMS.find((r) => professionCap(r.index) > cap);
  const eta = nextLevelEta(game, skill);
  const memory = muscleMemory(s, skill);
  const next = nextSkillTitle(skill, level);

  // Just now (DESIGN.md 4a): a craft of this page that stopped because it could not go on, or one
  // the player pressed and was refused. Said with its cause and the press that settles it, until
  // something here starts again. Noticed as it happens, so it lives with the page, not in the save.
  const runningId = s.action?.type === 'skill' && SKILL_ACTIONS[s.action.actionId]?.skill === skill ? s.action.actionId : null;
  const [seen, setSeen] = useState(runningId);
  const [halt, setHalt] = useState<string | null>(null);
  if (runningId !== seen) {
    setSeen(runningId);
    const stopped = !runningId && seen && SKILL_ACTIONS[seen] && !canPerform(s, SKILL_ACTIONS[seen]).ok;
    setHalt(stopped ? seen : null);
  }
  const shownHalt = halt && SKILL_ACTIONS[halt]?.skill === skill ? halt : null;

  // A page whose own panel is the work (fields, beasts, puppets, the stars, sockets) keeps it first.
  const ownPanel =
    (skill === 'farming' && <FarmPanel />) ||
    (skill === 'beastTaming' && <BeastPanel />) ||
    (skill === 'puppetry' && <PuppetPanel />) ||
    (skill === 'divination' && <DivinationPanel />) ||
    (skill === 'enchanting' && <EnchantingPanel />) ||
    // What is set in the abode and what it burns, before the discs to make (the UI review, 2026-12-09).
    (skill === 'formations' && <FormationSlots />);

  // Jump links on the long pages (phone only, JumpLinks.tsx).
  const jumps: JumpLink[] | null =
    (skill === 'beastTaming' && roomLevel(s, 'beastPen') > 0
      ? [{ id: 'beast-incubators', label: 'Incubators' }, { id: 'beast-breeding', label: 'Breeding' }, { id: 'beast-companions', label: 'Companions' }, { id: 'beast-beasts', label: 'Your beasts' }, { id: 'recipes', label: 'Recipes' }]
      : null) ||
    (skill === 'divination' ? [{ id: 'div-stalks', label: 'Cast the stalks' }, { id: 'div-readings', label: 'Read the stars' }, { id: 'div-mansions', label: 'Mansions' }, { id: 'recipes', label: 'Recipes' }] : null) ||
    (skill === 'enchanting' ? [{ id: 'ench-sockets', label: 'Sockets' }, { id: 'recipes', label: 'Recipes' }] : null);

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

      {jumps && <JumpLinks links={jumps} />}

      <RefuseContext.Provider value={setHalt}>
        <ProfessionNow skill={skill} halt={shownHalt} />
        <ByHandCard skill={skill} />

        {ownPanel}

        {/* The tool you gather with, one folded line beside the work under way and before the veins,
            groves and waters it speeds (the UI review, 2026-12-09): it sat under the whole catalogue. */}
        {GATHER_TOOLS[skill] && <GatherSetup skill={skill} kind={GATHER_TOOLS[skill]!} />}

        {/* Every profession in the same level sections, so each page reads the same way (the owner
            asked for Woodcutting to look like Herb Gathering). Short lists were once shown whole; since
            every profession runs to 99 and past it none is short. First after the work under way, so
            a phone opens on recipes it can press rather than on xp and settings (2026-11-25: the first
            recipe group began at the foot of a 390 x 844 screen). */}
        <RecipeList key={skill} skill={skill} level={level} />
        {(skill === 'alchemy' || skill === 'cuisine') && <ExperimentPanel skill={skill} />}
        {skill === 'alchemy' && <InventionPanel />}
        <UnionPanel skill={skill} />
      </RefuseContext.Provider>

      {/* The setup that decides a craft's grade, and where you stand, under the recipes they serve. */}
      {isQualitySkill(skill) && <CraftingSetup skill={skill} />}
      {/* Where you stand, in one line and a bar; what the level is worth is folded at the foot. */}
      <section className="panel col mb-3 skill-standing" aria-label="Your level">
        <div className="spread wrap">
          <strong>
            Level {level} <span className="faint">/ {cap}</span>
            {/* The title the level carries. */}
            <span className="gold skill-title"> · {skillTitle(skill, level)}</span>
          </strong>
          <span className="muted text-sm">
            {/* Counted from the start of this level, as the bar is: a total against the next level's total
                read 900,000 / 992,895 beside a nearly empty bar. */}
            {capped ? `${fmtInt(xp)} xp (banked)` : `${fmtInt(xp - xpForLevel(level))} / ${fmtInt(xpForLevel(level + 1) - xpForLevel(level))} xp to level ${level + 1}`}
          </span>
        </div>
        <Bar value={capped ? 1 : levelProgress(xp, cap)} max={1} kind="gold" />
        {memory && (
          <div className="text-sm">
            <span aria-hidden="true">🛠️</span> Muscle Memory: {memory.mult}× XP until {def.name} {memory.until}, where a past life stopped.
          </div>
        )}
        {level >= MAX_LEVEL && (
          <div className="text-sm">
            The highest level there is. What this craft would still teach you becomes Dao insight instead, so your XP bonuses keep paying.
          </div>
        )}
        {capped && nextRealm && (
          <div className="warning-text text-sm">
            Your realm caps this skill. Reach {realmTitle(nextRealm.index)} to raise it to {professionCap(nextRealm.index)}.
          </div>
        )}
      </section>


      {def.kind !== 'passive' && <WorkQueue skill={skill} />}
      {/* Beast Taming and Spirit Farming too: their tools (leash, hoe) are gear like any other (Guildhart). */}
      <WearForThis what={def.name} />
      {def.kind !== 'passive' && <KeepUpSeat when="profession" />}
      {skill === 'forging' && <GearForge />}

      <details className="panel venue mb-3 skill-about">
        <summary>
          <span className="venue-title">Your level here</span>
          <span className="muted text-xs">{eta !== null ? `Level ${level + 1} in about ${duration(eta)}` : skillTitle(skill, level)}</span>
        </summary>
        <div className="col stack-1">
          {eta !== null && <div className="muted text-sm">Level {level + 1} in about {duration(eta)} at this pace.</div>}
          {next && (
            <div className="faint text-sm">
              {next.title} at level {next.level}.
            </div>
          )}
          <LevelBonus skill={skill} />
          {capped && nextRealm && (
            <div className="muted text-sm">
              Your realm limits your comprehension. Until you reach {realmTitle(nextRealm.index)} this skill banks only {Math.round(CAPPED_XP_RATE * 100)}% of what it
              earns.
            </div>
          )}
        </div>
      </details>
    </div>
  );
}

/** Tells the page a recipe pressed here was refused, so Now can say why (ActionCard). */
const RefuseContext = createContext<(actionId: string) => void>(() => {});

/**
 * Now (DESIGN.md 4a): the craft under way on this page, or the job of this profession that the
 * queue holds and cannot go on with, or the craft that just stopped, each with its progress, its
 * cause and the press that settles it. Nothing at all when the profession is idle, so the recipes
 * sit under the header.
 */
function ProfessionNow({ skill, halt }: { skill: SkillId; halt: string | null }) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  if (s.action?.type === 'skill' && SKILL_ACTIONS[s.action.actionId]?.skill === skill) return <NowWorking skill={skill} />;

  // The getter of a missing ingredient: a way to where it is found or made, when that is not here.
  const getter = (itemId: string | undefined) => {
    if (!itemId) return null;
    const from = sourcePageOf(itemId);
    const name = itemName(itemId);
    if (!from || !isUnlocked(s, from.page)) return null;
    if (from.page === `skill:${skill}`) return <span className="faint text-xs">Made on this page, below.</span>;
    return (
      <button className="small" onClick={() => go(from.page)}>
        Get {name}: {from.name}
      </button>
    );
  };

  const jobs = s.activityQueue.map((job, index) => ({ job, index })).filter((x) => x.job.kind === 'craft' && SKILL_ACTIONS[x.job.actionId]?.skill === skill);
  if (jobs.length > 0) {
    const { job, index } = jobs.find((x) => x.job.waiting) ?? jobs[0];
    const def = job.kind === 'craft' ? SKILL_ACTIONS[job.actionId] : undefined;
    const paused = queuePaused(s);
    const waiting = queueWaiting(s);
    const missing = jobEstimate(game, job).missing[0];
    const turn = !paused && !waiting ? (index === 0 ? 'next' : `after ${index} ${index === 1 ? 'job' : 'jobs'}`) : null;
    return (
      <section className="panel col stack-1 mb-3 prof-now" aria-label="Now">
        <div className="prof-now-line">
          <span>
            <strong>
              {def?.icon} {jobName(job)}
            </strong>{' '}
            <span className="muted text-sm">· {jobProgress(job)}</span>
          </span>
          {paused ? (
            <button className="primary small" onClick={() => game.runQueue()}>
              Resume the queue
            </button>
          ) : waiting ? (
            <button className="small" onClick={() => game.runQueue()}>
              Try now
            </button>
          ) : null}
        </div>
        {paused && <span className="warning-text text-sm">The queue is paused.{job.waiting ? ` ${job.waiting}.` : ''}</span>}
        {!paused && job.waiting && <span className="warning-text text-sm">Waiting: {job.waiting}.</span>}
        {turn && <span className="faint text-sm">In the queue, {turn}.</span>}
        {missing && (
          <div className="prof-now-line text-sm">
            <span className="muted">
              Short of {missing.qty.toLocaleString()} {itemName(missing.itemId)}.
            </span>
            {getter(missing.itemId)}
          </div>
        )}
      </section>
    );
  }

  if (halt) {
    const def = SKILL_ACTIONS[halt];
    const check = canPerform(s, def);
    const short = def.inputs.find((i) => haveForCost(s, i.itemId) < i.qty);
    return (
      <section className="panel col stack-1 mb-3 prof-now" aria-label="Just now" role="status">
        <div className="prof-now-line">
          <span>
            <strong>
              {def.icon} {def.name}
            </strong>{' '}
            <span className="muted text-sm">· {check.ok ? 'ready to make again' : 'cannot be made now'}</span>
          </span>
          {check.ok ? (
            <button className="primary small" onClick={() => game.startSkill(def.id)}>
              Make it
            </button>
          ) : (
            getter(short?.itemId)
          )}
        </div>
        {!check.ok && <span className="warning-text text-sm">{(check.reason ?? 'It cannot be made now').replace(/\.$/, '')}.</span>}
      </section>
    );
  }
  return null;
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
/** Whether your realm is high enough for a recipe. */
const realmOpen = (a: SkillActionDef, realm: number) => a.realmReq === undefined || realm >= a.realmReq;

/** This profession's recipes, with a lost one only once a torn page has taught it (roadmap stage 46). */
function recipesFor(s: GameState, skill: SkillId) {
  return actionsForSkill(skill).filter((a) => recipeKnown(s, a));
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
    return short === 1 && recipeOpen(s, a);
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
    ? byUnlockLevel(
        all.filter(
          (a) =>
            recipeMatches(a, query) &&
            (kind === null || inKind(a, kind)) &&
            (!ready || canPerform(s, a).ok) &&
            (!oneShort || isOneShort(a)) &&
            (!forGoal || makesWanted(a)),
        ),
        (a) => realmOpen(a, s.player.realm),
      )
    : [];
  if (all.length === 0) return null;

  // Gathering has no ingredients: its list is of places and plants, not recipes (2026-11-25).
  const crafted = all.some((a) => a.inputs.length > 0);
  const findLabel = crafted ? 'Find a recipe' : 'Find';

  return (
    <div id="recipes" tabIndex={-1} className="jump-target">
      <section className="panel col stack-2 mb-3 recipe-find" aria-label={findLabel}>
        <div className="row wrap">
          {/* A placeholder is not a label (DESIGN.md 5a): it is gone the moment the player types. */}
          <label className="row stack-1 text-sm recipe-find-field">
            <span className="nowrap">{findLabel}</span>
            <input
              type="search"
              aria-label={findLabel}
              placeholder={crafted ? 'by name, effect, or what it makes or takes' : 'by name, or what it gives'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="row stack-1 text-sm">
            <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} />
            {crafted ? 'Only what I can make now' : 'Only what I can do now'}
          </label>
          {crafted && (
            <label className="row stack-1 text-sm">
              <input type="checkbox" checked={oneShort} onChange={(e) => setOneShort(e.target.checked)} />
              One ingredient short
            </label>
          )}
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
  const starred = byUnlockLevel(
    recipesFor(s, skill).filter((a) => isFavourite(s, `recipe:${a.id}`)),
    (a) => realmOpen(a, s.player.realm),
  );
  if (!starred.length) return null;
  return (
    <section className="panel col mb-3" aria-label="Favourite recipes">
      <h2 className="h3">★ Favourites</h2>
      <div className="grid">
        {starred.map((a) => (
          <ActionCard key={a.id} skill={skill} action={a} />
        ))}
      </div>
    </section>
  );
}

/** How many of a band's recipes show at once; the rest come a page at a time. */
export const BAND_PAGE = 40;

function Bands({ skill, level }: { skill: SkillId; level: number }) {
  const s = useGame().state;
  // The recipe asked for from elsewhere (a goal, an ingredient, search): its band opens to the page
  // that holds it, so the card is there to be found and lit (ui/focus.ts).
  const [focus, setFocus] = useState<string | null>(null);
  useFocusRequest((key) => {
    if (key.startsWith('recipe:')) setFocus(key.slice('recipe:'.length));
  });
  return (
    <>
      {bandsFor(recipesFor(s, skill), level, s.player.realm).map((band) => {
        const at = focus ? band.actions.findIndex((a) => a.id === focus) : -1;
        return <BandFold key={band.floor} skill={skill} band={band} reveal={at >= 0 ? at : undefined} onClosed={() => setFocus(null)} />;
      })}
    </>
  );
}

/**
 * One level band, folded. Its cards are made when it is opened, and a page at a time: a closed fold
 * still held every card, so Artifact Forging drew 432 recipes and 21,900 elements to show six
 * headings, 255 of them in the one band of levels 81 to 100 (a review, 2026-11-28). A recipe asked
 * for opens its band at the page that holds it, the pages before it one press away. A band asked
 * for from elsewhere is opened on the element, as ui/focus.ts opens a fold, never by an `open`
 * attribute: every fold starts closed (ui/folds.test.ts).
 */
function BandFold({ skill, band, reveal, onClosed }: { skill: SkillId; band: Band; reveal?: number; onClosed: () => void }) {
  const fold = useRef<HTMLDetailsElement>(null);
  const [opened, setOpened] = useState(false);
  // The stretch of the band in view: its first page, or the page of the recipe asked for.
  const [[from, to], setShown] = useState<[number, number]>([0, BAND_PAGE]);
  const [asked, setAsked] = useState(reveal);
  if (reveal !== asked) {
    setAsked(reveal);
    if (reveal !== undefined && (reveal < from || reveal >= to)) {
      const start = Math.floor(reveal / BAND_PAGE) * BAND_PAGE;
      setShown([start, start + BAND_PAGE]);
    }
  }
  const open = opened || reveal !== undefined;
  const left = band.actions.length - to;
  useEffect(() => {
    if (reveal !== undefined && fold.current) fold.current.open = true;
  }, [reveal]);
  return (
    <details
      ref={fold}
      className="panel venue mb-3"
      onToggle={(e) => {
        const now = e.currentTarget.open;
        setOpened(now);
        if (!now) {
          setShown([0, BAND_PAGE]);
          onClosed();
        }
      }}
    >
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
      {open && (
        <>
          {from > 0 && (
            <span className="row mb-2">
              <button onClick={() => setShown([Math.max(0, from - BAND_PAGE), to])}>
                Show {Math.min(BAND_PAGE, from)} earlier ({from} before)
              </button>
            </span>
          )}
          <div className="grid">
            {band.actions.slice(from, to).map((a) => (
              <ActionCard key={a.id} skill={skill} action={a} />
            ))}
          </div>
          {left > 0 && (
            <span className="row mt-2">
              <button onClick={() => setShown([from, to + BAND_PAGE])}>
                Show {Math.min(BAND_PAGE, left)} more ({left} left)
              </button>
            </span>
          )}
        </>
      )}
    </details>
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
      .filter((a) => recipeOpen(s, a))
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
  // Make by default (Alexandregd, 2026-12-10): so many of the product, doubles counted. Times as before when chosen.
  const [mode, setMode] = useState<'times' | 'make' | 'until'>(restore?.mode ?? 'make');
  const [keep, setKeep] = useState(restore?.keep ?? 0);
  const chosen = open.some((a) => a.id === pick) ? pick : (open[0]?.id ?? '');
  const hasInputs = (SKILL_ACTIONS[chosen]?.inputs.length ?? 0) > 0;
  // The batch you were planning here, short of something (the interface review, 2026-11-24): the
  // queue and the plan open as you arrive, with the missing ingredient's Go in sight. Worked out once,
  // so a fold the player closes stays closed.
  const [trackedShort] = useState(() => {
    if (!restore || restore.back) return false;
    const per = Math.max(1, SKILL_ACTIONS[restore.actionId]?.outputs[0]?.qty ?? 1);
    const runs = restore.mode === 'until' ? runsToHold(s, restore.actionId, restore.qty) : restore.mode === 'make' ? Math.ceil(restore.qty / per) : restore.qty;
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
        <select aria-label="How long" value={mode} onChange={(e) => setMode(e.target.value as 'times' | 'make' | 'until')}>
          <option value="make">make</option>
          <option value="times">times</option>
          <option value="until">until I hold</option>
        </select>
        <input
          type="number"
          aria-label={mode === 'times' ? 'How many times' : mode === 'make' ? 'How many to make' : 'How many to hold'}
          min={1}
          max={CRAFT_JOB_MAX}
          value={qty}
          onChange={(e) => setQty(Math.floor(Number(e.target.value)) || 0)}
          style={{ width: '6em' }}
        />
        <button
          disabled={!chosen || !(qty >= 1)}
          onClick={() => {
            game.queueCraft(chosen, qty, { ...(mode === 'until' ? { until: qty } : mode === 'make' ? { make: qty } : {}), ...(hasInputs && keep > 0 ? { keep } : {}) });
            game.setLastRecipe(skill, { actionId: chosen, mode, qty, keep });
          }}
        >
          Add the recipe
        </button>
      </div>
      {hasInputs && (
        <label className="row text-sm" style={{ gap: 6 }}>
          <span className="muted">Keep at least</span>
          <DraftNumber live min={0} max={CRAFT_JOB_MAX} aria-label="Keep at least, of each ingredient" value={keep} onCommit={setKeep} style={{ width: '5em' }} />
          <span className="muted">of each ingredient</span>
        </label>
      )}
      {/* Spent for certain, then what may come out (the Foundations audit, 8 Dec 2026). */}
      {chosen && <CraftStakes actionId={chosen} mode={mode} qty={qty} />}
      {chosen && <BatchPlan actionId={chosen} qty={mode === 'times' ? qty : null} hold={mode === 'until' ? qty : null} make={mode === 'make' ? qty : null} keep={hasInputs ? keep : 0} startOpen={!!restore?.back || trackedShort} />}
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
  // forging 56 is Grade 4. Each keeps its place by level, and does not count as something you can do.
  const open = (a: SkillActionDef) => realmOpen(a, realm);
  const byFloor = new Map<number, SkillActionDef[]>();
  for (const a of actions) {
    const floor = Math.floor((a.level - 1) / BAND_SIZE) * BAND_SIZE;
    byFloor.set(floor, [...(byFloor.get(floor) ?? []), a]);
  }

  const bands = [...byFloor.entries()]
    .sort(([a], [b]) => a - b)
    .map(([floor, list]) => ({
      floor,
      actions: byUnlockLevel(list, open),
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
  const refuse = useContext(RefuseContext);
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
  const preserve = preserveChances(game, a);
  // A cast at Fishing never comes out three times (systems/fishing.ts), so it shows no such chance.
  const overflow = a.fishing ? 0 : overflowChance(game, a);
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
        if (!check.ok) {
          setTried(true);
          refuse(a.id);
        }
        game.startSkill(a.id);
      }}
    >
      <div className="spread">
        <div className="row">
          <span className="icon">{a.icon}</span>
          <strong>{a.name}</strong>
          {a.outputs[0] && <UpgradeTag id={a.outputs[0].itemId} />}
        </div>
        <span className="tag">Lv {a.level}</span>
      </div>
      <div className="spread faint text-xs detail-2">
        <span>{interval.toFixed(2)}s</span>
        <span>{fmt(a.xp)} xp</span>
        <span className="detail-3" title={a.fishing ? 'Chance to double the catch.' : def.kind === 'gathering' ? 'Chance to double output. Past 80%, half of the rest is a chance of a triple, by your own hands.' : 'Chance to preserve ingredients. Past 80%, half of the rest is a chance of one more batch, by your own hands.' + (preserve.clockwork > 0 ? ' Queued crafts add Clockwork, a separate 5%.' : '')}>
          {def.kind === 'gathering' ? '×2' : 'Preserve'} {pct(bonusChance(game, a), 1)}
          {overflow > 0 && (def.kind === 'gathering' ? ' · ×3 ' : ' · one more ') + pct(overflow, 1)}
          {preserve.clockwork > 0 && ' · queued ' + pct(preserve.queued, 1)}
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
      {/* A cast at Fishing (roadmap stage 58): only what has bitten here so far, from the fish book.
          Which bait takes which fish is learned by trying, so nothing else is told. */}
      {a.fishing ? (
        <div className="text-xs">
          {caughtHere(s, a.id).length ? (
            <span>
              ➜ Caught here:{' '}
              {caughtHere(s, a.id)
                .map((id) => `${ITEMS[id].icon} ${ITEMS[id].name}`)
                .join(', ')}
            </span>
          ) : (
            <span className="faint">➜ Nothing caught here yet.</span>
          )}
        </div>
      ) : (
      <div>
        {a.outputs.map((o) => (
          <span key={o.itemId} className="item-qty">
            ➜ {ITEMS[o.itemId].icon} {o.qty}× <ItemName id={o.itemId} focusable={false} />
            {o.chance !== undefined && <span className="muted detail-2"> ({rarePct(rareOutputChance(game, a, o))})</span>}
            {/* How many you already hold, every grade of it, so the ring is not a trip away (☯ Fĕ̈r ☯). */}
            <HeldNote itemId={o.itemId} />
          </span>
        ))}
      </div>
      )}
      {/* A pill's gain and cost, a dish's time, a talisman's or disc's terms (the Foundations audit, 8 Dec 2026). */}
      {!a.fishing && <RecipeStakes itemId={a.outputs[0]?.itemId} />}
      {/* The one season, hour or era bonus on this gathering, and when it ends (the Foundations audit, 8 Dec 2026). */}
      {def.kind === 'gathering' && <ActionSkyLine action={a} />}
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
      {/* What a gathered material or a caught fish is for (the Foundations audit, 8 Dec 2026). */}
      <GatherUse a={a} />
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
        Get {itemName(missing.itemId)}: {from.name}
      </button>
    </div>
  );
}

/** How many of an item you hold, every grade of it, or nothing when you hold none. */
function HeldNote({ itemId }: { itemId: string }) {
  const held = goalHave(useGame().state, itemId);
  return held > 0 ? <span className="faint text-xs"> (hold {held.toLocaleString()})</span> : null;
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

/**
 * A batch worked by hand at this craft's station in the cave abode (systems/handcraft.ts, JOLicorice),
 * made beside the main work: how far it is, and setting it down from here. A pill's own tribulation
 * waits at the cauldron, where the batch that called it came out.
 */
function ByHandCard({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const by = byHandBatch(s, skill);
  const storm = skill === 'alchemy' ? s.crafting.pillStorm : null;
  if (!by && !storm) return null;
  return (
    <section className="panel col stack-1 mb-3 prof-now" aria-label="Made by hand" role="status">
      {by && (
        <div className="prof-now-line">
          <span>
            By hand at your station: <strong>{by.name}</strong>, {pct(byHandProgress(game), 0)} done
          </span>
          <button className="small" onClick={() => game.stopByHand()}>
            Set the {by.name} down
          </button>
        </div>
      )}
      {by && mainWaitsForHand(s) && <span className="text-sm">Your {SKILLS[skill].name} work waits until it is out.</span>}
      {storm && <span className="text-sm">⛈️ Clouds wait over your {ITEMS[storm.itemId]?.name ?? 'pill'} at the cauldron in the cave abode. Stand through them or let them pass there.</span>}
    </section>
  );
}

/**
 * Inventing (roadmap stage 58, systems/refined.ts): an Alchemy grand master puts three refined
 * materials together and the game names an elixir from their properties. Known inventions are kept
 * for every life and brewed here again, at any level.
 */
function InventionPanel() {
  const game = useGame();
  const s = game.state;
  const known = inventions(s);
  const [picks, setPicks] = useState<string[]>(['', '', '']);
  if (skillLevel(s, 'alchemy') < INVENTION_LEVEL && known.length === 0) return null;
  const held = REFINED.filter((r) => (s.bank[r.id] ?? 0) > 0);
  const key = keyOf(picks);
  const why = brewBlocker(s, picks);
  const wait = inventionWait(s);
  const recipeOf = (k: string) => {
    // The first held material of each property, to brew a known invention again in one press.
    const props = k.split('.');
    const ids: string[] = [];
    for (const p of props) {
      const r = REFINED.find((x) => x.property === p && (s.bank[x.id] ?? 0) > ids.filter((i) => i === x.id).length);
      if (!r) return null;
      ids.push(r.id);
    }
    return ids;
  };
  return (
    <section className="panel col stack-2 mb-3" aria-label="Your inventions">
      <strong>Your inventions</strong>
      <span className="muted text-sm">
        Three refined materials make an elixir named for their properties. A new one once a year{wait > 0 ? ` (the next in ${duration(wait)})` : ''}; each is yours for every life after.
      </span>
      <div className="row wrap">
        {picks.map((p, i) => (
          <SteadySelect
            key={i}
            aria-label={`Material ${i + 1}`}
            value={p}
            onChange={(e) => setPicks(picks.map((x, j) => (j === i ? e.target.value : x)))}
          >
            <option value="">Choose…</option>
            {held.map((r) => (
              <option key={r.id} value={r.id}>
                {r.icon} {r.name} · {PROPERTIES[r.property].name}
              </option>
            ))}
          </SteadySelect>
        ))}
      </div>
      {key && (
        <span className="text-sm">
          {ITEMS[elixirId(key)]?.name}: <ModifierList modifiers={ITEMS[elixirId(key)]?.pill?.buff?.modifiers ?? []} /> for {duration(ELIXIR_SECONDS)}
        </span>
      )}
      <div className="row wrap">
        <button className="primary small" disabled={!!why} onClick={() => game.brewInvention(picks)}>
          {key && known.includes(key) ? 'Brew it' : 'Invent'}
        </button>
        {why && picks.some(Boolean) && <span className="faint text-xs">{why}</span>}
      </div>
      {known.length > 0 && (
        <div className="col stack-1">
          {known.map((k) => {
            const ids = recipeOf(k);
            return (
              <div key={k} className="spread wrap text-sm">
                <span>{ITEMS[elixirId(k)]?.name}</span>
                <button className="small" disabled={!ids} onClick={() => ids && game.brewInvention(ids)} title={ids ? undefined : 'You hold none of one of its materials.'}>
                  Brew one
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/**
 * Hidden recipes (roadmap stage 58, systems/hiddenRecipes.ts): a blank line for each one not yet
 * found, saying what it wants once your level reaches it, and Experiment: one of anything you hold
 * into the cauldron or wok.
 */
// One formatter for the ingredient list's counts: `toLocaleString()` builds a new one on every call,
// and a full ring has hundreds of ingredients (about 95 ms of Alchemy's first opening, docs/PERF_AUDIT.md).
const HELD_COUNT = new Intl.NumberFormat();

function ExperimentPanel({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const [pick, setPick] = useState('');
  const blanks = blanksFor(s, skill);
  const found = HIDDEN_RECIPES.filter((h) => h.action.skill === skill).length - blanks.length;
  // Anything held that a recipe could take: herbs, ores, woods and materials, by name.
  const held = Object.keys(s.bank)
    .filter((id) => (s.bank[id] ?? 0) > 0 && ['herb', 'ore', 'wood', 'material'].includes(ITEMS[id]?.category ?? '') && !ITEMS[id]?.baseId)
    .sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name));
  const vessel = skill === 'alchemy' ? 'cauldron' : 'wok';
  return (
    <section className="panel col stack-2 mb-3" aria-label="Recipes no master teaches">
      <strong>Recipes no master teaches</strong>
      <span className="muted text-sm">
        {found} of {found + blanks.length} found. Each is opened by one unusual ingredient put in the {vessel}, and kept for every life.
      </span>
      {blanks.map(({ h, close }) => (
        <div key={h.action.id} className="text-sm">
          <span className="faint">· · · · ·</span>{' '}
          {close ? <span>It wants {h.hint}.</span> : <span className="faint">Level {h.action.level}{h.action.realmReq ? ` · ${realmTitle(h.action.realmReq)}` : ''}</span>}
        </div>
      ))}
      {blanks.length > 0 && (
        <div className="row wrap">
          <SteadySelect aria-label={`Ingredient to try in the ${vessel}`} value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Choose an ingredient…</option>
            {held.map((id) => (
              <option key={id} value={id}>
                {ITEMS[id].icon} {ITEMS[id].name} ({HELD_COUNT.format(s.bank[id] ?? 0)})
              </option>
            ))}
          </SteadySelect>
          <button className="small" disabled={!pick || !!experimentBlocker(s, skill, pick)} onClick={() => game.experiment(skill, pick)}>
            Experiment
          </button>
          <span className="faint text-xs">
            {/* What goes in and whether it comes back, before you try it (the Foundations audit, 8 Dec 2026). Never says what it opens. */}
            {pick && ITEMS[pick] ? commitWords(experimentStakes(pick)) : 'One is spent, whatever comes of it.'}
          </span>
        </div>
      )}
    </section>
  );
}

/**
 * The craft's union (roadmap stage 58, systems/unions.ts): join, this year's exam and the hallmark,
 * and the union's market once you carry it.
 */
function UnionPanel({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const u = union(s, skill);
  const name = UNION_NAMES[skill];
  if (!name) return null;
  const exam = examFor(s, skill);
  const examWhy = examBlocker(s, skill);
  const title = name.charAt(0).toUpperCase() + name.slice(1);
  return (
    <details className="panel venue mb-3">
      <summary>
        {title}
        <span className="faint text-sm"> · {u.hallmark ? 'you carry its hallmark' : u.joined ? 'a member' : 'not a member'}</span>
      </summary>
      <div className="col stack-2">
        <span className="muted text-sm">
          A hall in every city. Each year it sets an exam; pass it and your work carries the union's hallmark for this life: what your {SKILLS[skill].name} makes sells for {Math.round((HALLMARK_SELL_MULT - 1) * 100)}% more, and the union's market opens to you.
        </span>
        {!u.joined ? (
          <div className="row wrap">
            <button className="small primary" disabled={!!joinBlocker(s, skill)} onClick={() => game.joinUnion(skill)}>
              Join for 💠 {fmt(joinFee(s))}
            </button>
            {joinBlocker(s, skill) && <span className="faint text-xs">{joinBlocker(s, skill)}</span>}
          </div>
        ) : exam ? (
          <div className="col stack-1">
            <span className="text-sm">
              This year's exam: {exam.qty} {exam.def.name} at {examGradeName(skill, exam.tier)} or finer. You hold {examHeld(s, exam).toLocaleString()}.
            </span>
            <div className="row wrap">
              <button className="small primary" disabled={!!examBlocker(s, skill)} onClick={() => game.sitExam(skill)}>
                Hand it in
              </button>
              {examWhy && <span className="faint text-xs">{examWhy}</span>}
            </div>
          </div>
        ) : (
          <span className="faint text-sm">The union has no exam for you yet. Raise the craft a little.</span>
        )}
        {u.hallmark &&
          unionMarket(skill).map((g) => (
            <div key={g.itemId} className="spread wrap text-sm">
              <span>
                {ITEMS[g.itemId].icon} {ITEMS[g.itemId].name} · 💠 {fmt(g.price)}
                {/* What you already hold, so you need not look it up first (hentaiko). */}
                <span className="muted"> · you hold {fmt(haveForCost(s, g.itemId))}</span>
              </span>
              <button className="small" disabled={s.spiritStones < g.price * 10} onClick={() => game.buyFromUnion(skill, g.itemId, 10)}>
                Buy 10
              </button>
            </div>
          ))}
      </div>
    </details>
  );
}

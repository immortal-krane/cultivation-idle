import { useKeptScroll } from '../useKeptScroll';
import { RacePanel } from '../RacePanel';
import { YourNamePanel } from '../Renown';
import { KarmaTab } from './KarmaTab';
import { doctorFee, WOUNDS, type WoundId } from '../../data/aroundFights';
import { ITEMS } from '../../data/items';
import { wounds } from '../../engine/systems/aroundFights';
import { keyed } from '../keys';
import { DAY_REAL_SEC } from '../../data/time';
import { standingLabel } from '../../engine/systems/standing';
import { RACES, raceOf } from '../../data/races';
import { CHARACTER_NAME_MAX } from '../../engine/systems/character';
import { LIGHTNING_REFINEMENT_HP_PCT } from '../../engine/modifiers';
import { ageless } from '../../engine/systems/beyondPath';
import { StoneLedger } from '../StoneLedger';
// The Foundations audit, 8 Dec 2026: what years spent cost this life.
import { BurnStakesLine } from '../BurnStakes';
import { GearSets } from '../GearSets';
import { Fragment, useEffect, useState } from 'react';
import type { GameState } from '../../engine/state';
import { CONSTELLATIONS } from '../../data/divination';
import { Term } from '../Term';
import { MANUALS } from '../../data/manuals';
import { CORE_GRADES, FOUNDATION_GRADES, REALMS, realmStageName, SOUL_STRENGTHS } from '../../data/realms';
import { pillEfficacy, toxicityThreshold } from '../../engine/stats';
import { LoadoutPanel } from '../Loadout';
import { attunedTreasures, treasureDef } from '../../engine/systems/treasures';
import { effectiveLifespan } from '../../engine/systems/legacy';
import { toxicityDecayPerSec } from '../../engine/systems/cultivation';
import { effectiveLuck, luckLabel, luckOverCap, misfortuneBonus } from '../../engine/systems/luck';
import { damageReduction } from '../../engine/systems/combat';
import { ALIGNMENT_INFO, alignmentOf } from '../../data/sects';
import { disfavourWord } from '../../engine/systems/disfavour';
import { ELEMENT_INFO, ROOT_GRADES, rootOddsText } from '../../data/roots';
import { masteredElements, rootMultiplier } from '../../engine/systems/character';
import { rankDef } from '../../data/physiqueRanks';
import { currentBody } from '../../engine/systems/ascent';
import type { BonusLayer, ModifierKey } from '../../data/types';
import { breakdown, contributionOf, LAYER_NAMES, LAYERED, layersOf } from '../../engine/modifiers';
import { BASE_CRIT_CHANCE, CRIT_KNEE, critMultOf, playerStats, STAT_LABELS, statSteps, statValue, type StatKey } from '../../engine/stats';
import { StatSum, SumRows, type SumRow } from '../StatSum';
import { harmonyProgress } from '../../engine/systems/harmony';
import { chaosActive, habitableWorlds, holdsFor, magmaHeat, magmaReleaseReady, namedRootProgress, rootPaceFor, seedWorld, carriedElements, chooseOriginLabel, springLeft, starNow, temperTarget, tideNow, twinLean, vineLeft, voidQi, worldseedGoods, emberHeat, marrowLevel, marrowRegionName } from '../../engine/systems/namedRoots';
import { worldName } from '../../engine/systems/worldGrowth';
import { CHAOS_PACE_ROOTS, EMBER_CULTIVATION_PCT, JADEVINE_DAY_CAP_SEC, MAGMA_MAX_HEAT, SPRING_DAY_CAP_SEC, TWIN_LEAN_SEC } from '../../data/namedRoots';
import { elementCompatibility } from '../../engine/systems/cultivation';
import { Bar, ConfirmButton, ElementTag, ModifierList, PageHeader, PageTabs, ToxicityTag } from '../components';
import { BIO_MAX } from '../../engine/state';
import { usePageTab } from '../usePageTab';
import { useFocusRequest } from '../focus';
import { AlmanacPanel } from './AlmanacPage';
import { describeLayered, describeModifier, duration, fmt, fmtBar, fmtInt, modifierLabel, pct } from '../format';
import { useGame } from '../useGame';
import { Portrait } from '../art/Portrait';
import { GENDER_INFO } from '../../data/pronouns';
import { earnedTitles, groupTitles, strongestTitles, titleBonus, titleName, TITLES, wornTitle } from '../../data/titles';
import { TitleTag } from '../TitleTag';
import { ESSENCE_DRAW, ESSENCE_ITEM, ESSENCE_PER_DRAW, LIFE_BURNS, burnDearer } from '../../data/lifespan';
import { burnBlocker, burnPreview, burnPriceShare, hourglassBlocker, yearsBlocker, yearsPrice, hourglassHeld, hourglassPreview, lifeStatus, yearsLeft, type LifeStatus } from '../../engine/systems/legacy';
import { itemCount } from '../../engine/systems/inventory';
import { PROFILE_STATUSES } from '../../data/profileStatus';
import { HOURGLASS_MAX_LEVEL } from '../../data/lifespan';
import { standing } from '../../engine/systems/recognition';
import { PATHS } from '../../data/combat';
import { potency, PURGE_CULTIVATION_LOSS_PCT, PURGE_PURITY_COST } from '../../data/resistance';
import { purgeBlocker, purgeCost, resistedPills } from '../../engine/systems/resistance';
import { duelPower } from '../../engine/systems/power';
import { playerDuelStats } from '../../engine/systems/rivals';
import { RootGifts } from '../RootGifts';
import { DEED_WORDS, DRIFT_AT, NATURE_BY_ID } from '../../data/natures';
import { ownNature, ownNatureBlocker } from '../../engine/systems/natures';
import { NaturePicker } from './CharacterCreation';
import { raceChoices, racesHidden } from '../../engine/systems/races';

const CHARACTER_TAB_IDS = ['self', 'strength', 'bonuses', 'karma', 'records', 'almanac'] as const;
const CHARACTER_TABS = [
  ['self', 'You'],
  ['strength', 'Strength'],
  ['bonuses', 'Bonuses'],
  ['karma', 'Karma'],
  ['records', 'Records'],
  ['almanac', 'Almanac'],
] as const;

const TITLE_SORT_KEY = 'ascendant-dao:title-sort';
/** What a title gives, by kind ("Attack", "Luck"), for grouping and sorting the list. */
const titleEffect = (id: string) => {
  const b = titleBonus(id);
  return b ? modifierLabel(b.key) : 'No bonus';
};

/** A title's bonus: its rate multiplies everything else (a layer of its own), luck and chances add. */
const sayTitle = (m: { key: string; value: number }) => (LAYERED.has(m.key as ModifierKey) ? describeLayered(m.key, m.value) : describeModifier(m.key, m.value));

export function CharacterPage() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const worn = wornTitle(s);
  const [tab, setTab] = usePageTab('character', CHARACTER_TAB_IDS, 'self');
  // A done daily task (Overview "Open") lives on the Almanac tab.
  useFocusRequest((key) => {
    if (key.startsWith('daily:')) setTab('almanac');
    // A stat from quick search: karma and fortune sit on the You tab, every other one on Bonuses.
    if (key.startsWith('stat:')) setTab(key === 'stat:karma' || key === 'stat:luck' ? 'self' : 'bonuses');
  });
  useKeptScroll(`character:${tab}`);
  return (
    <div>
      <PageHeader
        icon={<Portrait player gender={p.gender} seed={p.name} element={MANUALS[p.manual]?.element ?? null} alignment={alignmentOf(p.karma)} path={p.activePath} size={48} />}
        title={p.name}
        subtitle={
          <>
            {worn && <TitleTag state={s} suffix=" · " />}
            {`${raceOf(s).icon} ${raceOf(s).name} · ${p.gender ? `${GENDER_INFO[p.gender].icon} ${GENDER_INFO[p.gender].name} · ` : ''}${realmStageName(p.realm, p.stage)}`}
          </>
        }
      />

      {/* A first visit asks for a gender before anything else. */}
      {!p.gender && <GenderPanel />}

      <PageTabs label="Character" tabs={CHARACTER_TABS} value={tab} onChange={setTab} />

      {tab === 'self' && <SelfTab />}
      {tab === 'strength' && <StrengthTab />}
      {tab === 'bonuses' && <BonusesTab />}
      {tab === 'karma' && <KarmaTab />}
      {/* The day's fortune, the calendar and the daily tasks: the cultivator's day, so it lives with
          the cultivator (the owner's call; it was a button in the corner of the world map). */}
      {tab === 'almanac' && <AlmanacPanel />}
      {tab === 'records' && <RecordsTab />}
    </div>
  );
}

/** Gender: asked first on a cultivator made before genders existed, and changeable after. */
function GenderPanel() {
  const game = useGame();
  const p = game.state.player;
  return (
    <section className={`panel col ${p.gender ? '' : 'gender-prompt mb-4'}`}>
      <div className="spread wrap">
        <h2 className="h3">{p.gender ? 'Gender' : 'Choose your cultivator’s gender'}</h2>
        {/* A choice between two, not an action: a toggle pair rather than a gold button (quieter
            panels, roadmap stage 34). */}
        <div className="segmented" role="group" aria-label="Gender">
          {(['male', 'female'] as const).map((g) => (
            <button key={g} className={p.gender === g ? 'active' : ''} aria-pressed={p.gender === g} onClick={() => game.setGender(g)} style={{ whiteSpace: 'nowrap' }}>
              {GENDER_INFO[g].icon} {GENDER_INFO[g].name}
            </button>
          ))}
        </div>
      </div>
      {!p.gender && <span className="muted text-sm">Your cultivator was created before genders existed. Pick one, it sets your portrait and how the world speaks of you.</span>}
    </section>
  );
}

/**
 * Your own nature (roadmap stage 60): two traits, what they are glad of and mind, and how near a
 * trait is to giving way. While you have none (a cultivator made before natures, or one who chose
 * later), it is chosen here, once.
 */
function NaturePanel() {
  const game = useGame();
  const s = game.state;
  const own = ownNature(s);
  const [picked, setPicked] = useState<string[]>([]);
  if (!own.length) {
    const blocked = ownNatureBlocker(picked);
    return (
      <section className="panel col">
        <h2 className="h3">Your nature</h2>
        <span className="muted text-sm detail-2">
          Two traits. A deed true to them steadies your Dao Heart, one against them shakes it, and enough of those wear a trait away into the one your deeds show.
        </span>
        <NaturePicker picked={picked} onChange={setPicked} />
        <button className={blocked ? '' : 'primary'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.chooseOwnNature(picked)}>
          {blocked ?? `Take ${picked.map((t) => NATURE_BY_ID[t].name).join(' and ')} as your nature`}
        </button>
      </section>
    );
  }
  const against = s.natures?.against ?? {};
  return (
    <section className="panel col">
      <h2 className="h3">Your nature: {own.map((t) => t.name).join(' and ')}</h2>
      {own.map((t) => (
        <div key={t.id} className="col text-sm" style={{ gap: 2 }}>
          <span>
            <strong>{t.name}.</strong> <span className="muted detail-2">{t.text}</span>
          </span>
          <span className="text-xs">
            <span className="jade">Glad of:</span> {t.likes.map((d) => DEED_WORDS[d]).join(', ')} · <span className="warning-text">Minds:</span>{' '}
            {t.dislikes.map((d) => DEED_WORDS[d]).join(', ')}
          </span>
          {(against[t.id] ?? 0) > 0 && (
            <span className="faint text-xs">
              Deeds against it: {against[t.id]} of {DRIFT_AT} before it gives way
            </span>
          )}
        </div>
      ))}
    </section>
  );
}

/** The You tab: who you are at a glance, then your root, body and nature beside your title. */
function SelfTab() {
  const p = useGame().state.player;
  return (
    <>
      <GlancePanel />
      <RacePanel />
      <div className="two-col">
        <div className="col stack-4">
          <section className="panel col">
            <RootSection />
            <BodySummary />
            <FortuneAndKarma />
            <KarmaLog />
            <CultivationGrades />
          </section>
          <CultivatorPanel />
          <LoadoutPanel />
          <BioPanel />
        </div>
        <div className="col stack-4">
          {p.gender && <GenderPanel />}
          <NaturePanel />
          <RacesPanel />
          <YourNamePanel />
          <TitlePanel />
        </div>
      </div>
    </>
  );
}

/**
 * Which races are open to you, readable during a life (Inirlan asked): creation shows the same only
 * after a rebirth. The unfound ones fold away with their hints, as they do there.
 */
function RacesPanel() {
  const s = useGame().state;
  const open = raceChoices(s);
  const hidden = racesHidden(s);
  return (
    <section className="panel col" aria-label="Races">
      <div className="spread wrap">
        <h2 className="h3">Races</h2>
        <span className="muted text-sm">
          {open.length} of {RACES.length} open to you
        </span>
      </div>
      <span className="muted text-sm detail-2">Any open race can be chosen at your next rebirth.</span>
      <ul className="col stack-1 text-sm" style={{ margin: 0, paddingLeft: 18 }}>
        {open.map((r) => (
          <li key={r.id}>
            {r.icon} <strong>{r.name}</strong>
            {r.id === raceOf(s).id && <span className="muted"> · this life</span>}
          </li>
        ))}
      </ul>
      {hidden.length > 0 && (
        <details className="text-sm">
          <summary className="muted">
            {hidden.length} more {hidden.length === 1 ? 'race' : 'races'} not yet found
          </summary>
          <ul className="col stack-1" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {hidden.map((r) => (
              <li key={r.id}>
                {r.icon} <strong>{r.name}</strong>: <span className="muted">{r.find!.hint}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** The spirit root: its grade, each element's purity, its gifts and how your manual suits it. */
function RootSection() {
  const s = useGame().state;
  const p = s.player;
  const fit = elementCompatibility(s);
  return (
    <>
      <div className="spread">
        <h2 className="h3">{ROOT_GRADES[p.root.grade].name}</h2>
        <span>×{rootPaceFor(s).toFixed(2)} cultivation pace</span>
      </div>
      <div className="faint text-xs">
        {p.root.elements.length} {p.root.elements.length === 1 ? 'element' : 'elements'}. {rootOddsText(p.root.grade)} give this grade.
      </div>
      {p.root.elements.map((e) => (
        <div key={e.element} className="row">
          <div style={{ width: 110 }}>
            <ElementTag element={e.element} />
          </div>
          <div style={{ flex: 1 }}>
            <Bar value={e.purity} max={100} label={`Purity ${e.purity}`} />
          </div>
        </div>
      ))}
      <RootGifts root={p.root} chaos={chaosActive(s)} />
      {harmonyProgress(s).map((h) => (
        <div key={h.manualId} className="muted text-sm">
          <span className="gold">{h.name}</span>: {h.done ? `${MANUALS[h.manualId].name} learned.` : h.next} {!h.done && <span className="faint">Teaches the {MANUALS[h.manualId].name}.</span>}
        </div>
      ))}
      <NamedRoots />
      <div className="muted text-sm detail-2">
        {MANUALS[p.manual].name}: {fit.label}{fit.label.includes("(×") ? ", in all" : ""} ×{Math.round(fit.mult * 100) / 100}
      </div>
    </>
  );
}

/**
 * Named roots (data/namedRoots.ts): the one woken this life, those found and ready, and the deed of
 * any not found that your root could wake. A root whose elements you do not hold says nothing.
 */
function NamedRoots() {
  const game = useGame();
  const s = game.state;
  // Chaos asks five elements at purity 70: a Pseudo Root sees its deed before the purity is there.
  const p = s.player;
  // The Worldseed and the Void fit any root: the one speaks once you have a world of your own, the other a realm before its own.
  const shown = namedRootProgress(s).filter((r) => {
    if (r.found) return true;
    if (r.def.id === 'worldseed') return Object.keys(s.legacy.worlds ?? {}).length > 0;
    // The later roots speak from a realm before their own, so a new cultivator is not shown every deed at once.
    if (r.def.id === 'void') return p.realm >= r.def.realm - 1;
    if (r.def.id === 'returningOrigin' && s.legacy.lives < 1) return false;
    if (LATER_ROOTS.includes(r.def.id)) return holdsFor(s, r.def.id) && p.realm >= r.def.realm - 1;
    return holdsFor(s, r.def.id) || (r.def.id === 'chaos' && masteredElements(p.root).length === 5);
  });
  const tempering = temperTarget(s);
  return (
    <>
      {shown.map(({ def, found, woken, active, blocker, next }) => (
        <div key={def.id} className="muted text-sm">
          <span className="gold">
            {def.icon} {def.name}
          </span>
          {': '}
          {!found ? (
            <>
              {next}
              {def.id === 'chaos' && tempering && ` Meditating under the Sutra tempers your ${ELEMENT_INFO[tempering].name} now.`}{' '}
              <span className="faint">Found once, kept for every life.</span>
            </>
          ) : woken ? (
            active ? (
              <>
                Awake. {def.effect}
                {def.id === 'magma' && ` Heat ${magmaHeat(s)} of ${MAGMA_MAX_HEAT}${magmaReleaseReady(s) ? ', ready to let out' : ''}.`}
                {def.id === 'twin' && ` ${twinState(s)}`}
                {def.id === 'worldseed' && <WorldseedBond />}
                {def.id === 'void' && ` ${Math.floor(voidQi(s))} qi held in the void.`}
                {def.id === 'emberheart' && ` Heat ${Math.floor(emberHeat(s))} of 100${emberHeat(s) > 90 ? ', overheating' : emberHeat(s) > 75 ? ', running hot' : emberHeat(s) >= 40 ? `, +${EMBER_CULTIVATION_PCT}% cultivation` : ''}.`}
                {def.id === 'marrow' && ` Level ${marrowLevel(s)} of 5 in ${marrowRegionName(s)}.`}
                {def.id === 'jadevine' && ` ${Math.floor(vineLeft(s) / 60)} of your ${JADEVINE_DAY_CAP_SEC / 60} minutes’ worth left today.`}
                {def.id === 'blackIron' && ` ${Math.floor(s.rootLife.ironStore)} vitality stored, at most 30% of yours.`}
                {def.id === 'witheredSpring' && ` ${Math.floor(springLeft(s) / 60)} of your ${SPRING_DAY_CAP_SEC / 60} minutes’ worth left today.`}
                {def.id === 'starfall' && <StarChoice />}
                {def.id === 'karmicThread' && ` ${threadState(s)}`}
                {def.id === 'yellowSprings' && ` ${s.rootLife.yellowStacks} of 10 stacks.`}
                {def.id === 'returningOrigin' && <OriginChoice />}
                {def.id === 'tidal' && ` ${tideNow(s).ebbing ? 'Ebbing' : 'Rising'}, turning in ${tideNow(s).turnsInMin} min.`}
              </>
            ) : (
              next
            )
          ) : (
            <>
              {next}{' '}
              <ConfirmButton
                className="small"
                disabled={!!blocker}
                title={blocker ?? undefined}
                question={`Wake the ${def.name}? ${def.id === 'chaos' ? `Cultivation pace ×${rootPaceFor(s).toFixed(2)} becomes ×${rootMultiplier(p.root, CHAOS_PACE_ROOTS).toFixed(2)}. ` : ''}${def.effect} ${def.cost} It is your one named root for this life: no other can wake until you are reborn.${def.id === 'worldseed' || def.id === 'void' ? '' : ` It sleeps if your root stops holding ${def.needs}.`}`}
                confirm="Wake it"
                onConfirm={() => game.awakenNamedRoot(def.id)}
              >
                Wake it
              </ConfirmButton>
            </>
          )}
        </div>
      ))}
    </>
  );
}

/** The named roots of Releases 6 to 8 (data/namedRoots.ts), shown from a realm before their own. */
const LATER_ROOTS: string[] = ['emberheart', 'marrow', 'jadevine', 'blackIron', 'tidal', 'steamVeil', 'deepfrost', 'mirrorLake', 'witheredSpring', 'thunderline', 'primordial', 'starfall', 'karmicThread', 'yellowSprings', 'returningOrigin'];

/** Where an awake Yin–Yang Twin Root stands: leaning, or in balance and how near a lean. */
function twinState(s: GameState): string {
  const lean = twinLean(s);
  const r = s.rootLife;
  if (lean) return r.leanUntil ? `Leaning ${lean}, letting go in ${Math.max(1, Math.ceil((r.leanUntil - s.time.worldSec) / 60))} min.` : `Leaning ${lean}.`;
  if (!r.twinSide) return 'In balance.';
  return `In balance; ${Math.floor(r.twinSec / 3600)} of ${TWIN_LEAN_SEC / 3600} hours on the ${r.twinSide} side.`;
}

/** The world an awake Worldseed Root is bound to, and the others it could be. */
function WorldseedBond() {
  const game = useGame();
  const s = game.state;
  const bound = seedWorld(s);
  const worlds = habitableWorlds(s).filter((k) => k !== bound);
  const goods = bound ? worldseedGoods(s, bound) : null;
  return (
    <>
      {bound && goods ? ` Bound to ${worldName(bound)}: ${goods.qty} ${ITEMS[goods.itemId]?.name ?? goods.itemId} every two hours.` : worlds.length ? ' Bind a world:' : ' Grow a world to Habitable to bind it.'}
      {worlds.map((k) => (
        <Fragment key={k}>
          {' '}
          <button className="small" onClick={() => game.bindWorldseed(k)}>
            {bound ? `Move to ${worldName(k)}` : worldName(k)}
          </button>
        </Fragment>
      ))}
    </>
  );
}

/** A Karmic Thread Root's threads: one kept and for how long, and one broken. */
function threadState(s: GameState): string {
  const r = s.rootLife;
  const left = r.threadUntil - s.time.worldSec;
  const kept = left > 0 ? `A thread is kept for ${Math.ceil(left / 3600)} more hours.` : 'No thread kept now.';
  return r.threadBroken ? `${kept} A thread is broken: raise your karma to tie it again.` : kept;
}

/** The constellation an awake Starfall Root shines on, and the others it could turn to. */
function StarChoice() {
  const game = useGame();
  const s = game.state;
  const r = s.rootLife;
  const now = starNow(s);
  const name = (id: string | null) => CONSTELLATIONS.find((c) => c.id === id)?.name ?? '';
  const waiting = r.star && !now ? ` Turning to the ${name(r.star)}: its stars answer in ${Math.max(1, Math.ceil((r.starAt - s.time.worldSec) / 3600))} h.` : '';
  return (
    <>
      {now ? ` Shining on the ${name(now)}.` : r.star ? waiting : ' Choose a constellation:'}
      {CONSTELLATIONS.filter((c) => c.id !== r.star).map((c) => (
        <Fragment key={c.id}>
          {' '}
          <button className="small" onClick={() => game.chooseStar(c.id)}>
            {r.star ? `Turn to the ${c.name}` : `${c.icon} ${c.name}`}
          </button>
        </Fragment>
      ))}
    </>
  );
}

/** The element an awake Returning Origin Root carries back, and the others it could. */
function OriginChoice() {
  const game = useGame();
  const s = game.state;
  const chosen = s.rootLife.originEl;
  const others = carriedElements(s).filter((el) => el !== chosen);
  return (
    <>
      {chosen && carriedElements(s).includes(chosen as never) ? ` Carrying ${ELEMENT_INFO[chosen as keyof typeof ELEMENT_INFO].name} back.` : others.length ? ' Choose an element to carry back:' : ' Nothing a former life held is missing from your root.'}
      {others.map((el) => (
        <Fragment key={el}>
          {' '}
          <button className="small" onClick={() => game.chooseOrigin(el)}>
            {chooseOriginLabel(el, !!chosen)}
          </button>
        </Fragment>
      ))}
    </>
  );
}

/** The body you have, its price, and what it gives. */
function BodySummary() {
  const physique = currentBody(useGame().state);
  return (
    <div>
      <div className={physique.rank > 1 ? '' : 'muted'}>
        {physique.icon} {physique.name} <span className="faint text-xs">· {rankDef(physique.rank).name} rank</span>
      </div>
      <div className="muted text-sm detail-2">{physique.description}</div>
      {physique.price && (
        <div className="warning-text text-sm">
          <strong>The price:</strong> {physique.price}
        </div>
      )}
      {physique.modifiers.length > 0 && <ModifierList modifiers={physique.modifiers} />}
    </div>
  );
}

/** Fortune, and karma with what heaven makes of it. */
function FortuneAndKarma() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const align = ALIGNMENT_INFO[alignmentOf(p.karma)];
  return (
    <>
      <div className="row" data-focus="stat:luck">
        <span className="tag">🍀 Fortune {p.luck}</span>
        <span className="muted text-sm detail-2">
          {luckLabel(p.luck)} · effective today {Math.round(effectiveLuck(s, game.mods()))}
          {luckOverCap(s, game.mods()) > 0 && ` (the most luck can count for; ${Math.round(luckOverCap(s, game.mods()))} more does nothing)`}
          {misfortuneBonus(p.luck) > 0 && ` · hardened by misfortune, +${misfortuneBonus(p.luck)}% cultivation`}
        </span>
      </div>
      <div className="row" data-focus="stat:karma">
        <span className="tag" style={{ color: align.color, borderColor: align.color }}>
          ☯ <Term k="karma" /> {p.karma > 0 ? '+' : ''}
          {Math.round(p.karma)}
        </span>
        <span className="muted text-sm detail-2">
          {align.name} · {disfavourWord(p.karma)}
        </span>
      </div>
    </>
  );
}

/** What moved your karma, the latest first. */
function KarmaLog() {
  const s = useGame().state;
  const p = s.player;
  return (
    <>
    {(p.karmaLog ?? []).length > 0 && (
      // What moved your karma, the latest first (systems/karma.ts): it went below zero for
      // a player with nothing to say what did it (Mui, 2026-11-20).
      <details>
        <summary className="muted text-xs">What moved your karma</summary>
        <ul className="text-xs" style={{ margin: '4px 0 0', paddingLeft: 18 }}>
          {keyed([...p.karmaLog].reverse(), (k) => `${k.at}:${k.delta}:${k.why}`).map(({ item: k, key }) => (
            <li key={key}>
              <span style={{ color: k.delta > 0 ? 'var(--jade)' : 'var(--crimson)' }}>
                {k.delta > 0 ? '+' : ''}
                {k.delta}
              </span>{' '}
              {k.why}
              <span className="faint"> · {daysAgo(s.time.worldSec - k.at)}</span>
            </li>
          ))}
        </ul>
      </details>
    )}
    </>
  );
}

/** The foundation, core and soul your breakthroughs built, and the lightning your body drank. */
function CultivationGrades() {
  const p = useGame().state.player;
  const foundation = FOUNDATION_GRADES.find((g) => g.id === p.foundationGrade);
  const core = CORE_GRADES.find((g) => g.id === p.coreGrade);
  const soul = SOUL_STRENGTHS.find((g) => g.id === p.soulStrength);
  return (
    <>
    {foundation && (
      <div>
        <span>🏛️ {foundation.name}</span>
        {foundation.cultivationPct !== 0 && <span className="muted text-sm detail-2"> · {describeModifier('cultivationPct', foundation.cultivationPct)}</span>}
      </div>
    )}
    {core && (
      <div>
        <span>🌕 {core.name}</span>
        {core.modifiers.length > 0 && <span className="muted text-sm detail-2"> · {core.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}</span>}
      </div>
    )}
    {soul && (
      <div>
        <span>👁️ {soul.name}</span>
        {soul.modifiers.length > 0 && <span className="muted text-sm detail-2"> · {soul.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}</span>}
      </div>
    )}
    {p.lightningRefinement > 0 && (
      <div>
        <span>⚡ Lightning Refinement ×{p.lightningRefinement}</span>
        <span className="muted text-sm detail-2"> · {describeModifier('maxHpPct', p.lightningRefinement * LIGHTNING_REFINEMENT_HP_PCT)}, one for each storm bolt that has refined you this life</span>
      </div>
    )}
    </>
  );
}

/** A choice kept on this device as a convenience: private windows refuse storage, and it is simply not remembered. */
function useDeviceChoice<T>(key: string, read: (v: string | null) => T, write: (v: T) => string): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      return read(localStorage.getItem(key));
    } catch {
      return read(null);
    }
  });
  const set = (v: T) => {
    setValue(v);
    try {
      localStorage.setItem(key, write(v));
    } catch {
      // Private windows refuse storage; the choice just is not remembered.
    }
  };
  return [value, set];
}

/** The title you are known by: the earned ones, grouped by rarity or by what they give. */
function TitlePanel() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const titles = earnedTitles(s);
  const worn = wornTitle(s);
  // The title list grouped by rarity or by what they give, remembered on this device as a convenience.
  const [titleSort, setTitleSort] = useDeviceChoice<'rarity' | 'effect'>(TITLE_SORT_KEY, (v) => (v === 'effect' ? 'effect' : 'rarity'), (v) => v);
  // Grouped by effect, only the strongest of each (strongestTitles), remembered on this device too.
  const [strongest, setStrongest] = useDeviceChoice<boolean>(TITLE_SORT_KEY + ':strongest', (v) => v === '1', (v) => (v ? '1' : '0'));
  const listed = titleSort === 'effect' && strongest ? strongestTitles(titles, titleEffect, worn ? (p.title ?? null) : null) : titles;
  return (
    <section className="panel col">
      <div className="spread wrap">
        <h2 className="h3">Title</h2>
        <span className="faint text-sm">
          {titles.length} of {TITLES.length} earned
        </span>
      </div>
      {titles.length > 1 && (
        <div className="segmented row" role="group" aria-label="Group titles by">
          {(['rarity', 'effect'] as const).map((k) => (
            <button key={k} type="button" className={`small ${titleSort === k ? 'active' : ''}`} aria-pressed={titleSort === k} onClick={() => setTitleSort(k)}>
              By {k}
            </button>
          ))}
          {titleSort === 'effect' && (
            <label className="row text-xs" style={{ gap: 4, marginLeft: 8 }}>
              <input type="checkbox" checked={strongest} onChange={(e) => setStrongest(e.target.checked)} /> Strongest only
            </label>
          )}
        </div>
      )}
      {titles.length ? (
        <label className="row wrap">
          <span className="muted">Known as</span>
          <select aria-label="Your title" style={{ maxWidth: '100%' }} value={worn ? (p.title ?? '') : ''} onChange={(e) => game.setTitle(e.target.value || null)}>
            <option value="">No title</option>
            {groupTitles(listed, titleSort, titleEffect).map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    the {titleName(t.id, p.gender)}
                    {t.achievement.name.toLowerCase() === titleName(t.id, p.gender).toLowerCase() ? '' : ` (${t.achievement.name})`}
                    {titleBonus(t.id) ? `: ${sayTitle(titleBonus(t.id)!)}` : ''}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      ) : (
        <span className="muted text-sm">No title yet. Titles are earned by deeds worth being known by; the Achievements page shows which.</span>
      )}
      {worn && (
        <span className="text-sm">
          Worn: <TitleTag state={s} />
          {p.title && titleBonus(p.title) && <span className="muted"> · {sayTitle(titleBonus(p.title)!)}</span>}
        </span>
      )}
      <span className="faint text-xs detail-2">
        Worn under your name, in a fight and on the Martial Stage, and some of the people you walk past will know you by it. Its colour is its rarity: the hardest
        deeds earn gold. The one you wear gives a bonus that fits its deed, larger the rarer it is.
      </span>
    </section>
  );
}

/** The Strength tab: your power, your attributes, what turns blows aside, standing answers and gear sets. */
function StrengthTab() {
  return (
    <div className="two-col">
      <div className="col stack-4">
        <PowerPanel />
        <CombatAttributes />
      </div>
      <div className="col stack-4">
        <ResistancePanel />
        <StandingAnswers />
        {/* Sets here too: the title is one of the things a set keeps (flawzz, Haru). */}
        <GearSets />
      </div>
    </div>
  );
}

/** One combat stat worked out in the order the game does it, ending on the number shown above it. */
function StatWorking({ stat }: { stat: StatKey }) {
  const game = useGame();
  const mods = game.mods();
  const stats = playerStats(game.state, mods);
  const steps = statSteps(game.state, mods, stat, (k) => layersOf(mods, k as ModifierKey));
  const rows: SumRow[] = steps.map((st) => ({
    label: st.op === 'mul' ? `× ${st.label}` : st.op === 'add' ? `+ ${st.label}` : st.label,
    text: st.op === 'start' ? fmt(st.amount) : st.op === 'mul' ? `×${+st.amount.toFixed(3)}` : st.op === 'add' ? `+${fmt(st.amount)}` : '',
    after: st.op === 'start' ? undefined : fmt(st.after),
    sub: st.sub,
  }));
  return <SumRows title={STAT_LABELS[stat]} rows={rows} total={{ label: STAT_LABELS[stat], text: fmt(statValue(stats, stat)) }} />;
}

/** Offence, defence and recovery, as a fight uses them. */
function CombatAttributes() {
  const game = useGame();
  const stats = playerStats(game.state, game.mods());
  const rawCrit = BASE_CRIT_CHANCE + game.mods().critChancePct;
  return (
    <section className="panel col detail-2">
      <h2 className="h3">Combat Attributes</h2>
      {/* In three groups, as a fight uses them (review topic 30): what you deal, what you
          turn aside, and what comes back to you. */}
      <h2 className="section-title">Offence</h2>
      <div className="kv">
        <span>Attack</span>
        <span>{fmt(stats.attack)}</span>
        {/* Body Might (the Body Road, from Bone Forging): already counted in Attack, once. */}
        {stats.might ? (
          <>
            <span>Body Might</span>
            <span>
              {fmt(stats.might)} <span className="faint text-xs">of that Attack, from your Physique and vitality</span>
            </span>
          </>
        ) : null}
        <span>Accuracy</span>
        <span>{fmt(stats.accuracy)}</span>
        <span>Attack interval</span>
        <span>{stats.attackIntervalSec.toFixed(2)}s, lower is faster</span>
        <span>Crit chance</span>
        <span>
          {stats.critChance.toFixed(1)}%
          {rawCrit > CRIT_KNEE && <span className="faint text-xs"> from {rawCrit.toFixed(1)}%: past {CRIT_KNEE}% each point counts half</span>}
        </span>
        {/* Crit chance stops at 100%; the rest goes here (stats.ts, critMultOf). */}
        <span>Crit damage</span>
        <span>×{critMultOf(stats).toFixed(2)}</span>
      </div>
      <StatSum>
        <StatWorking stat="attack" />
        <StatWorking stat="accuracy" />
      </StatSum>
      <h2 className="section-title">Defence</h2>
      <div className="kv">
        <span>Max vitality</span>
        <span>{fmtInt(stats.maxHp)}</span>
        <span>Evasion</span>
        <span>{fmt(stats.evasion)}</span>
        <span>Physical defence</span>
        <span>{fmt(stats.defense.physical)} · {turnsText(stats.defense.physical, game.state.player.realm)}</span>
        <span>Qi shield (qi defence)</span>
        <span>{fmt(stats.defense.qi)} · {turnsText(stats.defense.qi, game.state.player.realm)}</span>
        <span>Soul defence</span>
        <span>{fmt(stats.defense.soul)} · {turnsText(stats.defense.soul, game.state.player.realm)}</span>
      </div>
      <div className="faint text-xs">
        Each defence turns blows of its own kind and no other: physical against the body and the blade, the qi shield against arts of qi, soul defence against strikes at the soul. The more you have for your realm, the more of a blow it turns, up to three quarters.
      </div>
      <StatSum>
        <StatWorking stat="maxHp" />
        <StatWorking stat="evasion" />
        <StatWorking stat="physicalDefense" />
        <StatWorking stat="qiDefense" />
        <StatWorking stat="soulDefense" />
      </StatSum>
      <h2 className="section-title">Recovery</h2>
      <div className="kv">
        <span>Max qi</span>
        <span>{fmtInt(stats.maxQi)}</span>
        <span>Qi regained</span>
        <span>{stats.qiRegen < 1000 ? stats.qiRegen.toFixed(1) : fmt(stats.qiRegen)} a second</span>
        <span>Vitality regained</span>
        <span>{stats.hpRegen > 0 ? `${stats.hpRegen < 1000 ? stats.hpRegen.toFixed(1) : fmt(stats.hpRegen)} a second` : 'none'}</span>
        <span>Lifesteal</span>
        <span>{stats.lifesteal > 0 ? `${stats.lifesteal.toFixed(1)}% of damage dealt` : 'none'}</span>
      </div>
      <StatSum>
        <StatWorking stat="maxQi" />
      </StatSum>
    </section>
  );
}

/** The Bonuses tab: every bonus you have, each opening on where it comes from. */
function BonusesTab() {
  const game = useGame();
  const s = game.state;
  const mods = game.mods();
  const [focus, setFocus] = useState<ModifierKey | null>(null);
  // Quick search's stats open their own row (`stat:<modifier key>`).
  useFocusRequest((key) => {
    if (key.startsWith('stat:')) setFocus(key.slice(5) as ModifierKey);
  });
  const activeMods = (Object.keys(mods) as ModifierKey[]).filter((k) => mods[k] !== 0);
  return (
    <div className="col stack-4">
      <section className="panel col">
        <h2 className="h3">All Bonuses</h2>
        <div className="faint text-xs">Click a bonus to see where it comes from.</div>
        {activeMods.length === 0 && <div className="faint">None yet.</div>}
        {activeMods.map((k) => (
          <div key={k} data-focus={`stat:${k}`}>
            <button className="bonus-row" onClick={() => setFocus(focus === k ? null : k)}>
              <span className={mods[k] < 0 ? 'danger-text' : ''}>{describeModifier(k, mods[k])}</span>
            </button>
            {/* Shown at every level of detail: it only appears when asked for. It was full-detail
                only, so on the default level a click showed nothing at all. */}
            {focus === k && (
              <div className="kv" style={{ margin: '4px 10px 8px' }}>
                {/* What each really adds beside what it says (modifiers.ts, breakdown): a layer
                    multiplies, and a bonus on a big pile adds less than its number. */}
                <TreasureShare k={k} rows={breakdown(s, k)} />
                {breakdown(s, k).map((b) => (
                  <Fragment key={b.source}>
                    <span>
                      {b.source}
                      {b.layer && <span className="faint"> · {LAYER_NAMES[b.layer].toLowerCase()}, multiplies</span>}
                    </span>
                    <span>
                      {describeModifier(k, b.value).split(' ')[0]}
                      {b.effect !== undefined && Math.abs(b.effect - b.value) >= 0.5 && (
                        <span className="faint"> (really {describeModifier(k, b.effect).split(' ')[0]})</span>
                      )}
                    </span>
                  </Fragment>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

/** The Records tab: where your stones went, and the counts every life has kept. */
function RecordsTab() {
  const s = useGame().state;
  return (
    <div className="col stack-4">
      <StoneLedger />
      <section className="panel col">
        <div className="spread wrap">
          <h2 className="h3">Records</h2>
          <span className="faint text-xs">Across every life, except where it says this life</span>
        </div>
        <div className="kv">
          <span>Time in the world</span>
          <span>{duration(s.playSec)}</span>
          <span>Qi cultivated</span>
          <span>{fmt(s.stats.qiCultivated ?? 0)}</span>
          <span>Breakthroughs</span>
          <span>
            {fmtInt(s.stats.breakthroughs ?? 0)} / {fmtInt(s.stats.breakthroughAttempts ?? 0)} attempts
          </span>
          <span>Qi cycles</span>
          <span>{fmtInt(s.stats.cycles ?? 0)}</span>
          <span>Resonances</span>
          <span>{fmtInt(s.stats.resonances ?? 0)}</span>
          <span>Qi deviations (this life)</span>
          <span>{fmtInt(s.player.deviations)}</span>
          <span>Tribulations survived</span>
          <span>
            {fmtInt(s.stats.tribulationsSurvived ?? 0)} / {fmtInt((s.stats.tribulationsSurvived ?? 0) + (s.stats.tribulationsFailed ?? 0))}
          </span>
          <span>Enemies slain</span>
          <span>{fmtInt(s.stats.kills ?? 0)}</span>
          <span>Defeats</span>
          <span>{fmtInt(s.stats.defeats ?? 0)}</span>
          <span>Damage dealt (every life)</span>
          <span>{fmt(s.stats.damageDealt ?? 0)}</span>
          <span>Damage taken</span>
          <span>{fmt(s.stats.damageTaken ?? 0)}</span>
        </div>
      </section>
    </div>
  );
}

/** Your combat power, and what it is made of (engine/systems/power.ts). */
function PowerPanel() {
  const game = useGame();
  const d = playerDuelStats(game);
  const p = duelPower(d);
  return (
    <section className="panel col">
      <h2 className="h3">Combat Power</h2>
      <div className="spread">
        <strong className="gold text-xl">⚔ {fmt(p.power)}</strong>
        <span className="muted text-sm">the number rivals and beasts are held against</span>
      </div>
      <div className="kv">
        <span>Basic attacks, damage a second (estimate)</span>
        <span>{fmt(p.offence)}</span>
        <span>Toughness</span>
        <span>{fmt(p.toughness)}</span>
        <span>Speed of hand and foot</span>
        <span>×{p.agility.toFixed(2)}</span>
      </div>
      <span className="faint text-xs">
        The square root of what you deal times what it takes to put you down, adjusted for accuracy and evasion. Double your attack or
        your vitality and it rises by about two fifths; double both and it doubles. The damage is your basic attacks against a foe of
        your own realm, without arts, so a real fight against a given beast can go higher or lower.
      </span>
    </section>
  );
}

/** What your body has stopped answering, and what it costs to reset that. */
function ResistancePanel() {
  const game = useGame();
  const s = game.state;
  const resisted = resistedPills(s);
  const blocked = purgeBlocker(s);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <section className="panel col">
      <h2 className="h3">Pill Resistance</h2>
      <span className="muted text-sm">
        A body that has seen the same medicine a hundred times stops answering it. Leave a pill alone
        and the resistance fades on its own.
      </span>

      {resisted.length === 0 ? (
        <span className="muted">Your body answers everything you own.</span>
      ) : (
        <div className="kv detail-3">
          {resisted.map((r) => (
            <Fragment key={r.itemId}>
              <span>{r.name}</span>
              <span className={r.resistance > 60 ? 'danger-text' : r.resistance > 30 ? 'warning-text' : ''}>
                {Math.round(potency(r.resistance) * 100)}% effect · {r.label}
              </span>
            </Fragment>
          ))}
        </div>
      )}

      {message && <span className="muted text-sm">{message}</span>}

      <h2 className="section-title">Marrow purge</h2>
      <span className="muted text-sm">
        Drives the residue out and clears every resistance at once. It also strips {PURGE_CULTIVATION_LOSS_PCT}% of
        the qi in your current stage and {PURGE_PURITY_COST} purity, so it is not a chore you do weekly.
        Purged {s.resistance.purges} times.
      </span>
      {blocked ? (
        <span className="muted text-sm">{blocked}</span>
      ) : (
        <ConfirmButton
          className="danger"
          question={`Purge? It costs ${fmtInt(purgeCost(s.player.realm))} spirit stones, ${PURGE_CULTIVATION_LOSS_PCT}% of your current stage's qi, and ${PURGE_PURITY_COST} purity.`}
          confirm="Purge"
          onConfirm={() => setMessage(game.purgeResistance())}
        >
          Purge the residue ({fmtInt(purgeCost(s.player.realm))} stones)
        </ConfirmButton>
      )}
    </section>
  );
}

/** When this page first loaded: "this session" counts from here. */
const SESSION_START = Date.now();

/**
 * The cultivator's sheet: age and lifespan, Dao Heart, toxicity, and the time records. It was on the
 * Cultivation page and the Almanac; it is the cultivator's, so it lives here (the owner's call).
 */
/**
 * The cultivator's story in the player's own words (a player asked for a biography to write and
 * keep). Kept as it is typed and saved after a pause or when you leave the box, so a half-written
 * line is never lost to the game's next tick; the box is plain text, shown back as written.
 */
const BIO_PAUSE_MS = 1200;

function BioPanel() {
  const game = useGame();
  const saved = game.state.player.bio;
  const [draft, setDraft] = useState(saved);
  // Saved after a short pause in typing as well as on leaving the box (review topic 30), so a line
  // is not lost to closing the tab mid-thought.
  useEffect(() => {
    if (draft.trimEnd() === saved) return;
    const t = setTimeout(() => game.setBio(draft), BIO_PAUSE_MS);
    return () => clearTimeout(t);
  }, [draft, saved, game]);
  return (
    <section className="panel col">
      <RenameRow />
      <StatusPicker />
      <label className="col stack-2">
        <h2 className="h3">Your story</h2>
        <span className="faint text-xs">Who your cultivator is, where they came from, what they climb for. Only you write it.</span>
        <textarea
          className="bio"
          rows={6}
          maxLength={BIO_MAX}
          value={draft}
          placeholder={`${game.state.player.name || 'Your cultivator'} was born in…`}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => game.setBio(draft)}
        />
      </label>
      <span className="faint text-xs" aria-live="polite">
        {draft.length} / {BIO_MAX}
        {draft.trimEnd() !== saved ? ' · saving…' : saved ? ' · saved' : ''}
      </span>
    </section>
  );
}

function CultivatorPanel() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const mods = game.mods();
  const limit = toxicityThreshold(mods);
  const efficacy = pillEfficacy(p.toxicity, mods);
  return (
    <section className="panel col">
      <h2 className="h3">Cultivator</h2>
      <div className="kv">
        <span><Term k="daoHeart" /></span>
        <span>{Math.round(p.daoHeart)}</span>
        <span>Pill toxicity</span>
        <span>
          <ToxicityTag value={Math.round(p.toxicity * 10) / 10} limit={limit} prefix="" />
          {efficacy < 0.995 ? `, pills at ${Math.round(efficacy * 100)}%` : ''}
        </span>
      </div>
      <LifespanPanel />
      {p.toxicity >= 1 && (
        <div className="faint text-xs">
          Toxicity falls by about {Math.round(toxicityDecayPerSec(mods) * 3600)} an hour on its own. Every pill adds to it, the ones auto-heal takes in a fight
          too; over the limit, pills work less well, and auto-heal holds off until it falls.
        </div>
      )}
      <details className="detail-2">
        <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
          Time records
        </summary>
        <div className="kv" style={{ marginTop: 6 }}>
          <span>This session</span>
          <span>{duration((Date.now() - SESSION_START) / 1000)}</span>
          <span>Time played (online)</span>
          <span>{duration(s.time.onlineSec)}</span>
          <span>Time away (offline)</span>
          <span>{duration(s.time.offlineSec)}</span>
          {REALMS.filter((r) => s.time.realmSec[r.index] !== undefined).map((r) => (
            <Fragment key={r.id}>
              <span>In {r.name}</span>
              <span>{duration(s.time.realmSec[r.index])}</span>
            </Fragment>
          ))}
        </div>
      </details>
    </section>
  );
}

/**
 * Your lifespan, and burning it (data/lifespan.ts): doubled with every realm, a year a real day,
 * so years spent here are real days of this life.
 */
function LifespanPanel() {
  const game = useGame();
  const s = game.state;
  const mods = game.mods();
  const left = yearsLeft(s, mods);
  const lifespan = effectiveLifespan(s, mods);
  const life = lifeStatus(s, mods);
  if (ageless(s)) {
    return (
      <div className="col stack-1">
        <span className="jade text-sm">Your years have stopped counting. You will not die of age, however long you stand here.</span>
      </div>
    );
  }
  return (
    <div className="col stack-1">
      <Bar tall value={Math.max(0, s.player.ageYears)} max={lifespan} label={`Age ${Math.floor(s.player.ageYears)} of ${fmtBar(Math.floor(lifespan))} · ${fmtBar(Math.max(0, Math.floor(left)))} years left`} />
      <LifeLine life={life} />
      <span className="faint text-xs detail-2">You age a year for every real day. Each realm you reach doubles your lifespan; longevity pills, physiques and treasures add to it.</span>
      <details>
        <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
          Burn lifespan
        </summary>
        <div className="col stack-1" style={{ marginTop: 6 }}>
          <span className="faint text-xs">
            Years of this life spent for a burst of power. They are gone for good, even after a breakthrough. Each burn raises the price of the
            next, and each major realm halves that rise. Burning again refreshes the burst; it does not stack.
          </span>
          {(s.player.lifeBurned ?? 0) > 0 && (
            <span className="warning-text text-xs">
              {pct(s.player.lifeBurned ?? 0, 1)} of this life is burned. Every burn now costs {pct(burnDearer(burnPriceShare(s)) - 1)} more than its first price.
            </span>
          )}
          {LIFE_BURNS.map((b) => {
            const blocked = burnBlocker(s, mods, b.id);
            const pv = burnPreview(s, mods, b.id)!;
            const years = pv.years;
            const gives = b.buff.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ');
            // Already burning: a second burn only starts its clock again (it does not stack), so say
            // how long is left and say so in the question.
            const running = s.buffs.find((x) => x.id === `lifeBurn_${b.id}`);
            const again = running ? ` ${b.buff.name} still has ${duration(running.remainingSec)} left: burning now starts it again from ${duration(b.buff.durationSec)}; it does not stack.` : '';
            return (
              <div key={b.id} className="spread wrap">
                <span className="col" style={{ gap: 2, flex: '1 1 220px' }}>
                  <span>
                    {b.name} <span className="warning-text text-xs">· {fmtBar(years)} years, leaving {fmtBar(Math.max(0, Math.floor(pv.leftAfter)))}</span>
                  </span>
                  {running && <span className="jade text-xs">🔥 Burning: {duration(running.remainingSec)} left</span>}
                  {/* The Foundations audit, 8 Dec 2026: the years in this life's terms, at every detail level. */}
                  <BurnStakesLine years={years} />
                  <span className="faint text-xs">{b.description}</span>
                  <ModifierList modifiers={b.buff.modifiers} />
                </span>
                <ConfirmButton
                  className="small"
                  disabled={!!blocked}
                  title={blocked ?? undefined}
                  question={<>{`Burn ${fmtBar(years)} years of your life for ${b.buff.name}: ${gives}, for ${duration(pv.durationSec)}? You have ${fmtBar(Math.floor(pv.leftNow))} years left and will have ${fmtBar(Math.floor(pv.leftAfter))}. ${pct(pv.burnedAfter, 1)} of this life will be burned, and the same burn will next cost ${fmtBar(pv.yearsNext)} years.${again}`}<br /><BurnStakesLine years={years} /></>}
                  confirm="Burn them"
                  onConfirm={() => game.burnLife(b.id)}
                >
                  Burn {fmtBar(years)} years
                </ConfirmButton>
              </div>
            );
          })}
          <EssenceRow />
          {hourglassHeld(s) && <HourglassRow left={left} />}
        </div>
      </details>
    </div>
  );
}

/** Draw life essence: years pressed into Life Essence, the ingredient of the life-price pills (data/lifePills.ts). */
function EssenceRow() {
  const game = useGame();
  const s = game.state;
  const mods = game.mods();
  const years = yearsPrice(s, ESSENCE_DRAW.years);
  const blocked = yearsBlocker(s, mods, years);
  const leftNow = Math.floor(yearsLeft(s, mods));
  const held = itemCount(s, ESSENCE_ITEM);
  return (
    <div className="spread wrap">
      <span className="col" style={{ gap: 2, flex: '1 1 220px' }}>
        <span>
          {ESSENCE_DRAW.name} <span className="warning-text text-xs">· {fmtBar(years)} years, leaving {fmtBar(Math.max(0, leftNow - years))}</span>
        </span>
        <span className="faint text-xs">
          {ESSENCE_PER_DRAW} Life Essence, which keeps. Alchemy brews heaven-defying pills of it from level 40. You hold {fmtInt(held)}.
        </span>
        {/* The Foundations audit, 8 Dec 2026: the years in this life's terms, at every detail level. */}
        <BurnStakesLine years={years} />
      </span>
      <ConfirmButton
        className="small"
        disabled={!!blocked}
        title={blocked ?? undefined}
        question={<>{`Draw ${fmtBar(years)} years of your life into ${ESSENCE_PER_DRAW} Life Essence? You have ${fmtBar(leftNow)} years left and will have ${fmtBar(Math.max(0, leftNow - years))}. Like a burn, it makes every later burn dearer.`}<br /><BurnStakesLine years={years} /></>}
        confirm="Draw them"
        onConfirm={() => game.drawEssence()}
      >
        Draw {fmtBar(years)} years
      </ConfirmButton>
    </div>
  );
}

/** The Hourglass of Borrowed Years: what a turn costs and gives is said before you turn it. */
function HourglassRow({ left }: { left: number }) {
  const game = useGame();
  const s = game.state;
  const pv = hourglassPreview(s);
  const blocked = hourglassBlocker(s, game.mods());
  const running = s.buffs.find((x) => x.id === 'hourglassBorrowed');
  return (
    <div className="spread wrap">
      <span className="col" style={{ gap: 2, flex: '1 1 220px' }}>
        <span>
          Hourglass of Borrowed Years <span className="warning-text text-xs">· {pv.years} years</span>
        </span>
        {running && <span className="jade text-xs">⏳ Running: {duration(running.remainingSec)} left</span>}
        {/* The Foundations audit, 8 Dec 2026: the years in this life's terms, at every detail level. */}
        <BurnStakesLine years={pv.years} />
        <span className="faint text-xs">
          Turned {s.treasures.hourglassLevel} of {HOURGLASS_MAX_LEVEL} times. This turn: +{pv.pct}% cultivation for {duration(pv.durationSec)}
          {pv.level < HOURGLASS_MAX_LEVEL ? ', and it grows stronger' : ' (as strong as it gets)'}. By hand only, and never your last years.
        </span>
        {blocked && <span className="warning-text text-xs">{blocked}</span>}
      </span>
      <ConfirmButton
        className="small"
        disabled={!!blocked}
        title={blocked ?? undefined}
        question={<>{`Give ${pv.years} years of your life for +${pv.pct}% cultivation for ${duration(pv.durationSec)}? You will have about ${Math.floor(left - pv.years)} years before your lifespan runs out.${running ? ' It is running now: turning it again starts it over; it does not stack.' : ''}`}<br /><BurnStakesLine years={pv.years} /></>}
        confirm="Turn it"
        onConfirm={() => game.turnHourglass()}
      >
        Turn it for {pv.years} years
      </ConfirmButton>
    </div>
  );
}

/** A status from a fixed list, shown on the profile; never free text. */
function StatusPicker() {
  const game = useGame();
  const current = game.state.player.profileStatus;
  return (
    <label className="col stack-2">
      <h2 className="h3">Your status</h2>
      <span className="faint text-xs">One line about what you are doing, from a fixed list. It will show on your profile card.</span>
      <select value={current === null ? '' : String(current)} onChange={(e) => game.setProfileStatus(e.target.value === '' ? null : Number(e.target.value))}>
        <option value="">None</option>
        {PROFILE_STATUSES.map((line, i) => (
          <option key={line} value={i}>
            {line}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Choose a new name for this cultivator. */
function RenameRow() {
  const game = useGame();
  const current = game.state.player.name;
  const [name, setName] = useState(current);
  return (
    <div className="col stack-2">
      <h2 className="h3">Your name</h2>
      <div className="row wrap">
        <input aria-label="Your cultivator's name" maxLength={CHARACTER_NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="small" disabled={!name.trim() || name.trim() === current} onClick={() => game.renameCharacter(name)}>
          Rename
        </button>
      </div>
    </div>
  );
}

/** Where this life stands against its years, in words (legacy.ts, lifeStatus). */
function lifeLineText(life: LifeStatus): string {
  const y = (n: number) => `${fmtBar(Math.floor(n))} ${Math.floor(n) === 1 ? 'year' : 'years'}`;
  switch (life.stage) {
    case 'ageless':
      return 'Ageless: your years no longer count.';
    case 'healthy':
      return `In good years: ${y(life.untilExhausted)} before your lifespan runs out.`;
    case 'late':
      return `Late in life: ${y(life.untilExhausted)} before your lifespan runs out, then cultivation slows by half.`;
    case 'exhausted':
      return `Lifespan exhausted: cultivation at half. This life ends at age ${fmtBar(Math.floor(life.deathAge))}, in ${y(life.untilDeath)}. Break through or find years.`;
  }
}

function LifeLine({ life }: { life: LifeStatus }) {
  const cls = life.stage === 'exhausted' ? 'danger-text' : life.stage === 'late' ? 'warning-text' : 'muted';
  return <span className={`${cls} text-sm`}>{lifeLineText(life)}</span>;
}

/**
 * Who you are and how you are, at a glance (review topic 30): realm, path, manual and body, your
 * vitality, qi and years, and everything weighing on you now with what it does, so a change in your
 * strength or cultivation has its reason in one place.
 */
function GlancePanel() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const mods = game.mods();
  const stats = playerStats(s, mods);
  const life = lifeStatus(s, mods);
  const physique = currentBody(s);
  const limit = toxicityThreshold(mods);
  const efficacy = pillEfficacy(p.toxicity, mods);
  const hurts = s.buffs.filter((b) => b.kind === 'injury' || b.kind === 'state');
  const helps = s.buffs.filter((b) => b.kind !== 'injury' && b.kind !== 'state');
  const quiet = hurts.length === 0 && helps.length === 0 && efficacy >= 0.995;
  return (
    <section className="panel col mb-4" aria-label="At a glance">
      <div className="two-col">
        <div className="kv glance-kv">
          <span>Realm</span>
          <span>{realmStageName(p.realm, p.stage)}</span>
          {/* How the world treats you (roadmap stage 46): its form of address, and what it means. */}
          <span>Called</span>
          <span title={standing(s).line}>
            “{standing(s).address}” <span className="faint text-xs">· {standing(s).line}</span>
          </span>
          <span>Path</span>
          <span>{PATHS[p.activePath]?.name ?? '·'}</span>
          <span>Manual</span>
          <span>{MANUALS[p.manual]?.name ?? '·'}</span>
          <span>Body</span>
          <span>
            {physique.icon} {physique.name}
          </span>
          <span>Vitality</span>
          <span>{fmtInt(stats.maxHp)}</span>
          <span>Qi</span>
          <span>{fmtInt(stats.maxQi)}</span>
          <span>Age</span>
          <span>{life.stage === 'ageless' ? 'Ageless' : `${Math.floor(life.age)} of ${fmtBar(Math.floor(life.lifespan))}`}</span>
        </div>
        <div className="col stack-1">
          <strong className="text-sm">Your condition now</strong>
          <LifeLine life={life} />
          {efficacy < 0.995 && (
            <span className="warning-text text-sm">
              Pill toxicity {p.toxicity.toFixed(1)} is over your limit of {limit}: pills work at {Math.round(efficacy * 100)}% until it falls.
            </span>
          )}
          {hurts.map((b) => (
            <div key={b.id} className="col" style={{ gap: 2 }}>
              <span className="spread">
                <span className="danger-text text-sm">{b.name}</span>
                <span className="faint text-xs">{b.kind === 'state' ? (b.id === 'heartDemon' ? 'until cleansed' : 'until settled') : duration(b.remainingSec)}</span>
              </span>
              <ModifierList modifiers={b.modifiers} />
              <WoundLine id={b.id} />
            </div>
          ))}
          <DoctorButton />
          {helps.length > 0 && (
            <details>
              <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
                {helps.length} {helps.length === 1 ? 'effect' : 'effects'} helping you
              </summary>
              <div className="col stack-1" style={{ marginTop: 4 }}>
                {helps.map((b) => (
                  <div key={b.id} className="col" style={{ gap: 2 }}>
                    <span className="spread">
                      <span className="text-sm">{b.name}</span>
                      <span className="faint text-xs">{duration(b.remainingSec)}</span>
                    </span>
                    <ModifierList modifiers={b.modifiers} />
                  </div>
                ))}
              </div>
            </details>
          )}
          {quiet && <span className="faint text-xs">No injuries, no toxicity over the limit, and no pills or arts working on you.</span>}
        </div>
      </div>
    </section>
  );
}

/** How long ago, in the world's days: today, yesterday, 12 days ago. */
function daysAgo(sec: number): string {
  const d = Math.floor(Math.max(0, sec) / DAY_REAL_SEC);
  return d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
}

/**
 * How much of a bonus your attuned treasures give, beside everything else (players, 2026-11-21), so
 * a build leaning on treasures can see it, and see the potency cap at work.
 */
function TreasureShare({ k, rows }: { k: string; rows: { source: string; value: number; layer?: BonusLayer }[] }) {
  const s = useGame().state;
  const names = new Set(attunedTreasures(s).map((t) => treasureDef(t).name));
  // What losing the treasures would cost the final stat, layers multiplying as modifiers.ts does it,
  // not a share of the raw inputs (+100% then a separate +50% layer is +200%, so a +50% treasure layer adds +100%).
  const { from, total } = contributionOf(rows, k as never, (src) => names.has(src));
  if (!from || !total) return null;
  return (
    <>
      <span className="muted">From your treasures</span>
      <span className="muted">
        adds {describeModifier(k as never, from).split(' ')[0]} to the final {describeModifier(k as never, total).split(' ')[0]}
      </span>
    </>
  );
}

/** Standing answers you have set (roadmap stage 52), each undone in one press. Nothing when none. */
function StandingAnswers() {
  const game = useGame();
  const list = Object.entries(game.state.standing);
  if (list.length === 0) return null;
  return (
    <section className="panel col stack-1">
      <h2 className="h3">Standing answers</h2>
      <span className="faint text-xs">Prompts answered for you when they come again. Undo one and it asks you again.</span>
      {list.map(([key, answer]) => (
        <span key={key} className="spread wrap text-sm">
          <span>{standingLabel(key, answer)}</span>
          <button className="small" onClick={() => game.setStanding(key, null)}>
            Ask me again
          </button>
        </span>
      ))}
    </section>
  );
}

/**
 * A fight's wound (roadmap stage 61, Release 2): what it slows, that it heals with time (faster at
 * rest), and the pills that end it now. Heaven's Wound and the others say only how long.
 */
function WoundLine({ id }: { id: string }) {
  const w = WOUNDS[id as WoundId];
  if (!w) return null;
  const pills = w.pills.map((p) => ITEMS[p]?.name ?? p).join(' or ');
  return (
    <span className="faint text-xs">
      {w.slows}. Heals with time, twice as fast at rest. Ended now by a {pills}, or a town doctor.
    </span>
  );
}

/** A town doctor sees to every fight wound at once, for a fee. */
function DoctorButton() {
  const game = useGame();
  const s = game.state;
  const ws = wounds(s);
  if (!ws.length) return null;
  const fee = doctorFee(s.player.realm);
  return (
    <span className="row wrap text-sm" style={{ gap: 8, alignItems: 'center' }}>
      <button type="button" className="small" disabled={s.spiritStones < fee} onClick={() => game.seeDoctor()}>
        🩺 See a town doctor
      </button>
      <span className="faint text-xs">{fmtInt(fee)} spirit stones, every fight wound healed</span>
    </span>
  );
}

/**
 * What a defence turns of a blow at your realm, as a fight weighs it (systems/combat.ts). At the cap,
 * it says that more does nothing until your realm rises: the max-built save sat at the cap in body and
 * qi, and every point of defence it went on adding was spent for nothing (the progression rework).
 */
function turnsText(defense: number, realm: number): string {
  const turned = damageReduction(defense, realm, true);
  return turned >= DEFENCE_CAP - 1e-9 ? `turns ${Math.round(DEFENCE_CAP * 100)}%, the most it can: more does nothing at this realm` : `turns ${Math.round(turned * 100)}% of a blow`;
}

const DEFENCE_CAP = 0.75;

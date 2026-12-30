import { pathDaos } from '../../engine/systems/combat';
import { DAOS } from '../../data/daos';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { fmt } from '../format';
import { MANUALS, STARTER_MANUALS } from '../../data/manuals';
import { PATHS } from '../../data/combat';
import { MARTIAL_PATHS, type MartialPathId, type RootGrade } from '../../data/types';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { ELEMENT_INFO, ROOT_GRADES, rootOddsText } from '../../data/roots';
import { HEAVEN_RANK, RANKED_BY_ID, rankDef } from '../../data/physiqueRanks';
import { SECRET_BODY_BY_ID } from '../../data/secretBodies';
import { earnedSecretBodies } from '../../engine/systems/secretBodies';
import { newSeed } from '../../engine/rng';
import { heavenElements, heavenRootValid, ROOT_REROLLS, rollBirthRoot, rollPhysique, rootMultiplier, type HeavenRoot } from '../../engine/systems/character';
import { HEAVEN_ROOT_CHANCE } from '../../data/legacy';
import { manualCompatibility } from '../../engine/systems/cultivation';
import { birthPerks, type BirthPerks } from '../../engine/systems/legacy';
import { luckLabel, misfortuneBonus, rollInnateLuck } from '../../engine/systems/luck';
import { PerkShop } from './LegacyPage';
import { BrandRoundel } from '../art/Art';
import { headerArt } from '../art/gameArt';
import { Portrait } from '../art/Portrait';
import { GENDER_INFO, type Gender } from '../../data/pronouns';
import { RACES, raceExtras, type RaceDef, type RaceId } from '../../data/races';
import { raceChoices, racesHidden } from '../../engine/systems/races';
import { Bar, ElementTag, GradeTag, ModifierList } from '../components';
import { RootGifts } from '../RootGifts';
import { fateSummary, wandererWords } from '../fate';
import { useGame } from '../useGame';
import { session } from '../../platform/session';
import { foldForNewcomer } from '../../platform/settings';
import { clearBirthRoll, loadBirthRoll, saveBirthRoll, type BirthRoll } from '../birthRoll';
import { DetailChoice } from '../Guidance';
import { StoryScene } from '../StoryWindow';
import { STORY_BEAT_BY_ID } from '../../data/story';
import { sceneArt, storyArt } from '../art/gameArt';
import { useSettings } from '../../platform/settings';
import { DETAIL_BY_LEVEL } from '../../data/detail';
import { introSeen, PROLOGUE_INTRO } from '../../engine/systems/tutorial';
import './creation.css';
import { DEED_WORDS, NATURE_BY_ID, TRAITS_EACH, YOUR_NATURES, naturesClash } from '../../data/natures';
import { ownNatureBlocker } from '../../engine/systems/natures';
import { ancestralOptions, creditFor, deepBonus } from '../../engine/systems/imprintFortune';

/** Birth perks from past lives are read at the moment of each test, so newly engraved perks apply to the next roll. */
function roll(rng: { seed: number }, perks: BirthPerks, heaven: HeavenRoot | null = null) {
  // Child of Heaven: the root and element named here come up on an even chance (systems/character.ts).
  const root = rollBirthRoot(rng, perks.purityBonus, heaven);
  const physique = rollPhysique(rng, perks.physiqueChanceBonus);
  const bare = rollInnateLuck(rng);
  // `bare` is heaven's roll before Fated (legacy), so a reborn cultivator may leave Fated's gift behind.
  // No Star (data/disciplines.ts) is born with no luck; a kept No Star lets birth luck reach higher.
  if (perks.noStar) return { root, physique, luck: 0, bare: undefined as number | undefined };
  return { root, physique, luck: Math.min(perks.luckCap, bare + perks.luckBonus), bare: bare as number | undefined };
}

type Fate = ReturnType<typeof roll>;

/** A fate read back from the device has to be one this build can use, or it is rolled afresh. */
function isFate(v: unknown): v is Fate {
  const f = v as Fate | null;
  return !!f && typeof f.luck === 'number' && !!f.root && !!ROOT_GRADES[f.root.grade] && Array.isArray(f.root.elements);
}

/** The four steps (roadmap stage 39, review topic 36), in order. */
const STEPS = [
  { id: 'identity', label: 'Who you are' },
  { id: 'gift', label: 'Heaven’s gift' },
  { id: 'path', label: 'Your path' },
  { id: 'review', label: 'A last look' },
] as const;
type Step = (typeof STEPS)[number]['id'];

/** Everything chosen so far, kept on the device with the roll so a reload loses none of it (F49). */
interface Draft {
  step: Step;
  name: string;
  gender: Gender | null;
  race: RaceId;
  manual: string | null;
  path: MartialPathId | null;
  /** A secret body earned by a deed (roadmap stage 54), chosen in place of heaven's roll; null for the roll. */
  body: string | null;
  /** Your own nature (roadmap stage 60): up to two traits, or none to choose later. */
  nature: string[];
  /** Leave Fated's birth luck behind this life, to keep more of Hardened by misfortune (hentaiko). */
  unfated: boolean;
  /** Roots Run Deep (Imprint Tree): the element given the rank's purity once more. */
  deep: string | null;
  /** Ancestral Physique: a body of a life before, asleep in the blood in place of heaven's roll. */
  ancestral: string | null;
  /** Hidden Inheritance: its worth twice over as credit toward the cave, in place of stones. */
  credit: boolean;
  /** Child of Heaven: the root and element each test may give in place of heaven's roll. */
  heaven: HeavenRoot | null;
}

const EMPTY: Draft = { step: 'identity', name: '', gender: null, race: 'human', manual: null, path: null, body: null, nature: [], unfated: false, deep: null, ancestral: null, credit: false, heaven: null };

/** A draft read back from the device, each field kept only if this build still knows it. */
function readDraft(v: unknown): Draft {
  const d = (v ?? {}) as Partial<Record<keyof Draft, unknown>>;
  return {
    step: STEPS.some((x) => x.id === d.step) ? (d.step as Step) : EMPTY.step,
    name: typeof d.name === 'string' ? d.name.slice(0, NAME_MAX) : '',
    gender: d.gender === 'male' || d.gender === 'female' ? d.gender : null,
    race: RACES.some((r) => r.id === d.race) ? (d.race as RaceId) : 'human',
    manual: typeof d.manual === 'string' && STARTER_MANUALS.includes(d.manual) ? d.manual : null,
    path: (MARTIAL_PATHS as readonly string[]).includes(d.path as string) ? (d.path as MartialPathId) : null,
    body: typeof d.body === 'string' && SECRET_BODY_BY_ID[d.body] ? d.body : null,
    nature: Array.isArray(d.nature) ? d.nature.filter((t): t is string => typeof t === 'string' && !!NATURE_BY_ID[t]?.yours).slice(0, TRAITS_EACH) : [],
    unfated: d.unfated === true,
    deep: typeof d.deep === 'string' ? d.deep : null,
    ancestral: typeof d.ancestral === 'string' ? d.ancestral : null,
    credit: d.credit === true,
    heaven: heavenRootValid(d.heaven as HeavenRoot | null) ? (d.heaven as HeavenRoot) : null,
  };
}

const NAME_MAX = 24;

export function CharacterCreation() {
  const game = useGame();
  const s = game.state;
  const { fate, rolled, rerolls, testAgain, kept, keep, swap, draft, set } = useBirthDraft();
  const top = useRef<HTMLDivElement>(null);
  // A change asked for from the last look returns there in one press, every other choice kept
  // (the UI review, 2026-12-09): it used to mean pressing Next through each step again.
  const [fromReview, setFromReview] = useState(false);
  const goTo = (step: Step) => {
    if (step === 'review') setFromReview(false);
    set({ step });
    // The new step starts at its top, its heading read first.
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };
  const reborn = s.legacy.lives > 0;
  const { name, gender, race, manual, path, step } = draft;
  // A secret body counts only if this account has earned it.
  const secret = draft.body && earnedSecretBodies(s).includes(draft.body) ? draft.body : null;
  const born: Fate = secret ? { ...fate, physique: secret } : fate;
  const missing = missingChoices(draft);
  const begin = () => {
    if (missing.length || !manual || !gender || !path) return;
    // A nature is taken only whole; half of one is chosen later on the Character page.
    const nature = ownNatureBlocker(draft.nature) ? undefined : draft.nature;
    // The Imprint Tree's birth choices (engine/systems/imprintFortune.ts): checked again by the engine.
    const deep = draft.deep && fate.root.elements.some((e) => e.element === draft.deep) ? draft.deep : null;
    const ancestral = !secret && draft.ancestral && ancestralOptions(s).includes(draft.ancestral) ? draft.ancestral : null;
    game.createCharacter({ name, gender, root: fate.root, physique: born.physique, luck: fate.luck, manual, path, race, nature, deep, ancestral, credit: draft.credit });
    clearBirthRoll(game.storageKey, s.legacy.lives);
    const { roster, slot } = session.getSnapshot();
    if (!reborn) foldForNewcomer(roster.filter((c) => c.slot !== slot).length);
  };

  return (
    <div className="creation">
      {/* The cultivator on the cliff, as on the title screen: the same road, one step further. */}
      {headerArt('cultivation') && <img className="creation-art" src={headerArt('cultivation')} alt="" aria-hidden="true" />}
      <div className="creation-inner" ref={top}>
        <CreationHeader lives={s.legacy.lives} step={step} goTo={goTo} />
        {step === 'identity' && (
          <IdentityStep name={name} gender={gender} race={race} races={raceChoices(s)} hidden={racesHidden(s)} nature={draft.nature} element={manual ? MANUALS[manual].element : null} onChange={set} />
        )}
        {step === 'gift' && (s.legacy.perks.childOfHeaven ?? 0) > 0 && <HeavenChoice choice={draft.heaven} onChange={(heaven) => set({ heaven })} />}
        {step === 'gift' && (
          <GiftStep
            fate={fate}
            rolled={rolled}
            unfated={draft.unfated}
            onUnfated={(unfated) => set({ unfated })}
            rerolls={rerolls}
            reborn={reborn}
            onTestAgain={testAgain}
            kept={kept}
            onKeep={keep}
            onSwap={swap}
            secret={secret}
            onSecret={(body) => set({ body })}
          />
        )}
        {step === 'gift' && reborn && <BirthImprints fate={fate} draft={draft} secret={secret} set={set} />}
        {step === 'path' && <PathStep fate={fate} manual={manual} path={path} onChange={set} />}
        {step === 'review' && <ReviewStep fate={born} draft={draft} missing={missing} onChange={() => setFromReview(true)} goTo={goTo} />}
        <CreationNav fromReview={fromReview} step={step} draft={draft} missing={missing} goTo={goTo} begin={begin} />
      </div>
      <CreationGuide reborn={reborn} />
    </div>
  );
}

/**
 * Heaven's roll and the choices so far. The first roll is kept on the device, so reloading the page
 * does not roll again; the rest of the draft is kept beside it.
 */
function useBirthDraft() {
  const game = useGame();
  const s = game.state;
  const lives = s.legacy.lives;
  const [start] = useState(() => {
    const saved = loadBirthRoll(game.storageKey, lives, isFate);
    if (saved) return saved;
    const gen = { seed: newSeed() };
    const fresh: BirthRoll<Fate> = { fate: roll(gen, birthPerks(s)), seed: gen.seed, used: 0 };
    saveBirthRoll(game.storageKey, lives, fresh);
    return fresh;
  });
  const [rng] = useState(() => ({ seed: start.seed }));
  const [fate, setFate] = useState<Fate>(start.fate);
  const [used, setUsed] = useState(start.used);
  // A first life may keep one fate aside while it spends its tests (roadmap stage 55), and so may a later
  // one with Tested Again engraved (the Imprint rework of 2026-12-06).
  const canKeep = lives === 0 || (s.legacy.perks.rootRerolls ?? 0) > 0;
  const [kept, setKept] = useState<Fate | null>(canKeep ? (start.kept ?? null) : null);
  const [draft, setDraft] = useState<Draft>(() => readDraft(start.draft));
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  useEffect(() => {
    saveBirthRoll(game.storageKey, lives, { fate, seed: rng.seed, used, draft, kept: kept ?? undefined });
  }, [game.storageKey, lives, fate, rng, used, draft, kept]);
  const testAgain = () => {
    const heaven = (game.state.legacy.perks.childOfHeaven ?? 0) > 0 ? draft.heaven : null;
    setFate(roll(rng, birthPerks(game.state), heaven));
    setUsed(used + 1);
    // The manuals that suit a root change with it, so the one picked for the old root is let go.
    set({ manual: null });
  };
  // The fate you begin with is always the one shown first; the kept one trades places with it, for no test.
  const keep = canKeep ? () => setKept(fate) : null;
  const swap = () => {
    if (!kept) return;
    setKept(fate);
    setFate(kept);
    set({ manual: null });
  };
  // Fated left behind: the same roll at heaven's own fortune, shown for whichever fate is in front; a kept one is kept as rolled.
  const shown = draft.unfated && typeof fate.bare === 'number' ? { ...fate, luck: fate.bare } : fate;
  return { fate: shown, rolled: fate, rerolls: ROOT_REROLLS + birthPerks(s).rerolls - used, testAgain, kept, keep, swap, draft, set };
}

/** What still has to be chosen before the life can begin. */
function missingChoices(d: Draft): string[] {
  const out: string[] = [];
  if (!d.name.trim()) out.push('a name');
  if (!d.gender) out.push('who you are');
  if (!d.manual) out.push('a manual');
  if (!d.path) out.push('a martial path');
  return out;
}

/** The seal, the title, the wanderer's words and the four steps. */
function CreationHeader({ lives, step, goTo }: { lives: number; step: Step; goTo: (s: Step) => void }) {
  return (
    <>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <BrandRoundel size={84} label="Ascendant Dao" />
      </div>
      <h1 className="creation-title">Ascendant Dao</h1>
      <p className="muted creation-lede">
        {lives > 0
          ? `Life ${lives + 1}. The old wanderer squints at you. “You again? Your soul has walked this road ${lives === 1 ? 'once' : `${lives} times`} before…”`
          : 'An old wanderer presses a cold hand to your brow. “Let us see what the heavens gave you…”'}
      </p>
      {lives === 0 && <DetailNote />}

      <nav className="creation-steps" aria-label="Steps" data-tour="steps">
        {STEPS.map((x, i) => (
          <button key={x.id} type="button" className={step === x.id ? 'active' : ''} aria-current={step === x.id ? 'step' : undefined} onClick={() => goTo(x.id)}>
            <span className="creation-step-num" aria-hidden="true">
              {i + 1}
            </span>{' '}
            {x.label}
          </button>
        ))}
      </nav>
    </>
  );
}

/**
 * What this step itself asks for and is still missing, in the order the page shows it, each with
 * the control to send focus to. The step bar still lets anyone look ahead; only Next waits.
 */
function stepMissing(step: Step, d: Draft): { what: string; where: string }[] {
  const out: { what: string; where: string }[] = [];
  if (step === 'identity') {
    if (!d.gender) out.push({ what: 'who you are', where: '[data-tour="gender"] button' });
    if (!d.name.trim()) out.push({ what: 'a name', where: '[data-tour="name"] input' });
  }
  if (step === 'path') {
    if (!d.manual) out.push({ what: 'a manual', where: '[data-tour="manual"] button' });
    if (!d.path) out.push({ what: 'a martial path', where: '[data-tour="path"] button' });
  }
  return out;
}

/** Back, and Next or Begin, with what is still missing on the last step. */
function CreationNav({ fromReview, step, draft, missing, goTo, begin }: { fromReview: boolean; step: Step; draft: Draft; missing: string[]; goTo: (s: Step) => void; begin: () => void }) {
  const at = STEPS.findIndex((x) => x.id === step);
  const last = step === 'review';
  // Next on a step with a choice still open stays on the step, says what is missing beside the
  // button, and takes focus to it. It used to move on and say so only on the last step (walkthrough,
  // 2026-12-01). The line shows only once Next was pressed here, and goes as the choices are made.
  const [asked, setAsked] = useState<Step | null>(null);
  const here = stepMissing(step, draft);
  const next = () => {
    if (here.length) {
      setAsked(step);
      document.querySelector<HTMLElement>(here[0].where)?.focus();
      return;
    }
    goTo(STEPS[at + 1].id);
  };
  const line = last ? missing : asked === step ? here.map((x) => x.what) : [];
  return (
    <>
      <div className="spread wrap creation-nav">
        <button type="button" disabled={at === 0} onClick={() => goTo(STEPS[at - 1].id)}>
          ← Back
        </button>
        <span className="faint text-sm">
          Step {at + 1} of {STEPS.length}
        </span>
        {fromReview && !last && (
          <button type="button" onClick={() => goTo('review')}>
            Back to the last look
          </button>
        )}
        {last ? (
          <button className="primary" disabled={missing.length > 0} title={missing.length ? `Still to choose: ${missing.join(', ')}` : undefined} onClick={begin}>
            Begin cultivating
          </button>
        ) : (
          <button className="primary" onClick={next}>
            Next: {STEPS[at + 1].label} →
          </button>
        )}
      </div>
      {/* Always in the page, so a screen reader hears the line when it fills. */}
      <span role="status" className="warning-text text-sm creation-missing">
        {line.length > 0 && `Still to choose: ${line.join(', ')}.`}
      </span>
    </>
  );
}

/** Step 1: name, gender and race. */
function IdentityStep({ name, gender, race, races, hidden, nature, element, onChange }: { name: string; gender: Gender | null; race: RaceId; races: RaceDef[]; hidden: RaceDef[]; nature: string[]; element: (typeof MANUALS)[string]['element'] | null; onChange: (p: Partial<Draft>) => void }) {
  return (
    <>
      <section className="panel col" data-tour="gender">
        <h2>Who Are You?</h2>
        <div className="gender-picker">
          {(['male', 'female'] as const).map((g) => (
            <button key={g} className={`card clickable gender-option ${gender === g ? 'active' : ''}`} aria-pressed={gender === g} onClick={() => onChange({ gender: g })}>
              <Portrait player gender={g} seed={name || 'cultivator'} element={element} size={72} title={GENDER_INFO[g].name} />
              <strong>
                {GENDER_INFO[g].icon} {GENDER_INFO[g].name}
              </strong>
            </button>
          ))}
        </div>
        <label className="col stack-1" data-tour="name">
          <span>Your name</span>
          <input aria-label="Your name" placeholder="Your name, cultivator" value={name} maxLength={NAME_MAX} onChange={(e) => onChange({ name: e.target.value })} />
        </label>
        <span className="faint text-xs">Both can be changed later from the Character page.</span>
      </section>

      <section className="panel col" data-tour="race">
        <h2>What Were You Born As?</h2>
        <span className="muted text-sm">Each has a strength and a price. You choose again at every rebirth.</span>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
          {races.map((r) => (
            <button key={r.id} className={`card clickable col ${race === r.id ? 'active' : ''}`} style={{ gap: 4, textAlign: 'left' }} aria-pressed={race === r.id} onClick={() => onChange({ race: r.id })}>
              <strong>
                {r.icon} {r.name}
              </strong>
              <span className="muted text-sm">{r.description}</span>
              <span className="text-sm">
                <span className="jade">Strength:</span> {r.strength}
              </span>
              <span className="text-sm">
                <span className="warning-text">Cost:</span> {r.cost}
              </span>
              <span className="text-sm">
                <span className="jade">Early on:</span> {r.firstHours}
              </span>
              <ModifierList modifiers={r.modifiers} />
              {raceExtras(r).length > 0 && (
                <ul className="mod-list detail-2">
                  {raceExtras(r).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </button>
          ))}
        </div>
        {/* The races found in the world (roadmap stage 63): one line each until found, so a first
            life's choice stays between the four. */}
        {hidden.length > 0 && (
          <details className="text-sm">
            <summary className="muted">{hidden.length} more {hidden.length === 1 ? 'race' : 'races'} not yet found</summary>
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

      <section className="panel col" data-tour="nature">
        <h2>What Is Your Nature?</h2>
        <span className="muted text-sm">
          Two traits. Deeds true to them steady your Dao Heart and deeds against them shake it. Enough of those turn a trait into the one your deeds show. You can also choose later, on the Character page.
        </span>
        <NaturePicker picked={nature} onChange={(next) => onChange({ nature: next })} />
      </section>
    </>
  );
}

/** Two traits of your own (roadmap stage 60): at creation, and on the Character page while you have none. */
export function NaturePicker({ picked, onChange }: { picked: string[]; onChange: (next: string[]) => void }) {
  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
      {YOUR_NATURES.map((n) => {
        const on = picked.includes(n.id);
        // With two chosen, a third press lets the older one go; it must sit beside the one kept.
        const kept = picked.length >= TRAITS_EACH ? picked.slice(1) : picked;
        const against = kept.find((t) => t !== n.id && naturesClash(n.id, t));
        const clash = !on && against ? `${NATURE_BY_ID[against].name} pulls against it.` : null;
        return (
          <button
            key={n.id}
            className={`card clickable col ${on ? 'active' : ''}`}
            style={{ gap: 4, textAlign: 'left' }}
            aria-pressed={on}
            disabled={!!clash}
            title={clash ?? undefined}
            onClick={() => onChange(on ? picked.filter((t) => t !== n.id) : [...kept, n.id])}
          >
            <strong>{n.name}</strong>
            <span className="muted text-sm">{n.text}</span>
            <span className="text-sm">
              <span className="jade">Glad of:</span> {n.likes.map((d) => DEED_WORDS[d]).join(', ')}
            </span>
            <span className="text-sm">
              <span className="warning-text">Minds:</span> {n.dislikes.map((d) => DEED_WORDS[d]).join(', ')}
            </span>
            {clash && <span className="faint text-xs">{clash}</span>}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Step 2: the root, body and fortune the heavens rolled, and the tests left to roll them again.
 *
 * Led by the three things and one sentence on what they mean, with the wanderer's word on the root
 * (roadmap stage 55): new players rolled again and again before they felt ready, weighing purity
 * bars and multipliers. Those stay, behind Inspect fate.
 */
function GiftStep({
  fate,
  rolled,
  unfated,
  onUnfated,
  rerolls,
  reborn,
  onTestAgain,
  kept,
  onKeep,
  onSwap,
  secret,
  onSecret,
}: {
  fate: Fate;
  rolled: Fate;
  unfated: boolean;
  onUnfated: (unfated: boolean) => void;
  rerolls: number;
  reborn: boolean;
  onTestAgain: () => void;
  kept: Fate | null;
  onKeep: (() => void) | null;
  onSwap: () => void;
  secret: string | null;
  onSecret: (body: string | null) => void;
}) {
  const s = useGame().state;
  const grade = ROOT_GRADES[fate.root.grade];
  const physique = RANKED_BY_ID[fate.physique] ?? null;
  const keptIsThis = kept === fate;
  return (
    <>
      {/* Birth perks shape the next test, so the tree sits here, closed like every fold in the game. */}
      {reborn && (
        <details className="panel col">
          <summary style={{ cursor: 'pointer' }}>
            <strong>♾️ Engrave perks with Dao Imprints</strong> <span className="gold">({fmt(s.legacy.imprints)} unspent)</span>
          </summary>
          <PerkShop />
        </details>
      )}
      <section className="panel col" data-tour="root" aria-labelledby="gift-h">
        <h2 id="gift-h">Heaven’s Gift</h2>
        <p className="creation-wanderer">“{wandererWords(fate.root)}”</p>

        <div className="fate-lead">
          <span className="faint text-sm">Spirit root</span>
          <span>
            <strong className="jade">{grade.name}</strong> <span className="gold num">×{rootMultiplier(fate.root).toFixed(2)}</span>{' '}
            <span className="faint text-xs">cultivation pace · {rootOddsText(fate.root.grade)}</span>
          </span>
          <span className="faint text-sm">Elements</span>
          <span className="row wrap">
            {fate.root.elements.map((e) => (
              <span key={e.element}>
                <ElementTag element={e.element} /> <span className="faint text-xs">purity</span> <span className="num">{e.purity}</span>
              </span>
            ))}
          </span>
          <span className="faint text-sm">Body</span>
          <span>
            {secret ? (
              <strong>{RANKED_BY_ID[secret]?.name ?? 'A body you earned'}</strong>
            ) : physique ? (
              <>
                <strong className={physique.rank >= HEAVEN_RANK ? 'gold' : physique.rank > 1 ? 'jade' : undefined}>{physique.name}</strong>{' '}
                <span className="faint text-xs">{rankDef(physique.rank).name} rank</span>
              </>
            ) : (
              'Ordinary'
            )}
          </span>
          <span className="faint text-sm">Fortune</span>
          <span>
            <strong>{fate.luck}</strong>, {luckLabel(fate.luck)}
          </span>
        </div>
        {!secret && physique?.price && (
          <div className="warning-text text-sm">
            <strong>The price:</strong> {physique.price}
          </div>
        )}
        <p className="fate-summary">{fateSummary({ ...fate, physique: secret ?? fate.physique })}</p>

        <div className="fate-test row wrap">
          <button data-tour="reroll" disabled={rerolls <= 0} onClick={onTestAgain}>
            Test again
          </button>
          {/* A test rolls all three, and the page says so beside the press (review F49, stage 55). */}
          <span className="muted text-sm">
            {rerolls > 0 ? `${rerolls} ${rerolls === 1 ? 'test' : 'tests'} left.` : 'No tests left.'} A test rerolls your root, body and fortune, and clears the
            manual you picked.{kept && !keptIsThis ? ' Your kept fate stays.' : ''}
          </span>
        </div>
        {onKeep && (
          <div className="fate-kept col stack-1">
            {!kept || keptIsThis ? (
              <div className="row wrap">
                <button className="small" disabled={keptIsThis} aria-pressed={keptIsThis} onClick={onKeep}>
                  {keptIsThis ? 'Kept' : 'Keep this fate'}
                </button>
                <span className="faint text-xs">
                  {keptIsThis ? 'This fate waits here while you test again. Taking it back costs no test.' : 'Keep it aside, then test again without losing it.'}
                </span>
              </div>
            ) : (
              <div className="row wrap">
                <span className="text-sm">
                  Kept: <strong>{ROOT_GRADES[kept.root.grade].name}</strong> ×{rootMultiplier(kept.root).toFixed(2)},{' '}
                  {RANKED_BY_ID[kept.physique]?.name ?? 'an ordinary body'}, fortune {kept.luck}.
                </span>
                <button className="small" onClick={onSwap}>
                  Begin with the kept fate
                </button>
                <button className="small" onClick={onKeep}>
                  Keep this one instead
                </button>
              </div>
            )}
            <span className="faint text-xs">You begin with the fate shown above.</span>
          </div>
        )}

        {/* Closed like every fold in the game (ui/folds.test.ts): the numbers wait for the asking. */}
        <details className="col">
          <summary className="faint text-xs" style={{ cursor: 'pointer' }}>
            Inspect fate
          </summary>
          <div className="col stack-2 mt-2">
            <div className="muted text-sm">{grade.description}</div>
            {fate.root.elements.map((e) => (
              <div key={e.element} className="row">
                <div style={{ width: 110 }}>
                  <ElementTag element={e.element} />
                </div>
                <div style={{ flex: 1 }}>
                  <Bar value={e.purity} max={100} label={`Purity ${e.purity}`} />
                </div>
              </div>
            ))}
            <RootGifts root={fate.root} />
            <div className="faint text-xs">
              One root cultivates fastest; each extra root is slower and harder to break through, but gives more gifts and a deeper
              foundation. The heavens send harsher tribulations to the single roots they envy.
            </div>
            <div className="row">
              <div style={{ width: 110 }}>
                <span className="tag gold">🍀 Fortune</span>
              </div>
              <div style={{ flex: 1 }}>
                <Bar kind="gold" value={fate.luck} max={100} label={`${fate.luck}, ${luckLabel(fate.luck)}`} />
              </div>
            </div>
            <div className="faint text-xs">
              Fortune colours every roll: breakthroughs, the quality of your foundation and core, rare finds and tribulation lightning.
              {birthPerks(s).noStar
                ? ' Your No Star discipline: no luck this life, and nothing raises it. Hardened by misfortune gives nothing.'
                : misfortuneBonus(fate.luck) > 0 && ` Hardened by misfortune: under 50, you cultivate ${misfortuneBonus(fate.luck)}% faster.`}
            </div>
            {reborn && typeof rolled.bare === 'number' && rolled.luck > rolled.bare && (
              <label className="row text-sm" style={{ gap: 6, alignItems: 'flex-start' }}>
                <input type="checkbox" checked={unfated} onChange={(e) => onUnfated(e.target.checked)} />
                <span>
                  Leave Fated’s gift behind this life: fortune {rolled.bare} instead of {rolled.luck}.{' '}
                  <span className="faint text-xs">
                    Lower fortune finds less and breaks through a little worse, but under 50 each point below adds cultivation speed. Fortune from gear and
                    treasures later leaves this speed as it is.
                  </span>
                </span>
              </label>
            )}
            {physique ? (
              <div className="col stack-1">
                <div className="muted">{physique.description}</div>
                {physique.price && <span className="faint text-xs">The price goes with the body if it climbs past the Heaven rank.</span>}
                {physique.modifiers.length > 0 && <ModifierList modifiers={physique.modifiers} />}
                <div className="faint text-xs">It climbs as you do, rank by rank, on the Physiques page.</div>
              </div>
            ) : (
              <div className="faint text-xs">An ordinary body. The Physiques page can still raise it.</div>
            )}
          </div>
        </details>
        <EarnedBodyChoice secret={secret} onSecret={onSecret} />
      </section>
    </>
  );
}

/** Step 3: the manual (recommended by the root) and the martial path, which this life keeps. */
function PathStep({ fate, manual, path, onChange }: { fate: Fate; manual: string | null; path: MartialPathId | null; onChange: (p: Partial<Draft>) => void }) {
  const ranked = [...STARTER_MANUALS].sort((a, b) => manualCompatibility(fate.root, b).mult - manualCompatibility(fate.root, a).mult);
  const best = manualCompatibility(fate.root, ranked[0]).mult;
  return (
    <>
      <section className="panel col" data-tour="manual">
        <h2>The Wanderer’s Gift</h2>
        <div className="muted">Choose a cultivation manual. One that matches your root flows far more easily, and you can learn others later.</div>
        <div className="grid">
          {ranked.map((id) => {
            const m = MANUALS[id];
            const compat = manualCompatibility(fate.root, id);
            return (
              <button key={id} type="button" className={`card clickable ${manual === id ? 'active' : ''}`} aria-pressed={manual === id} onClick={() => onChange({ manual: id })}>
                <div className="spread">
                  <strong>{m.name}</strong>
                  <GradeTag grade={m.grade} />
                </div>
                {/* Recommended with the reason why (roadmap stage 55): which of your root's elements it draws on. */}
                {compat.mult === best && compat.mult > 1 && (
                  <span className="tag jade" style={{ alignSelf: 'flex-start' }}>
                    Recommended: {m.elements?.length ? `you hold all ${m.elements.length} of its elements` : m.element ? `your root holds its ${ELEMENT_INFO[m.element].name}` : 'it suits your root'}
                  </span>
                )}
                <div className="row">
                  <ElementTag element={m.element} />
                  <span className={`${compat.mult > 1 ? 'jade' : compat.mult < 1 ? 'danger-text' : 'muted'} text-xs`}>
                    {compat.label}{compat.label.includes("(×") ? ", in all" : ""} ×{Math.round(compat.mult * 100) / 100}
                  </span>
                </div>
                <div className="muted text-sm">{m.description}</div>
                <ModifierList modifiers={m.modifiers} />
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel col" data-tour="path">
        <h2>How You Fight</h2>
        <div className="muted">
          Your martial path is the weapon you will spend a life on. It decides your techniques, the Dao your kills deepen, and which
          weapons suit your hands. <strong>It is fixed for this life</strong>; you choose again at rebirth.
        </div>
        <div className="grid">
          {MARTIAL_PATHS.map((id) => {
            const def = PATHS[id];
            return (
              <button key={id} type="button" className={`card clickable ${path === id ? 'active' : ''}`} aria-pressed={path === id} onClick={() => onChange({ path: id })}>
                <div className="spread">
                  <strong>
                    <GameIcon src={pathArt(id)} fallback={def.icon} size={22} /> {def.name}
                  </strong>
                  <span className="muted text-sm">{def.english}</span>
                </div>
                <span className="jade text-sm">{def.character}</span>
                <span className="muted text-sm">{def.description}</span>
                <ModifierList modifiers={def.perLevel} />
                <span className="faint text-xs">Kills feed the {pathDaos(def.id).map((d) => DAOS[d].name).join(' and the ')}</span>
                {path === id && <span className="muted text-xs">Your path for this life.</span>}
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

/**
 * A body a past deed earned (roadmap stage 54), to be born with in place of heaven's roll. Shown only
 * once one is earned. Choosing heaven's roll again puts the rolled body back.
 */
function EarnedBodyChoice({ secret, onSecret }: { secret: string | null; onSecret: (body: string | null) => void }) {
  const s = useGame().state;
  const earned = earnedSecretBodies(s);
  if (!earned.length) return null;
  return (
    <fieldset className="col stack-1">
      <legend className="text-sm">
        <strong>Or be born with a body you earned</strong>
      </legend>
      <label className="row text-sm">
        <input type="radio" name="earned-body" checked={!secret} onChange={() => onSecret(null)} /> Heaven’s roll, above
      </label>
      {earned.map((id) => {
        const def = RANKED_BY_ID[id];
        if (!def) return null;
        return (
          <label key={id} className="col stack-1 text-sm">
            <span className="row">
              <input type="radio" name="earned-body" checked={secret === id} onChange={() => onSecret(id)} /> {def.icon} {def.name}
            </span>
            {secret === id && <span className="muted text-xs">{def.description}</span>}
          </label>
        );
      })}
    </fieldset>
  );
}

/** Step 4: everything chosen, with how long each choice lasts, and a way back to anything missing. */
function ReviewStep({ fate, draft, missing, goTo, onChange }: { fate: Fate; draft: Draft; missing: string[]; goTo: (s: Step) => void; onChange: () => void }) {
  const physique = RANKED_BY_ID[fate.physique] ?? null;
  const raceDef = RACES.find((r) => r.id === draft.race)!;
  const row = (label: string, value: ReactNode, lasts: string, step: Step) => (
    <div className="creation-review-row">
      <span className="faint text-sm">{label}</span>
      <span>{value}</span>
      <span className="faint text-xs">{lasts}</span>
      <button
        type="button"
        className="small"
        onClick={() => {
          onChange();
          goTo(step);
        }}
        aria-label={`Change ${label.toLowerCase()}`}
      >
        Change
      </button>
    </div>
  );
  const none = <span className="warning-text">not chosen</span>;
  return (
    <section className="panel col" aria-label="A last look">
      <h2>A Last Look</h2>
      <span className="muted text-sm">{missing.length ? 'A few choices are still open.' : 'Everything is chosen. Look it over, then begin.'}</span>
      <div className="creation-review">
        {row('Name', draft.name.trim() || none, 'Can be changed later', 'identity')}
        {row('Who you are', draft.gender ? `${GENDER_INFO[draft.gender].icon} ${GENDER_INFO[draft.gender].name}` : none, 'Can be changed later', 'identity')}
        {row('Born as', `${raceDef.icon} ${raceDef.name}`, 'This life; chosen again at rebirth', 'identity')}
        {row(
          'Nature',
          !ownNatureBlocker(draft.nature) ? draft.nature.map((t) => NATURE_BY_ID[t].name).join(' and ') : <span className="faint">chosen later</span>,
          'Drifts with your deeds; chosen again at rebirth',
          'identity',
        )}
        {row('Spirit root', `${ROOT_GRADES[fate.root.grade].name}, ×${rootMultiplier(fate.root).toFixed(2)} cultivation`, 'This life', 'gift')}
        {row('Fortune', `${fate.luck}, ${luckLabel(fate.luck)}`, 'This life', 'gift')}
        {row('Body', physique ? `${physique.name} (${rankDef(physique.rank).name} rank)` : 'Ordinary', 'Grows on the Physiques page', 'gift')}
        {row('Manual', draft.manual ? MANUALS[draft.manual].name : none, 'Others can be learned later', 'path')}
        {row('Martial path', draft.path ? PATHS[draft.path].name : none, 'Fixed for this life', 'path')}
      </div>
    </section>
  );
}

/**
 * What comes before the four steps: the story's opening painting (the owner, 2026-10-27), then how
 * much of the game's detail to show, because it changes what this very screen looks like.
 *
 * There used to be a five-step tour of the creation screen here as well. The four steps name
 * themselves and the last look says what is still to choose, and a new player met seven windows
 * before their first press (an audit, 2026-11-19), so it was taken out.
 *
 * Skipped entirely in a second life (they have done this before).
 */
function CreationGuide({ reborn }: { reborn: boolean }) {
  const game = useGame();
  if (reborn) return null;
  if (!introSeen(game.state, PROLOGUE_INTRO)) {
    return <StoryScene beat={STORY_BEAT_BY_ID.p0} state={game.state} art={storyArt('p0') ?? sceneArt('cultivation')} onDone={() => game.dismissIntro(PROLOGUE_INTRO)} />;
  }
  // How much detail to show is no longer asked before the first choice (the Foundations audit, 8 Dec
  // 2026): Standard is the default, and the header says so with a Change beside it (DetailNote).
  return null;
}

/** Which detail level the screens show, and the way to change it, without asking before anything else. */
function DetailNote() {
  const { detail } = useSettings();
  const [open, setOpen] = useState(false);
  return (
    <div className="faint text-sm creation-detail" style={{ textAlign: 'center' }}>
      Showing {DETAIL_BY_LEVEL[detail].name} detail.{' '}
      <button type="button" className="small" onClick={() => setOpen(true)}>
        Change detail
      </button>
      {open && <DetailChoice onChosen={() => setOpen(false)} />}
    </div>
  );
}

/**
 * The Imprint Tree's choices at birth (the rework of 2026-12-06): which element Roots Run Deep deepens,
 * a body of a life before asleep in the blood (Ancestral Physique), and Hidden Inheritance as stones or
 * as credit toward the cave. Each shows its result before you begin.
 */
function BirthImprints({ fate, draft, secret, set }: { fate: Fate; draft: Draft; secret: string | null; set: (d: Partial<Draft>) => void }) {
  const s = useGame().state;
  const bonus = deepBonus(s);
  const bodies = ancestralOptions(s);
  const stones = birthPerks(s).stones;
  if (bonus <= 0 && !bodies.length && stones <= 0) return null;
  return (
    <section className="panel col" aria-label="Your imprints at birth">
      <h2>Your imprints at birth</h2>
      {bonus > 0 && (
        <label className="row wrap text-sm" style={{ gap: 6 }}>
          <span>Roots Run Deep: +{bonus} purity to</span>
          <select value={draft.deep ?? ''} onChange={(e) => set({ deep: e.target.value || null })}>
            <option value="">No element</option>
            {fate.root.elements.map((e) => (
              <option key={e.element} value={e.element}>
                {ELEMENT_INFO[e.element]?.name ?? e.element}: {e.purity} → {Math.min(100, e.purity + bonus)}
              </option>
            ))}
          </select>
        </label>
      )}
      {bodies.length > 0 && !secret && (
        <label className="row wrap text-sm" style={{ gap: 6 }}>
          <span>Ancestral Physique: trade heaven’s body for</span>
          <select value={draft.ancestral ?? ''} onChange={(e) => set({ ancestral: e.target.value || null })}>
            <option value="">Heaven’s roll ({RANKED_BY_ID[fate.physique]?.name ?? 'Ordinary'})</option>
            {bodies.map((id) => (
              <option key={id} value={id}>
                {RANKED_BY_ID[id]?.name ?? id}, asleep until your first breakthrough
              </option>
            ))}
          </select>
        </label>
      )}
      {stones > 0 && (
        <label className="row wrap text-sm" style={{ gap: 6 }}>
          <input type="checkbox" checked={draft.credit} onChange={(e) => set({ credit: e.target.checked })} />
          <span>
            Hidden Inheritance as {fmt(creditFor(stones))} credit toward cave rooms and the grounds, in place of {fmt(stones)} spirit stones
          </span>
        </label>
      )}
    </section>
  );
}

const HEAVEN_GRADES: RootGrade[] = ['heavenly', 'variant', 'earth', 'human', 'mixed', 'pseudo'];

/** Child of Heaven (Imprint Tree): the root and element named before you test, and what naming them does. */
function HeavenChoice({ choice, onChange }: { choice: HeavenRoot | null; onChange: (c: HeavenRoot | null) => void }) {
  const pct = Math.round(HEAVEN_ROOT_CHANCE * 100);
  const pickGrade = (grade: string) => {
    if (!grade) return onChange(null);
    const g = grade as RootGrade;
    const elements = heavenElements(g);
    onChange({ grade: g, element: choice && elements.includes(choice.element) ? choice.element : elements[0] });
  };
  return (
    <section className="panel col" aria-label="Child of Heaven">
      <h2>Child of Heaven</h2>
      <span className="text-sm">
        Name a spirit root and an element. Each test from now on has a {pct}% chance to give that root, with that element, in place of heaven’s own roll.
      </span>
      <div className="row wrap text-sm" style={{ gap: 6 }}>
        <label className="row" style={{ gap: 6 }}>
          <span>Root</span>
          <select value={choice?.grade ?? ''} onChange={(e) => pickGrade(e.target.value)}>
            <option value="">None named: heaven’s roll only</option>
            {HEAVEN_GRADES.map((g) => (
              <option key={g} value={g}>
                {ROOT_GRADES[g].name}
              </option>
            ))}
          </select>
        </label>
        {choice && (
          <label className="row" style={{ gap: 6 }}>
            <span>Element</span>
            <select value={choice.element} onChange={(e) => onChange({ grade: choice.grade, element: e.target.value as HeavenRoot['element'] })}>
              {heavenElements(choice.grade).map((el) => (
                <option key={el} value={el}>
                  {ELEMENT_INFO[el]?.name ?? el}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </section>
  );
}

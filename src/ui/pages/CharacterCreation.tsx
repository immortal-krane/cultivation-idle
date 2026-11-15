import { pathDaos } from '../../engine/systems/combat';
import { DAOS } from '../../data/daos';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { fmt } from '../format';
import { MANUALS, STARTER_MANUALS } from '../../data/manuals';
import { PATHS } from '../../data/combat';
import { MARTIAL_PATHS, type MartialPathId } from '../../data/types';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { ROOT_GRADES } from '../../data/roots';
import { HEAVEN_RANK, RANKED_BY_ID, rankDef } from '../../data/physiqueRanks';
import { newSeed } from '../../engine/rng';
import { ROOT_REROLLS, rollPhysique, rollSpiritRoot, rootMultiplier } from '../../engine/systems/character';
import { manualCompatibility } from '../../engine/systems/cultivation';
import { birthPerks, type BirthPerks } from '../../engine/systems/legacy';
import { luckLabel, rollInnateLuck } from '../../engine/systems/luck';
import { PerkShop } from './LegacyPage';
import { BrandRoundel } from '../art/Art';
import { headerArt } from '../art/gameArt';
import { Portrait } from '../art/Portrait';
import { GENDER_INFO, type Gender } from '../../data/pronouns';
import { RACES, type RaceId } from '../../data/races';
import { Bar, ElementTag, GradeTag, ModifierList } from '../components';
import { RootGifts } from '../RootGifts';
import { useGame } from '../useGame';
import { clearBirthRoll, loadBirthRoll, saveBirthRoll, type BirthRoll } from '../birthRoll';
import { DetailChoice } from '../Guidance';
import { StoryScene } from '../StoryWindow';
import { STORY_BEAT_BY_ID } from '../../data/story';
import { sceneArt, storyArt } from '../art/gameArt';
import { Spotlight, type SpotlightStep } from '../Spotlight';
import { useSettings } from '../../platform/settings';
import { introSeen } from '../../engine/systems/tutorial';
import './creation.css';

/** Birth perks from past lives are read at the moment of each test, so newly engraved perks apply to the next roll. */
function roll(rng: { seed: number }, perks: BirthPerks) {
  return {
    root: rollSpiritRoot(rng, perks.purityBonus),
    physique: rollPhysique(rng, perks.physiqueChanceBonus),
    luck: Math.min(100, rollInnateLuck(rng) + perks.luckBonus),
  };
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
}

const EMPTY: Draft = { step: 'identity', name: '', gender: null, race: 'human', manual: null, path: null };

/** A draft read back from the device, each field kept only if this build still knows it. */
export function readDraft(v: unknown): Draft {
  const d = (v ?? {}) as Partial<Record<keyof Draft, unknown>>;
  return {
    step: STEPS.some((x) => x.id === d.step) ? (d.step as Step) : EMPTY.step,
    name: typeof d.name === 'string' ? d.name.slice(0, NAME_MAX) : '',
    gender: d.gender === 'male' || d.gender === 'female' ? d.gender : null,
    race: RACES.some((r) => r.id === d.race) ? (d.race as RaceId) : 'human',
    manual: typeof d.manual === 'string' && STARTER_MANUALS.includes(d.manual) ? d.manual : null,
    path: (MARTIAL_PATHS as readonly string[]).includes(d.path as string) ? (d.path as MartialPathId) : null,
  };
}

const NAME_MAX = 24;

export function CharacterCreation() {
  const game = useGame();
  const s = game.state;
  const lives = s.legacy.lives;
  // The first roll is kept on the device, so reloading the page does not roll again; the rest of
  // the draft is kept beside it.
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
  const [draft, setDraft] = useState<Draft>(() => readDraft(start.draft));
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  useEffect(() => {
    saveBirthRoll(game.storageKey, lives, { fate, seed: rng.seed, used, draft });
  }, [game.storageKey, lives, fate, rng, used, draft]);
  const top = useRef<HTMLDivElement>(null);
  const goTo = (step: Step) => {
    set({ step });
    // The new step starts at its top, its heading read first.
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };

  const testAgain = () => {
    setFate(roll(rng, birthPerks(game.state)));
    setUsed(used + 1);
    // The manuals that suit a root change with it, so the one picked for the old root is let go.
    set({ manual: null });
  };
  const rerolls = ROOT_REROLLS + birthPerks(s).rerolls - used;
  const reborn = s.legacy.lives > 0;
  const { name, gender, race, manual, path, step } = draft;
  const missing = [!name.trim() && 'a name', !gender && 'who you are', !manual && 'a manual', !path && 'a martial path'].filter(Boolean) as string[];
  const at = STEPS.findIndex((x) => x.id === step);
  const begin = () => {
    if (missing.length || !manual || !gender || !path) return;
    game.createCharacter({ name, gender, root: fate.root, physique: fate.physique, luck: fate.luck, manual, path, race });
    clearBirthRoll(game.storageKey, lives);
  };

  return (
    <div className="creation">
      {/* The cultivator on the cliff, as on the title screen: the same road, one step further. */}
      {headerArt('cultivation') && <img className="creation-art" src={headerArt('cultivation')} alt="" aria-hidden="true" />}
      <div className="creation-inner" ref={top}>
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <BrandRoundel size={84} label="Ascendant Dao" />
        </div>
        <h1 className="creation-title">Ascendant Dao</h1>
        <p className="muted creation-lede">
          {reborn
            ? `Life ${s.legacy.lives + 1}. The old wanderer squints at you. “You again? Your soul has walked this road ${s.legacy.lives === 1 ? 'once' : `${s.legacy.lives} times`} before…”`
            : 'An old wanderer presses a cold hand to your brow. “Let us see what the heavens gave you…”'}
        </p>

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

        {step === 'identity' && (
          <IdentityStep name={name} gender={gender} race={race} element={manual ? MANUALS[manual].element : null} onChange={set} />
        )}
        {step === 'gift' && <GiftStep fate={fate} rerolls={rerolls} reborn={reborn} onTestAgain={testAgain} />}
        {step === 'path' && <PathStep fate={fate} manual={manual} path={path} onChange={set} />}
        {step === 'review' && <ReviewStep fate={fate} draft={draft} missing={missing} goTo={goTo} />}

        <div className="spread wrap creation-nav">
          <button type="button" disabled={at === 0} onClick={() => goTo(STEPS[at - 1].id)}>
            ← Back
          </button>
          {step === 'review' ? (
            <button className="primary" disabled={missing.length > 0} title={missing.length ? `Still to choose: ${missing.join(', ')}` : undefined} onClick={begin}>
              Begin cultivating
            </button>
          ) : (
            <button className="primary" onClick={() => goTo(STEPS[at + 1].id)}>
              Next: {STEPS[at + 1].label} →
            </button>
          )}
        </div>
        {step === 'review' && missing.length > 0 && <span className="warning-text text-sm creation-missing">Still to choose: {missing.join(', ')}.</span>}
      </div>
      <CreationGuide reborn={reborn} />
    </div>
  );
}

/** Step 1: name, gender and race. */
function IdentityStep({ name, gender, race, element, onChange }: { name: string; gender: Gender | null; race: RaceId; element: (typeof MANUALS)[string]['element'] | null; onChange: (p: Partial<Draft>) => void }) {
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
        <span className="muted text-sm">Each has a strength and a price. This life keeps it; you choose again at every rebirth.</span>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
          {RACES.map((r) => (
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
              <ModifierList modifiers={r.modifiers} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

/** Step 2: the root, body and fortune the heavens rolled, and the tests left to roll them again. */
function GiftStep({ fate, rerolls, reborn, onTestAgain }: { fate: Fate; rerolls: number; reborn: boolean; onTestAgain: () => void }) {
  const s = useGame().state;
  const grade = ROOT_GRADES[fate.root.grade];
  const physique = RANKED_BY_ID[fate.physique] ?? null;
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
      <section className="panel col" data-tour="root">
        <div className="spread wrap">
          <h2>Heaven’s Gift</h2>
          <button data-tour="reroll" disabled={rerolls <= 0} onClick={onTestAgain}>
            Test again ({rerolls} left)
          </button>
        </div>
        {/* A test rolls all three, and the page says so (review F49): it once spoke only of the root. */}
        <span className="faint text-xs">Each test replaces your root, your body and your fortune together, and lets go of the manual you picked for the old root.</span>
        <span className="text-sm">Spirit root</span>
        <div className="spread">
          <div>
            <div className="root-grade">{grade.name}</div>
            <div className="muted">{grade.description}</div>
          </div>
          <div className="gold root-mult" title="Cultivation speed multiplier from your root">
            ×{rootMultiplier(fate.root).toFixed(2)}
          </div>
        </div>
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
        <div className="faint text-xs">Fortune colours every roll: breakthroughs, the quality of your foundation and core, rare finds and tribulation lightning.</div>
        {physique ? (
          <div className="physique">
            <div className={physique.rank >= HEAVEN_RANK ? 'gold' : physique.rank > 1 ? 'jade' : 'muted'}>
              {physique.rank >= HEAVEN_RANK ? '✨ A body heaven gave you: ' : 'Your body: '}
              {physique.name} <span className="faint text-xs">· {rankDef(physique.rank).name} rank</span>
            </div>
            <div className="muted">{physique.description}</div>
            {physique.modifiers.length > 0 && <ModifierList modifiers={physique.modifiers} />}
            <div className="faint text-xs">It climbs as you do, rank by rank, on the Physiques page.</div>
          </div>
        ) : (
          <div className="faint text-xs">No special body this time: an ordinary one, which the Physiques page can still raise.</div>
        )}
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
                {compat.mult === best && compat.mult > 1 && <span className="tag jade" style={{ alignSelf: 'flex-start' }}>Recommended: it matches your root</span>}
                <div className="row">
                  <ElementTag element={m.element} />
                  <span className={`${compat.mult > 1 ? 'jade' : compat.mult < 1 ? 'danger-text' : 'muted'} text-xs`}>
                    {compat.label} (×{Math.round(compat.mult * 100) / 100})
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
          weapons are worth anything in your hands. Unlike the manual, <strong>this life keeps it</strong>: not a breakthrough, not
          spirit stones. Only a new life chooses again.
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
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

/** Step 4: everything chosen, with how long each choice lasts, and a way back to anything missing. */
function ReviewStep({ fate, draft, missing, goTo }: { fate: Fate; draft: Draft; missing: string[]; goTo: (s: Step) => void }) {
  const physique = RANKED_BY_ID[fate.physique] ?? null;
  const raceDef = RACES.find((r) => r.id === draft.race)!;
  const row = (label: string, value: ReactNode, lasts: string, step: Step) => (
    <div className="creation-review-row">
      <span className="faint text-sm">{label}</span>
      <span>{value}</span>
      <span className="faint text-xs">{lasts}</span>
      <button type="button" className="small" onClick={() => goTo(step)} aria-label={`Change ${label.toLowerCase()}`}>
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
 * The walk through character creation.
 *
 * The first screen of the game is also its most consequential, and it used to be handed over with no
 * explanation at all. It is four steps now (roadmap stage 39); this shows the steps, then the first
 * step's choices, race among them (the review found the tour skipped it), and each later step
 * explains itself.
 *
 * Asked first: how much of the game's detail to show, because it changes what this very screen
 * looks like. Skipped entirely in a second life (they have done this before) and when guidance is
 * switched off.
 */
function CreationGuide({ reborn }: { reborn: boolean }) {
  const game = useGame();
  const { detailChosen } = useSettings();
  const [asked, setAsked] = useState(detailChosen);
  if (reborn || introSeen(game.state, 'creation')) return null;
  // The story's opening painting before anything else (the owner, 2026-10-27), then how much to show.
  if (!introSeen(game.state, 'prologue')) {
    return <StoryScene beat={STORY_BEAT_BY_ID.p0} state={game.state} art={storyArt('p0') ?? sceneArt('cultivation')} onDone={() => game.dismissIntro('prologue')} />;
  }
  if (!asked) return <DetailChoice onChosen={() => setAsked(true)} />;
  return <Spotlight steps={CREATION_TOUR} onDone={() => game.dismissIntro('creation')} doneLabel="Got it" />;
}

const CREATION_TOUR: SpotlightStep[] = [
  {
    title: 'Before your first breath',
    body: 'Four steps make a cultivator: who you are, what heaven gave you, the path you walk, and a last look before you begin. Go back to any of them and nothing is lost, even if the page reloads. Only the martial path is kept for the whole of this life.',
  },
  {
    target: ['[data-tour="steps"]'],
    scroll: true,
    title: 'Four steps',
    body: 'Move between them here, or with Back and Next at the bottom.',
  },
  {
    target: ['[data-tour="gender"]'],
    scroll: true,
    advance: 'click',
    title: 'Who are you?',
    body: 'Your cultivator. This decides how the world speaks of you, and who you might one day walk the Dao beside.',
  },
  {
    target: ['[data-tour="name"]'],
    scroll: true,
    title: 'And your name',
    body: 'Type a name. Both can be changed later from the Character page.',
  },
  {
    target: ['[data-tour="race"]'],
    scroll: true,
    title: 'What you were born as',
    body: 'Each race has a strength and a price. This life keeps it, and you choose again at every rebirth. Then Next shows what heaven gave you, your manual and martial path, and a last look before you begin.',
  },
];

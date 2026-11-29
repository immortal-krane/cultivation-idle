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
import { SECRET_BODY_BY_ID } from '../../data/secretBodies';
import { earnedSecretBodies } from '../../engine/systems/secretBodies';
import { newSeed } from '../../engine/rng';
import { ROOT_REROLLS, rollPhysique, rollSpiritRoot, rootMultiplier } from '../../engine/systems/character';
import { manualCompatibility } from '../../engine/systems/cultivation';
import { birthPerks, type BirthPerks } from '../../engine/systems/legacy';
import { luckLabel, misfortuneBonus, rollInnateLuck } from '../../engine/systems/luck';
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
import { useSettings } from '../../platform/settings';
import { introSeen, PROLOGUE_INTRO } from '../../engine/systems/tutorial';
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
  /** A secret body earned by a deed (roadmap stage 54), chosen in place of heaven's roll; null for the roll. */
  body: string | null;
}

const EMPTY: Draft = { step: 'identity', name: '', gender: null, race: 'human', manual: null, path: null, body: null };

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
  };
}

const NAME_MAX = 24;

export function CharacterCreation() {
  const game = useGame();
  const s = game.state;
  const { fate, rerolls, testAgain, draft, set } = useBirthDraft();
  const top = useRef<HTMLDivElement>(null);
  const goTo = (step: Step) => {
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
    game.createCharacter({ name, gender, root: fate.root, physique: born.physique, luck: fate.luck, manual, path, race });
    clearBirthRoll(game.storageKey, s.legacy.lives);
  };

  return (
    <div className="creation">
      {/* The cultivator on the cliff, as on the title screen: the same road, one step further. */}
      {headerArt('cultivation') && <img className="creation-art" src={headerArt('cultivation')} alt="" aria-hidden="true" />}
      <div className="creation-inner" ref={top}>
        <CreationHeader lives={s.legacy.lives} step={step} goTo={goTo} />
        {step === 'identity' && (
          <IdentityStep name={name} gender={gender} race={race} element={manual ? MANUALS[manual].element : null} onChange={set} />
        )}
        {step === 'gift' && <GiftStep fate={fate} rerolls={rerolls} reborn={reborn} onTestAgain={testAgain} secret={secret} onSecret={(body) => set({ body })} />}
        {step === 'path' && <PathStep fate={fate} manual={manual} path={path} onChange={set} />}
        {step === 'review' && <ReviewStep fate={born} draft={draft} missing={missing} goTo={goTo} />}
        <CreationNav step={step} missing={missing} goTo={goTo} begin={begin} />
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
  const [draft, setDraft] = useState<Draft>(() => readDraft(start.draft));
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  useEffect(() => {
    saveBirthRoll(game.storageKey, lives, { fate, seed: rng.seed, used, draft });
  }, [game.storageKey, lives, fate, rng, used, draft]);
  const testAgain = () => {
    setFate(roll(rng, birthPerks(game.state)));
    setUsed(used + 1);
    // The manuals that suit a root change with it, so the one picked for the old root is let go.
    set({ manual: null });
  };
  return { fate, rerolls: ROOT_REROLLS + birthPerks(s).rerolls - used, testAgain, draft, set };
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

/** Back, and Next or Begin, with what is still missing on the last step. */
function CreationNav({ step, missing, goTo, begin }: { step: Step; missing: string[]; goTo: (s: Step) => void; begin: () => void }) {
  const at = STEPS.findIndex((x) => x.id === step);
  const last = step === 'review';
  return (
    <>
      <div className="spread wrap creation-nav">
        <button type="button" disabled={at === 0} onClick={() => goTo(STEPS[at - 1].id)}>
          ← Back
        </button>
        {last ? (
          <button className="primary" disabled={missing.length > 0} title={missing.length ? `Still to choose: ${missing.join(', ')}` : undefined} onClick={begin}>
            Begin cultivating
          </button>
        ) : (
          <button className="primary" onClick={() => goTo(STEPS[at + 1].id)}>
            Next: {STEPS[at + 1].label} →
          </button>
        )}
      </div>
      {last && missing.length > 0 && <span className="warning-text text-sm creation-missing">Still to choose: {missing.join(', ')}.</span>}
    </>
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
function GiftStep({
  fate,
  rerolls,
  reborn,
  onTestAgain,
  secret,
  onSecret,
}: {
  fate: Fate;
  rerolls: number;
  reborn: boolean;
  onTestAgain: () => void;
  secret: string | null;
  onSecret: (body: string | null) => void;
}) {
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
        <div className="faint text-xs">
          Fortune colours every roll: breakthroughs, the quality of your foundation and core, rare finds and tribulation lightning.
          {misfortuneBonus(fate.luck) > 0 && ` Hardened by misfortune: under 50, you cultivate ${misfortuneBonus(fate.luck)}% faster.`}
        </div>
        {physique ? (
          <div className="physique">
            <div className={physique.rank >= HEAVEN_RANK ? 'gold' : physique.rank > 1 ? 'jade' : 'muted'}>
              {physique.price ? '✨ A body heaven gave you, at a price: ' : physique.rank >= HEAVEN_RANK ? '✨ A body heaven gave you: ' : 'Your body: '}
              {physique.name} <span className="faint text-xs">· {rankDef(physique.rank).name} rank</span>
            </div>
            <div className="muted">{physique.description}</div>
            {physique.price && (
              <div className="warning-text">
                <strong>The price:</strong> {physique.price} <span className="faint text-xs">It goes with the body if it climbs past the Heaven rank.</span>
              </div>
            )}
            {physique.modifiers.length > 0 && <ModifierList modifiers={physique.modifiers} />}
            <div className="faint text-xs">It climbs as you do, rank by rank, on the Physiques page.</div>
          </div>
        ) : (
          <div className="faint text-xs">No special body this time: an ordinary one, which the Physiques page can still raise.</div>
        )}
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
                {compat.mult === best && compat.mult > 1 && <span className="tag jade" style={{ alignSelf: 'flex-start' }}>Recommended: it matches your root</span>}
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
  const { detailChosen } = useSettings();
  const [asked, setAsked] = useState(detailChosen);
  if (reborn) return null;
  if (!introSeen(game.state, PROLOGUE_INTRO)) {
    return <StoryScene beat={STORY_BEAT_BY_ID.p0} state={game.state} art={storyArt('p0') ?? sceneArt('cultivation')} onDone={() => game.dismissIntro(PROLOGUE_INTRO)} />;
  }
  if (!asked) return <DetailChoice onChosen={() => setAsked(true)} />;
  return null;
}

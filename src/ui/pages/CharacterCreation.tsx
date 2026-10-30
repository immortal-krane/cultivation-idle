import { useState } from 'react';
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
import { clearBirthRoll, loadBirthRoll, saveBirthRoll } from '../birthRoll';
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

export function CharacterCreation() {
  const game = useGame();
  const s = game.state;
  const lives = s.legacy.lives;
  // The first roll is kept on the device, so reloading the page does not roll again.
  const [start] = useState(() => {
    const saved = loadBirthRoll(game.storageKey, lives, isFate);
    if (saved) return saved;
    const gen = { seed: newSeed() };
    const fresh = { fate: roll(gen, birthPerks(s)), seed: gen.seed, used: 0 };
    saveBirthRoll(game.storageKey, lives, fresh);
    return fresh;
  });
  const [rng] = useState(() => ({ seed: start.seed }));
  const [fate, setFate] = useState<Fate>(start.fate);
  const [used, setUsed] = useState(start.used);
  const testAgain = () => {
    const next = roll(rng, birthPerks(game.state));
    setFate(next);
    setUsed(used + 1);
    setManual(null);
    saveBirthRoll(game.storageKey, lives, { fate: next, seed: rng.seed, used: used + 1 });
  };
  const [name, setName] = useState('');
  const [manual, setManual] = useState<string | null>(null);
  const [gender, setGender] = useState<Gender | null>(null);
  const [race, setRace] = useState<RaceId>('human');
  const [path, setPath] = useState<MartialPathId | null>(null);
  const rerolls = ROOT_REROLLS + birthPerks(s).rerolls - used;
  const reborn = s.legacy.lives > 0;

  const grade = ROOT_GRADES[fate.root.grade];
  const physique = RANKED_BY_ID[fate.physique] ?? null;
  const ranked = [...STARTER_MANUALS].sort(
    (a, b) => manualCompatibility(fate.root, b).mult - manualCompatibility(fate.root, a).mult,
  );

  return (
    <div className="creation">
      {/* The cultivator on the cliff, as on the title screen: the same road, one step further. */}
      {headerArt('cultivation') && <img className="creation-art" src={headerArt('cultivation')} alt="" aria-hidden="true" />}
      <div className="creation-inner">
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <BrandRoundel size={84} label="Ascendant Dao" />
        </div>
        <h1 className="creation-title">Ascendant Dao</h1>
        <p className="muted creation-lede">
          {reborn
            ? `Life ${s.legacy.lives + 1}. The old wanderer squints at you. “You again? Your soul has walked this road ${s.legacy.lives === 1 ? 'once' : `${s.legacy.lives} times`} before…”`
            : 'An old wanderer presses a cold hand to your brow. “Let us see what the heavens gave you…”'}
        </p>

        {/* Closed like every other fold in the game. Unspent imprints are called out in the
            summary instead, so nothing is missed by it being shut. */}
        {reborn && (
          <details className="panel col">
            <summary style={{ cursor: 'pointer' }}>
              <strong>♾️ Engrave perks with Dao Imprints</strong> <span className="gold">({s.legacy.imprints} unspent)</span>
            </summary>
            <PerkShop />
          </details>
        )}

        <section className="panel col" data-tour="root">
          <div className="spread">
            <h2>Spirit Root</h2>
            <button data-tour="reroll" disabled={rerolls <= 0} onClick={testAgain}>
              Test again ({rerolls} left)
            </button>
          </div>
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
          </div>
          {physique && (
            <div className="physique">
              <div className={physique.rank >= HEAVEN_RANK ? 'gold' : physique.rank > 1 ? 'jade' : 'muted'}>
                {physique.rank >= HEAVEN_RANK ? '✨ A body heaven gave you: ' : 'Your body: '}
                {physique.name} <span className="faint text-xs">· {rankDef(physique.rank).name} rank</span>
              </div>
              <div className="muted">{physique.description}</div>
              {physique.modifiers.length > 0 && <ModifierList modifiers={physique.modifiers} />}
              <div className="faint text-xs">It climbs as you do, rank by rank, on the Physiques page.</div>
            </div>
          )}
        </section>

        <section className="panel col" data-tour="manual">
          <h2>The Wanderer’s Gift</h2>
          <div className="muted">Choose a cultivation manual. One that matches your root flows far more easily.</div>
          <div className="grid">
            {ranked.map((id) => {
              const m = MANUALS[id];
              const compat = manualCompatibility(fate.root, id);
              return (
                <button
                  key={id}
                  type="button"
                  className={`card clickable ${manual === id ? 'active' : ''}`}
                  aria-pressed={manual === id}
                  onClick={() => setManual(id)}
                >
                  <div className="spread">
                    <strong>{m.name}</strong>
                    <GradeTag grade={m.grade} />
                  </div>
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

        <section className="panel col mb-4" data-tour="path">
          <h2>How You Fight</h2>
          <div className="muted">
            Your martial path is the weapon you will spend a life on. It decides your techniques, the
            Dao your kills deepen, and which weapons are worth anything in your hands. Unlike the
            manual, <strong>this cannot be changed</strong> — not at a breakthrough, not for spirit
            stones. Only a new life.
          </div>
          <div className="grid">
            {MARTIAL_PATHS.map((id) => {
              const def = PATHS[id];
              return (
                <button
                  key={id}
                  type="button"
                  className={`card clickable ${path === id ? 'active' : ''}`}
                  aria-pressed={path === id}
                  onClick={() => setPath(id)}
                >
                  <div className="spread">
                    <strong>
                      <GameIcon src={pathArt(id)} fallback={def.icon} size={22} /> {def.name}
                    </strong>
                    <span className="muted text-sm">{def.english}</span>
                  </div>
                  <span className="jade text-sm">{def.character}</span>
                  <span className="muted text-sm">{def.description}</span>
                  <ModifierList modifiers={def.perLevel} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel col" data-tour="gender">
          <h2>Who Are You?</h2>
          <div className="gender-picker">
            {(['male', 'female'] as const).map((g) => (
              <button key={g} className={`card clickable gender-option ${gender === g ? 'active' : ''}`} onClick={() => setGender(g)}>
                <Portrait player gender={g} seed={name || 'cultivator'} element={manual ? MANUALS[manual].element : null} size={72} title={GENDER_INFO[g].name} />
                <strong>
                  {GENDER_INFO[g].icon} {GENDER_INFO[g].name}
                </strong>
              </button>
            ))}
          </div>
        </section>

        <section className="panel col" data-tour="race">
          <h2>What Were You Born As?</h2>
          <span className="muted text-sm">Each has a strength and a price. You choose again in every life.</span>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
            {RACES.map((r) => (
              <button key={r.id} className={`card clickable col ${race === r.id ? 'active' : ''}`} style={{ gap: 4, textAlign: 'left' }} aria-pressed={race === r.id} onClick={() => setRace(r.id)}>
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

        <section className="panel row wrap" data-tour="name">
          <input
            aria-label="Your name"
            placeholder="Your name, cultivator"
            value={name}
            maxLength={24}
            onChange={(e) => setName(e.target.value)}
            style={{ flex: 1, minWidth: 200 }}
          />
          <button
            className="primary"
            disabled={!manual || !path || !name.trim() || !gender}
            onClick={() => {
              if (!manual || !gender || !path) return;
              game.createCharacter({ name, gender, root: fate.root, physique: fate.physique, luck: fate.luck, manual, path, race });
              clearBirthRoll(game.storageKey, lives);
            }}
          >
            Begin cultivating
          </button>
        </section>
      </div>
      <CreationGuide reborn={reborn} />
    </div>
  );
}

/**
 * The walk through character creation.
 *
 * The first screen of the game is also its most consequential — five choices, one of which can
 * never be undone — and it used to be handed over with no explanation at all. This points at each
 * choice in turn, says in a sentence what it decides, and waits for the player to make it.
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
    body: 'Five choices make a cultivator. This will walk you through them one at a time. None of them is a trap, and only one of them is permanent.',
  },
  {
    target: ['[data-tour="root"]'],
    scroll: true,
    title: 'Your spiritual root',
    body: 'How easily qi flows into you, and which elements come naturally. A better root cultivates faster. It was rolled for you just now.',
  },
  {
    target: ['[data-tour="reroll"]'],
    scroll: true,
    title: 'Not happy with it?',
    body: 'You may test your root again a few times. Each test replaces the last, so stop when you like what you see.',
  },
  {
    target: ['[data-tour="manual"]'],
    scroll: true,
    advance: 'click',
    title: 'Choose a manual',
    body: 'Your cultivation method. The ones at the top match your root and flow best. Pick one — you can learn others later.',
  },
  {
    target: ['[data-tour="path"]'],
    scroll: true,
    advance: 'click',
    title: 'Choose how you fight',
    body: 'Your martial path decides your weapon and your techniques. This is the one choice you cannot change in this life, so pick the weapon you like the look of.',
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
    body: 'Type a name, then press Begin cultivating. The game will show you around once you are inside.',
  },
];

import { useState } from 'react';
import { MANUALS, STARTER_MANUALS } from '../../data/manuals';
import { PATHS } from '../../data/combat';
import { MARTIAL_PATHS, type MartialPathId } from '../../data/types';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { PHYSIQUES, ROOT_GRADES } from '../../data/roots';
import { newSeed } from '../../engine/rng';
import { ROOT_REROLLS, rollPhysique, rollSpiritRoot, rootMultiplier } from '../../engine/systems/character';
import { manualCompatibility } from '../../engine/systems/cultivation';
import { birthPerks, type BirthPerks } from '../../engine/systems/legacy';
import { luckLabel, rollInnateLuck } from '../../engine/systems/luck';
import { PerkShop } from './LegacyPage';
import { SealLogo } from '../art/Art';
import { Portrait } from '../art/Portrait';
import { GENDER_INFO, type Gender } from '../../data/pronouns';
import { Bar, ElementTag, GradeTag, ModifierList } from '../components';
import { useGame } from '../useGame';
import './creation.css';

/** Birth perks from past lives are read at the moment of each test, so newly engraved perks apply to the next roll. */
function roll(rng: { seed: number }, perks: BirthPerks) {
  return {
    root: rollSpiritRoot(rng, perks.purityBonus),
    physique: rollPhysique(rng, perks.physiqueChanceBonus),
    luck: Math.min(100, rollInnateLuck(rng) + perks.luckBonus),
  };
}

export function CharacterCreation() {
  const game = useGame();
  const s = game.state;
  const [rng] = useState(() => ({ seed: newSeed() }));
  const [fate, setFate] = useState(() => roll(rng, birthPerks(s)));
  const [used, setUsed] = useState(0);
  const [name, setName] = useState('');
  const [manual, setManual] = useState<string | null>(null);
  const [gender, setGender] = useState<Gender | null>(null);
  const [path, setPath] = useState<MartialPathId | null>(null);
  const rerolls = ROOT_REROLLS + birthPerks(s).rerolls - used;
  const reborn = s.legacy.lives > 0;

  const grade = ROOT_GRADES[fate.root.grade];
  const physique = PHYSIQUES.find((p) => p.id === fate.physique);
  const ranked = [...STARTER_MANUALS].sort(
    (a, b) => manualCompatibility(fate.root, b).mult - manualCompatibility(fate.root, a).mult,
  );

  return (
    <div className="creation">
      <div className="creation-inner">
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <SealLogo size={84} />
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

        <section className="panel col">
          <div className="spread">
            <h2>Spirit Root</h2>
            <button disabled={rerolls <= 0} onClick={() => { setFate(roll(rng, birthPerks(game.state))); setUsed(used + 1); setManual(null); }}>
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
          <div className="faint text-xs">
            Stronger roots cultivate faster, but the heavens send harsher tribulations to those they envy.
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
              <div className="gold">✨ Special Physique: {physique.name}</div>
              <div className="muted">{physique.description}</div>
              <ModifierList modifiers={physique.modifiers} />
            </div>
          )}
        </section>

        <section className="panel col">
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
                      {compat.label} (×{compat.mult})
                    </span>
                  </div>
                  <div className="muted text-sm">{m.description}</div>
                  <ModifierList modifiers={m.modifiers} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel col mb-4">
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

        <section className="panel col">
          <h2>Who Are You?</h2>
          <div className="gender-picker">
            {(['male', 'female'] as const).map((g) => (
              <button key={g} className={`card clickable gender-option ${gender === g ? 'active' : ''}`} onClick={() => setGender(g)}>
                <Portrait gender={g} seed={name || 'cultivator'} element={manual ? MANUALS[manual].element : null} size={72} title={GENDER_INFO[g].name} />
                <strong>
                  {GENDER_INFO[g].icon} {GENDER_INFO[g].name}
                </strong>
              </button>
            ))}
          </div>
        </section>

        <section className="panel row wrap">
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
            onClick={() =>
              manual &&
              gender &&
              path &&
              game.createCharacter({ name, gender, root: fate.root, physique: fate.physique, luck: fate.luck, manual, path })
            }
          >
            Begin cultivating
          </button>
        </section>
      </div>
    </div>
  );
}

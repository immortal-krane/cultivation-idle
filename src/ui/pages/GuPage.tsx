import { Fragment } from 'react';
import { GameIcon } from '../art/GameIcon';
import { guArt } from '../art/gameArt';
import { GU_LIST, GU_UNLOCK_TAMING_LEVEL, STARVE_DAYS } from '../../data/gu';
import { ITEMS } from '../../data/items';
import {
  capacity,
  dailyUpkeep,
  daysOfFood,
  guDef,
  guUnlocked,
  refineBlocker,
  used,
} from '../../engine/systems/gu';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, ModifierList, PageHeader } from '../components';
import { useGame } from '../useGame';

export function GuPage() {
  const game = useGame();
  const s = game.state;
  const unlocked = guUnlocked(s);

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="gu" size={32} />}
        title="Gu Cultivation"
        subtitle="Humans are the spirit of all living things; Gu are the essence of heaven and earth. Each one grants exactly one ability, and each one eats every single day."
      />

      {!unlocked ? (
        <section className="panel col">
          <h3>You do not know how yet</h3>
          <p className="muted">
            Refining something that is alive, and keeping it alive inside you, wants Beast Taming{' '}
            {GU_UNLOCK_TAMING_LEVEL}. Until then the worms would simply eat you.
          </p>
        </section>
      ) : (
        <>
          <Aperture />
          <div className="section-title">What you hold</div>
          <Held />
          <div className="section-title">What you could refine</div>
          <Refinery />
        </>
      )}
    </div>
  );
}

function Aperture() {
  const game = useGame();
  const s = game.state;
  const bill = dailyUpkeep(s);
  const short = bill.filter((b) => b.have < b.qty);

  return (
    <div className="two-col mb-4">
      <section className="panel col">
        <h3>The aperture</h3>
        <Bar
          kind="violet"
          value={used(s)}
          max={capacity(s)}
          label={`${used(s)} of ${capacity(s)} taken`}
          ariaLabel="Aperture capacity"
          tall
        />
        <span className="muted text-sm">
          Rank is weight: a rank 5 Gu takes five times the room a rank 1 does, so holding everything
          is never on the table. The aperture widens with your realm and with tempered spiritual sense.
        </span>
        <div className="kv detail-3">
          <span>Refined</span>
          <span>{s.gu.refined}</span>
          <span>Starved to death</span>
          <span className={s.gu.starved > 0 ? 'danger-text' : ''}>{s.gu.starved}</span>
        </div>
      </section>

      <section className="panel col">
        <h3>Today's bill</h3>
        {bill.length === 0 ? (
          <span className="muted">Nothing lives in you yet, so nothing is owed.</span>
        ) : (
          <>
            {/* Never hidden. A starving Gu dies in three days, and this is the list that says
                which one is starving and whether you hold what it eats. */}
            <div className="kv">
              {bill.map((b) => (
                <Fragment key={b.itemId}>
                  <span>
                    {ITEMS[b.itemId]?.icon} {ITEMS[b.itemId]?.name ?? b.itemId}
                  </span>
                  <span className={b.have < b.qty ? 'danger-text' : ''}>
                    {b.qty} a day · {b.have} held
                  </span>
                </Fragment>
              ))}
            </div>
            {short.length > 0 && (
              <span className="danger-text text-sm">
                You cannot cover this. Anything unfed for {STARVE_DAYS} days dies.
              </span>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function Held() {
  const game = useGame();
  const s = game.state;

  if (!s.gu.held.length) {
    return (
      <section className="panel col">
        <span className="muted">Your aperture is empty. Quieter, and cheaper.</span>
      </section>
    );
  }

  return (
    <div className="grid">
      {s.gu.held.map((inst) => {
        const def = guDef(inst)!;
        const food = daysOfFood(s, inst);
        return (
          <section key={inst.uid} className={`card${inst.hungryDays > 0 ? ' locked' : ''}`}>
            <div className="spread">
              <strong>
                <GameIcon src={guArt(def.id)} fallback={def.icon} size={22} /> {def.name}
              </strong>
              <span className="muted text-sm">Rank {def.rank}</span>
            </div>
            <span className="muted text-sm">{def.ability}</span>
            <ModifierList modifiers={def.modifiers} />
            <div className="kv detail-2">
              <span>Eats daily</span>
              <span>
                {def.upkeep.qty} {ITEMS[def.upkeep.itemId]?.name ?? def.upkeep.itemId}
              </span>
              <span>Food left</span>
              <span className={food <= 2 ? 'danger-text' : food <= 7 ? 'warning-text' : ''}>
                {food} {food === 1 ? 'day' : 'days'}
              </span>
            </div>
            {inst.hungryDays > 0 && (
              <span className="danger-text text-sm">
                Starving for {inst.hungryDays} of {STARVE_DAYS} days, and giving you a fraction of what it should.
              </span>
            )}
            <ConfirmButton
              className="small danger"
              question={`Release the ${def.name}? It does not survive outside you, and refining another costs the same again.`}
              confirm="Release it"
              onConfirm={() => game.releaseGu(inst.uid)}
            >
              Release
            </ConfirmButton>
          </section>
        );
      })}
    </div>
  );
}

function Refinery() {
  const game = useGame();
  const s = game.state;

  return (
    <div className="grid">
      {GU_LIST.map((def) => {
        const blocked = refineBlocker(s, def.id);
        const held = s.gu.held.some((g) => g.defId === def.id);
        return (
          <section key={def.id} className={`card${blocked && !held ? ' locked' : ''}`}>
            <div className="spread">
              <strong>
                <GameIcon src={guArt(def.id)} fallback={def.icon} size={22} /> {def.name}
              </strong>
              <span className="muted text-sm">
                Rank {def.rank} · weight {def.rank}
              </span>
            </div>
            <span className="muted text-sm">{def.description}</span>
            <span className="jade text-sm">{def.ability}</span>
            <ModifierList modifiers={def.modifiers} />
            <div className="kv detail-2">
              <span>Eats daily</span>
              <span className="warning-text">
                {def.upkeep.qty} {ITEMS[def.upkeep.itemId]?.name ?? def.upkeep.itemId}
              </span>
              <span>Beast Taming</span>
              <span>{def.tamingLevel}</span>
              <span>Spirit stones</span>
              <span className="gold">{def.refineCost.toLocaleString()}</span>
            </div>
            <div className="row wrap">
              {def.refineInputs.map((i) => (
                <span key={i.itemId} className="item-qty">
                  {ITEMS[i.itemId]?.icon} {i.qty} {ITEMS[i.itemId]?.name ?? i.itemId}
                </span>
              ))}
            </div>
            {held ? (
              <span className="jade text-sm">Already living in you.</span>
            ) : blocked ? (
              <span className="muted text-sm">{blocked}</span>
            ) : (
              <ConfirmButton
                className="primary"
                question={`Refine a ${def.name}? It will eat ${def.upkeep.qty} ${ITEMS[def.upkeep.itemId]?.name ?? def.upkeep.itemId} every day for as long as it lives, and it starves in ${STARVE_DAYS} days without.`}
                confirm="Refine it"
                onConfirm={() => game.refineGu(def.id)}
              >
                Refine
              </ConfirmButton>
            )}
          </section>
        );
      })}
    </div>
  );
}

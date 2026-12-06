import { CarryPanel } from './CarryPanel';
import { Fragment } from 'react';
import { OLD_AGE_IMPRINT_MULT } from '../../data/legacy';
import { realmStageName } from '../../data/realms';
import { RealmEmblem } from '../art/Art';
import { PerkShop } from './LegacyPage';
import { DisciplineChoice, HandsKeptChoice, KeptBeastChoice, RebirthLedgerPanel, WheelChoices } from './RebirthLedger';
import { fmt } from '../format';
import { RecordLines } from './LifeRecord';
import { useGame } from '../useGame';
import './creation.css';

/** Shown when a life has ended, until the player steps onto the wheel of reincarnation. */
export function RebirthScreen() {
  const game = useGame();
  const s = game.state;
  const life = s.legacy.ending!;
  const oldAge = life.cause === 'oldAge';
  // A season cultivator (data/rankedStart.ts): the next life is born at once with the season's fate.
  const seasonal = s.legacy.seasonal;

  return (
    <div className="creation">
      <div className="creation-inner">
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <RealmEmblem realm={life.realm} size={84} />
        </div>
        <h1 className="creation-title">{oldAge ? 'The Lamp Goes Out' : 'Returning to the Wheel'}</h1>
        <p className="muted creation-lede">
          {oldAge
            ? 'Your years are spent. As breath leaves the body, the soul slips free and drifts toward the great wheel.'
            : 'You unravel your own cultivation, thread by thread, and walk willingly into the wheel of reincarnation.'}
        </p>

        <section className="panel col">
          <h2>
            Life {life.life}: {life.name}
          </h2>
          <div className="kv">
            <span>Realm reached</span>
            <span className="gold">{realmStageName(life.realm, life.stage)}</span>
            <span>Age at the end</span>
            <span>{Math.floor(life.ageYears)} years</span>
            <span>Cause</span>
            <span>{oldAge ? 'Old age' : 'Chose reincarnation'}</span>
          </div>
          {life.marks && (
            <>
              <h3>Remembered by</h3>
              <RecordLines record={life.marks} />
            </>
          )}
        </section>

        <section className="panel col">
          <h2>Dao Imprints</h2>
          <div className="muted text-sm">
            What the soul carries out of a life: the height it reached and the quality of what it built.
          </div>
          <div className="kv">
            {life.breakdown.map((b) => (
              <Fragment key={b.label}>
                <span>{b.label}</span>
                <span>+{fmt(Math.round(b.value * 10) / 10)}</span>
              </Fragment>
            ))}
            {oldAge && (
              <>
                <span className="warning-text">Died of old age</span>
                <span className="warning-text">×{OLD_AGE_IMPRINT_MULT}</span>
              </>
            )}
          </div>
          <div className="spread wrap">
            <strong className="gold text-xl">
              +{fmt(life.imprints)} Dao Imprints
            </strong>
            <span className="muted">You have {fmt(s.legacy.imprints)} to spend.</span>
          </div>
        </section>

        <section className="panel col">
          <h2>Before you go</h2>
          <span className="muted text-sm">
            Engrave perks now. Those that carry something with you, your abode, your skills, your manuals and arts, only
            work if they are engraved before you enter the wheel.
          </span>
          <PerkShop />
        </section>

        {!seasonal && <CarryPanel />}
        {!seasonal && <WheelChoices />}
        {!seasonal && <DisciplineChoice />}
        <HandsKeptChoice />
        <KeptBeastChoice />

        <section className="panel col">
          <h2>What the wheel takes and gives</h2>
          <RebirthLedgerPanel />
        </section>

        <section className="panel row wrap">
          <span className="muted" style={{ flex: 1, minWidth: 200 }}>
            {seasonal
              ? 'In the season your next life is born at once, to the same fate as every other season cultivator, with your name and martial path. Imprints you keep can be spent on the Legacy page.'
              : 'Anything you do not spend now can still be spent when the wanderer tests your new roots.'}
          </span>
          <button className="primary" onClick={() => (seasonal ? game.turnSeasonWheel() : game.reincarnate())}>
            {seasonal ? 'Begin your next season life' : 'Enter the wheel of reincarnation'}
          </button>
        </section>
      </div>
    </div>
  );
}

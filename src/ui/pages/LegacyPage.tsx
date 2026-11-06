import { Fragment } from 'react';
import { VOLUNTARY_REALM_REQ } from '../../data/legacy';
import { ImprintTree } from './ImprintTree';
import { realmStageName, realmTitle } from '../../data/realms';
import {
  deathAge,
  effectiveLifespan,
  lifeImprintBreakdown,
  lifeImprints,
  voluntaryCheck,
} from '../../engine/systems/legacy';
import { Bar, ConfirmButton, PageHeader } from '../components';
import { fmt, fmtBar } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';


export function LegacyPage() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const mods = game.mods();
  const lifespan = effectiveLifespan(s, mods);
  const death = deathAge(s, mods);
  const voluntary = voluntaryCheck(s);
  const preview = lifeImprints(s, 'voluntary');

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="legacy" size={32} />}
        title="Legacy"
        subtitle="Every life ends. What the soul carries out of it. Dao Imprints, shapes every life that follows."
      />

      <div className="grid mb-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))' }}>
        <section className="panel col">
          <h3>The Wheel</h3>
          {/* Imprints stay at every level: they are the currency this page spends, and a page that
              hides your purse while offering you things to buy is not a simpler page. */}
          <div className="kv">
            <span>Dao Imprints</span>
            <span className="gold">
              {fmt(s.legacy.imprints)}{' '}
              <span className="faint detail-2">({fmt(s.legacy.totalImprints)} earned in total)</span>
            </span>
          </div>
          <div className="kv detail-2">
            <span>Current life</span>
            <span>{s.legacy.lives + 1}</span>
            <span>Highest realm, any life</span>
            <span>{realmTitle(Math.max(p.realm, s.legacy.highestRealm))}</span>
          </div>
        </section>

        <section className="panel col">
          <h3>Lifespan</h3>
          <Bar
            kind={p.ageYears >= lifespan ? 'hp' : 'gold'}
            value={p.ageYears}
            max={death}
            label={`${fmtBar(Math.floor(p.ageYears))} / ${fmtBar(Math.floor(lifespan))} years`}
          />
          <span className="faint text-sm">
            One year passes each real day, online or not. Past your lifespan, cultivation halves; at {fmtBar(Math.floor(death))} years this life ends.
            Break through to a higher realm or brew longevity pills to live longer.
          </span>
          {p.lifespanBonus > 0 && <span className="jade text-sm">Longevity pills: +{p.lifespanBonus.toFixed(1)} years</span>}
        </section>
      </div>

      <section className="panel col mb-4">
        <div className="spread wrap">
          <h3>Reincarnate Now</h3>
          <span className="gold">Would earn {preview} Dao Imprints</span>
        </div>
        <div className="kv detail-3">
          {lifeImprintBreakdown(s).map((b) => (
            <Fragment key={b.label}>
              <span>{b.label}</span>
              <span>+{fmt(Math.round(b.value * 10) / 10)}</span>
            </Fragment>
          ))}
        </div>
        <span className="faint text-sm">
          Scatter your cultivation and be reborn. You lose your realm, items, sect standing and skills (unless perks preserve them).
          Choosing the wheel earns full imprints; dying of old age earns 80%. Requires {realmTitle(VOLUNTARY_REALM_REQ)}.
          The perks of past lives multiply your other bonuses instead of adding to them, and Muscle Memory brings your skills back
          quickly to where this life leaves them. Your Daos are kept: what you understood wakes again as your realm can hold it.
        </span>
        <ConfirmButton
          className="danger"
          disabled={!voluntary.ok}
          title={voluntary.reason}
          question={`End this life and reincarnate for ${preview} Dao Imprints? Everything not protected by a perk is lost.`}
          confirm="End this life"
          onConfirm={() => game.endLife()}
        >
          {voluntary.ok ? 'End this life and reincarnate' : voluntary.reason}
        </ConfirmButton>
      </section>

      <PerkShop />

      {s.legacy.pastLives.length > 0 && (
        <section className="panel col mt-4">
          <h3>Past Lives</h3>
          <div className="kv detail-3">
            {[...s.legacy.pastLives].reverse().map((life) => (
              <Fragment key={life.life}>
                <span>
                  Life {life.life}: {life.name}
                </span>
                <span>
                  {realmStageName(life.realm, life.stage)} · {Math.floor(life.ageYears)} yrs · {life.cause === 'oldAge' ? 'old age' : 'reincarnated'} ·{' '}
                  <span className="gold">+{life.imprints}</span>
                </span>
              </Fragment>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** The imprint tree (ImprintTree.tsx), here, at rebirth and at character creation. */
export function PerkShop() {
  return <ImprintTree />;
}

import { Fragment } from 'react';
import { ECHO_BY_ID, TURNING_CAP, TURNING_PCT, VOLUNTARY_REALM_REQ, VOW_BY_ID } from '../../data/legacy';
import { ImprintTree } from './ImprintTree';
import { realmStageName, realmTitle } from '../../data/realms';
import {
  deathAge,
  effectiveLifespan,
  lifeImprintBreakdown,
  lifeImprints,
  voluntaryCheck,
  vowKept,
  wheelTurnings,
} from '../../engine/systems/legacy';
import { MAX_OFFLINE_SEC } from '../../engine/game';
import { Bar, ConfirmButton, PageHeader } from '../components';
import { fmt, fmtBar } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { RebirthLedgerPanel } from './RebirthLedger';


export function LegacyPage() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const mods = game.mods();
  const lifespan = effectiveLifespan(s, mods);
  const death = deathAge(s, mods);
  const voluntary = voluntaryCheck(s);
  const preview = lifeImprints(s, 'voluntary');
  const turned = wheelTurnings(s);
  const echo = ECHO_BY_ID[s.legacy.echo ?? ''];
  const vow = VOW_BY_ID[s.legacy.vow ?? ''];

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
          {turned > 0 && (
            <div className="kv">
              <span>The wheel's turnings</span>
              <span className="jade">
                {turned} of {TURNING_CAP}: +{turned * TURNING_PCT}% cultivation and skill XP
              </span>
            </div>
          )}
          {echo && (
            <div className="kv">
              <span>{echo.name}</span>
              <span className="jade">{echo.description}</span>
            </div>
          )}
          {vow && (
            <div className="kv">
              <span>{vow.name}</span>
              <span className="warning-text">
                {vow.description}. +{vow.imprintPct}% imprints {vowKept(s) ? 'when this life ends' : `only if you reach ${realmTitle(s.legacy.highestRealm)}`}
              </span>
            </div>
          )}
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
            One year passes each real day, and time away counts for up to {MAX_OFFLINE_SEC / 3600} hours. Past your lifespan, cultivation halves; at {fmtBar(Math.floor(death))} years this life ends.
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
        <RebirthLedgerPanel />
        <span className="faint text-sm">
          Choosing the wheel earns full imprints; dying of old age earns 80%. Requires {realmTitle(VOLUNTARY_REALM_REQ)}. The perks of past
          lives multiply your other bonuses instead of adding to them.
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

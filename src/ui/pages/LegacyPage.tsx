import { DISCIPLINE_BY_ID, DISCIPLINES } from '../../data/disciplines';
import { disciplineProgress } from '../../engine/systems/disciplines';
import { CarryPanel } from './CarryPanel';
import { CommitmentExample, CommitmentStanding } from '../FoundationsCarry'; // the Foundations audit, 8 Dec 2026
import { ImprintPanel } from './ImprintPanel';
import { SEASON_REBIRTH_REALM } from '../../data/rankedStart';
import { Fragment } from 'react';
import { RoutesPanel } from './RoutesPanel';
import { CarryTag } from '../CarryTag';
import { ORIGIN_BY_ID, STORY_BEAT_BY_ID, STORY_ORDER } from '../../data/story';
import type { LifeStory } from '../../engine/state';
import { ECHO_BY_ID, TURNING_CAP, TURNING_PCT, VOLUNTARY_REALM_REQ, VOW_BY_ID } from '../../data/legacy';
import { ImprintTree } from './ImprintTree';
import { realmStageName, realmTitle } from '../../data/realms';
import { ageless } from '../../engine/systems/beyondPath';
import {
  deathAge,
  effectiveLifespan,
  lifeImprintBreakdown,
  lifeImprints,
  voluntaryCheck,
  vowKept,
  wheelTurnings,
  longevityPillYears,
} from '../../engine/systems/legacy';
import { MAX_OFFLINE_SEC } from '../../engine/game';
import { legacyTotals, nextMilestones } from '../../engine/systems/legacyPlan';
import { Bar, ConfirmButton, ModifierList, PageHeader, PageTabs } from '../components';
import { usePageTab } from '../usePageTab';
import { describeModifier, fmt, fmtBar } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { HandsKeptChoice, KeptBeastChoice, RebirthLedgerPanel } from './RebirthLedger';
import { DeedsRecord, LeftInTheWorld, PastRecordFold, ThisLifeRecord } from './LifeRecord';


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
  const discipline = DISCIPLINE_BY_ID[s.legacy.discipline ?? ''];
  const disciplinesKept = DISCIPLINES.filter((d) => s.legacy.disciplinesKept?.[d.id]);
  // Three rooms (the UI review, 2026-12-09): what this life is and carries, the Imprint Tree as a
  // workspace of its own, and ending the life apart from everyday spending.
  const [tab, setTab] = usePageTab('legacy', LEGACY_TABS, 'life');

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="legacy" size={32} />}
        title="Legacy"
        subtitle="Every life ends. What the soul carries out of it, its Dao Imprints, shapes every life that follows."
      />

      <PageTabs
        label="Legacy"
        tabs={[
          ['life', 'This life'],
          ['imprints', `Spend imprints (${fmt(s.legacy.imprints)})`],
          ['wheel', 'End this life'],
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'life' && (
      <>
      <div className="grid mb-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))' }}>
        <section className="panel col">
          <h2 className="h3">The Wheel</h2>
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
                {turned} of {TURNING_CAP}: +{turned * TURNING_PCT}% cultivation and skill XP <CarryTag thing="wheel" />
              </span>
            </div>
          )}
          {echo && (
            <div className="kv">
              <span>{echo.name}</span>
              <span className="jade">
                {echo.description} <CarryTag thing="echo" />
                {/* A worked example (the Foundations audit, 8 Dec 2026). */}
                <CommitmentExample id={echo.id} />
              </span>
            </div>
          )}
          {vow && (
            <div className="kv">
              <span>{vow.name}</span>
              <span className="warning-text">
                {vow.description}. +{vow.imprintPct}% imprints {vowKept(s) ? 'when this life ends' : `only if you reach ${realmTitle(s.legacy.highestRealm)}`} <CarryTag thing="vow" />
                {/* A worked example, and whether this life keeps it (the Foundations audit, 8 Dec 2026). */}
                <CommitmentExample id={vow.id} />
                <CommitmentStanding kind="vow" />
              </span>
            </div>
          )}
          {discipline && (
            <div className="kv">
              <span>{discipline.name}</span>
              <span className="col" style={{ gap: 4 }}>
                <span className="warning-text">
                  {discipline.rule} Goal: {discipline.goal} {disciplineProgress(s)} <CarryTag thing="discipline" />
                </span>
                {/* A worked example, and whether this life still keeps it (the Foundations audit, 8 Dec 2026). */}
                <CommitmentExample id={discipline.id} />
                <CommitmentStanding kind="discipline" />
                <ConfirmButton
                  className="small"
                  question={`Set the discipline of ${discipline.name} down? This life goes on as any other, and its reward is not earned this life.`}
                  confirm="Set it down"
                  onConfirm={() => game.setDisciplineDown()}
                >
                  Set it down
                </ConfirmButton>
              </span>
            </div>
          )}
          {disciplinesKept.map((d) => (
            <div key={d.id} className="kv">
              <span>
                {d.name}, kept in life {s.legacy.disciplinesKept[d.id]}
              </span>
              <span className="jade">
                {d.reward} <CarryTag thing="disciplineKept" />
              </span>
            </div>
          ))}
          <LegacyBonuses />
        </section>

        <section className="panel col">
          <h2 className="h3">Lifespan</h2>
          {/* The last realm has no end to count toward: its years read as a death date and a pill hint (review, 2026-11-28). */}
          {ageless(s) ? (
            <span className="jade">Ageless. {fmtBar(Math.floor(p.ageYears))} years lived, and no year of them counted against you.</span>
          ) : (
            <>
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
            </>
          )}
          {p.lifespanBonus > 0 && <span className="jade text-sm">Longevity pills: +{fmt(Math.round((p.lifespanBonus + longevityPillYears(s)) * 10) / 10)} years</span>}
        </section>
      </div>

      <ThisLifeRecord />
      <DeedsRecord />
      <LeftInTheWorld />
      </>
      )}

      {tab === 'wheel' && (
      <section className="panel col mb-4">
        <div className="spread wrap">
          <h2 className="h3">Reincarnate Now</h2>
          <span className="gold">Would earn {preview} Dao Imprints</span>
        </div>
        <Milestones />
        <div className="kv detail-3">
          {lifeImprintBreakdown(s).map((b) => (
            <Fragment key={b.label}>
              <span>{b.label}</span>
              <span>+{fmt(Math.round(b.value * 10) / 10)}</span>
            </Fragment>
          ))}
        </div>
        <RebirthLedgerPanel />
        <HandsKeptChoice />
        <KeptBeastChoice />
        <WhenItCounts />
        <span className="faint text-sm">
          Choosing the wheel earns full imprints; dying of old age earns 80%.{' '}
          {s.legacy.seasonal
            ? `In a season: from ${realmTitle(SEASON_REBIRTH_REALM)} on, and only from deeper than any earlier life ended. Every life is born to the season's fate, so the Fortune perks are closed.`
            : `Requires ${realmTitle(VOLUNTARY_REALM_REQ)}.`}{' '}
          The perks of past lives multiply your other bonuses instead of adding to them.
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
      )}

      {tab === 'imprints' && (
        <>
          <PerkShop />
          {!s.legacy.seasonal && <CarryPanel className="mt-4" />}
          {!s.legacy.seasonal && <ImprintPanel className="mt-4" />}
          <RoutesPanel />
        </>
      )}

      {tab === 'life' && s.legacy.pastLives.length > 0 && (
        <section className="panel col mt-4">
          <h2 className="h3">Past Lives</h2>
          {/* Every level of detail: a record of each life is what this list is for (roadmap stage 46). */}
          <div className="kv">
            {[...s.legacy.pastLives].reverse().map((life) => (
              <Fragment key={life.life}>
                <span>
                  Life {life.life}: {life.name}
                </span>
                <span>
                  {realmStageName(life.realm, life.stage)} · {Math.floor(life.ageYears)} yrs · {life.cause === 'oldAge' ? 'old age' : 'reincarnated'} ·{' '}
                  <span className="gold">+{fmt(life.imprints)}</span>
                  {life.marks && <PastRecordFold record={life.marks} />}
                  {life.story && <LifeStoryFold story={life.story} />}
                </span>
              </Fragment>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const LEGACY_TABS = ['life', 'imprints', 'wheel'] as const;

/** A past life's story as it stood when that life ended (roadmap stage 45): its origin, world and choices. */
function LifeStoryFold({ story }: { story: LifeStory }) {
  const origin = story.origin ? ORIGIN_BY_ID[story.origin] : null;
  const made = Object.entries(story.choices)
    .map(([beatId, choiceId]) => {
      const beat = STORY_BEAT_BY_ID[beatId];
      const choice = beat?.choices?.find((c) => c.id === choiceId);
      return beat && choice ? { beatId, title: beat.title, label: choice.label } : null;
    })
    .filter((c) => c !== null)
    .sort((a, b) => STORY_ORDER.indexOf(a.beatId) - STORY_ORDER.indexOf(b.beatId));
  return (
    <details className="art-fold">
      <summary>Their story</summary>
      <span className="text-sm">
        {origin ? `${origin.name}. ` : ''}
        {story.world === 'open' ? 'Born under an open heaven. ' : story.world === 'throne' ? "Born under heaven's new throne. " : 'Born under the seal. '}
        {story.told} {story.told === 1 ? 'scene' : 'scenes'} read{story.passed > 0 ? `, ${story.passed} passed by` : ''}.
      </span>
      {made.length > 0 ? (
        <ul className="text-sm">
          {made.map((c) => (
            <li key={c.beatId}>
              {c.title}: <strong>{c.label}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <span className="faint text-sm">No choices made in that life.</span>
      )}
    </details>
  );
}

/** The imprint tree (ImprintTree.tsx), here, at rebirth and at character creation. */
export function PerkShop() {
  return <ImprintTree />;
}

/**
 * What your past lives give now, as the game applies it (legacyPlan.ts, legacyTotals): the layers
 * multiply, so past lives at +50% and the wheel at +4% come to +56%, and the line says so (review F30).
 */
function LegacyBonuses() {
  const totals = legacyTotals(useGame().state);
  if (!totals.length) return null;
  const r = (n: number) => Math.round(n * 10) / 10;
  return (
    <div className="col stack-1">
      <span className="faint text-xs">Everything your past lives give, together, working now</span>
      <ModifierList modifiers={totals.map((t) => ({ key: t.key, value: r(t.value) }))} />
      {totals
        .filter((t) => t.layers.length > 1)
        .map((t) => (
          <span key={t.key} className="faint text-xs">
            {describeModifier(t.key, r(t.value)).split(' ').slice(1).join(' ')}: {t.layers.map((l) => `${l.name} +${r(l.pct)}%`).join(' × ')}. They multiply, so
            together {describeModifier(t.key, r(t.value)).split(' ')[0]}.
          </span>
        ))}
    </div>
  );
}

/** The next milestone (review topic 25): what climbing a stage or a realm further would add to this life's imprints. */
function Milestones() {
  const s = useGame().state;
  const next = nextMilestones(s).filter((m) => m.more > 0);
  if (!next.length) return null;
  return (
    <div className="kv">
      {next.map((m) => (
        <Fragment key={m.label}>
          <span>Reach {m.label}</span>
          <span>
            <span className="gold">{fmt(m.imprints)}</span> <span className="faint">(+{fmt(m.more)})</span>
          </span>
        </Fragment>
      ))}
    </div>
  );
}

/**
 * When each part of a legacy starts to count (review topic 25): nothing here is active before its
 * time, and the page says which time that is.
 */
function WhenItCounts() {
  return (
    <details>
      <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
        When each part counts
      </summary>
      <div className="kv text-sm" style={{ marginTop: 6 }}>
        <span>Soul perks (round nodes)</span>
        <span>The moment you engrave them, in this life and every one after (<CarryTag thing="engraved" />)</span>
        <span>Birth perks (square nodes)</span>
        <span>At your next birth: a reroll, purity, fortune, stones</span>
        <span>Carried perks (leaf-shaped nodes)</span>
        <span>In the next life, from something you did in this one</span>
        <span>Dao Imprints</span>
        <span>When this life ends, to spend in the next</span>
        <span>A turn of the wheel</span>
        <span>From the next life on, if this life climbs near your best</span>
        <span>Your Echo</span>
        <span>Chosen at a birth, for the life you are born into; it stays until you choose again (<CarryTag thing="echo" />)</span>
        <span>A Vow</span>
        <span>Sworn at a birth: its hardship all that life, its imprints when it ends, if kept (<CarryTag thing="vow" />)</span>
      </div>
    </details>
  );
}

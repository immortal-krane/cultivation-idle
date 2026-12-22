import { chancePct } from '../oddsText';
import { OnFootNote } from '../OnFootNotes'; // the Foundations audit, 8 Dec 2026
import { DispatchNote, FieldNote, RosterSummary, SectFirstStep } from '../SectFirstStep'; // the Foundations audit, 8 Dec 2026: first order, roster at a glance, what a dispatch leaves at the gate
import { Fragment, lazy, useState } from 'react';
import { campaignBlocker, campaignMight, campaignOdds, lowerRealmsShut, outerRoom, realmDefence, SCRIPTURE_EVERY, workedRealms } from '../../engine/systems/lowerRealms';
import { OUTER_BANDS, LOWER_REALMS_TOTAL } from '../../data/lowerRealms';
import { itemStatLines } from '../itemStats';
import { useOutdoor } from '../../platform/edition';
import { ITEMS } from '../../data/items';
import {
  discipleCap,
  discipleOutput,
  DUTIES,
  FOUND_COST,
  HALLS,
  hallUpgradeCost,
  hallUpgradeInputs,
  discipleRealmCap,
  DISCIPLE_LAG,
  groundsCost,
  hallCap,
  MAX_GROUNDS,
  BANQUET_EVERY_DAYS,
  BANQUET_LOYALTY,
  DISBAND_WAIT_DAYS,
  LOYALTY_DRIFT_DOWN,
  LOYALTY_DRIFT_UP,
  sectBand,
  raidPower,
  RAID_SWING,
  recruitIntervalDays,
  reputationTier,
  SPECIALTIES,
  TOURNAMENT_REPUTATION_CAP,
  type Duty,
} from '../../data/ownSect';
import { ROOT_GRADES } from '../../data/roots';
import type { RootGrade } from '../../data/types';
import type { DiscipleState } from '../../engine/state';
import { ERRANDS, type ErrandKind } from '../../data/sectLife';
import { ALLY_AT, ALLY_LAPSE, regardLabel, STRIKE_DAYS, WINS_FOR_PEACE } from '../../data/diplomacy';
import { MORTAL_SECTS, SECT_BY_ID, type Alignment } from '../../data/sects';
import { allianceBlocker, allyHelp, giftBlocker, giftPrice, peaceBlocker, peacePrice, peaceTribute, regardBase, relationOf, strikeBlocker, strikeOdds, warBlocker } from '../../engine/systems/diplomacy';
import { DAY_REAL_SEC } from '../../data/time';
import { errandChoices, requestView, traitOf } from '../../engine/systems/sectLife';
import { regionName } from '../../engine/systems/place';
import { canTakeDisciples, PROMOTE_LOYALTY, promoteBlocker } from '../../engine/systems/lineage';
import {
  banquetBlocker,
  banquetCost,
  foundBlocker,
  hallLevel,
  loyaltyRises,
  hallUpgradeBlocker,
  isNewcomer,
  NEWCOMER_DAYS,
  ownSectModifiers,
  raidEvery,
  sectDefence,
  sectGroundsBlocker,
  sectRealm,
  bandCoreTier,
  herdedCore,
  termsBlocker,
  TERMS_DISCIPLES,
  veinOfferedBy,
  ownShelfBlocker,
  ownShelves,
  discipleGiftBlocker,
  eliteBlocker,
  eliteCandidates,
  GATE_ROOTS,
  submittedTribute,
  monthlySectStones,
  SUBMITTED_SHARE,
  type PeaceTerm,
} from '../../engine/systems/ownSect';
import { GiftPicker } from '../GiftPicker';
import { CodexTick, LearnedTag, UpgradeTag } from '../ItemTip';
import { Shelves, type Order } from './SettlementPanel';
import { inKind } from '../itemGroups';
import { compareItems } from '../../data/itemNames';
import { HALL_BY_ID } from '../../data/ownSect';
import { REALMS, realmTitle } from '../../data/realms';
import { PageGlyph } from '../art/Art';
import { ConfirmButton, ModifierList, PageHeader, SteadySelect } from '../components';
import { coreId } from '../../data/beastCores';
import { useScrollCue } from '../useScrollCue';
import { fmt, pct, fmtInt } from '../format';
import { useGame } from '../useGame';
import { SECT_TOURNAMENT_MIN, sectTournamentBlocker, sectTournamentPurse, type SectTournamentReport } from '../../engine/systems/sectTournament';
import { VEINS, veinAssaultRequired } from '../../data/veins';
import { assaultBlocker, holderName, isYours, sectMight, yourVeins } from '../../engine/systems/veins';
import { LoadingThree } from '../LoadingScroll';
import { QtyBuy } from '../QtyBuy';
import { DEED_WORDS, NATURE_BY_ID } from '../../data/natures';
import { isHeld, sectKey } from '../../engine/systems/natures';

const WalkMode = lazy(() => import('../../world3d/WalkMode'));

/** `meet`: arrived from the raid warning, to go straight down to the gate (Roadmap stage 3). */
export function OwnSectPage({ meet = false, onMet }: { meet?: boolean; onMet?: () => void }) {
  const game = useGame();
  return game.state.ownSect.founded ? <RunSect meet={meet} onMet={onMet} /> : <FoundSect />;
}

// ── Founding ─────────────────────────────────────────────────────────

function FoundSect() {
  const game = useGame();
  const s = game.state;
  const blocker = foundBlocker(s);
  const [name, setName] = useState('');
  const [alignment, setAlignment] = useState<Alignment>('neutral');
  const [specialty, setSpecialty] = useState(SPECIALTIES[0].id);

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="sect" size={32} />}
        title="Found a Sect"
        subtitle="Every one of the old six began as one cultivator on an empty mountain, and most of them are not proud of how."
      />

      <div className="two-col">
        <section className="panel col">
          <h2 className="h3">Your own mountain</h2>
          <p className="muted">
            A sect is not a building. It is disciples who believe you know something they do not, and a
            spirit vein deep enough to keep them fed. Raise it and you stop answering to elders; you start
            being one.
          </p>
          <div className="kv detail-2">
            <span>Realm required</span>
            <span className={s.player.realm >= 4 ? 'jade' : 'danger-text'}>{realmTitle(4)}</span>
            <span>Cost</span>
            <span className={s.spiritStones >= FOUND_COST ? 'jade' : 'danger-text'}>
              {fmtInt(FOUND_COST)} spirit stones
            </span>
          </div>

          {blocker ? (
            <span className="warning-text">{blocker}</span>
          ) : (
            <>
              <label className="col stack-1">
                <span className="muted text-sm">Sect name</span>
                <input
                  value={name}
                  maxLength={28}
                  placeholder=""
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="col stack-1">
                <span className="muted text-sm">Alignment</span>
                <select value={alignment} onChange={(e) => setAlignment(e.target.value as Alignment)}>
                  <option value="righteous">Righteous</option>
                  <option value="neutral">Neutral</option>
                  <option value="demonic">Demonic</option>
                </select>
              </label>

              <button
                className="primary"
                disabled={!name.trim()}
                onClick={() => game.foundOwnSect(name, alignment, specialty)}
              >
                Raise the first hall
              </button>
            </>
          )}
        </section>

        <section className="panel col">
          <h2 className="h3">What the sect will be known for</h2>
          <span className="muted text-sm">Chosen once, and it shapes everything after.</span>
          {SPECIALTIES.map((sp) => (
            <button
              key={sp.id}
              className={`card clickable${specialty === sp.id ? ' active' : ''}`}
              onClick={() => setSpecialty(sp.id)}
              aria-pressed={specialty === sp.id}
            >
              <strong>{sp.name}</strong>
              <span className="muted text-sm">{sp.description}</span>
              <ModifierList modifiers={sp.modifiers} />
            </button>
          ))}
        </section>
      </div>
    </div>
  );
}

/**
 * The gate against the raids that come for it, in numbers, so a player can see whether more guards
 * or a higher formation would hold, instead of finding out from the chronicle.
 */
function RaidOutlook() {
  const s = useGame().state;
  const sect = s.ownSect;
  if (sect.reputation < 150) {
    return (
      <>
        <span>Gate</span>
        <span>No raids yet. The old sects will notice you at Minor Sect.</span>
      </>
    );
  }
  const power = raidPower(sect.reputation);
  const low = Math.round(power * (1 - RAID_SWING));
  const high = Math.round(power * (1 + RAID_SWING));
  const gate = sectDefence(s);
  const verdict = gate >= high ? 'holds against any of them' : gate >= low ? 'holds against some' : 'cannot hold';
  return (
    <>
      <span>Gate</span>
      <span>
        {gate.toLocaleString()}, against raids of {low.toLocaleString()} to {high.toLocaleString()}: {verdict}
      </span>
      <span>Next raid</span>
      <span>
        {sect.raid
          ? sect.raid.endsAt === null
            ? `On the road now, from the ${sect.raid.from}`
            : `At the gate now, from the ${sect.raid.from}`
          : `in ${Math.max(0, raidEvery(s) - sect.raidDays)} days`}
      </span>
    </>
  );
}

// ── Running it ───────────────────────────────────────────────────────

type Tab = 'halls' | 'disciples' | 'sects' | 'veins' | 'realms' | 'chronicle';

function RunSect({ meet, onMet }: { meet: boolean; onMet?: () => void }) {
  const game = useGame();
  const s = game.state;
  const sect = s.ownSect;
  const tier = reputationTier(sect.reputation);
  const [tab, setTab] = useState<Tab>('halls');
  const tabsCue = useScrollCue<HTMLDivElement>();
  // Your sect's grounds are out of doors: the website's, not itch's (platform/edition.ts).
  const walkOn = useOutdoor();
  const [walked, setWalked] = useState(false);
  const walking = walked || meet;
  const pendingItems = Object.entries(sect.pending.items);
  const hasPending = sect.pending.stones > 0 || pendingItems.length > 0;

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="sect" size={32} />}
        title={sect.name}
        subtitle={`${tier.name}. ${tier.description}`}
      >
        {/* Your sect as a place (Roadmap stage 3): its halls standing, its disciples at their duties. */}
        {walkOn && (
          <button onClick={() => setWalked(true)}>
            {sect.raid && sect.raid.endsAt === null ? '⚔️ Meet the raiders at the gate' : '🏯 Walk your sect'}
          </button>
        )}
        {/* the Foundations audit, 8 Dec 2026: what only the sect walk offers, and where leaving returns you. */}
        {walkOn && <OnFootNote place="sect" />}
      </PageHeader>
      {walking && walkOn && (
        <LoadingThree label={`Walking up to ${sect.name}…`} onReturn={() => setWalked(false)}>
          <WalkMode
            home
            onLeave={() => {
              setWalked(false);
              onMet?.();
            }}
          />
        </LoadingThree>
      )}

      <SectRequest />
      {/* the Foundations audit, 8 Dec 2026: the founder's first concrete order, one line and one button. */}
      <SectFirstStep />

      <div className="two-col mb-4">
        <section className="panel col">
          <h2 className="h3">Standing</h2>
          <div className="kv detail-2">
            <span>Reputation</span>
            <span>{sect.reputation.toLocaleString()}</span>
            <span>Disciples</span>
            <span>
              {sect.disciples.length} / {discipleCap(hallLevel(s, 'discipleHall'), sect.grounds ?? 0)}
            </span>
            <span>Next recruit</span>
            <span>
              {sect.disciples.length >= discipleCap(hallLevel(s, 'discipleHall'), sect.grounds ?? 0)
                ? 'Hall is full'
                : sect.gateOpen === false
                  ? 'The gate is closed'
                  : `${Math.max(0, recruitIntervalDays(hallLevel(s, 'discipleHall'), sect.reputation) - sect.recruitDays)} days`}
            </span>
            <span>Raids</span>
            <span>
              {sect.raidsWon} held, {sect.raidsLost} lost
            </span>
            <RaidOutlook />
          </div>
          <ModifierList modifiers={ownSectModifiers(s)} />
        </section>

        <section className="panel col">
          <h2 className="h3">Tribute</h2>
          <MonthlyStones />
          {hasPending ? (
            <>
              {sect.pending.stones > 0 && (
                <strong>{fmtInt(Math.floor(sect.pending.stones))} spirit stones</strong>
              )}
              <div className="row wrap">
                {pendingItems.map(([id, qty]) => (
                  <span key={id} className="item-qty">
                    {ITEMS[id]?.icon} {qty} {ITEMS[id]?.name ?? id}
                  </span>
                ))}
              </div>
              <button className="primary" onClick={() => game.collectSectIncome()}>
                Collect
              </button>
            </>
          ) : sect.autoCollect ? (
            <span className="muted">Nothing waiting: what the sect earns is sent straight to your ring.</span>
          ) : (
            <span className="muted">
              Nothing waiting. Raise a Treasure Vault, and set disciples to gathering, and the mountain will
              start paying for itself.
            </span>
          )}
          <label className="row text-sm" style={{ gap: 6 }}>
            <input type="checkbox" checked={!!sect.autoCollect} onChange={(e) => game.setSectAutoCollect(e.target.checked)} />
            Send what the sect earns straight to my ring
          </label>
          {sect.lastRaid && (
            <span className={sect.lastRaid.won ? 'muted text-sm' : 'danger-text text-sm'}>
              {sect.lastRaid.text}
            </span>
          )}
        </section>
      </div>

      <div className="tabs" role="tablist" aria-label="Sect sections" ref={tabsCue}>
        {(
          [
            ['halls', 'Halls'],
            ['disciples', `Disciples (${sect.disciples.length})`],
            ['sects', 'The Six Sects'],
            ['veins', `Spirit Veins (${yourVeins(s).length})`],
            ['realms', 'Lower Realms'],
            ['chronicle', 'Chronicle'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'halls' && (
        <>
          <Grounds />
          <Halls />
          <OwnShelves />
          <section className="panel col mt-4">
            <span className="faint text-xs detail-2">
              Disbanding loses the halls, the grounds and every disciple, and a season ({DISBAND_WAIT_DAYS} days) must pass before you can found
              another. What the sect has waiting is collected first.
            </span>
            <div className="row">
              <ConfirmButton
                className="small danger"
                question={`Disband ${s.ownSect.name}? The halls, the grounds and every disciple are lost, and you cannot found another for ${DISBAND_WAIT_DAYS} days.`}
                confirm="Disband it"
                onConfirm={() => game.disbandSect()}
              >
                Disband the sect
              </ConfirmButton>
            </div>
          </section>
        </>
      )}
      {tab === 'disciples' && <Disciples />}
      {tab === 'sects' && <SixSects />}
      {tab === 'veins' && <Veins />}
      {tab === 'realms' && <LowerRealms />}
      {tab === 'chronicle' && <Chronicle />}
    </div>
  );
}

/**
 * The grounds (Zacksterkills: expand the sect as the abode expands): how far the mountain has been
 * taken, what the next expansion opens, and what the sect's work yields at its band.
 */
/**
 * Your sect's own shelves (systems/ownSect.ts, ownShelves): the Treasure Vault stocks the common
 * treasury, the Scripture Pavilion your path's scrolls and the libraries of sects that submitted.
 */
function OwnShelves() {
  const game = useGame();
  const s = game.state;
  const [said, setSaid] = useState<string | null>(null);
  // In kinds and in an order, as the market's shelves (Jesus Kistus Amogus: "exclude all gear or only show pills").
  const [kind, setKind] = useState('All');
  const [order, setOrder] = useState<Order>('cheap');
  const all = ownShelves(s);
  const shelves = all
    .filter((e) => inKind(e.itemId, kind))
    .sort((a, b) => (order === 'name' ? 0 : order === 'dear' ? b.price - a.price : a.price - b.price) || compareItems(a.itemId, b.itemId));
  return (
    <details className="panel col mt-4">
      <summary className="section-title">The sect’s shelves</summary>
      <span className="muted text-sm">
        Your Treasure Vault stocks what the old sects’ treasuries hold, and your Scripture Pavilion the scrolls of your sect’s path and of every sect
        that has submitted to yours, more as each hall rises. Bought with spirit stones.
      </span>
      <Shelves ids={all.map((e) => e.itemId)} kind={kind} setKind={setKind} order={order} setOrder={setOrder} notGear />
      {(['treasureVault', 'scripturePavilion'] as const).filter((hall) => shelves.some((e) => e.hall === hall)).map((hall) => (
        <div key={hall} className="col stack-1">
          <strong className="text-sm">{HALL_BY_ID[hall].name}</strong>
          {shelves
            .filter((e) => e.hall === hall)
            .map((e) => {
              const blocked = ownShelfBlocker(s, e.itemId);
              return (
                <div key={e.itemId} className="spread wrap item-row text-sm">
                  <span className="col" style={{ gap: 2, minWidth: 0 }}>
                    <span>
                      {ITEMS[e.itemId]?.icon} {ITEMS[e.itemId]?.name}
                      <CodexTick id={e.itemId} />
                      <LearnedTag id={e.itemId} />
                      <UpgradeTag id={e.itemId} />
                      {e.from && <span className="faint text-xs"> · from the {SECT_BY_ID[e.from]?.name}</span>}
                    </span>
                    {itemStatLines(e.itemId).map((line) => (
                      <span key={line} className="faint text-xs">
                        {line}
                      </span>
                    ))}
                    {/* On the row, not only on a greyed button's hover (kiratx: "even though I have the money"). */}
                    {blocked && <span className="warning-text text-xs">{blocked}</span>}
                  </span>
                  <span className="col" style={{ gap: 2, alignItems: 'flex-end' }}>
                    <span className="gold text-xs">💠 {fmt(e.price)} each</span>
                    {/* As many as you like in one press (roadmap stage 40, flawzz). */}
                    <QtyBuy
                      name={ITEMS[e.itemId]?.name ?? e.itemId}
                      itemId={e.itemId}
                      price={e.price}
                      unit="spirit stones"
                      most={e.price > 0 ? s.spiritStones / e.price : 0}
                      disabled={!!ownShelfBlocker(s, e.itemId)}
                      onBuy={(n) => game.buyFromOwnShelf(e.itemId, n) && setSaid(`${n > 1 ? `${n}× ` : ''}${ITEMS[e.itemId].name} ${n > 1 ? 'are' : 'is'} yours.`)}
                    />
                  </span>
                </div>
              );
            })}
        </div>
      ))}
      {said && <span role="status" className="text-sm">{said}</span>}
    </details>
  );
}

function Grounds() {
  const game = useGame();
  const s = game.state;
  const done = s.ownSect.grounds ?? 0;
  const blocked = sectGroundsBlocker(s);
  const band = sectBand(sectRealm(s));
  const yields = [...band.herbs, ...band.ores, band.core].map((id) => ITEMS[id]?.name ?? id);
  return (
    <section className="panel col mb-4">
      <div className="spread wrap">
        <h2 className="h3">The grounds</h2>
        <span className="faint text-xs">
          Expanded {done} of {MAX_GROUNDS}
        </span>
      </div>
      <span className="muted text-sm">
        Halls rise to level {hallCap(done)}, the sect houses {done * 2} more disciples, and they climb as far as{' '}
        {realmTitle(discipleRealmCap(done, s.player.realm))}, never past you. Once you outgrow the grounds they follow {DISCIPLE_LAG} realms behind.
      </span>
      <span className="faint text-xs detail-2">
        What the sect&rsquo;s work brings in follows its strongest disciple&rsquo;s realm: now {yields.join(', ')}.
      </span>
      {done < MAX_GROUNDS && (
        <div className="row wrap">
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.expandSectGrounds()}>
            Expand the grounds (💠 {fmt(groundsCost(done, s.player.realm))})
          </button>
          <span className="faint text-xs detail-2">Every hall a level higher, two more disciples, and a realm further for them.</span>
        </div>
      )}
    </section>
  );
}

function Halls() {
  const game = useGame();
  const s = game.state;
  const cap = hallCap(s.ownSect.grounds ?? 0);
  return (
    <div className="grid">
      {HALLS.map((h) => {
        const level = hallLevel(s, h.id);
        const blocked = hallUpgradeBlocker(s, h.id);
        const maxed = level >= cap;
        return (
          <section key={h.id} className="card">
            <div className="spread">
              <strong>
                {h.icon} {h.name}
              </strong>
              <span className="muted text-sm">
                Level {level} / {cap}
              </span>
            </div>
            <span className="muted text-sm detail-2">{h.description}</span>
            <span className="text-sm">Each level: {h.effect}</span>
            {h.id === 'beastGarden' && level > 0 && <HerdChoice />}
            {maxed ? (
              <span className="muted text-sm">{blocked ?? 'Built as high as it goes.'}</span>
            ) : (
              <>
                <div className="kv">
                  <span>Cost</span>
                  <span>{fmt(hallUpgradeCost(h, level, s.player.realm))} stones</span>
                </div>
                <div className="row wrap">
                  {hallUpgradeInputs(h, level).map((i) => (
                    <span key={i.itemId} className="item-qty">
                      {ITEMS[i.itemId]?.icon} {i.qty} {ITEMS[i.itemId]?.name ?? i.itemId}
                    </span>
                  ))}
                </div>
                {blocked ? (
                  <span className="muted text-sm">{blocked}</span>
                ) : (
                  <button onClick={() => game.upgradeSectHall(h.id)}>
                    {level === 0 ? 'Build' : 'Raise to level ' + (level + 1)}
                  </button>
                )}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}

/**
 * Which cores the Beast Garden herds (Inirlan; roadmap stage 66): the band's own, or a lower tier at
 * twice as many for each tier down.
 */
function HerdChoice() {
  const game = useGame();
  const s = game.state;
  const band = sectBand(sectRealm(s));
  const top = bandCoreTier(band);
  const now = herdedCore(s, band);
  return (
    <label className="row wrap text-sm">
      <span>Its herders bring</span>
      <SteadySelect aria-label="Cores the Beast Garden herds" value={String(now.tier)} onChange={(e) => game.setHerdCore(Number(e.target.value) === top ? null : Number(e.target.value))}>
        {Array.from({ length: top }, (_, i) => top - i).map((t) => (
          <option key={t} value={t}>
            {ITEMS[coreId(t)]?.name ?? coreId(t)}
            {t === top ? ' (its own)' : ` (×${2 ** (top - t)} as many)`}
          </option>
        ))}
      </SteadySelect>
    </label>
  );
}

/** How long ago, in the sect's days. */
function ago(days: number): string {
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
}

/**
 * Something a disciple has asked of you (systems/sectLife.ts): the words, and the answers you can
 * give. Left unanswered, it is taken as no when its days run out.
 */
function SectRequest() {
  const game = useGame();
  const view = requestView(game.state);
  const [said, setSaid] = useState<string | null>(null);
  if (!view) {
    return said ? (
      <section className="panel col mb-4" aria-label="Your answer">
        <span role="status">{said}</span>
      </section>
    ) : null;
  }
  return (
    <section className="panel col mb-4" aria-label={`${view.asker.name} asks`}>
      <h2 className="h3">{view.asker.name} asks something of you</h2>
      <span>{view.text}</span>
      <div className="row wrap">
        {view.choices.map((c, i) => (
          <button key={i} className={i === 0 ? 'primary' : undefined} disabled={!!c.blocker} title={c.blocker ?? undefined} onClick={() => setSaid(game.answerSectRequest(i))}>
            {c.label}
          </button>
        ))}
      </div>
      {view.choices.some((c) => c.blocker) && <span className="muted text-sm">{view.choices.find((c) => c.blocker)!.blocker}</span>}
      <span className="muted text-sm">
        Unanswered, it is taken as no in {view.daysLeft} {view.daysLeft === 1 ? 'day' : 'days'}.
      </span>
    </section>
  );
}

/**
 * Sending a disciple on an errand: where, and how long they will be gone. One line on their card. It
 * offers the last errand they went on, and can send them out on it again by themselves (Fordal: the
 * place had to be chosen again every time).
 */
function Errand({ uid }: { uid: number }) {
  const game = useGame();
  const d = game.state.ownSect.disciples.find((x) => x.uid === uid);
  const choices = errandChoices(game.state, uid);
  const last = d?.errand ? choices.findIndex((x) => x.kind === d.errand!.kind && x.regionId === d.errand!.regionId) : -1;
  const [pick, setPick] = useState<number | null>(null);
  if (!d) return null;
  const repeat = d.errand && (
    <label className="row text-sm" style={{ gap: 6 }}>
      <input type="checkbox" checked={d.errand.repeat} onChange={(e) => game.setErrandRepeat(uid, e.target.checked)} />
      Set out on it again when back
    </label>
  );
  // Away on an errand: only whether they go out again.
  if (d.away) return d.away.kind === 'leave' ? null : repeat || null;
  if (!choices.length) return null;
  const i = Math.min(pick ?? Math.max(0, last), choices.length - 1);
  const c = choices[i];
  return (
    <div className="col stack-1">
      <div className="row errand-row">
        <select aria-label="Errand" value={i} onChange={(e) => setPick(Number(e.target.value))} title={ERRANDS[c.kind as ErrandKind].description}>
          {choices.map((x, k) => (
            <option key={`${x.kind}:${x.regionId}`} value={k}>
              {x.label}
            </option>
          ))}
        </select>
        <button className="small" disabled={!!c.blocker} onClick={() => game.sendOnErrand(uid, c.kind, c.regionId)}>
          Send ({ERRANDS[c.kind as ErrandKind].days} days)
        </button>
      </div>
      {c.blocker && <span className="muted text-sm">{c.blocker}</span>}
      {/* the Foundations audit, 8 Dec 2026: what sending them leaves at the gate. */}
      {!c.blocker && <DispatchNote uids={[uid]} kind={c.kind as ErrandKind} />}
      {i === last && repeat}
    </div>
  );
}

/** The sect's own tournament (Dekar Light): once a month, the disciples at home fight for a purse. */
function SectTournament() {
  const game = useGame();
  const s = game.state;
  const [report, setReport] = useState<SectTournamentReport | null>(null);
  const blocked = sectTournamentBlocker(s);
  const name = (uid: number) => s.ownSect.disciples.find((d) => d.uid === uid)?.name ?? 'someone since gone';
  return (
    <div className="col stack-1" style={{ flexBasis: '100%' }}>
      <div className="row wrap">
        <ConfirmButton
          className="small"
          disabled={!!blocked}
          title={blocked ?? undefined}
          question={`Hold the sect tournament? The purse is ${fmt(sectTournamentPurse(s))} spirit stones, and every disciple at home fights.`}
          confirm="Open the ring"
          onConfirm={() => setReport(game.holdSectTournament())}
        >
          Hold the sect tournament (💠 {fmt(sectTournamentPurse(s))})
        </ConfirmButton>
        <span className="faint text-xs">
          Once a month, with {SECT_TOURNAMENT_MIN} or more at home. The champion climbs and is loyal for it, everyone who fights learns a little, and your sect&rsquo;s
          reputation rises for each of the first {TOURNAMENT_REPUTATION_CAP} you hold.{blocked ? ` ${blocked}` : ''}
        </span>
      </div>
      {report && (
        <div className="card col" aria-live="polite">
          <strong>Champion: {name(report.champion)}</strong>
          {report.rounds.map((round, i) => (
            <span key={i} className="muted text-sm">
              {i === report.rounds.length - 1 ? 'Final' : `Round ${i + 1}`}: {round.map((b) => `${name(b.winner)} beat ${name(b.winner === b.a ? b.b : b.a)}`).join('; ')}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Ways to order the disciples' list (Fĕr, Aprix: a sect grown large is hard to read). */
const DISCIPLE_SORTS: { id: string; name: string; by: (a: DiscipleState, b: DiscipleState) => number }[] = [
  { id: 'joined', name: 'Oldest first', by: () => 0 },
  { id: 'realm', name: 'Highest realm', by: (a, b) => b.realm - a.realm || b.progress - a.progress },
  { id: 'root', name: 'Best root', by: (a, b) => GATE_ROOTS.indexOf(b.grade) - GATE_ROOTS.indexOf(a.grade) },
  { id: 'loyalty', name: 'Least loyal', by: (a, b) => a.loyalty - b.loyalty },
  { id: 'name', name: 'By name', by: (a, b) => a.name.localeCompare(b.name) },
];

function Disciples() {
  const game = useGame();
  const s = game.state;
  const all = s.ownSect.disciples;
  const day = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  const [dutyPicked, setDutyShown] = useState<Duty | null>(null);
  // The last one at a duty moved off it: back to everyone, not an empty list with no filter lit.
  const dutyShown = dutyPicked && all.some((d) => d.duty === dutyPicked) ? dutyPicked : null;
  const [sortBy, setSortBy] = useState('joined');
  const sorter = DISCIPLE_SORTS.find((x) => x.id === sortBy) ?? DISCIPLE_SORTS[0];
  const list = all.filter((d) => !dutyShown || d.duty === dutyShown).sort(sorter.by);

  const banquet = banquetBlocker(s);
  const gate = (
    <div className="row wrap" style={{ gridColumn: '1 / -1' }}>
      <label className="row">
        <input type="checkbox" checked={s.ownSect.gateOpen !== false} onChange={(e) => game.setSectGate(e.target.checked)} />
        <span>Take in newcomers</span>
      </label>
      <span className="faint text-xs">
        {s.ownSect.gateOpen !== false
          ? `Those who come asking are taken in. One sent home in their first ${NEWCOMER_DAYS} days is no loss to anyone's loyalty.`
          : 'The gate is closed. Nobody new comes up the mountain until you open it.'}
        {canTakeDisciples(s) && ` A disciple at loyalty ${PROMOTE_LOYALTY} can be taken as your own.`}
      </span>
      {s.ownSect.gateOpen !== false && (
        <label className="row wrap" style={{ flexBasis: '100%', gap: 8 }}>
          <span className="muted text-sm">The weakest root your gate takes:</span>
          <select value={s.ownSect.gateRoot ?? ''} onChange={(e) => game.setGateRoot((e.target.value || null) as RootGrade | null)}>
            <option value="">Anyone</option>
            {GATE_ROOTS.slice(1).map((g) => (
              <option key={g} value={g}>
                {ROOT_GRADES[g].name}
              </option>
            ))}
          </select>
          <span className="faint text-xs">Those below it are turned away, so fewer come, and better.</span>
        </label>
      )}
      {all.length > 0 && (
        <div className="row wrap" style={{ flexBasis: '100%' }}>
          <button className="small" disabled={!!banquet} title={banquet ?? undefined} onClick={() => game.holdBanquet()}>
            Hold a banquet (💠 {fmt(banquetCost(s))})
          </button>
          <span className="faint text-xs">
            +{BANQUET_LOYALTY} loyalty to everyone at home, once in {BANQUET_EVERY_DAYS} days.{' '}
            {loyaltyRises(s)
              ? `On its own, loyalty rises about ${LOYALTY_DRIFT_UP} a day while your sect's name stands.`
              : `With no name yet and no good karma, loyalty falls about ${LOYALTY_DRIFT_DOWN} a day. Reputation or good deeds turn it.`}
          </span>
        </div>
      )}
      {all.length > 0 && <SectTournament />}
      {all.length > 0 && (
        <div className="col stack-1" style={{ flexBasis: '100%' }}>
          {/* How many at each duty, each a filter on the list below (Fĕr). */}
          <div className="tabs" role="group" aria-label="Show disciples by duty" style={{ marginBottom: 0 }}>
            <button className={dutyShown === null ? 'active' : ''} aria-pressed={dutyShown === null} onClick={() => setDutyShown(null)}>
              All {all.length}
            </button>
            {DUTIES.map((duty) => {
              const n = all.filter((d) => d.duty === duty.id).length;
              if (!n) return null;
              return (
                <button key={duty.id} className={dutyShown === duty.id ? 'active' : ''} aria-pressed={dutyShown === duty.id} onClick={() => setDutyShown(dutyShown === duty.id ? null : duty.id)}>
                  {duty.name} {n}
                </button>
              );
            })}
          </div>
          <label className="row" style={{ gap: 8 }}>
            <span className="muted text-sm">Order</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              {DISCIPLE_SORTS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );

  if (!all.length) {
    return (
      <section className="panel col">
        {gate}
        <h2 className="h3">Nobody yet</h2>
        <p className="muted">
          Build the Disciple Hall and wait. Word travels slowly at first, and the ones who come early are
          rarely the ones with talent. They are the ones with nowhere else to go.
        </p>
      </section>
    );
  }

  return (
    <div className="grid">
      {gate}
      {/* the Foundations audit, 8 Dec 2026: the roster by duty, by who is away, and by who needs you. */}
      <RosterSummary />
      <SendSeveral />
      {list.map((d) => {
        const grade = ROOT_GRADES[d.grade];
        const newcomer = isNewcomer(s, d);
        const promoteBlocked = promoteBlocker(s, d.uid);
        return (
          <section key={d.uid} className="card">
            <div className="spread">
              <strong>{d.name}</strong>
              <span className="muted text-sm">{REALMS[d.realm]?.name ?? '—'}</span>
            </div>
            <div className="kv detail-2">
              <span>Nature</span>
              <span>
                {traitOf(d).name}. <span className="muted text-sm">{traitOf(d).effect}</span>
                {/* Their nature hears your deeds too (roadmap stage 60). */}
                {NATURE_BY_ID[d.trait] && (
                  <span className="faint text-xs">
                    {' '}
                    Glad of {NATURE_BY_ID[d.trait].likes.map((x) => DEED_WORDS[x]).join(', ')}; minds {NATURE_BY_ID[d.trait].dislikes.map((x) => DEED_WORDS[x]).join(', ')}.
                  </span>
                )}
              </span>
              <span>Talent</span>
              <span>{grade.name}</span>
              <span>Loyalty</span>
              <span className={d.loyalty < 25 ? 'danger-text' : ''}>
                {Math.round(d.loyalty)}
              </span>
              <span>Worth at duty</span>
              <span>{discipleOutput(d.realm, d.grade).toFixed(1)}</span>
            </div>
            {d.bond && list.some((x) => x.uid === d.bond!.uid) && (
              <span className="text-sm">
                {d.bond.kind === 'sworn' ? 'Sworn sibling of ' : 'Rival of '}
                {list.find((x) => x.uid === d.bond!.uid)!.name}
              </span>
            )}
            {d.away && (
              <span className="muted text-sm">
                {d.away.kind === 'leave'
                  ? 'Gone home'
                  : `${d.away.kind === 'hunt' ? 'Hunting in' : d.away.kind === 'escort' ? 'Escorting a caravan through' : 'Carrying your word to'} ${regionName(d.away.regionId ?? '')}`}
                , back in {Math.max(0, d.away.untilDay - day)} {d.away.untilDay - day === 1 ? 'day' : 'days'}.
              </span>
            )}
            <label className="col stack-1">
              <span className="muted text-sm">Duty</span>
              <select value={d.duty} onChange={(e) => game.setDiscipleDuty(d.uid, e.target.value as Duty)}>
                {DUTIES.map((duty) => {
                  // A duty that works a hall says so while the hall is not built: nothing comes of it yet.
                  const hall = HALLS.find((h) => h.duty === duty.id);
                  const idle = hall && hallLevel(s, hall.id) === 0;
                  return (
                    <option key={duty.id} value={duty.id}>
                      {duty.name}
                      {idle ? ` (build the ${hall.name} first)` : ''}
                    </option>
                  );
                })}
              </select>
            </label>
            <span className="muted text-sm">{DUTIES.find((x) => x.id === d.duty)?.description}</span>
            {(() => {
              const last = s.natures?.notes[sectKey(d.uid)]?.at(-1);
              return last ? <span className={`text-xs ${last.pleased ? 'jade' : 'warning-text'}`}>{last.text}</span> : null;
            })()}
            <Errand uid={d.uid} />
            <label className="row text-sm" style={{ gap: 6 }}>
              <input type="checkbox" checked={isHeld(s, sectKey(d.uid))} onChange={(e) => game.holdBack(sectKey(d.uid), e.target.checked)} />
              Hold {d.name} back from orders to everyone
            </label>
            {!d.away && <GiftPicker who={d.name} blocker={(id) => discipleGiftBlocker(s, d.uid, id, Date.now())} onGive={(id) => game.giveToDisciple(d.uid, id)} />}
            {d.story.length > 0 && (
              <details>
                <summary className="text-sm">Their story</summary>
                <ul className="col stack-1 text-sm">
                  {[...(d.story ?? [])].reverse().map((m, i) => (
                    <li key={i}>
                      {m.text} <span className="muted">{ago(day - m.day)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <div className="row wrap">
              {canTakeDisciples(s) && d.loyalty >= PROMOTE_LOYALTY && (
                <button
                  className="small"
                  disabled={!!promoteBlocked}
                  title={promoteBlocked ?? undefined}
                  onClick={() => game.promoteSectDisciple(d.uid)}
                >
                  Take {d.name} as your own disciple
                </button>
              )}
              <ConfirmButton className="small danger" question={`${newcomer ? `Send ${d.name} home` : `Expel ${d.name}`}? They will not come back.`} confirm={newcomer ? 'Send home' : 'Expel'} onConfirm={() => game.expelSectDisciple(d.uid)}>
                {newcomer ? `Send ${d.name} home` : `Expel ${d.name}`}
              </ConfirmButton>
            </div>
            {canTakeDisciples(s) && d.loyalty >= PROMOTE_LOYALTY && promoteBlocked && <span className="faint text-xs">{promoteBlocked}</span>}
          </section>
        );
      })}
    </div>
  );
}

/**
 * The six old sects and your sect (systems/diplomacy.ts): how each regards you, and what you can
 * do about it. Envoys go from a disciple's card, as an errand.
 */
function SixSects() {
  const game = useGame();
  const s = game.state;
  const might = sectMight(s, game);
  const [said, setSaid] = useState<string | null>(null);
  const help = allyHelp(s);
  return (
    <div>
      <section className="panel col mb-4">
        <span className="muted text-sm">
          Each old sect’s regard for yours settles toward where its nature and yours put it, and moves with what you do. Send gifts,
          or a disciple with your word (an errand, from their card). At {ALLY_AT} they will ally with you: an ally never raids you, and
          stands at your gate when somebody else does. An alliance that falls below {ALLY_LAPSE} lapses. At war, the enemy raids
          more often, and you can strike back at them every {STRIKE_DAYS} days; beaten {WINS_FOR_PEACE} times, they sue for peace.
        </span>
        {help > 0 && <span className="muted text-sm">Your allies add {help.toLocaleString()} to your gate.</span>}
        {said && <span role="status">{said}</span>}
      </section>
      <div className="grid">
        {MORTAL_SECTS.map((sect) => {
          const r = relationOf(s, sect.id);
          const gift = giftBlocker(s, sect.id);
          const ally = allianceBlocker(s, sect.id);
          const war = warBlocker(s, sect.id);
          const strike = strikeBlocker(s, sect.id, might);
          const peace = peaceBlocker(s, sect.id);
          return (
            <section key={sect.id} className="card" aria-label={sect.name}>
              <div className="spread">
                <strong>
                  {sect.icon} {sect.name}
                </strong>
                {r.pact && <span className={r.pact === 'ally' ? 'tag jade' : 'tag danger-text'}>{r.pact === 'ally' ? 'Allied' : 'At war'}</span>}
              </div>
              <div className="kv detail-2">
                <span>Regard</span>
                <span className={r.regard >= ALLY_AT ? 'jade' : r.regard < -20 ? 'danger-text' : ''}>
                  {regardLabel(r.regard)} ({Math.round(r.regard)})
                </span>
                <span>Settles at</span>
                <span>{regardBase(s, sect.id)}</span>
                {r.pact === 'war' && (
                  <>
                    <span>Strikes won</span>
                    <span>
                      {r.wins} of {WINS_FOR_PEACE}
                    </span>
                  </>
                )}
              </div>
              {(s.ownSect.submitted ?? []).includes(sect.id) && <Submitted sectId={sect.id} />}
              {r.suing ? (
                <div className="col stack-1">
                  <span className="jade text-sm">Beaten, they sue for peace. Name your terms:</span>
                  <div className="row wrap">
                    {(
                      [
                        ['tribute', `Their tribute (${fmt(peaceTribute(s))} stones)`],
                        ['disciples', `${TERMS_DISCIPLES} of their disciples`],
                        ['vein', veinOfferedBy(s, sect.id) ? `${veinOfferedBy(s, sect.id)!.name}` : 'A spirit vein'],
                        ['submit', 'Their submission: their founder’s trial and library'],
                      ] as [PeaceTerm, string][]
                    ).map(([term, label]) => {
                      const blocked = termsBlocker(s, sect.id, term);
                      return (
                        <button key={term} className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => setSaid(game.takePeaceTerms(sect.id, term))}>
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : r.pact === 'war' ? (
                <div className="row wrap">
                  <button className={strike ? 'small' : 'primary small'} disabled={!!strike} title={strike ?? undefined} onClick={() => setSaid(game.strikeAtSect(sect.id)?.text ?? null)}>
                    Strike at them ({chancePct(strikeOdds(might))})
                  </button>
                  <button className="small" disabled={!!peace} title={peace ?? undefined} onClick={() => game.makePeace(sect.id)}>
                    Make peace ({fmtInt(peacePrice(s))} stones)
                  </button>
                </div>
              ) : (
                <div className="row wrap">
                  <button className="small" disabled={!!gift} title={gift ?? undefined} onClick={() => game.sendSectGift(sect.id)}>
                    Send a gift ({fmtInt(giftPrice(s))} stones)
                  </button>
                  {r.pact === 'ally' ? (
                    <ConfirmButton className="small" question={`End the alliance with the ${sect.name}? They will remember it.`} confirm="End it" onConfirm={() => game.endAlliance(sect.id)}>
                      End the alliance
                    </ConfirmButton>
                  ) : (
                    <button className="small" disabled={!!ally} title={ally ?? undefined} onClick={() => game.proposeAlliance(sect.id)}>
                      Propose an alliance
                    </button>
                  )}
                  {!war && (
                    <ConfirmButton className="small danger" question={`Declare war on the ${sect.name}? Their raids will come more often.`} confirm="Declare war" onConfirm={() => game.declareWar(sect.id)}>
                      Declare war
                    </ConfirmButton>
                  )}
                </div>
              )}
              {/* Only what is not plain from the card itself: when the next strike can go, or that a
                  gift has gone today. (What an alliance needs is said once, above.) */}
              {r.pact === 'war' && strike && <span className="muted text-sm">{strike}</span>}
              {/* the Foundations audit, 8 Dec 2026: who a strike takes, and that the gate keeps its guards. */}
              {r.pact === 'war' && !strike && <FieldNote kind="strike" />}
              {r.pact !== 'war' && r.giftDay === Math.floor(s.time.worldSec / DAY_REAL_SEC) && <span className="muted text-sm">A gift went to them today.</span>}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Outer disciples by band, and the march on the lower realms (systems/lowerRealms.ts). */
function LowerRealms() {
  const game = useGame();
  const s = game.state;
  const [said, setSaid] = useState<string | null>(null);
  const shut = lowerRealmsShut(s);
  const blocked = campaignBlocker(s);
  const taken = s.ownSect.conquered ?? 0;
  return (
    <div className="col" style={{ gap: 12 }}>
      <section className="panel col">
        <h2 className="h3">Outer disciples</h2>
        <span className="muted text-sm">
          They come up the mountain on their own while your gate is open, rise as they serve, guard your gate, work the lower realms you hold, and march on the next. Your Disciple Hall and grounds have room for {outerRoom(s)}.
        </span>
        <div className="kv detail-2">
          {OUTER_BANDS.map((b, i) => (
            <Fragment key={b.name}>
              <span>{b.name}</span>
              <span>{fmt(s.ownSect.outer?.[i] ?? 0)}</span>
            </Fragment>
          ))}
        </div>
      </section>
      <section className="panel col">
        <h2 className="h3">The lower realms</h2>
        <span className="muted text-sm">
          There are {LOWER_REALMS_TOTAL.toLocaleString()} lower realms, and yours was only ever one. Each one taken pays your stores while your outer disciples can work it, and every {SCRIPTURE_EVERY} give up a scripture.
        </span>
        <div className="kv detail-2">
          <span>Taken</span>
          <span>
            {taken.toLocaleString()} of {LOWER_REALMS_TOTAL.toLocaleString()}
          </span>
          <span>Worked by your disciples</span>
          <span>{workedRealms(s).toLocaleString()}</span>
          {!shut && (
            <>
              <span>The next fields</span>
              <span>⚔ {fmt(realmDefence(s))}</span>
              <span>You can send</span>
              <span>⚔ {fmt(campaignMight(s, game))}</span>
            </>
          )}
        </div>
        <button className={blocked ? '' : 'primary'} disabled={!!blocked} title={blocked ?? undefined} style={{ alignSelf: 'flex-start' }} onClick={() => setSaid(game.marchOnLowerRealm()?.text ?? null)}>
          March on the next ({pct(campaignOdds(s, game))})
        </button>
        {blocked && <span className="faint text-sm">{blocked}</span>}
        {/* the Foundations audit, 8 Dec 2026: who marches, and what the gate keeps. */}
        {!blocked && <FieldNote kind="campaign" />}
        {said && <span role="status">{said}</span>}
      </section>
    </div>
  );
}

/** A sect that has submitted to yours: what it sends, and an elite disciple to call each month. */
function Submitted({ sectId }: { sectId: string }) {
  const game = useGame();
  const s = game.state;
  const blocked = eliteBlocker(s, sectId);
  return (
    <div className="col stack-1">
      <span className="jade text-sm">
        It has submitted to your sect. It pays {fmt(submittedTribute(s))} spirit stones a month, teaches yours something of what it knows, and its founder’s
        trial, library and gear are open to you.
      </span>
      <ModifierList modifiers={(SECT_BY_ID[sectId]?.modifiers ?? []).map((m) => ({ key: m.key, value: m.value * SUBMITTED_SHARE }))} />
      <span className="muted text-sm">Call one of its elite disciples, once a month:</span>
      <div className="row wrap" style={{ gap: 6 }}>
        {eliteCandidates(s, sectId).map((c, i) => (
          <button key={c.name + i} className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.takeElite(sectId, i)}>
            {c.name}, {ROOT_GRADES[c.grade].name}
          </button>
        ))}
      </div>
      {blocked && <span className="faint text-xs">{blocked}</span>}
    </div>
  );
}

function Chronicle() {
  const game = useGame();
  const log = game.state.ownSect.log;
  return (
    <section className="panel col">
      <h2 className="h3">Chronicle</h2>
      {log.length ? (
        log.map((entry, i) => (
          <span key={`${entry.at}-${i}`} className="muted text-sm">
            {entry.text}
          </span>
        ))
      ) : (
        <span className="muted">Nothing has happened here yet.</span>
      )}
    </section>
  );
}

/** Ground your sect holds, and ground it could take. */
function Veins() {
  const game = useGame();
  const s = game.state;
  const might = sectMight(s, game);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div>
      <section className="panel col mb-4">
        <h2 className="h3">What your sect can field</h2>
        <div className="kv detail-2">
          <span>Might</span>
          <span className="jade">{Math.round(might)}</span>
          <span>Veins held</span>
          <span>{yourVeins(s).length} of {VEINS.length}</span>
          <span>Taken / lost / held</span>
          <span>{s.veins.seized} / {s.veins.lost} / {s.veins.defended}</span>
        </div>
        {/* the Foundations audit, 8 Dec 2026: who an assault takes, and what it can cost. */}
        <FieldNote kind="assault" />
        <span className="muted text-sm">
          Might comes from the Guardian Formation, every disciple on guarding duty, and you. Every vein
          you already hold ties down part of it, so taking a second is harder than taking the first.
        </span>
      </section>

      {message && (
        <section className="panel col mb-4">
          <span>{message}</span>
        </section>
      )}

      <div className="grid">
        {VEINS.map((v) => {
          const mine = isYours(s, v.id);
          const blocked = assaultBlocker(s, game, v.id);
          const need = veinAssaultRequired(v.grade);
          const odds = Math.min(0.92, Math.max(0.05, might / (might + need)));
          return (
            <section key={v.id} className={`card${mine ? ' active' : ''}`}>
              <div className="spread">
                <strong>{v.icon} {v.name}</strong>
                <span className="muted text-sm">Grade {v.grade}</span>
              </div>
              <span className="muted text-sm">{v.description}</span>
              <div className="kv detail-2">
                <span>Held by</span>
                <span className={mine ? 'jade' : ''}>{holderName(s, v.id)}</span>
                <span>Yields daily</span>
                <span className="gold">{fmtInt(Math.floor(v.stonesPerDay))} stones</span>
                <span>Your cultivation</span>
                <span className="jade">+{v.cultivationPct}%</span>
              </div>
              <div className="row wrap">
                {v.materialsPerDay.map((m) => (
                  <span key={m.itemId} className="item-qty">
                    {ITEMS[m.itemId]?.icon} {m.qty} {ITEMS[m.itemId]?.name ?? m.itemId}
                  </span>
                ))}
              </div>
              {mine ? (
                <span className="jade text-sm">Yours. Holding it ties down part of your might.</span>
              ) : blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="primary"
                  question={`Move on ${v.name}? Roughly ${chancePct(odds)} with what you can field. A failed assault costs disciples and loyalty, and taking ground by force costs karma.`}
                  confirm="Move on it"
                  onConfirm={() => setMessage(game.assaultVein(v.id)?.text ?? null)}
                >
                  Assault ({chancePct(odds)})
                </ConfirmButton>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Send several disciples at home on the same errand (roadmap stage 52): tick who goes, choose the
 * errand, and see who went and who could not, and why. One at a time stays on each card.
 */
function SendSeveral() {
  const game = useGame();
  const s = game.state;
  const home = s.ownSect.disciples.filter((d) => !d.away);
  const [ticked, setTicked] = useState<number[]>([]);
  const [pick, setPick] = useState(0);
  const [said, setSaid] = useState<string | null>(null);
  if (home.length < 2) return null;
  const live = ticked.filter((uid) => home.some((d) => d.uid === uid));
  const choices = live.length ? errandChoices(s, live[0]) : [];
  const c = choices[Math.min(pick, choices.length - 1)];
  return (
    <details className="card" style={{ gridColumn: '1 / -1' }}>
      <summary className="text-sm">Send several on one errand</summary>
      <div className="col stack-1" style={{ marginTop: 6 }}>
        <button className="small" style={{ alignSelf: 'flex-start' }} onClick={() => setTicked(home.filter((d) => !isHeld(s, sectKey(d.uid))).map((d) => d.uid))}>
          Tick everyone not held back
        </button>
        <div className="row wrap" style={{ gap: 8 }}>
          {home.map((d) => (
            <label key={d.uid} className="row text-sm" style={{ gap: 4 }}>
              <input type="checkbox" checked={live.includes(d.uid)} onChange={() => setTicked(live.includes(d.uid) ? live.filter((x) => x !== d.uid) : [...live, d.uid])} />
              {d.name}
              {d.duty ? <span className="faint text-xs"> ({DUTIES.find((x) => x.id === d.duty)?.name ?? d.duty})</span> : null}
            </label>
          ))}
        </div>
        {live.length > 0 && c && (
          <div className="row wrap" style={{ gap: 6 }}>
            <select aria-label="Errand for all of them" value={Math.min(pick, choices.length - 1)} onChange={(e) => setPick(Number(e.target.value))}>
              {choices.map((x, k) => (
                <option key={`${x.kind}:${x.regionId}`} value={k}>
                  {x.label}
                </option>
              ))}
            </select>
            <button
              className="small primary"
              onClick={() => {
                const r = game.sendSeveralOnErrand(live, c.kind as ErrandKind, c.regionId);
                setSaid(`${r.sent} sent${r.refused.length ? `; ${r.refused.join(', ')} could not go on it` : ''}.`);
                setTicked([]);
              }}
            >
              Send {live.length} ({ERRANDS[c.kind as ErrandKind].days} days)
            </button>
          </div>
        )}
        {/* the Foundations audit, 8 Dec 2026: forces committed and what is left defending. */}
        {live.length > 0 && c && <DispatchNote uids={live} kind={c.kind as ErrandKind} />}
        <span className="faint text-xs">Their duties at home pause while they are away.</span>
        {said && (
          <span className="faint text-xs" role="status">
            {said}
          </span>
        )}
      </div>
    </details>
  );
}

/** One plain line: what the sect brings in each month, with the parts on hover and below it. */
function MonthlyStones() {
  const s = useGame().state;
  const { total, parts } = monthlySectStones(s);
  if (total <= 0) return <span className="muted text-sm">Raise a Treasure Vault, or take a sect's submission, and it earns spirit stones each month.</span>;
  const detail = parts.map((p) => `${p.label}: ${fmt(p.stones)}`).join(', ');
  return (
    <div className="col" title={detail}>
      <strong>About {fmt(total)} spirit stones a month</strong>
      <span className="muted text-xs">{detail}. Raids and peace terms are extra.</span>
    </div>
  );
}

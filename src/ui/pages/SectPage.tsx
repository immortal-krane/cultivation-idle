import { CodexTick, LearnedTag, UpgradeTag } from '../ItemTip';
import { DiscipleReturn } from './CarryPanel';
import { tideContributionMult } from '../../engine/systems/heavensWill';
import { useState, type CSSProperties } from 'react';
import { itemStatLines } from '../itemStats';
import { SECT_GEAR_BANDS, SECT_GEAR_IDS, SECT_STYLES } from '../../data/sectGear';
import { SUPREME_ARTS } from '../../data/supremeArts';
import { InheritanceCard } from './TechniquesPage';
import { FacingWall } from './FacingWall';
import { MONSTERS, PATHS } from '../../data/combat';
import { DUNGEON_BY_ID } from '../../data/dungeons';
import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import { PAVILION_FLOORS, pavilionRankRequired, pavilionUpgradeCost } from '../../data/pavilion';
import { ALIGNMENT_INFO, alignmentOf, entranceRank, isUpperSect, MISSION_REROLL_COST, MISSION_SLOTS, MORTAL_SECTS, SECT_RANKS, UPPER_ENTRANCE_RANK, UPPER_SECTS, type SectDef, type ShopEntry } from '../../data/sects';
import { UPPER_OPENS } from '../../data/upperMap';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../../data/time';
import { battlesLeft } from '../../engine/systems/sectWar';
import { eldersOf } from '../../data/sectElders';
import { REALMS, realmTitle } from '../../data/realms';
import { elderCultivation } from '../../engine/systems/elders';
import type { MissionState } from '../../engine/state';
import { sourcePageOf } from '../../engine/systems/skills';
import { isUnlocked } from '../../engine/systems/tutorial';
import { useGo } from '../go';
import { Num } from '../Num';
import { deedOutlookLine } from '../../engine/systems/natures';
import { shopCost, shopRank } from '../../engine/systems/sect';
import { queueRoom } from '../../engine/systems/activityQueue';
import { availableScriptures, currentSect, joinRequirements, knowsScripture, leavesWithBlessing, awaitingAcceptance, PERIL_FAIL_SHARE, PERIL_HOURS, PERIL_REWARD_MULT, rankTrialBlocker, rankTrialJudge, RANK_TRIAL_SHARE, missionProgress, missionLocked, rerollKeeps, monthIndex, promotionGains, promotionRequirements, sectModifierSource, stipendAmount, tournamentsOpen, treasuryEntries } from '../../engine/systems/sect';
import { Bar, ConfirmButton, ModifierList, PageHeader } from '../components';
import { duration, fmt } from '../format';
import { useGame } from '../useGame';
// The next rank's preview and the price of leaving (the Foundations audit, 8 Dec 2026).
import { LeavingPrice, NextRankPreview } from '../FoundationsClanSect';
import './cultivation.css';
import { PageGlyph } from '../art/Art';
import { SectEmblem } from '../art/SectEmblem';
import { QtyBuy } from '../QtyBuy';
import { Shelves, type Order } from './SettlementPanel';
import { inKind } from '../itemGroups';
import { compareItems } from '../../data/itemNames';

export function SectPage() {
  const game = useGame();
  const sect = currentSect(game.state);
  return (
    <div>
      <DiscipleReturn origin="sect" />
      {sect ? <MemberView sect={sect} /> : <JoinView />}
    </div>
  );
}

function KarmaLine() {
  const game = useGame();
  const karma = game.state.player.karma;
  const align = ALIGNMENT_INFO[alignmentOf(karma)];
  return (
    <span>
      Karma <strong style={{ color: align.color }}>{karma > 0 ? '+' : ''}{Math.round(karma)}</strong> · <span style={{ color: align.color }}>{align.name}</span>
    </span>
  );
}

function JoinView() {
  const game = useGame();
  const s = game.state;
  const examRank = entranceRank(s.player.root.grade);
  return (
    <>
      <PageHeader icon={<PageGlyph name="sect" size={32} />} title="Sects" subtitle="No cultivator climbs alone for long. A sect offers missions, treasuries, scriptures, and a place in its hierarchy." />
      <section className="panel spread wrap mb-4">
        <KarmaLine />
        <span className="muted">
          Your spirit root would enter as {SECT_RANKS[examRank].name}
          {examRank === 0 && ', the lowest rung, but servants can rise'}
        </span>
      </section>
      <FacingWall />
      {s.player.realm >= UPPER_OPENS && (
        <>
          <h2 className="section-title">The sects of the Upper Lands</h2>
          <div className="muted text-sm mb-3 detail-2">
            Above the long stair stand sects stronger in their specialty than the old six, their shelves stocked for the immortal realms. They take in
            a cultivator who has come up as {SECT_RANKS[UPPER_ENTRANCE_RANK].name} at least.
          </div>
          <SectCards sects={UPPER_SECTS} />
          <h2 className="section-title">The old sects</h2>
        </>
      )}
      <SectCards sects={MORTAL_SECTS} />
      {s.player.realm < UPPER_OPENS && (
        <span className="faint text-sm">Past {REALMS[UPPER_OPENS].name}, above the long stair, {UPPER_SECTS.length} more sects stand in the Upper Lands.</span>
      )}
    </>
  );
}

function SectCards({ sects }: { sects: SectDef[] }) {
  const game = useGame();
  const s = game.state;
  return (
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(290px, 100%), 1fr))' }}>
        {sects.map((sect) => {
          const examRank = Math.max(entranceRank(s.player.root.grade), isUpperSect(sect) ? UPPER_ENTRANCE_RANK : 0);
          const reqs = joinRequirements(s, sect);
          const ok = reqs.every((r) => r.met);
          const align = ALIGNMENT_INFO[sect.alignment];
          return (
            <div key={sect.id} className={`card sect-card ${s.sect.left.includes(sect.id) ? 'locked' : ''}`}>
              {/* A banner's head: the crest large, in a glow of the sect's alignment, then its name
                  and its motto beneath, as a sect hangs its colours over its gate. */}
              <div className="sect-card-head" style={{ '--banner': align.color } as CSSProperties}>
                <SectEmblem id={sect.id} size={84} />
                <h2 className="h3">{sect.name}</h2>
                <span className="tag" style={{ color: align.color, borderColor: align.color }}>
                  {align.name}
                </span>
                <div className="sect-motto">“{sect.motto}”</div>
              </div>
              <div className="muted text-sm">{sect.description}</div>
              <div className="faint text-xs">Specialty: {sect.specialty}</div>
              {/* Which fighting path the sect's own weapons are made for (Blackshard, 2026-11-27: a whip
                  cultivator could not tell that Myriad Beast Mountain was the whip's sect). */}
              {sectWeaponStyle(sect.id) && <div className="faint text-xs">Weapon style: {sectWeaponStyle(sect.id)}</div>}
              <SectElders sectId={sect.id} />
              <div className="text-xs faint">
                Sect bonus as {SECT_RANKS[examRank].name}:
              </div>
              <ModifierList modifiers={sect.modifiers.map((m) => ({ key: m.key, value: m.value * SECT_RANKS[examRank].mult }))} />
              <ul className="req-list">
                {reqs.map((r) => (
                  <li key={r.label} className={r.met ? 'met' : ''}>
                    {r.label}
                  </li>
                ))}
              </ul>
              <ConfirmButton
                className={ok ? 'primary' : ''}
                disabled={!ok}
                question={`Join the ${sect.name}? Leaving later is a betrayal they never forgive.`}
                confirm="Take the exam"
                onConfirm={() => game.joinSect(sect.id)}
              >
                Take the entrance exam
                {/* Named for its sect (the UI review, 2026-12-09): every card's press read the same. */}
                <span className="sr-only">: {sect.name}</span>
              </ConfirmButton>
            </div>
          );
        })}
      </div>
  );
}

/**
 * A trial of rank (systems/sect.ts): for a cultivator with the realm the next rank asks and half its
 * contribution, a duel with one of the sect's elders, or its head from Grand Elder up.
 */
function RankTrial() {
  const game = useGame();
  const s = game.state;
  const [said, setSaid] = useState<string | null>(null);
  const blocked = rankTrialBlocker(s);
  const judge = rankTrialJudge(s);
  const next = SECT_RANKS[s.sect.rank + 1];
  // Shown only where it could matter: the realm is there and the contribution is not yet.
  if (!judge || !next || s.player.realm < next.realm || s.sect.totalContribution >= next.contribution) return null;
  const title = judge.role === 'head' ? judge.name : `Elder ${judge.name}`;
  return (
    <div className="col stack-1" style={{ borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <span className="muted text-sm">
        Or rise by strength: with {Math.round(RANK_TRIAL_SHARE * 100)}% of the contribution, best {title} in a duel before the hall. Once a day; losing
        costs nothing but the day.
      </span>
      <ConfirmButton
        className="small"
        disabled={!!blocked}
        title={blocked ?? undefined}
        question={`Challenge ${title} for the rank of ${next.name}?`}
        confirm="Stand the trial"
        onConfirm={() => setSaid(game.standRankTrial()?.text ?? null)}
      >
        Stand a trial of rank
      </ConfirmButton>
      {blocked && <span className="faint text-xs">{blocked}</span>}
      {said && <span role="status" className="text-sm">{said}</span>}
    </div>
  );
}

function missionLabel(m: MissionState): string {
  switch (m.type) {
    case 'hunt':
      return `Slay ${m.qty} ${MONSTERS[m.target]?.name}`;
    case 'gather':
      return `Gather ${m.qty} ${ITEMS[m.target]?.name}`;
    case 'deliver':
      return `Deliver ${m.qty} ${ITEMS[m.target]?.name} (any grade)`;
    case 'cultivate':
      return `Cultivate ${fmt(m.qty)} qi`;
    case 'dungeon':
      return `Clear the ${DUNGEON_BY_ID[m.target]?.name}`;
  }
}

const MISSION_ICON: Record<MissionState['type'], string> = { hunt: '⚔️', gather: '🌿', deliver: '📦', cultivate: '🧘', dungeon: '🏯' };

/** A sect's head and its two elders (data/sectElders.ts): who they are, and where they stand. */
function SectElders({ sectId }: { sectId: string }) {
  const s = useGame().state;
  return (
    <details className="text-sm">
      <summary>Its head and elders</summary>
      <ul className="col stack-1">
        {eldersOf(sectId).map((e) => (
          <li key={e.id}>
            <strong>{e.name}</strong>, {e.title} <span className="faint">· {realmTitle(elderCultivation(s, e).realm)}</span>
            <div className="muted">{e.about}</div>
          </li>
        ))}
      </ul>
    </details>
  );
}

function MemberView({ sect }: { sect: SectDef }) {
  const game = useGame();
  const s = game.state;
  const [shop, setShop] = useState<'treasury' | 'library'>('treasury');
  // What a new board would throw away: a counted mission's progress (a delivery's goods stay with you).
  const lostOnReroll = s.sect.missions
    .filter((m) => !rerollKeeps(s, m) && m.type !== 'deliver' && missionProgress(s, m).value > 0)
    .map((m) => `${missionLabel(m)} (${fmt(missionProgress(s, m).value)} of ${fmt(m.qty)})`);
  const rank = SECT_RANKS[s.sect.rank];
  const promo = promotionRequirements(s);
  const gains = promotionGains(s);
  const source = sectModifierSource(s);
  const now = Date.now();
  const monthSec = DAY_REAL_SEC * DAYS_PER_MONTH;
  const nextStipend = (monthIndex(s) + 1) * monthSec - s.time.worldSec;
  const entries: ShopEntry[] = shop === 'treasury' ? treasuryEntries(sect) : sect.library;
  // The treasury in kinds and in an order, as the market's shelves (Jesus Kistus Amogus: "only show pills").
  const [kind, setKind] = useState('All');
  const [order, setOrder] = useState<Order>('cheap');
  const byOrder = (a: ShopEntry, b: ShopEntry) =>
    (order === 'name' ? 0 : order === 'dear' ? shopCost(shop, b) - shopCost(shop, a) : shopCost(shop, a) - shopCost(shop, b)) || compareItems(a.itemId, b.itemId);
  const treasuryShown = entries.filter((e) => !SECT_GEAR_IDS.has(e.itemId) && inKind(e.itemId, kind)).sort(byOrder);
  const sectGearShown = entries.some((e) => SECT_GEAR_IDS.has(e.itemId) && inKind(e.itemId, kind));
  const boutsWaiting = tournamentsOpen(s, now) + battlesLeft(s, now);

  return (
    <>
      <PageHeader emblem icon={<SectEmblem id={sect.id} size={40} />} title={sect.name} subtitle={`${rank.name} · “${sect.motto}”`}>
        <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
          <span className="gold text-lg">🎖️ {fmt(s.sect.contribution)} contribution</span>
          <span className="faint text-xs">{fmt(s.sect.totalContribution)} earned in total</span>
        </div>
      </PageHeader>

      <div className="two-col">
        <div className="col stack-4">
          <section className="panel col">
            <div className="spread">
              <h2 className="h3">Mission Board</h2>
              {lostOnReroll.length ? (
                <ConfirmButton
                  className="small"
                  disabled={s.sect.contribution < MISSION_REROLL_COST}
                  question={`A new board loses the progress on ${lostOnReroll.join('; ')}. Finished missions stay.`}
                  confirm="New board"
                  onConfirm={() => game.rerollMissions()}
                >
                  New board ({MISSION_REROLL_COST} 🎖️)
                </ConfirmButton>
              ) : (
                <button className="small" disabled={s.sect.contribution < MISSION_REROLL_COST} onClick={() => game.rerollMissions()}>
                  New board ({MISSION_REROLL_COST} 🎖️)
                </button>
              )}
            </div>
            <ClaimFinished />
            {s.sect.missions.map((m) => {
              const prog = missionProgress(s, m);
              return (
                <div key={m.uid} className={`card ${prog.done ? 'active' : ''}`}>
                  <div className="spread wrap">
                    <strong>
                      {MISSION_ICON[m.type]} {missionLabel(m)}
                    </strong>
                    {m.perilous && <span className="tag danger-text">☠️ Perilous</span>}
                  </div>
                  {awaitingAcceptance(m) ? (
                    <span className="warning-text text-xs">
                      {PERIL_REWARD_MULT} times the reward. Once you accept it you have {PERIL_HOURS} hours, or it fails: you lose half its
                      contribution and come back hurt. Turning it down before you accept costs nothing.
                    </span>
                  ) : (
                    m.perilous &&
                    m.deadline && (
                      <span className="warning-text text-xs">
                        {PERIL_REWARD_MULT} times the reward. Done within {duration(Math.max(0, (m.deadline - s.lastUpdate) / 1000))}, or failed: you lose
                        half its contribution and come back hurt. Giving it up fails it too.
                      </span>
                    )
                  )}
                  {missionLocked(s, m) && <span className="warning-text text-xs">Unavailable: {missionLocked(s, m)}</span>}
                  <Bar value={prog.value} max={m.qty} label={`${fmt(prog.value)} / ${fmt(m.qty)}`} />
                  <div className="spread wrap">
                    <span className="faint text-xs">
                      Reward: 🎖️ {fmt(Math.round(m.contribution * tideContributionMult(s)))} · 💠 <Num n={m.stones} />
                      {sect.missionKarma !== 0 && ` · ${sect.missionKarma > 0 ? '+' : ''}${sect.missionKarma} karma`}
                    </span>
                    <span className="row">
                      {awaitingAcceptance(m) ? (
                        <ConfirmButton
                          className="small primary"
                          question={`Accept the perilous mission? You have ${PERIL_HOURS} hours from now, counted while you are away too.`}
                          confirm="Accept it"
                          onConfirm={() => game.acceptMission(m.uid)}
                        >
                          Accept
                        </ConfirmButton>
                      ) : (
                        <>
                          {!prog.done && <MissionGoThere m={m} />}
                          {!prog.done && <MissionQueue m={m} />}
                          <button className={prog.done ? 'small primary' : 'small'} disabled={!prog.done} onClick={() => game.claimMission(m.uid)}>
                            Claim
                          </button>
                        </>
                      )}
                      {awaitingAcceptance(m) ? (
                        <button className="small" onClick={() => game.abandonMission(m.uid)} title="Turn it down. A new mission is posted in its place an hour later.">
                          Decline
                        </button>
                      ) : m.perilous ? (
                        <ConfirmButton
                          className="small"
                          question={`Give up the perilous mission? You lose ${Math.round(m.contribution * PERIL_FAIL_SHARE).toLocaleString()} contribution and come back hurt.`}
                          confirm="Give it up"
                          onConfirm={() => game.abandonMission(m.uid)}
                        >
                          Abandon
                        </ConfirmButton>
                      ) : (
                        <button className="small" onClick={() => game.abandonMission(m.uid)} title="Give it up. A new mission is posted in its place an hour later.">
                          Abandon
                        </button>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
            {s.sect.missions.length < MISSION_SLOTS && s.sect.nextPostAt > 0 && (
              <div className="card faint text-sm">
                {MISSION_SLOTS - s.sect.missions.length === 1 ? 'A new mission is' : 'New missions are'} posted in {duration((s.sect.nextPostAt - s.lastUpdate) / 1000)}, or now with a new board.
              </div>
            )}
            <div className="faint text-xs detail-2">
              Missions never expire, except a perilous one, which has {PERIL_HOURS} hours from when you accept it. Progress counts from when a mission was posted, or a
              perilous one accepted, including time away.
            </div>
          </section>

          <section className="panel col">
            <h2 className="h3">Fighting for the sect</h2>
            <div className="muted text-sm">
              The tournaments and the war front are fought on the <strong>Martial Stage</strong>, alongside the ranking stele and
              everyone cut into it.
            </div>
            <div className="faint text-xs">
              {boutsWaiting > 0 ? `${boutsWaiting} bout${boutsWaiting === 1 ? '' : 's'} waiting today.` : 'Nothing left to fight today.'}
            </div>
          </section>

          <FounderPanel sectId={sect.id} />
        </div>

        <div className="col stack-4">
          <section className="panel col">
            <div className="spread">
              <h2 className="h3">{rank.name}</h2>
              <KarmaLine />
            </div>
            {source && <ModifierList modifiers={source.modifiers} />}
            <SectElders sectId={sect.id} />
            <div className="kv detail-2">
              <span>Monthly stipend</span>
              <span>💠 {fmt(stipendAmount(s))}</span>
              <span>Next stipend</span>
              <span>{duration(nextStipend)}</span>
            </div>
            {promo ? (
              <>
                <div className="muted text-sm">Promotion to {SECT_RANKS[s.sect.rank + 1].name}:</div>
                <ul className="req-list">
                  {promo.map((r) => (
                    <li key={r.label} className={r.met ? 'met' : ''}>
                      {r.label}
                    </li>
                  ))}
                </ul>
                {gains && <div className="muted text-sm">It gives: {gains.join('; ')}.</div>}
                {/* What the next rank opens and still takes (the Foundations audit, 8 Dec 2026). */}
                <NextRankPreview />
                <button className={promo.every((r) => r.met) ? 'primary' : ''} disabled={!promo.every((r) => r.met)} onClick={() => game.promoteInSect()}>
                  Request promotion
                </button>
                <RankTrial />
              </>
            ) : (
              <span className="gold">You stand at the summit of the sect.</span>
            )}
          </section>

          <section className="panel col">
            <div className="tabs" style={{ marginBottom: 0 }}>
              <button className={shop === 'treasury' ? 'active' : ''} onClick={() => setShop('treasury')}>
                Treasury
              </button>
              <button className={shop === 'library' ? 'active' : ''} onClick={() => setShop('library')}>
                Scripture Pavilion
              </button>
            </div>
            {shop === 'library' ? (
              <PavilionPanel entries={sect.library} />
            ) : (
              <>
                <Shelves ids={entries.map((e) => e.itemId)} kind={kind} setKind={setKind} order={order} setOrder={setOrder} notGear />
                {treasuryShown.map((e) => (
                  <ShelfRow key={e.itemId} entry={e} shop={shop} />
                ))}
                {/* The sect's own gear (data/sectGear.ts), a fold per band, closed: sold here and nowhere else. */}
                {sectGearShown && <div className="faint text-xs pavilion-label">The sect&rsquo;s own gear</div>}
                {sectGearShown && <span className="faint text-xs detail-2">Made for its elders and sold nowhere else. The robe and charm make a pair on any path; the weapon completes the set.</span>}
                {sectGearShown && SECT_GEAR_BANDS.map((band) => {
                  const pieces = entries.filter((e) => SECT_GEAR_IDS.has(e.itemId) && e.rank === band.rank && inKind(e.itemId, kind));
                  if (!pieces.length) return null;
                  const open = s.sect.rank >= band.rank;
                  return (
                    <details key={band.rank} className="art-fold">
                      <summary className="muted">
                        {band.title.replace('’s', '')} set
                        <span className="faint text-xs">
                          {' '}
                          · {realmTitle(band.realm)} · {open ? `🎖️ ${fmt(band.cost)} a piece` : `opens to ${SECT_RANKS[band.rank].name.toLowerCase()}s`}
                        </span>
                      </summary>
                      {pieces.map((e) => (
                        <ShelfRow key={e.itemId} entry={e} shop={shop} />
                      ))}
                    </details>
                  );
                })}
              </>
            )}
          </section>

          <section className="panel col">
            {leavesWithBlessing(game.state) && (
              <span className="muted text-sm">
                You have come up to the Upper Lands. The {sect.name} will let you go with its blessing, no karma lost, to join a sect up there. Its
                gates stay shut behind you, as for every disciple who ascends.
              </span>
            )}
            {/* Whose your standing is, and the price of going (the Foundations audit, 8 Dec 2026). */}
            <LeavingPrice />
            <ConfirmButton
              className={leavesWithBlessing(game.state) ? '' : 'danger'}
              question={
                leavesWithBlessing(game.state)
                  ? `Leave the ${sect.name} with its blessing? You lose your contribution here, and cannot come back to it.`
                  : `Leave the ${sect.name}? You lose all contribution, 10 karma, and can never return.`
              }
              confirm="Leave the sect"
              onConfirm={() => game.leaveSect()}
            >
              {leavesWithBlessing(game.state) ? 'Ascend: leave with its blessing' : 'Leave the sect'}
            </ConfirmButton>
            {!leavesWithBlessing(game.state) && deedOutlookLine(game.state, 'betray') && <span className="muted text-xs">{deedOutlookLine(game.state, 'betray')}</span>}
          </section>
        </div>
      </div>
    </>
  );
}

/**
 * The Scripture Pavilion, as a place with floors rather than a list.
 *
 * Two kinds of stock live here and they are genuinely different things, so they are labelled as
 * two things: the sect's own signature scrolls, which it hands to members at rank, and the nine
 * floors of the archive, which you earn the right to climb.
 */
function PavilionPanel({ entries }: { entries: ShopEntry[] }) {
  const game = useGame();
  const s = game.state;
  const floor = s.sect.pavilionFloor;
  const top = floor >= PAVILION_FLOORS;
  const cost = pavilionUpgradeCost(floor);
  const rankNeeded = pavilionRankRequired(floor + 1);
  const rankShort = s.sect.rank < rankNeeded;
  const stock = availableScriptures(s);

  return (
    <>
      <div className="spread wrap pavilion-head">
        <div className="col" style={{ gap: 2 }}>
          <strong>
            {top ? 'The ninth floor' : `Floor ${floor} of ${PAVILION_FLOORS}`}
          </strong>
          <span className="faint text-xs">
            {top
              ? 'Nothing above this but the roof. Everything the sect has is open to you.'
              : 'Each floor opened puts rarer scriptures on the shelves.'}
          </span>
        </div>
        {!top && (
          <span className="row">
            <span className={rankShort ? 'faint text-xs' : ''}>
              {rankShort ? `${SECT_RANKS[rankNeeded].name} to unseal` : `🎖️ ${fmt(cost)}`}
            </span>
            <button
              className="small primary"
              disabled={rankShort || s.sect.contribution < cost}
              onClick={() => game.upgradePavilion()}
            >
              Open floor {floor + 1}
            </button>
          </span>
        )}
      </div>

      {entries.length > 0 && (
        <>
          <div className="faint text-xs pavilion-label">The sect&rsquo;s own teachings</div>
          {entries.map((e) => {
            const item = ITEMS[e.itemId];
            const locked = s.sect.rank < e.rank;
            // Its own teachings at a disciple's price (roadmap stage 60).
            const cost = shopCost('library', e);
            return (
              <div key={e.itemId} className={`spread wrap item-row${locked ? ' muted' : ''}`}>
                <span title={item.description}>
                  {item.icon} {item.name}
                  <LearnedTag id={e.itemId} />
                  {(s.bank[e.itemId] ?? 0) > 0 && <span className="faint"> (own {s.bank[e.itemId]})</span>}
                </span>
                <span className="row">
                  {locked ? (
                    <span className="faint text-xs">{SECT_RANKS[e.rank].name}</span>
                  ) : (
                    <span title={`A disciple's price: ${fmt(e.cost)} to anyone else`}>🎖️ {fmt(cost)}</span>
                  )}
                  <ExchangeButtons shop="library" itemId={e.itemId} cost={cost} locked={locked} />
                </span>
              </div>
            );
          })}
        </>
      )}

      <div className="faint text-xs pavilion-label">On the shelves you can reach</div>
      {/* One fold per floor, all closed, highest first — so what the climb bought you is the
          first thing on the page even though you have to open it. */}
      {Array.from({ length: floor }, (_, i) => floor - i).map((n) => {
        const here = stock.filter((e) => e.floor === n);
        const unread = here.filter((e) => !knowsScripture(s, e)).length;
        return (
          <details key={n} className="art-fold">
            <summary className="muted">
              Floor {n}
              {n === floor && <span className="fold-here"> newest</span>}
              <span className="faint text-xs"> · {here.length} scriptures{unread > 0 ? `, ${unread} unread` : ', all studied'}</span>
            </summary>
            {here.map((e) => {
              const known = knowsScripture(s, e);
              return (
                <div key={e.key} className="spread wrap">
                  <span title={e.description}>
                    {e.kind === 'manual' ? '📘' : '📜'} {e.name}
                  </span>
                  <span className="row">
                    {known ? (
                      <span className="muted text-xs">Studied</span>
                    ) : (
                      <>
                        <span>🎖️ {fmt(e.cost)}</span>
                        <button className="small" disabled={s.sect.contribution < e.cost} onClick={() => game.studyScripture(e.key)}>
                          Study
                        </button>
                      </>
                    )}
                  </span>
                </div>
              );
            })}
          </details>
        );
      })}
    </>
  );
}

/**
 * The sect's founding inheritance (data/supremeArts.ts, `sect`): its founder's art and treasure,
 * won through a trial once you are high enough in it. The same card the Techniques page shows.
 */
function FounderPanel({ sectId }: { sectId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const art = SUPREME_ARTS.find((a) => a.sect === sectId);
  if (!art) return null;
  return (
    <section className="panel col">
      <h2 className="h3">The founder&rsquo;s inheritance</h2>
      <span className="muted text-sm detail-2">
        The founder left an art and a treasure to whoever rises high enough in the sect to be tried for them: a guardian, a question, and a price in
        stones, cores and contribution.
      </span>
      {message && <span className="text-sm">{message}</span>}
      <InheritanceCard def={art} onMessage={setMessage} />
    </section>
  );
}

/** One thing on a treasury shelf: what it is, what it costs or the rank it waits for, and the exchange. */
function ShelfRow({ entry: e, shop }: { entry: ShopEntry; shop: 'treasury' | 'library' }) {
  const game = useGame();
  const s = game.state;
  const item = ITEMS[e.itemId];
  // The pill your next breakthrough takes comes in reach sooner, and the library's books cost a disciple less (roadmap stage 60).
  const rank = shopRank(s, shop, e);
  const cost = shopCost(shop, e);
  const locked = s.sect.rank < rank;
  return (
    <div className={`spread wrap item-row${locked ? ' muted' : ''}`}>
      <span className="col" style={{ gap: 2, minWidth: 0 }}>
        <span title={item.description}>
          {item.icon} {item.name}
          <CodexTick id={e.itemId} />
          <LearnedTag id={e.itemId} />
          <UpgradeTag id={e.itemId} />
          {(s.bank[e.itemId] ?? 0) > 0 && <span className="faint"> (own {s.bank[e.itemId]})</span>}
        </span>
        {/* On the page, not only in a hover a phone never has (flawzz). */}
        {itemStatLines(e.itemId).map((line) => (
          <span key={line} className="faint text-xs">
            {line}
          </span>
        ))}
      </span>
      <span className="row">
        {rank < e.rank && <span className="jade text-xs">For your next breakthrough</span>}
        {locked ? <span className="faint text-xs">{SECT_RANKS[rank].name}</span> : <span>🎖️ {fmt(cost)}</span>}
        <ExchangeButtons shop={shop} itemId={e.itemId} cost={cost} locked={locked} />
      </span>
    </div>
  );
}

/**
 * Exchange as many as you choose in one press (roadmap stage 40, flawzz), as the town markets sell:
 * a count, and Most for as many as your contribution allows.
 */
function ExchangeButtons({ shop, itemId, cost, locked }: { shop: 'treasury' | 'library'; itemId: string; cost: number; locked: boolean }) {
  const game = useGame();
  const s = game.state;
  return (
    <QtyBuy
      name={ITEMS[itemId].name}
      itemId={itemId}
      price={cost}
      unit="contribution"
      most={cost > 0 ? s.sect.contribution / cost : 0}
      disabled={locked}
      onBuy={(n) => game.buySectItem(shop, itemId, n)}
    />
  );
}

/**
 * Where a mission is done, one tap away (the roadmap: a button on the Mission Board that opens the
 * page it needs). Only to a page you have opened.
 */
function MissionGoThere({ m }: { m: MissionState }) {
  const s = useGame().state;
  const go = useGo();
  const target =
    m.type === 'cultivate'
      ? { page: 'cultivation', name: 'Cultivation' }
      : m.type === 'hunt' || m.type === 'dungeon'
        ? { page: 'combat', name: 'Combat' }
        : sourcePageOf(m.target);
  if (!target || !isUnlocked(s, target.page)) return null;
  return (
    <button className="small" onClick={() => go(target.page)}>
      Go to {target.name}
    </button>
  );
}

/** Put what a mission still asks on the queue from the board itself (Kit, 2026-12-05). */
function MissionQueue({ m }: { m: MissionState }) {
  const game = useGame();
  const [said, setSaid] = useState<string | null>(null);
  const job = game.missionJob(m.uid);
  if (!job) return null;
  const what =
    job.kind === 'fight'
      ? `${job.qty.toLocaleString()} kills`
      : job.kind === 'dungeon'
        ? `${job.qty.toLocaleString()} ${job.qty === 1 ? 'run' : 'runs'} of the ${DUNGEON_BY_ID[job.dungeonId]?.name ?? 'dungeon'}`
        : `work to make ${job.make.toLocaleString()} ${ITEMS[SKILL_ACTIONS[job.actionId].outputs[0].itemId].name}`;
  return (
    <>
      <button
        className="small"
        disabled={queueRoom(game.state) <= 0}
        title={queueRoom(game.state) <= 0 ? 'The queue is full' : `Add ${what} to the queue`}
        onClick={() => setSaid(game.queueMission(m.uid) ? `Queued ${what}.` : 'That did not fit in the queue.')}
      >
        Queue it
      </button>
      <span role="status" className="faint text-xs">{said}</span>
    </>
  );
}

/** Claim every finished mission that only pays, in one press (roadmap stage 52); deliveries stay one by one. */
function ClaimFinished() {
  const game = useGame();
  const s = game.state;
  const [said, setSaid] = useState<string | null>(null);
  const ready = s.sect.missions.filter((m) => m.type !== 'deliver' && !awaitingAcceptance(m) && missionProgress(s, m).done).length;
  if (ready < 2 && !said) return null;
  return (
    <div className="row wrap text-sm" style={{ gap: 6 }}>
      {ready >= 2 && (
        <button
          className="small primary"
          onClick={() => {
            const n = game.claimFinishedMissions();
            setSaid(n ? `Claimed ${n} finished ${n === 1 ? 'mission' : 'missions'}.` : 'Nothing was ready.');
          }}
        >
          Claim the {ready} finished missions
        </button>
      )}
      {ready >= 2 && <span className="faint text-xs">Deliveries hand over items, so each stays yours to hand in.</span>}
      {said && (
        <span className="jade text-xs" role="status">
          {said}
        </span>
      )}
    </div>
  );
}

/**
 * The weapon a sect's own gear is made as, and the path at home with it: "Beast-Taming Whip, for Bian Cultivation (Whip)".
 * Empty for a sect with no gear of its own.
 */
function sectWeaponStyle(sectId: string): string {
  const weapon = SECT_STYLES[sectId]?.weapon;
  if (!weapon) return '';
  const paths = Object.values(PATHS).filter((p) => p.weapons?.includes(weapon.type));
  return paths.length ? `${weapon.noun}, for ${paths.map((p) => (p.english ? `${p.name} (${p.english})` : p.name)).join(' or ')}` : weapon.noun;
}

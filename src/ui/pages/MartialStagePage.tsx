import { chancePct } from '../oddsText';
import { RANK } from '../../data/palette';
import { Term } from '../Term';
import { wornTitle } from '../../data/titles';
import { TitleTag } from '../TitleTag';
import { Fragment, useState } from 'react';
import { usePageTab } from '../usePageTab';
import { DAY_REAL_SEC } from '../../data/time';
import { UPPER_CHALLENGES_PER_DAY, UPPER_DEFEND_DAYS, UPPER_REACH, upperTier, type UpperNameDef } from '../../data/upperSlab';
import { upperBlocker, upperNames, upperOdds, upperPlace, upperPurse, upperRealmOf, upperSlabOpen, upperStats, upperTargets } from '../../engine/systems/upperSlab';
import { PATHS } from '../../data/combat';
import { COMPANION_BY_ID, TASTES_REVEALED_AT } from '../../data/companions';
import { ITEMS } from '../../data/items';
import { itemName } from '../../data/itemNames';
import { GENDER_INFO } from '../../data/pronouns';
import { REALMS, realmStageName, realmTitle } from '../../data/realms';
import { relationLabel, RIVAL_BY_ID, SURGE_DAYS } from '../../data/rivals';
import { ROOT_GRADES } from '../../data/roots';
import { ALIGNMENT_INFO, SECT_BY_ID, TOURNAMENT_BY_ID, TOURNAMENTS } from '../../data/sects';
import { WAR_BATTLES_PER_DAY, WAR_CHEST_THRESHOLD } from '../../data/sectWar';
import { DUEL_COOLDOWN_DAYS, STAKES, steleTier, type StakeKind } from '../../data/stele';
import { duelOdds, grudgeMult, livingRivals, playerDuelStats, rivalCultivation, rivalStats, surging } from '../../engine/systems/rivals';
import { OPEN_ROUND_NAMES, openEntrants, openPrize, openTournamentBlocker, type OpenTournamentReport } from '../../engine/systems/openTournament';
import { affinity, giftCheck, giftOnStage, isPeaceOffering } from '../../engine/systems/companions';
import { natalSpares } from '../../engine/systems/natal';
import { duelPower, powerAgainst } from '../../engine/systems/power';
import { DuelMatchup, PowerCompare, PowerTag } from '../Power';
import { duelSide } from '../powerTone';
import { currentSect, tournamentBlocker, tournamentsOpen } from '../../engine/systems/sect';
import { ELDER_BY_ID } from '../../data/sectElders';
import { battlesLeft, enemySect, nextOpponent } from '../../engine/systems/sectWar';
import { betBlocker, betLimit, betReturn, boutOdds, daysToRound, duelBlocker, duelCooldown, playerRank, refusalCost, rivalPurse, stele, stelePurse, wagerAgainst, type ChallengeAnswer } from '../../engine/systems/stele';
import { PageGlyph } from '../art/Art';
import { PersonButton } from '../PersonSheet';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { Portrait } from '../art/Portrait';
import { Bar, ConfirmButton, Modal, PageHeader, SteadySelect } from '../components';
import { GiftChoices } from '../GiftChoices';
import { fmt, pct, fmtInt } from '../format';
import { useGame } from '../useGame';
import { OpponentTag } from '../FoundationsOnline'; // the Foundations audit, 8 Dec 2026
import { WhoKnowsYouNote } from '../WhoKnowsYou'; // the Foundations audit, 8 Dec 2026
import { useSettings } from '../../platform/settings';
import { DuelPlaybackChoice, DuelReplay, DuelRules, type DuelShow } from '../DuelReplay';
import { deedOutlookLine } from '../../engine/systems/natures';
import { ARENA_PURSE_PER_ROUND, ARENA_REALM_PRICE, GAUNTLET_ROUNDS, WARD_GUARD_FORM, WARD_GUARD_TARGETED, WARD_HP_SHARE, WARD_ROUNDS, WARD_TARGETED } from '../../data/arena';
import { arenaBlocker, arenaOpen, type ArenaRun, type ArenaTrial, type WardStance } from '../../engine/systems/arena';
import { BoutStakes } from '../BoutStakesLine'; // who, win and loss before each fight: the Foundations audit, 8 Dec 2026

/**
 * The Martial Stage: one place for every fight that is against a person rather than a beast.
 *
 * These used to be three screens and two panels buried in the sect hall — the stele in one corner,
 * the rivals who are cut into it in another, and the tournament and the war front somewhere else
 * entirely. They were always the same subject: where you stand among people who can answer back.
 * So they are one venue now, with the ring in the middle and the slab at its edge.
 *
 * Rank and the challenge standing against your name sit above the tabs, because they are true
 * wherever you are looking and a challenge left unanswered costs you karma. The real players (the
 * Heavenly Ranking and your friends) are on a page of their own, Fellow Daoists.
 */

type Tab = 'stele' | 'upper' | 'rivals' | 'open' | 'arena' | 'wagers' | 'bouts';

const TABS: [Tab, string][] = [
  ['stele', 'The Stele'],
  ['upper', 'The Upper Slab'],
  ['rivals', 'Rivals'],
  ['open', 'Open Tournament'],
  ['arena', 'The Arena'],
  ['wagers', 'Wagers'],
  ['bouts', 'Sect Bouts'],
];
const TAB_IDS = TABS.map(([id]) => id);

export function MartialStagePage() {
  const game = useGame();
  const s = game.state;
  const [chosenTab, setTab] = usePageTab<Tab>('martial', TAB_IDS, 'stele');
  // The Upper Slab is a tab only once it has opened to you (at Spirit Severing).
  const upperOpen = upperSlabOpen(s);
  // The Arena likewise, from Core Formation.
  const arenaIsOpen = arenaOpen(s);
  const tab = (chosenTab === 'upper' && !upperOpen) || (chosenTab === 'arena' && !arenaIsOpen) ? 'stele' : chosenTab;
  const tabs = TABS.filter(([id]) => (id !== 'upper' || upperOpen) && (id !== 'arena' || arenaIsOpen));
  const [message, setMessage] = useState<string | null>(null);
  const { duelPlayback } = useSettings();
  const [duel, setDuel] = useState<DuelShow | null>(null);
  // A duel is watched unless Instant was chosen; its result is said once the bout is over.
  const onDuel = (d: DuelShow) => {
    if (duelPlayback === 'instant' || d.blows.length === 0) setMessage(d.text);
    else {
      setMessage(null);
      setDuel(d);
    }
  };

  const board = stele(s);
  const rank = playerRank(s);
  const tier = steleTier(rank);
  const sect = currentSect(s);
  const now = Date.now();
  const bouts = sect ? tournamentsOpen(s, now) + battlesLeft(s, now) : 0;

  return (
    <div>
      {game.tournamentReport && <TournamentModal />}
      {duel && (
        <DuelReplay
          show={duel}
          onDone={() => {
            setMessage(duel.text);
            setDuel(null);
          }}
        />
      )}

      <PageHeader
        icon={<PageGlyph name="martial" size={32} />}
        title="The Martial Stage"
        subtitle="A ring of packed sand with the ranking stele cut into the slab at its edge. Everyone who wants to know where they stand ends up here eventually."
      >
        <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
          <span className="gold text-lg">
            Rank {rank} of {board.length}
          </span>
          <span className="faint text-xs">{tier.name}</span>
        </div>
      </PageHeader>

      <section className="panel col mb-4">
        <span className="muted text-sm">{tier.description}</span>
        <div className="kv detail-3">
          <span>Your place pays</span>
          <span className={stelePurse(s) > 0 ? 'gold' : 'faint'}>
            {stelePurse(s) > 0 ? `${fmt(stelePurse(s))} stones a month` : 'Nothing below the Middle Cut'}
          </span>
          <span>Challenges answered</span>
          <span>{s.stele.answered}</span>
          <span>Challenges refused</span>
          <span className={s.stele.refused > 0 ? 'warning-text' : ''}>{s.stele.refused}</span>
          <span>Bouts waiting today</span>
          {sect ? (
            <span className={bouts > 0 ? 'jade' : 'faint'}>{bouts > 0 ? `${bouts} on the sand` : 'All fought'}</span>
          ) : (
            <span className="faint">Sectless: the tournament and the war front need a sect</span>
          )}
        </div>
      </section>

      {s.stele.pending && <PendingChallenge onMessage={setMessage} onDuel={onDuel} />}

      {message && (
        <section className="panel col mb-4">
          <span>{message}</span>
        </section>
      )}

      <div className="tabs" role="tablist" aria-label="Martial Stage sections">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'stele' && <SteleBoard onDuel={onDuel} />}
      {tab === 'upper' && <UpperSlab onDuel={onDuel} />}
      {tab === 'rivals' && <RivalRoster />}
      {tab === 'open' && <OpenTournament />}
      {tab === 'arena' && <ArenaPanel />}
      {tab === 'wagers' && <Wagers />}
      {tab === 'bouts' && <SectBouts />}
    </div>
  );
}

/**
 * The Upper Slab (data/upperSlab.ts): thirty names of the immortal realms, strongest first, with
 * yours among them. The three just above you can be challenged, three bouts a day.
 */
function UpperSlab({ onDuel }: { onDuel: (d: DuelShow) => void }) {
  const game = useGame();
  const s = game.state;
  const names = upperNames(s);
  const place = s.upperSlab.place;
  const targets = new Set(upperTargets(s).map((d) => d.id));
  const me = playerDuelStats(game);
  const tier = upperTier(upperPlace(s));
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  const left = UPPER_CHALLENGES_PER_DAY - (s.upperSlab.day === today ? s.upperSlab.fought.length : 0);
  const rows: (UpperNameDef | null)[] = [...names.slice(0, place), null, ...names.slice(place)];
  return (
    <>
      <section className="panel col mb-4">
        <div className="spread wrap">
          <h2 className="h3">{tier.name}</h2>
          <span className="gold">
            Place {upperPlace(s)} of {names.length + 1}
          </span>
        </div>
        <span className="muted text-sm">{tier.description}</span>
        <div className="kv detail-2">
          <span>Your place pays</span>
          <span className="gold">{fmt(upperPurse(s))} stones a month</span>
          <span>Challenges left today</span>
          <span className={left > 0 ? 'jade' : 'faint'}>{left}</span>
          <span>Best place</span>
          <span>{s.upperSlab.best <= names.length + 1 ? s.upperSlab.best : 'None yet'}</span>
        </div>
        <span className="faint text-xs detail-2">
          Any of the {UPPER_REACH} names just above yours can be challenged: win and their place is yours. They climb on their own as you do, and every{' '}
          {UPPER_DEFEND_DAYS} days the name below comes up the steps for yours.
        </span>
        {/* Quieter panels (roadmap stage 34): the rules are one click away; the replay says them too. */}
        <details>
          <summary className="muted text-xs">How a duel works</summary>
          <div className="mt-2">
            <DuelRules />
          </div>
        </details>
        <div className="row wrap" style={{ gap: 10, alignItems: 'center' }}>
          <span className="muted text-sm">Duels play out</span>
          <DuelPlaybackChoice />
        </div>
      </section>
      <div className="col stack-2">
        {rows.map((def, i) => {
          if (!def) {
            return (
              <section key="you" className="card active">
                <strong>
                  {i + 1}. ◆ {s.player.name}
                </strong>
                <span className="muted text-sm">Your name, cut among the immortals.</span>
              </section>
            );
          }
          const n = i + 1;
          if (!targets.has(def.id)) {
            return (
              <div key={def.id} className="spread wrap" style={{ padding: '0 var(--space-2)' }}>
                <span>
                  {n}. {def.name} <span className="faint text-xs">· {def.epithet}</span>
                </span>
                <span className="muted text-sm">{upperRealmOf(s, def)}</span>
              </div>
            );
          }
          const them = upperStats(s, def);
          const blocked = upperBlocker(s, def.id);
          return (
            <section key={def.id} className="card">
              <div className="spread wrap">
                <strong>
                  {n}. {def.name}
                </strong>
                <span className="muted text-sm">{upperRealmOf(s, def)}</span>
              </div>
              <span className="muted text-xs">
                {def.epithet} · {PATHS[def.path].name}
              </span>
              <DuelMatchup me={me} them={them} odds={upperOdds(game, def.id)} />
              {blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="small primary"
                  question={`Challenge ${def.name} for place ${n}?`}
                  confirm="Step onto the field"
                  onConfirm={() => {
                    const r = game.challengeUpper(def.id);
                    if (r) onDuel({ them: def.name, blows: r.blows, won: r.won, text: r.text });
                  }}
                >
                  Challenge
                </ConfirmButton>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

/**
 * A challenge cut into the slab against your name, which you can answer or wear. The stake is said
 * before anything is pressed. Against a life-and-death challenge you may defend your rank in a
 * friendly bout instead, and refusing says what it costs on its own button.
 */
function PendingChallenge({ onMessage, onDuel }: { onMessage: (m: string) => void; onDuel: (d: DuelShow) => void }) {
  const game = useGame();
  const s = game.state;
  const pending = s.stele.pending!;
  const rival = RIVAL_BY_ID[pending.rivalId];
  const stakeName = STAKES.find((x) => x.id === pending.stake)!;
  const lethal = pending.stake === 'setback';
  const cost = refusalCost(s);
  const who = rival?.name ?? 'Your challenger';
  const answer = (how: ChallengeAnswer) => {
    const r = game.answerSteleChallenge(how);
    if (r && typeof r !== 'string') onDuel({ them: who, blows: r.blows, won: r.won, text: r.text });
    else onMessage(r ?? '');
  };
  const refuseCost = cost
    ? `${cost.rankAfter !== cost.rankNow ? `rank ${cost.rankNow} → ${cost.rankAfter}` : 'your rank stays'}, ${cost.relation} favour, ${cost.karma} karma`
    : '';

  return (
    <section className="panel col mb-4">
      <h2 className="h3 warning-text">A challenge stands against your name</h2>
      <p className="muted">
        {rival?.icon} <strong>{who}</strong> has cut a challenge into the stele. The stake is <strong>{stakeName.name.toLowerCase()}</strong>:{' '}
        {/* The stake's own words say the loser does not forget, which is true of blood you demand, not of terms they named. */}
        {lethal ? 'no quarter, and the loser is broken badly enough that their cultivation is set back.' : stakeName.description}
        {pending.stake === 'stones' && <> {fmt(wagerAgainst(s, pending.rivalId))} spirit stones each.</>}
      </p>
      {/* Who, what a win gets, what a loss costs, on their terms: the Foundations audit, 8 Dec 2026. */}
      <BoutStakes kind={pending.stake} rivalId={pending.rivalId} answering />
      {/* Who knows you, and as whom, before you answer: the Foundations audit, 8 Dec 2026. */}
      <WhoKnowsYouNote personId={pending.rivalId} />
      {lethal && (
        <p className="text-sm">
          They named the terms, so winning costs you no favour with them. Lose, and your cultivation is set back and you are injured for a while. Or
          defend your rank in a friendly bout: the same ranked fight, and nobody is broken.
        </p>
      )}
      {rival && surging(s, rival.id) && (
        <p className="muted text-sm">
          They have come out of seclusion a step past you, and will stay there for {SURGE_DAYS} days. Beat them and they fall back behind you;
          lose, or let it stand, and they hold your place.
        </p>
      )}
      <div className="row wrap">
        {lethal ? (
          <>
            <ConfirmButton
              className="primary"
              question={`Defend your rank against ${who} in a friendly bout? It counts on the stele; nothing else is staked.`}
              confirm="Fight a friendly bout"
              onConfirm={() => answer('friendly')}
            >
              Defend your rank in a friendly bout
            </ConfirmButton>
            <ConfirmButton
              className="danger"
              question={`Accept ${who}'s terms, life and death? Win and they are broken; lose and you are.`}
              confirm="Accept life and death"
              onConfirm={() => answer('accept')}
            >
              Accept life and death
            </ConfirmButton>
          </>
        ) : (
          <ConfirmButton
            className="primary"
            question={`Answer ${who}? The stake is ${stakeName.name.toLowerCase()}.`}
            confirm="Answer it"
            onConfirm={() => answer('accept')}
          >
            Answer the challenge
          </ConfirmButton>
        )}
        <ConfirmButton
          question={`Let it stand unanswered? ${who} takes your place by default (${refuseCost}), and people will talk.`}
          confirm="Let it stand"
          onConfirm={() => answer('refuse')}
        >
          Refuse ({refuseCost})
        </ConfirmButton>
      </div>
      {/* Who close to you would mind or be glad of each answer, and your own nature (roadmap stage 60). */}
      {(
        [
          lethal ? ['A friendly bout', deedOutlookLine(s, 'spare')] : null,
          [lethal ? 'Life and death' : 'Answering', deedOutlookLine(s, 'stand')],
          ['Refusing', deedOutlookLine(s, 'yield')],
        ].filter((x): x is [string, string] => !!x && !!x[1])
      ).map(([what, line]) => (
        <span key={what} className="muted text-xs">
          {what}: {line}
        </span>
      ))}
      {/* A standing answer (roadmap stage 52): accept the ones with no life-and-death stake by
          themselves. Refusing costs karma, so it is never answered for you, and a life-and-death
          challenge always waits for you. */}
      {/* Set apart from this one decision (the UI review, 2026-12-09): it answers the next ones, not this. */}
      <span className="faint text-xs" style={{ borderTop: '1px solid var(--border)', paddingTop: 6 }}>For challenges to come, not this one:</span>
      <label className="row text-sm" style={{ gap: 6 }}>
        <input type="checkbox" checked={s.standing.stele === 'accept'} onChange={(e) => game.setStanding('stele', e.target.checked ? 'accept' : null)} />
        Always accept challenges that do not stake a setback
      </label>
    </section>
  );
}

/** The slab itself: what you are willing to stake, and everyone you could stake it against. */
function SteleBoard({ onDuel }: { onDuel: (d: DuelShow) => void }) {
  const game = useGame();
  const s = game.state;
  const board = stele(s);
  const [stake, setStake] = useState<StakeKind>('nothing');
  const me = playerDuelStats(game);
  const myPower = duelPower(me).power;
  const readyCount = board.filter((e) => !e.isPlayer && !duelBlocker(s, e.id, stake)).length;

  return (
    <>
      <section className="panel col mb-4">
        <h2 className="h3">What you are willing to stake</h2>
        <span className="muted text-sm detail-2">
          Chosen before you challenge anyone. Demanding blood is remembered by the heavens as much as by the loser. Win and you take their
          place on the slab; lose to someone below you and they take yours. Each rival can be challenged once every {DUEL_COOLDOWN_DAYS} days.
        </span>
        {/* Quieter panels (roadmap stage 34): the rules are one click away; the replay says them too. */}
        <details>
          <summary className="muted text-xs">How a duel works</summary>
          <div className="mt-2">
            <DuelRules />
          </div>
        </details>
        <div className="row wrap" style={{ gap: 10, alignItems: 'center' }}>
          <span className="muted text-sm">Duels play out</span>
          <DuelPlaybackChoice />
        </div>
        <div className="col stack-1">
          {STAKES.map((st) => (
            <button
              key={st.id}
              className={`card clickable${stake === st.id ? ' active' : ''}`}
              aria-pressed={stake === st.id}
              onClick={() => setStake(st.id)}
            >
              <div className="spread">
                <strong>{st.name}</strong>
                {st.karma !== 0 && <span className="warning-text text-sm">{st.karma} karma</span>}
              </div>
              <span className="muted text-sm">{st.description}</span>
              {st.id === 'setback' && deedOutlookLine(s, 'ruthless') && <span className="muted text-xs">{deedOutlookLine(s, 'ruthless')}</span>}
              {st.id === 'stones' && (
                <span className="muted text-sm">The wager is the lower of your two realms', and no more than they carry: a beaten rival has less to lose next time.</span>
              )}
            </button>
          ))}
        </div>
      </section>

      <h2 className="section-title">The slab</h2>
      {readyCount > 0 && (
        <div className="col stack-1 mb-3">
          <ConfirmButton
            className="primary"
            question={`Challenge ${readyCount} ${readyCount === 1 ? 'rival' : 'rivals'}, weakest first, stopping at the first loss? Stake: ${STAKES.find((x) => x.id === stake)!.name.toLowerCase()}.`}
            confirm="Step onto the field"
            onConfirm={() => {
              const r = game.challengeAllRivals(stake);
              if (!r || !r.last) return;
              const nameOf = (id: string) => RIVAL_BY_ID[id]?.name ?? id;
              const summary =
                `Won ${r.won.length}` +
                (r.lostTo ? `, then lost to ${nameOf(r.lostTo)}.` : '. Nobody beat you.') +
                (r.rankAfter !== r.rankBefore ? ` You stand at ${r.rankAfter} on the slab (was ${r.rankBefore}).` : '') +
                (r.skipped > 0 ? ` ${r.skipped} could not be challenged.` : '');
              onDuel({ them: r.lostTo ? nameOf(r.lostTo) : nameOf(r.won[r.won.length - 1]), blows: r.last.blows, won: r.last.won, text: `${summary} ${r.last.text}` });
            }}
          >
            Challenge all {readyCount}, weakest first
          </ConfirmButton>
          <span className="muted text-xs">Fights every rival you can challenge, from the foot of the slab up, and stops at your first loss.</span>
        </div>
      )}
      <div className="col stack-2">
        {board.map((entry) => {
          const rival = entry.isPlayer ? null : RIVAL_BY_ID[entry.id];
          const blocked = entry.isPlayer ? 'This is you.' : duelBlocker(s, entry.id, stake);
          // A rival's power is shown as it stands against you, which is what decides the duel.
          const theirs = rival ? rivalStats(s, rival) : null;
          const match = theirs ? powerAgainst(me, theirs) : null;
          return (
            <section key={entry.id} className={`card${entry.isPlayer ? ' active' : ''}`}>
              <div className="spread wrap">
                <strong>
                  {entry.rank}. {rival?.icon ?? '◆'} {entry.name}
                </strong>
                <span className="row wrap" style={{ gap: 10 }}>
                  <span className="muted text-sm">{realmStageName(entry.realm, entry.stage)}</span>
                  <PowerTag power={match ? match.theirs : myPower} mine={match ? match.mine : myPower} you={!rival} />
                </span>
              </div>
              {rival && <span className="muted text-xs">{rival.title}{/* No player behind them (the Foundations audit, 8 Dec 2026). */}<OpponentTag kind="npc" /></span>}
              {rival && surging(s, rival.id) && <span className="warning-text text-xs">Out of seclusion, a step past you</span>}
              {rival && grudgeMult(s, rival.id) > 1 && (
                <span className="faint text-xs">Trained for the rematch: {pct(grudgeMult(s, rival.id) - 1)} stronger since you last beat them</span>
              )}
              {entry.isPlayer && wornTitle(s) && <span className="text-xs"><TitleTag state={s} /></span>}
              {rival && theirs && <DuelMatchup me={me} them={theirs} odds={duelOdds(game, rival.id, 80)} />}
              {rival && (stake === 'stones' || duelCooldown(s, rival.id) > 0) && (
                <span className="faint text-xs">
                  {stake === 'stones' && `Purse ${fmtInt(Math.floor(rivalPurse(s, rival.id)))}, wager ${fmtInt(Math.floor(wagerAgainst(s, rival.id)))}`}
                  {stake === 'stones' && duelCooldown(s, rival.id) > 0 && ' · '}
                  {duelCooldown(s, rival.id) > 0 && `Ready in ${duelCooldown(s, rival.id)} days`}
                </span>
              )}
              {rival && theirs && <PowerCompare mine={duelSide(me)} theirs={duelSide(theirs)} name={rival.name} />}
              {/* The chosen stake said against this rival: the Foundations audit, 8 Dec 2026. */}
              {rival && !blocked && <BoutStakes kind={stake} rivalId={rival.id} />}
              {entry.isPlayer ? (
                <span className="muted text-sm">Your name, cut where everyone can read it.</span>
              ) : blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="small primary"
                  question={`Challenge ${entry.name}? Stake: ${STAKES.find((x) => x.id === stake)!.name.toLowerCase()}.`}
                  confirm="Step onto the field"
                  onConfirm={() => {
                    const r = game.challengeRival(entry.id, stake);
                    if (!r) return;
                    const moved =
                      r.rankAfter < r.rankBefore
                        ? ` You rise to ${r.rankAfter}.`
                        : r.rankAfter > r.rankBefore
                          ? ` You fall to ${r.rankAfter}.`
                          : '';
                    onDuel({ them: entry.name, blows: r.blows, won: r.won, text: `${r.text}${moved}` });
                  }}
                >
                  Challenge
                </ConfirmButton>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

/**
 * The Arena (stage 66; engine/systems/arena.ts): two trials, each tried once a day, fought to the
 * fall with what you have left carried from bout to bout. The stage 62 walk is where it will stand
 * later; until then it is fought here.
 */
function ArenaPanel() {
  const game = useGame();
  const s = game.state;
  const [run, setRun] = useState<ArenaRun | null>(null);
  // Guard first (idle audit, Phase 5 #3): pressing lost the junior in 168 of 180 tries at Core Formation
  // and Void Refinement over 30 seeds, where guarding won 127; it is the choice for a fighter not well ahead.
  const [stance, setStance] = useState<WardStance>('guard');
  const roundPay = Math.round(ARENA_PURSE_PER_ROUND * ARENA_REALM_PRICE ** s.player.realm);
  const a = s.arena;
  const trials: { id: ArenaTrial; name: string; rounds: number; says: string }[] = [
    {
      id: 'gauntlet',
      name: 'The Gauntlet',
      rounds: GAUNTLET_ROUNDS,
      says: `Survive ${GAUNTLET_ROUNDS} rounds, one fighter after another, each a little nearer your own strength. What you lose in one bout you carry into the next, with a short breath between.`,
    },
    {
      id: 'ward',
      name: 'The Ward',
      rounds: WARD_ROUNDS,
      says: `Protect an outer-sect junior through ${WARD_ROUNDS} rounds. She has ${pct(WARD_HP_SHARE)} of your vitality and no armour, and the foe goes for her. If she falls, the trial ends.`,
    },
  ];
  const fellText = (r: ArenaRun) => (r.fell === 'ward' ? 'Your junior went down.' : r.fell === 'time' ? 'The bell rang on a bout you could not finish.' : r.fell === 'you' ? 'You went down.' : '');
  return (
    <>
      <section className="panel col mb-4">
        <h2 className="h3">The Arena</h2>
        <span className="muted text-sm detail-2">
          A walled ring below the stele, for fighters between Core Formation and the immortal realms. Each trial is tried once a day. It pays for each round won, never
          for a loss.
        </span>
        <div className="kv">
          <span>Each round won</span>
          <span>{fmt(roundPay)} stones</span>
          <span>Best Gauntlet</span>
          <span>
            {a?.best ?? 0} of {GAUNTLET_ROUNDS} rounds
          </span>
          <span>Trials finished</span>
          <span>
            {a?.gauntlets ?? 0} Gauntlets, {a?.wards ?? 0} Wards
          </span>
        </div>
      </section>
      {trials.map((t) => {
        const blocked = arenaBlocker(s, t.id);
        return (
          <section key={t.id} className="panel col mb-4">
            <h2 className="h3">{t.name}</h2>
            <span className="muted text-sm">{t.says}</span>
            {/* A protective bout, not a death match: the Foundations audit, 8 Dec 2026. */}
            {!blocked && <BoutStakes kind={t.id} />}
            {t.id === 'ward' && (
              <label className="col text-sm" style={{ gap: 4 }}>
                <span className="muted">How you stand</span>
                <SteadySelect value={stance} onChange={(e) => setStance(e.target.value as WardStance)}>
                  <option value="guard">{`Guard her: she takes ${pct(WARD_GUARD_TARGETED)}, you strike at ${pct(WARD_GUARD_FORM)}`}</option>
                  <option value="press">{`Press the attack: she takes ${pct(WARD_TARGETED)} of the blows`}</option>
                </SteadySelect>
                {stance === 'press' && <span className="faint text-xs">Pressing is for a fighter well ahead of the Arena: she falls in most tries before that.</span>}
              </label>
            )}
            {blocked ? (
              <span className="muted text-sm">{blocked}</span>
            ) : (
              <ConfirmButton
                className="primary"
                question={`Step into ${t.name}? You fight until you fall or win all ${t.rounds} rounds.`}
                confirm="Step into the ring"
                onConfirm={() => setRun(game.runArena(t.id, t.id === 'ward' ? stance : undefined))}
              >
                Begin
              </ConfirmButton>
            )}
          </section>
        );
      })}
      {run && (
        <section className="panel col mb-4" aria-live="polite">
          <h2 className="h3">{run.won ? 'All rounds won' : `${run.rounds} of ${run.trial === 'gauntlet' ? GAUNTLET_ROUNDS : WARD_ROUNDS} rounds`}</h2>
          {!run.won && <span className="muted text-sm">{fellText(run)}</span>}
          <span>{run.purse > 0 ? `${fmt(run.purse)} spirit stones` : 'No purse'}</span>
        </section>
      )}
    </>
  );
}

/**
 * The Open Tournament (systems/openTournament.ts): a bracket of eight once a week, sect or none.
 */
function OpenTournament() {
  const game = useGame();
  const s = game.state;
  const [report, setReport] = useState<OpenTournamentReport | null>(null);
  const blocked = openTournamentBlocker(s, Date.now());
  const field = openEntrants(s);
  const name = (id: string) => (id === 'you' ? 'You' : (RIVAL_BY_ID[id]?.name ?? id));

  return (
    <>
      <section className="panel col mb-4">
        <h2 className="h3">The Open Tournament</h2>
        <span className="muted text-sm detail-2">
          Once a week, eight fight on the sand for anyone who cares to watch: you, and the seven rivals nearest your strength. Win three bouts and it is yours. No
          sect needed, and nothing staked but your name.
        </span>
        <div className="kv">
          {['Out in the quarter-final', 'Out in the semi-final', 'Finalist', 'Champion'].map((label, i) => (
            <Fragment key={label}>
              <span>{label}</span>
              <span>{fmt(openPrize(s, i))} stones</span>
            </Fragment>
          ))}
        </div>
        {/* The bracket's stakes in one line: the Foundations audit, 8 Dec 2026. */}
        {!blocked && <BoutStakes kind="open" />}
        {blocked ? (
          <span className="muted text-sm">{blocked}</span>
        ) : (
          <ConfirmButton className="primary" question="Enter this week's Open Tournament? You fight until you lose or win it." confirm="Step onto the sand" onConfirm={() => setReport(game.enterOpenTournament())}>
            Enter
          </ConfirmButton>
        )}
      </section>

      {report && (
        <section className="panel col mb-4" aria-live="polite">
          <h2 className="h3">{report.winner === 'you' ? 'Champion' : `${name(report.winner)} takes it`}</h2>
          {report.rounds.map((r, i) => (
            <div key={i} className="spread wrap">
              <span>
                {OPEN_ROUND_NAMES[i]}: {name(r.rivalId)}
              </span>
              <span className={r.won ? 'jade' : 'danger-text'}>{r.won ? 'Won' : 'Lost'}</span>
            </div>
          ))}
          <span>{fmt(report.stones)} spirit stones</span>
        </section>
      )}

      <h2 className="section-title">This week's field</h2>
      <div className="col stack-1">
        {field.map((id) => {
          const c = rivalCultivation(s, RIVAL_BY_ID[id]);
          return (
            <div key={id} className="spread wrap card">
              <span>
                {RIVAL_BY_ID[id]?.icon} {name(id)}
              </span>
              <span className="muted text-sm">{realmStageName(c.realm, c.stage)}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

/**
 * The rivals' next round, drawn ahead, and a stake on one bout of it (a player's ask). A winning
 * stake pays its odds less the keeper's tenth; a bout not fought gives the stake back.
 */
function Wagers() {
  const game = useGame();
  const s = game.state;
  const card = s.stele.card;
  const limit = betLimit(s);
  const [stake, setStake] = useState(() => Math.min(limit, Math.floor(s.spiritStones)));
  const bet = s.stele.bet;
  const days = daysToRound(s);
  const name = (id: string) => RIVAL_BY_ID[id]?.name ?? id;
  const standing = (id: string) => {
    const c = rivalCultivation(s, RIVAL_BY_ID[id]);
    return realmStageName(c.realm, c.stage);
  };

  return (
    <>
      <section className="panel col mb-4">
        <h2 className="h3">The next round</h2>
        <span className="muted text-sm">
          Every ten days the rivals fight their neighbours on the slab. These are the next round's bouts, {days > 0 ? `fought in ${days} ${days === 1 ? 'day' : 'days'}` : 'fought today'}.
          <span className="detail-2"> Back one fighter of one bout: win, and the stele's keeper pays you at the odds, keeping a tenth of your winnings. A bout not fought gives your stake back.</span>
        </span>
        {bet ? (
          <div className="spread wrap">
            <span>
              Your stake: <strong>{fmt(bet.stones)}</strong> stones on {name(bet.on)}, against {name(bet.on === bet.a ? bet.b : bet.a)}, at{' '}
              {chancePct(bet.odds)}. Pays <strong>{fmt(betReturn(bet.stones, bet.odds))}</strong>.
            </span>
            <button className="small" onClick={() => game.withdrawBet()}>
              Take it back
            </button>
          </div>
        ) : (
          <label className="row wrap">
            <span className="muted">Stake</span>
            <input
              type="number"
              min={1}
              max={limit}
              step={1}
              value={stake}
              aria-label="Stones to stake"
              style={{ maxWidth: 160 }}
              onChange={(e) => setStake(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
            />
            <span className="faint text-xs">at most {fmt(limit)} on one bout, the wager of your realm</span>
          </label>
        )}
      </section>

      <div className="col stack-2">
        {card.length === 0 && <span className="muted">No bouts this round: too many of them are mending.</span>}
        {card.map(([a, b]) => (
          <section key={`${a}|${b}`} className="card col">
            <div className="spread wrap">
              <strong>
                {RIVAL_BY_ID[a]?.icon} {name(a)} <span className="faint">against</span> {RIVAL_BY_ID[b]?.icon} {name(b)}
              </strong>
            </div>
            {[a, b].map((on) => {
              const other = on === a ? b : a;
              const odds = boutOdds(s, on, other);
              const blocked = betBlocker(s, a, b, on, stake);
              const mine = bet && bet.on === on && ((bet.a === a && bet.b === b) || (bet.a === b && bet.b === a));
              return (
                <div key={on} className="spread wrap">
                  <span>
                    {name(on)} <span className="muted text-sm">· {standing(on)}</span> <span className="muted">{chancePct(odds)} to win</span>
                  </span>
                  {mine ? (
                    <strong className="text-sm">Your stake</strong>
                  ) : (
                    <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.betOnBout(a, b, on, stake)}>
                      Back them · pays {fmt(betReturn(stake, odds))}
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}

/** The six people the slab is mostly made of, and how each of them feels about you. */
function RivalRoster() {
  const game = useGame();
  const s = game.state;
  return (
    <>
      <div className="muted text-sm mb-3">
        {livingRivals(s).length} cultivators walk the same road as you. They grow while you rest, and they
        remember how you treated them.
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(290px, 100%), 1fr))' }}>
        {livingRivals(s).map((r) => {
          const rec = s.rivals[r.id];
          const cult = rivalCultivation(s, r);
          const rel = relationLabel(rec.relation);
          const sect = SECT_BY_ID[r.sect];
          const align = ALIGNMENT_INFO[r.alignment];
          const ahead = cult.realm * 10 + cult.stage > s.player.realm * 10 + s.player.stage;
          const odds = duelOdds(game, r.id, 80);
          const theirs = rivalStats(s, r);
          const me = playerDuelStats(game);
          return (
            <div key={r.id} className="card">
              <div className="spread">
                <div className="row" style={{ gap: 10 }}>
                  <Portrait gender={r.gender} seed={r.id} element={r.element} alignment={r.alignment} path={r.path} size={60} title={r.name} />
                  <strong>
                    {r.name} <span className="faint">{GENDER_INFO[r.gender].icon}</span>
                  </strong>
                </div>
                <span className="tag" style={{ color: align.color, borderColor: align.color }}>
                  {align.name}
                </span>
              </div>
              <div className="spread wrap">
                <span className="muted text-sm">{r.title}</span>
                <PersonButton id={r.id} />
              </div>
              <div className="kv detail-2">
                <span>Cultivation</span>
                <span className={ahead ? 'danger-text' : ''}>
                  {realmTitle(cult.realm)}, {REALMS[cult.realm].stageNames[cult.stage]}
                </span>
                <span>Sect</span>
                <span>
                  {sect.icon} {sect.name}
                </span>
                <span>Root & path</span>
                <span>
                  {ROOT_GRADES[r.root].name} · <GameIcon src={pathArt(r.path)} fallback={PATHS[r.path].icon} size={16} /> {PATHS[r.path].name}
                </span>
                <span>Your duels</span>
                <span>
                  {rec.wins}W / {rec.losses}L
                </span>
              </div>
              <DuelMatchup me={me} them={theirs} odds={odds} />
              <PowerCompare mine={duelSide(me)} theirs={duelSide(theirs)} name={r.name} />
              <div className="spread">
                {s.companions.partner === r.id ? (
                  <span className="tag" style={{ color: RANK[4], borderColor: RANK[4] }}>
                    💞 Your Dao Companion
                  </span>
                ) : (
                  <span style={{ color: rel.color }}>{rel.name}</span>
                )}
                <span className="faint">
                  {rec.relation > 0 ? '+' : ''}
                  {rec.relation}
                </span>
              </div>
              <div className="bar">
                <div className="fill" style={{ width: `${(rec.relation + 100) / 2}%`, background: rel.color }} />
              </div>
              <div className="muted text-sm">{r.personality}</div>
              {giftOnStage(s, r.id) && <PeaceOffering rivalId={r.id} />}
            </div>
          );
        })}
      </div>
      <div className="faint text-xs mt-3 detail-2">
        To win a rival round: a friendly bout on the stele, won or lost, and a peace offering once a day each warm them a
        little. Taking their stones or their cultivation sours them. Rivals also appear in Opportunities: contested treasures and breakthroughs, ambushes
        from enemies, gifts from friends.
      </div>
    </>
  );
}

/** A gift sent from the stage, once a day: a peace offering while they are cold, a gift between friends after. */
function PeaceOffering({ rivalId }: { rivalId: string }) {
  const game = useGame();
  const s = game.state;
  const [itemId, setItemId] = useState('');
  const [open, setOpen] = useState(false);
  const def = COMPANION_BY_ID[rivalId];
  const check = giftCheck(s, rivalId, Date.now());
  const revealed = affinity(s, rivalId) >= TASTES_REVEALED_AT;
  const opening = isPeaceOffering(s, rivalId) ? 'Choose a peace offering…' : 'Choose a gift…';
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row wrap">
        <button
          className="small"
          aria-expanded={check.ok && open}
          aria-label={`Peace offering for ${def.name}`}
          disabled={!check.ok}
          title={check.reason}
          onClick={() => setOpen(!open)}
          style={{ flex: 1, minWidth: 140, textAlign: 'left' }}
        >
          {check.ok ? (itemId ? `${itemName(itemId)} (${natalSpares(s, itemId)})` : opening) : check.reason}
        </button>
        <button
          className="small"
          disabled={!check.ok || !itemId}
          title={check.reason}
          onClick={() => {
            game.giveCompanionGift(rivalId, itemId);
            setItemId('');
          }}
        >
          🎁 Send
        </button>
      </div>
      {check.ok && open && (
        <GiftChoices
          def={def}
          revealed={revealed}
          chosen={itemId}
          onChoose={(id) => {
            setItemId(id);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** The two fights your sect puts you in: the daily tournament, and whoever it is at war with. */
function SectBouts() {
  const game = useGame();
  const s = game.state;
  const sect = currentSect(s);
  const now = Date.now();

  if (!sect) {
    return (
      <section className="panel col">
        <h2 className="h3">No banner to fight under</h2>
        <span className="muted text-sm">
          The stele and its duels belong to the region and are open to anyone. The tournament and the war front belong to a sect. Join one
          from the Sect page and both open here.
        </span>
      </section>
    );
  }

  return (
    <div className="col stack-4">
      <section className="panel col">
        <h2 className="h3">Tournaments</h2>
        <div className="muted text-sm detail-2">
          Spar with the rivals closest to your cultivation. Every victory earns contribution and spirit stones, and winning every
          bout makes you champion. The Outer is held each day, the Inner each week, the Elder each month, and in the Elder one of
          the sect’s own elders comes down to test the finalists.
        </div>
        {/* Sparring: a loss takes nothing (the Foundations audit, 8 Dec 2026). */}
        <BoutStakes kind="sect" />
        {TOURNAMENTS.map((t) => {
          const blocked = tournamentBlocker(s, now, t.id);
          return (
            <div key={t.id} className="spread wrap">
              <span>
                <strong>{t.name}</strong>{' '}
                <span className="muted text-sm">
                  {t.rivals} bouts{t.elder ? ' and an elder' : ''}, {t.mult > 1 ? `${t.mult}× the prize a win` : 'each day'}
                </span>
              </span>
              {blocked ? (
                <span className="faint text-sm">{blocked}</span>
              ) : (
                <button className="small" aria-label={`Enter the ${t.name}`} onClick={() => game.runTournament(t.id)}>
                  Enter
                </button>
              )}
            </div>
          );
        })}
      </section>

      <SectWarPanel />
    </div>
  );
}

function SectWarPanel() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const enemy = enemySect(s, now);
  const opponent = nextOpponent(s, now);
  const left = battlesLeft(s, now);
  const last = game.lastWarBattle;
  if (!enemy) return null;
  const align = ALIGNMENT_INFO[enemy.alignment];
  return (
    <section className="panel col" style={{ borderColor: 'var(--crimson)' }}>
      <div className="spread wrap">
        <h2 className="h3">Sect War</h2>
        <span>
          vs {enemy.icon} <span style={{ color: align.color }}>{enemy.name}</span>
        </span>
      </div>
      <div className="muted text-sm detail-2">
        Five battles a day against the enemy sect, the fifth against their champion. They cultivate on their own, as rivals do, and a
        victory pays for the realm of whoever you beat.
      </div>
      <Bar kind="gold" value={s.sectWar.weekMerit} max={WAR_CHEST_THRESHOLD} label={`Week merit ${fmt(s.sectWar.weekMerit)} / ${WAR_CHEST_THRESHOLD} for the war chest`} />
      {opponent ? (
        <>
          <span className="muted text-sm">{realmTitle(opponent.stats.realm)}</span>
          <DuelMatchup me={playerDuelStats(game)} them={opponent.stats} />
          <PowerCompare mine={duelSide(playerDuelStats(game))} theirs={duelSide(opponent.stats)} name={opponent.name} />
          <button className="primary" onClick={() => game.fightWarBattle()}>
            Battle {WAR_BATTLES_PER_DAY - left + 1} of {WAR_BATTLES_PER_DAY}: {opponent.name}
          </button>
        </>
      ) : (
        <span className="faint">Today’s battles are fought. The front resumes tomorrow.</span>
      )}
      {last && (
        <div className={`${last.won ? 'muted' : 'warning-text'} text-sm`}>
          {last.won ? 'Victory' : 'Defeat'} against the {last.opponent}: +{last.merit} merit{last.stones ? `, +${fmt(last.stones)} spirit stones` : ''}.
        </div>
      )}
      <div className="faint text-xs">Total war merit: {fmt(s.sectWar.totalMerit)}</div>
    </section>
  );
}

function TournamentModal() {
  const game = useGame();
  const r = game.tournamentReport!;
  return (
    <Modal title={TOURNAMENT_BY_ID[r.tier].name} onClose={() => game.dismissTournament()}>
      {r.rounds.map((round, i) => {
        const rival = round.rivalId ? RIVAL_BY_ID[round.rivalId] : null;
        const elder = round.elderId ? ELDER_BY_ID[round.elderId] : null;
        const name = rival?.name ?? `Elder ${elder?.name}`;
        return (
          <div key={i} className="card">
            <div className="spread">
              <strong>
                {rival ? `Round ${i + 1}: ${rival.icon} ${rival.name}, ${rival.title}` : `The test: Elder ${elder?.name}, ${elder?.title}`}
              </strong>
              <span className={round.won ? 'jade' : 'danger-text'}>{round.won ? 'Victory' : 'Defeat'}</span>
            </div>
            {elder && (
              <div className="muted text-sm">
                {round.won ? `${elder.name} steps back, and nods once.` : `“Not yet,” says ${elder.name}. “Come back next month.”`}
              </div>
            )}
            <div className="faint text-xs">
              {round.seconds.toFixed(0)}s · you ended at {pct(round.playerHpPct)} vitality, {name} at {pct(round.rivalHpPct)}
            </div>
          </div>
        );
      })}
      {/* What the fight paid. A report whose reward is hidden is not a report. */}
      <div className="kv">
        <span><Term k="contribution" /></span>
        <span className="gold">+{fmt(r.contribution)}</span>
        <span>Spirit stones</span>
        <span className="gold">+{fmt(r.stones)}</span>
      </div>
      {r.champion && <div className="gold">🏆 Champion! The sect rewards you with {ITEMS[r.champion].name}.</div>}
      <button className="primary" onClick={() => game.dismissTournament()}>
        Continue
      </button>
    </Modal>
  );
}

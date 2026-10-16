import { RANK } from '../../data/palette';
import { wornTitle } from '../../data/titles';
import { TitleTag } from '../TitleTag';
import { useState } from 'react';
import { PATHS } from '../../data/combat';
import { COMPANION_BY_ID, TASTES_REVEALED_AT } from '../../data/companions';
import { ITEMS } from '../../data/items';
import { GENDER_INFO } from '../../data/pronouns';
import { REALMS, realmStageName, realmTitle } from '../../data/realms';
import { relationLabel, RIVAL_BY_ID, RIVALS } from '../../data/rivals';
import { ROOT_GRADES } from '../../data/roots';
import { ALIGNMENT_INFO, SECT_BY_ID, TOURNAMENT_BY_ID, TOURNAMENTS } from '../../data/sects';
import { WAR_BATTLES_PER_DAY, WAR_CHEST_THRESHOLD } from '../../data/sectWar';
import { DUEL_COOLDOWN_DAYS, STAKES, steleTier, type StakeKind } from '../../data/stele';
import { duelOdds, playerDuelStats, rivalCultivation, rivalStats } from '../../engine/systems/rivals';
import { affinity, giftCheck, giftOnStage, giftTaste, isPeaceOffering } from '../../engine/systems/companions';
import { duelPower, matchupPower } from '../../engine/systems/power';
import { DuelMatchup, PowerCompare, PowerTag } from '../Power';
import { duelSide } from '../powerTone';
import { currentSect, tournamentBlocker, tournamentsOpen } from '../../engine/systems/sect';
import { ELDER_BY_ID } from '../../data/sectElders';
import { battlesLeft, enemySect, nextOpponent } from '../../engine/systems/sectWar';
import { duelBlocker, duelCooldown, playerRank, rivalPurse, stele, wagerAgainst } from '../../engine/systems/stele';
import { PageGlyph } from '../art/Art';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { Portrait } from '../art/Portrait';
import { Bar, ConfirmButton, Modal, PageHeader } from '../components';
import { fmt, pct } from '../format';
import { useGame } from '../useGame';

/**
 * The Martial Stage: one place for every fight that is against a person rather than a beast.
 *
 * These used to be three screens and two panels buried in the sect hall — the stele in one corner,
 * the rivals who are cut into it in another, and the tournament and the war front somewhere else
 * entirely. They were always the same subject: where you stand among people who can answer back.
 * So they are one venue now, with the ring in the middle and the slab at its edge.
 *
 * Rank and the challenge standing against your name sit above the tabs, because they are true
 * wherever you are looking and a challenge left unanswered costs you karma.
 */

type Tab = 'stele' | 'rivals' | 'bouts';

const TABS: [Tab, string][] = [
  ['stele', 'The Stele'],
  ['rivals', 'Rivals'],
  ['bouts', 'Sect Bouts'],
];

export function MartialStagePage() {
  const game = useGame();
  const s = game.state;
  const [tab, setTab] = useState<Tab>('stele');
  const [message, setMessage] = useState<string | null>(null);

  const board = stele(s);
  const rank = playerRank(s);
  const tier = steleTier(rank);
  const sect = currentSect(s);
  const now = Date.now();
  const bouts = sect ? tournamentsOpen(s, now) + battlesLeft(s, now) : 0;

  return (
    <div>
      {game.tournamentReport && <TournamentModal />}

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
          <span>Challenges answered</span>
          <span>{s.stele.answered}</span>
          <span>Challenges refused</span>
          <span className={s.stele.refused > 0 ? 'warning-text' : ''}>{s.stele.refused}</span>
          <span>Bouts waiting today</span>
          {sect ? (
            <span className={bouts > 0 ? 'jade' : 'faint'}>{bouts > 0 ? `${bouts} on the sand` : 'All fought'}</span>
          ) : (
            <span className="faint">Sectless — the tournament and the war front need a sect</span>
          )}
        </div>
      </section>

      {s.stele.pending && <PendingChallenge onMessage={setMessage} />}

      {message && (
        <section className="panel col mb-4">
          <span>{message}</span>
        </section>
      )}

      <div className="tabs" role="tablist" aria-label="Martial Stage sections">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'stele' && <SteleBoard onMessage={setMessage} />}
      {tab === 'rivals' && <RivalRoster />}
      {tab === 'bouts' && <SectBouts />}
    </div>
  );
}

/** A challenge cut into the slab against your name, which you can answer or wear. */
function PendingChallenge({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const pending = game.state.stele.pending!;
  const rival = RIVAL_BY_ID[pending.rivalId];
  const stakeName = STAKES.find((x) => x.id === pending.stake)!;

  return (
    <section className="panel col mb-4">
      <h3 className="warning-text">A challenge stands against your name</h3>
      <p className="muted">
        {rival?.icon} <strong>{rival?.name ?? 'Someone'}</strong> has cut a challenge into the stele. The stake is{' '}
        <strong>{stakeName.name.toLowerCase()}</strong>: {stakeName.description}
      </p>
      <div className="row wrap">
        <ConfirmButton
          className="primary"
          question={`Answer ${rival?.name}? The stake is ${stakeName.name.toLowerCase()}.`}
          confirm="Answer it"
          onConfirm={() => {
            const r = game.answerSteleChallenge(true);
            onMessage(typeof r === 'string' ? r : (r?.text ?? ''));
          }}
        >
          Answer the challenge
        </ConfirmButton>
        <ConfirmButton
          className="danger"
          question="Let it stand unanswered? Your karma suffers and people will talk."
          confirm="Let it stand"
          onConfirm={() => {
            const r = game.answerSteleChallenge(false);
            onMessage(typeof r === 'string' ? r : '');
          }}
        >
          Refuse
        </ConfirmButton>
      </div>
    </section>
  );
}

/** The slab itself: what you are willing to stake, and everyone you could stake it against. */
function SteleBoard({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const board = stele(s);
  const [stake, setStake] = useState<StakeKind>('nothing');
  const me = playerDuelStats(game);
  const myPower = duelPower(me).power;

  return (
    <>
      <section className="panel col mb-4">
        <h3>What you are willing to stake</h3>
        <span className="muted text-sm">
          Chosen before you challenge anyone. Demanding blood is remembered by the heavens as much as by the loser. Win and you take their
          place on the slab; lose to someone below you and they take yours. Each rival can be challenged once every {DUEL_COOLDOWN_DAYS} days.
        </span>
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
              {st.id === 'stones' && (
                <span className="gold text-sm">The wager is the lower of your two realms', and no more than they carry: a beaten rival has less to lose next time.</span>
              )}
            </button>
          ))}
        </div>
      </section>

      <div className="section-title">The slab</div>
      <div className="col stack-2">
        {board.map((entry) => {
          const rival = entry.isPlayer ? null : RIVAL_BY_ID[entry.id];
          const blocked = entry.isPlayer ? 'This is you.' : duelBlocker(s, entry.id, stake);
          // A rival's power is shown as it stands against you, which is what decides the duel.
          const theirs = rival ? rivalStats(s, rival) : null;
          const match = theirs ? matchupPower(me, theirs) : null;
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
              {rival && <span className="muted text-xs">{rival.title}</span>}
              {entry.isPlayer && wornTitle(s) && <span className="text-xs"><TitleTag state={s} /></span>}
              {rival && theirs && <DuelMatchup me={me} them={theirs} odds={duelOdds(game, rival.id, 80)} />}
              {rival && (stake === 'stones' || duelCooldown(s, rival.id) > 0) && (
                <span className="faint text-xs">
                  {stake === 'stones' && `Purse ${Math.floor(rivalPurse(s, rival.id)).toLocaleString()}, wager ${Math.floor(wagerAgainst(s, rival.id)).toLocaleString()}`}
                  {stake === 'stones' && duelCooldown(s, rival.id) > 0 && ' · '}
                  {duelCooldown(s, rival.id) > 0 && `Ready in ${duelCooldown(s, rival.id)} days`}
                </span>
              )}
              {rival && theirs && <PowerCompare mine={duelSide(me)} theirs={duelSide(theirs)} name={rival.name} />}
              {entry.isPlayer ? (
                <span className="jade text-sm">Your name, cut where everyone can read it.</span>
              ) : blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="small"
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
                    onMessage(`${r.text}${moved}`);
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

/** The six people the slab is mostly made of, and how each of them feels about you. */
function RivalRoster() {
  const game = useGame();
  const s = game.state;
  return (
    <>
      <div className="muted text-sm mb-3">
        {RIVALS.length} cultivators walk the same road, one for every path there is. They grow while you rest, and they
        remember how you treated them.
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(290px, 100%), 1fr))' }}>
        {RIVALS.map((r) => {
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
              <div className="gold text-sm">{r.title}</div>
              <div className="kv detail-2">
                <span>Cultivation</span>
                <span className={ahead ? 'danger-text' : 'jade'}>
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
      <div className="faint text-xs mt-3">
        To win a rival round: a friendly bout on the stele, won or lost, and a peace offering once a day each warm them a
        little. Taking their stones or their cultivation sours them. Rivals also appear in Opportunities: contested treasures and breakthroughs, ambushes
        from enemies, gifts from friends.
      </div>
    </>
  );
}

const TASTE_ICON = { loved: '❤️', liked: '👍', neutral: '·', disliked: '👎' } as const;

/** A gift sent from the stage, once a day: a peace offering while they are cold, a gift between friends after. */
function PeaceOffering({ rivalId }: { rivalId: string }) {
  const game = useGame();
  const s = game.state;
  const [itemId, setItemId] = useState('');
  const def = COMPANION_BY_ID[rivalId];
  const check = giftCheck(s, rivalId, Date.now());
  const revealed = affinity(s, rivalId) >= TASTES_REVEALED_AT;
  const options = Object.keys(s.bank)
    .filter((id) => s.bank[id] > 0 && ITEMS[id])
    .sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name));
  return (
    <div className="row wrap">
      <select aria-label={`Peace offering for ${def.name}`} value={itemId} onChange={(e) => setItemId(e.target.value)} style={{ flex: 1, minWidth: 140 }}>
        <option value="">{check.ok ? (isPeaceOffering(s, rivalId) ? 'Send a peace offering…' : 'Send a gift…') : check.reason}</option>
        {options.map((id) => (
          <option key={id} value={id}>
            {revealed ? `${TASTE_ICON[giftTaste(def, id)]} ` : ''}
            {ITEMS[id].name} ({s.bank[id]})
          </option>
        ))}
      </select>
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
        <h3>No banner to fight under</h3>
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
        <h3>Tournaments</h3>
        <div className="muted text-sm">
          Spar with the rivals closest to your cultivation. Every victory earns contribution and spirit stones, and winning every
          bout makes you champion. The Outer is held each day, the Inner each week, the Elder each month, and in the Elder one of
          the sect’s own elders comes down to test the finalists.
        </div>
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
                <button className="primary small" aria-label={`Enter the ${t.name}`} onClick={() => game.runTournament(t.id)}>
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
        <h3>Sect War</h3>
        <span>
          vs {enemy.icon} <span style={{ color: align.color }}>{enemy.name}</span>
        </span>
      </div>
      <div className="muted text-sm">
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
        <div className={`${last.won ? 'jade' : 'warning-text'} text-sm`}>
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
        <span>Contribution</span>
        <span className="gold">+{r.contribution}</span>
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

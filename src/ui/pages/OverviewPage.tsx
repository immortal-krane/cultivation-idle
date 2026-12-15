import { COMPANION_BY_ID } from '../../data/companions';
import { dailyTaskProgress } from '../../engine/systems/time';
import { GuardCard } from '../BreakthroughCircle';
import { EnlightenmentCard } from '../Enlightenment';
import { RestockDue } from '../Restock';
import { restockDue } from '../../engine/systems/routines';
import { ClaimAllDaily } from '../ClaimAllDaily';
import { useState } from 'react';
import { ITEMS } from '../../data/items';
import { SETTLEMENT_BY_ID } from '../../data/settlements';
import { auctionClosesIn, watchedLots } from '../../engine/systems/auction';
import { getSettings } from '../../platform/settings';
import { SKILL_ACTIONS } from '../../data/skills';
import { realmStageName } from '../../data/realms';
import { UNLOCK_BY_KEY, type PageKey } from '../../data/unlocks';
import type { GameState } from '../../engine/state';
import { ageless } from '../../engine/systems/beyondPath';
import { jobName, jobProgress, queuePaused, queueWaiting, runningJob } from '../../engine/systems/activityQueue';
import { meditationRate } from '../../engine/systems/cultivation';
import { openQueueDrawer } from '../queueDrawer';
import { GoalAction } from '../GoalAction';
import { lifespanNotice } from '../../engine/systems/goals';
import { yearsLeft } from '../../engine/systems/legacy';
import { travelDaysLeft } from '../../engine/systems/map';
import { isTravelling, regionName } from '../../engine/systems/place';
import { goalHave } from '../../engine/systems/presets';
import { currentTerm, inSeclusion, seclusionProgress } from '../../engine/systems/seclusion';
import { isUnlocked } from '../../engine/systems/tutorial';
import { storyLeads } from '../../engine/systems/story';
import { RealmEmblem } from '../art/Art';
import { activityLabel, attention } from '../attention';
import { Bar, PageHeader } from '../components';
import { headerArt } from '../art/gameArt';
import { duration, fmt } from '../format';
// The Foundations audit, 8 Dec 2026: the starving Gu named, with the time it has.
import { guWaitingText } from '../../engine/systems/foundationsClarity';
import { useGo } from '../go';
import { useGame } from '../useGame';
import { AwayNote } from '../AwayHeadline';
import { DailyFortune } from '../DailyFortune';
import { PageIntro } from '../Guidance';
import { RaidWarning } from '../RaidWarning';
import { worthDoing } from '../../engine/systems/worthDoing';
import { canPerform } from '../../engine/systems/skills';
import { upgradeNow } from '../ItemTip';
import { SKILLS } from '../../data/skills';
import './overview.css';

/**
 * The Cultivator Overview (roadmap stage 37): one page that says where you stand when you come
 * back. What you are doing, the next thing worth aiming for, the queue and anything in it that has
 * stopped, what is waiting for you, and what is wearing off. It owns nothing: every line is read
 * from the system it describes (and the "waiting" list from ui/attention.ts, which the sidebar's dots
 * read too), and every line leads to the page where it is done.
 */

/** Where the thing you are doing is managed. */
function activityPage(s: GameState): string {
  const a = s.action;
  if (!a) return 'cultivation';
  switch (a.type) {
    case 'contemplate':
    case 'comprehendUnique':
      return 'dao';
    case 'temper':
      return 'physique';
    case 'nurtureSoul':
      return 'soul';
    case 'skill':
      return `skill:${SKILL_ACTIONS[a.actionId]?.skill ?? ''}`;
    case 'combat':
    case 'dungeon':
      return 'combat';
    case 'invasion':
      // Straight to the siege, as the alert below goes, not the World page and its banner (a review).
      return 'combat:events-invasions';
    case 'tendWorld':
      return 'galaxy';
    default:
      return 'cultivation';
  }
}

/** The sections of a page a press can land on, named as the page names them. */
const SECTION_NAMES: Record<string, string> = {
  'combat:events-realms': 'Secret realms',
  'combat:events-boss': 'World boss',
  'combat:events-invasions': 'The siege',
  'combat:dungeons': 'Dungeons',
};

/**
 * Where a press goes, in the words the sidebar uses (the UI review, 2026-12-09): "Martial Stage",
 * never a bare "Open" or "Go", so the player knows where a click lands before making it.
 */
export function placeName(to: string): string {
  if (SECTION_NAMES[to]) return SECTION_NAMES[to];
  const [page, at] = to.split(':');
  if (page === 'skill') return SKILLS[at as keyof typeof SKILLS]?.name ?? 'Professions';
  if (page === 'ownSect') return UNLOCK_BY_KEY.ownSect?.name ?? 'My Sect';
  return UNLOCK_BY_KEY[page]?.name ?? 'Go there';
}

interface Waiting {
  key: string;
  text: string;
  page: PageKey | 'ownSect';
  /** Where on the page, when it is a section of one (a Go target, ui/go.ts). */
  at?: string;
  /** The card to find on that page (ui/focus.ts). */
  focus?: string;
  /** The press's own name, where the page's name would not say it (a hall, not "The World"). */
  where?: string;
}

/** Everything waiting for you, said in words, each on a page you already have. */
function waitingList(game: ReturnType<typeof useGame>): Waiting[] {
  const s = game.state;
  const { wants, claimable, openRealms } = attention(game, Date.now());
  const out: Waiting[] = [];
  // The first finished daily task is on the Almanac tab of Character.
  const doneAt = s.daily.tasks.findIndex((t, i) => !t.claimed && dailyTaskProgress(s, i).done);
  const firstDone = doneAt >= 0 ? `daily:${s.daily.tasks[doneAt].id}` : undefined;
  const add = (on: boolean, key: string, text: string, page: Waiting['page'], at?: string, focus?: string) => {
    if (on && isUnlocked(s, page)) out.push({ key, text, page, at, focus });
  };
  // Ranked by what is lost if it waits (the UI review, 2026-12-09): a town falling, a Gu dying, a
  // challenge taken by default and an answer that runs out first; a reward that keeps comes last.
  add(s.invasion.active !== null && s.action?.type !== 'invasion', 'invasion', 'A town is besieged, and nobody holds its gate', 'combat', 'events-invasions');
  add(wants.gu, 'gu', guWaitingText(s, duration), 'gu');
  add(wants.martial, 'martial', 'A challenge or a bout waits on the Martial Stage', 'martial');
  add(wants.opportunities, 'opportunities', 'An opportunity waits for your answer', 'opportunities');
  add(wants.companions, 'companions', `${COMPANION_BY_ID[s.companions.ask?.id ?? '']?.name ?? 'Someone you know'} has asked something of you`, 'companions');
  add(s.worldBoss.slainAt !== null && !s.worldBoss.claimed, 'worldBoss', 'The world boss has fallen: claim your share', 'combat', 'events-boss');
  add(wants.lineage, 'lineage', 'Your master or a disciple has something for you', 'lineage');
  add(wants.eggs, 'eggs', 'An egg waits, and an incubator stands empty', 'skill:beastTaming');
  add(wants.treasures, 'treasures', 'A treasure waits to be subdued', 'treasures');
  add(wants.meridians, 'meridians', 'A Heavenly Gate is ready to be breached', 'meridians');
  add(wants.ownSect, 'ownSect', 'Your own sect has something waiting', 'ownSect');
  add(openRealms > 0, 'realms', `${openRealms} secret ${openRealms === 1 ? 'realm is' : 'realms are'} open to you now`, 'combat', 'events-realms');
  add(wants.sect, 'sect', 'A sect mission is done: claim its reward', 'sect');
  // It keeps: an unclaimed task is paid as the day turns (systems/time.ts), so it says so (the Foundations audit, 8 Dec 2026).
  add(claimable > 0, 'daily', `${claimable} of today’s tasks ${claimable === 1 ? 'is' : 'are'} done: claim ${claimable === 1 ? 'it' : 'them'}, or ${claimable === 1 ? 'it is' : 'they are'} paid as the day turns`, 'character', undefined, firstDone);
  // The tasks are on the Almanac tab of Character: the press says the tab, where they are.
  const daily = out.find((w) => w.key === 'daily');
  if (daily) daily.where = 'Almanac';
  // Something you watch for at auction is on the board (a review, 2026-11-18): where, and how long the
  // hall stays open. The trip and the bid are still yours to judge.
  const watched = watchedLots(s, getSettings().auctionWatch);
  const hall = s.auction.townId ? SETTLEMENT_BY_ID[s.auction.townId] : undefined;
  if (watched.length && hall) {
    const what = watched.length === 1 ? `The ${ITEMS[watched[0].defId]?.name ?? 'lot'} you are watching is` : `${watched.length} lots you are watching are`;
    add(true, 'auctionWatch', `${what} on the board at ${hall.name}. The hall closes in ${duration(auctionClosesIn(s))}.`, 'world', hall.regionId, 'venue:auction');
    const at = out.findIndex((w) => w.key === 'auctionWatch');
    if (at >= 0) {
      // The hall shuts on a clock, so the lot ranks with the other things lost by waiting: after an
      // answer that runs out, before the rewards that keep.
      const [row] = out.splice(at, 1);
      row.where = `${hall.name} auction`;
      const after = out.findIndex((w) => ['worldBoss', 'lineage', 'eggs', 'treasures', 'ownSect', 'realms', 'sect', 'daily'].includes(w.key));
      out.splice(after < 0 ? out.length : after, 0, row);
    }
  }
  return out;
}


export function OverviewPage({ onMeetRaid }: { onMeetRaid: () => void }) {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const lifeNote = lifespanNotice(game);
  const left = ageless(s) ? null : yearsLeft(s, game.mods());
  const waiting = waitingList(game);
  // The day's fortune sticks wait here until drawn (ui/DailyFortune.tsx draws nothing once they are).
  const fortune = !s.daily.drawn && s.tutorial.opened;
  // The dailies' receipt, kept after their row goes (the row goes the moment there is nothing to claim).
  const [claimed, setClaimed] = useState<string | null>(null);
  // What is hurting you, and what you took that is about to wear off: the few that matter now.
  const injuries = s.buffs.filter((b) => b.kind === 'injury' && b.remainingSec > 0);
  const fading = s.buffs.filter((b) => b.kind === 'pill' && b.remainingSec > 0 && b.remainingSec <= 15 * 60).sort((a, b) => a.remainingSec - b.remainingSec).slice(0, 4);

  // The interface redesign (2026-11-24): what you came back to do first. What you are doing and the
  // queue, with the verbs that change them; then what is ready or stuck, each with the press that
  // settles it; then where you are headed. A section with nothing in it is not drawn, so a new
  // cultivator sees the two or three lines that apply to them.
  return (
    <div className="overview-page">
      <PageHeader
        fallbackArt={headerArt('cultivation')}
        icon={<RealmEmblem realm={p.realm} size={40} />}
        title="Overview"
        subtitle={
          <span className="overview-who">
            <span className="overview-name">{p.name}</span>
            <span> · {realmStageName(p.realm, p.stage)}</span>
            <span className="faint">
              {' '}
              · Life {s.legacy.lives + 1}
              {left !== null && `, about ${fmt(Math.max(0, Math.floor(left)))} years left`}
            </span>
          </span>
        }
      />
      {lifeNote && <p className="danger-text overview-life">{lifeNote}</p>}

      <NowPanel onMeetRaid={onMeetRaid} />
      <EnlightenmentCard />
      <GuardCard />

      <div className="overview-grid">
        <section className="panel col overview-ready" aria-labelledby="ov-waiting">
          <h2 id="ov-waiting" className="overview-h">
            Waiting for you
          </h2>
          {/* The first visit's paragraph, here rather than over the page: its "start here" is this list. */}
          <PageIntro pageKey="overview" />
          <RestockDue />
          {claimed && (
            <span className="jade text-sm" role="status">
              {claimed}
            </span>
          )}
          {waiting.length === 0 ? (
            restockDue(s).length > 0 || claimed || fortune ? null : <span className="faint text-sm">Nothing is waiting for you right now.</span>
          ) : (
            <ul className="overview-list">
              {waiting.map((w) => (
                <li key={w.key} className="overview-row">
                  <span className="text-sm">{w.text}</span>
                  <span className="overview-verbs">
                    {w.key === 'daily' && <ClaimAllDaily quiet onClaimed={setClaimed} />}
                    <GoButton to={w.at ? `${w.page}:${w.at}` : w.page} focus={w.focus} label={w.where ?? placeName(w.at ? `${w.page}:${w.at}` : w.page)} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          {/* Once a day, after what is ready: optional, so below it, and gone once drawn or put away. */}
          {fortune && <DailyFortune inline />}
          {(injuries.length > 0 || fading.length > 0) && (
            <>
              <h3 className="overview-sub">Wearing off</h3>
              <ul className="overview-list">
                {injuries.map((b) => (
                  <li key={b.id} className="overview-row text-sm">
                    <span className="danger-text">{b.name}</span>
                    <span className="num faint">{duration(b.remainingSec)} left</span>
                  </li>
                ))}
                {fading.map((b) => (
                  <li key={b.id} className="overview-row text-sm">
                    <span>{b.name}</span>
                    <span className="num faint">{duration(b.remainingSec)} left</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <NextPanel skip={waiting.map((w) => (w.at ? `${w.page}:${w.at}` : w.page))} />
      </div>
    </div>
  );
}

/** A press to the page (and the card on it) where something is done. */
function GoButton({ to, focus, label, primary = false }: { to: string; focus?: string; label: string; primary?: boolean }) {
  const go = useGo();
  return (
    <button className={primary ? 'small primary' : 'small'} onClick={() => go(to, focus)}>
      {label}
    </button>
  );
}

/**
 * Now: what you are doing, how fast it goes for cultivation, and the queue, each with the press that
 * changes it. A paused queue is resumed from here; a stuck one says why and opens where it is fixed.
 */
function NowPanel({ onMeetRaid }: { onMeetRaid: () => void }) {
  const game = useGame();
  const s = game.state;
  const job = runningJob(s);
  const q = s.activityQueue;
  const stalled = q.filter((j) => j.waiting);
  const meditating = s.action?.type === 'meditate';
  const rate = meditating ? meditationRate(s, game.mods()).perSec : 0;
  return (
    <section className="panel overview-now" aria-labelledby="ov-now">
      <h2 id="ov-now" className="overview-h">
        Now
      </h2>
      <div className="overview-row overview-doing">
        <span>
          <span className="overview-activity">{activityLabel(s)}</span>
          {meditating && (
            <span className="faint text-sm">
              {' '}
              · <span className="num">{fmt(rate, 2)}</span> qi/s
            </span>
          )}
        </span>
        <span className="overview-verbs">
          {meditating && <GoButton to="cultivation" focus="speed" label="Where the speed comes from" />}
          {/* Idle, the one verb that matters is starting again; the page where it is managed is named. */}
          {!s.action && (
            <button className="small primary" onClick={() => game.meditate()}>
              Enter meditation
            </button>
          )}
          <GoButton to={activityPage(s)} label={placeName(activityPage(s))} />
          {s.action && (
            <button className="small danger" onClick={() => game.stopAction()}>
              Stop
            </button>
          )}
        </span>
      </div>
      {/* Raiders on the road: the one thing here with a clock on it, so straight under what you are doing. */}
      <RaidWarning compact onMeet={onMeetRaid} />
      {inSeclusion(s) && (
        <div className="overview-row">
          <span className="text-sm">
            🚪 Sealed in: {currentTerm(s)?.name}, opens in {duration(seclusionProgress(s).realSecLeft)}
          </span>
          <GoButton to="seclusion" label="Seclusion" />
        </div>
      )}
      {isTravelling(s) && s.map.travellingTo && (
        <div className="overview-row">
          <span className="text-sm">
            🗺️ On the road to {regionName(s.map.travellingTo)}, {travelDaysLeft(s)} days still to walk
          </span>
          <GoButton to="world" label="The World" />
        </div>
      )}
      {q.length > 0 && (
        <div className="overview-row overview-queue">
          <span className="text-sm">
            {job ? (
              <>
                Queue under way: {jobName(job)} ({jobProgress(job)}){q.length > 1 && `, then ${q.length - 1} more`}
              </>
            ) : queueWaiting(s) ? (
              <span className="warning-text">Nothing in the queue can start now. You meditate, and it tries again every minute.</span>
            ) : (
              <>
                The queue is paused: {q.length} {q.length === 1 ? 'job' : 'jobs'}, {jobName(q[0])} first.
              </>
            )}
          </span>
          <span className="overview-verbs">
            {queuePaused(s) && (
              <button className="small primary" onClick={() => game.runQueue()}>
                Resume the queue
              </button>
            )}
            <button className="small" onClick={() => openQueueDrawer()}>
              Open the queue
            </button>
          </span>
        </div>
      )}
      {stalled.length > 0 && (
        <ul className="overview-list">
          {stalled.slice(0, 3).map((j, i) => (
            <li key={i} className="text-sm">
              <span className="warning-text">Stopped:</span> {jobName(j)}. {j.waiting}.
            </li>
          ))}
        </ul>
      )}
      {/* A quiet absence: how long, and the report a press away (ui/AwayHeadline.tsx). */}
      <AwayNote inline />
    </section>
  );
}

/**
 * Next: the items you track and the press that gets them, and the story's next lead. The goal the
 * game aims you at is not repeated here: the top bar says it on every page (2026-11-25).
 */
function NextPanel({ skip }: { skip: string[] }) {
  const game = useGame();
  const s = game.state;
  // The next lead in the story's journal (roadmap stage 45), its full list in the Codex.
  const lead = storyLeads(s, 1)[0] ?? null;
  const worth = useWorthDoing(skip);
  if (!lead && s.goals.length === 0 && worth.length === 0) return null;
  return (
    <section className="panel col overview-next" aria-labelledby="ov-next">
      <h2 id="ov-next" className="overview-h">
        Next
      </h2>
      {worth.length > 0 && <WorthDoingList list={worth} />}
      {lead && (
        <span className="faint text-xs">
          In the story: {lead.who ?? 'the story'} has more to tell {lead.when}.
        </span>
      )}
      {s.goals.length > 0 && (
        <>
          <h3 className="overview-sub">Your goals</h3>
          <ul className="overview-list">
            {s.goals.map((g) => {
              const have = goalHave(s, g.itemId);
              const def = ITEMS[g.itemId];
              return (
                <li key={g.itemId} className="overview-goal">
                  <span className="overview-row">
                    <span className="text-sm">
                      {def?.icon} {def?.name ?? g.itemId}
                    </span>
                    <GoalAction itemId={g.itemId} qty={g.qty} />
                  </span>
                  <Bar value={Math.min(have, g.qty)} max={g.qty} label={have >= g.qty ? 'Reached' : `${fmt(have)} / ${fmt(g.qty)}`} />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

interface Worth {
  key: string;
  text: string;
  to: string;
  focus?: string;
  missionUid?: number;
}

/**
 * Beside the top bar's one goal, the few things worth a press now (Kit, 2026-12-06: "what's the next
 * best thing I could be doing?"): a better piece held or one you can make, then what the engine names
 * (worthDoing.ts). Three at most: it paces what to do, it does not list everything there is.
 */
function useWorthDoing(skip: string[]): Worth[] {
  const game = useGame();
  const s = game.state;
  const out: Worth[] = [];
  // A better piece in the ring (the dearest such, as the Storage Ring's list puts it first): worn in two presses.
  const held = Object.keys(s.bank)
    .filter((id) => {
      const eq = ITEMS[id]?.equip;
      return s.bank[id] > 0 && !!eq && eq.realmReq <= s.player.realm && eq.realmReq >= s.player.realm - 2;
    })
    .sort((a, b) => ITEMS[b].sellPrice - ITEMS[a].sellPrice)
    .find((id) => upgradeNow(s, id));
  if (held) out.push({ key: `wear:${held}`, text: `Wear your ${ITEMS[held].name}: it is better than what you wear`, to: 'bank' });
  else {
    // Or one you can make now, of your own band.
    const make = Object.values(SKILL_ACTIONS).find((a) => {
      const eq = ITEMS[a.outputs[0]?.itemId ?? '']?.equip;
      return !a.lost && eq && eq.realmReq <= s.player.realm && eq.realmReq >= s.player.realm - 1 && canPerform(s, a).ok && upgradeNow(s, a.outputs[0].itemId);
    });
    if (make) out.push({ key: `make:${make.id}`, text: `Make ${ITEMS[make.outputs[0].itemId].name}: better than what you wear`, to: `skill:${make.skill}`, focus: `recipe:${make.id}` });
  }
  for (const w of worthDoing(game, Date.now())) {
    // A mission the queue cannot take is left to the sect's own page.
    if (w.missionUid !== undefined && !game.missionJob(w.missionUid)) continue;
    out.push(w);
  }
  // Each opportunity once (the UI review, 2026-12-09): one already waiting for you above is not offered again here.
  return out.filter((w) => !skip.includes(w.to)).slice(0, 3);
}

function WorthDoingList({ list }: { list: Worth[] }) {
  const game = useGame();
  const [said, setSaid] = useState<string | null>(null);
  return (
    <>
      <h3 className="overview-sub">Worth doing now</h3>
      <ul className="overview-list" aria-label="Worth doing now">
        {list.map((w) => (
          <li key={w.key} className="overview-row">
            <span className="text-sm">{w.text}</span>
            <span className="overview-verbs">
              {w.missionUid !== undefined ? (
                <button className="small" onClick={() => setSaid(game.queueMission(w.missionUid!) ? 'Queued.' : 'That did not fit in the queue.')}>
                  Queue it
                </button>
              ) : (
                <GoButton to={w.to} focus={w.focus} label={placeName(w.to)} />
              )}
            </span>
          </li>
        ))}
      </ul>
      {said && (
        <span role="status" className="faint text-xs">
          {said}
        </span>
      )}
    </>
  );
}

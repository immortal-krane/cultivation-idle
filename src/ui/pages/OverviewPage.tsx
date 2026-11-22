import { dailyTaskProgress } from '../../engine/systems/time';
import { RestockDue } from '../Restock';
import { restockDue } from '../../engine/systems/routines';
import { ClaimAllDaily } from '../ClaimAllDaily';
import { useRef } from 'react';
import { ITEMS } from '../../data/items';
import { SETTLEMENT_BY_ID } from '../../data/settlements';
import { auctionClosesIn, watchedLots } from '../../engine/systems/auction';
import { getSettings } from '../../platform/settings';
import { SKILL_ACTIONS } from '../../data/skills';
import { realmStageName } from '../../data/realms';
import type { PageKey } from '../../data/unlocks';
import type { GameState } from '../../engine/state';
import { ageless } from '../../engine/systems/beyondPath';
import { jobName, jobProgress, queueWaiting, runningJob } from '../../engine/systems/activityQueue';
import { lifespanNotice, nextGoal, type Goal } from '../../engine/systems/goals';
import { yearsLeft } from '../../engine/systems/legacy';
import { travelDaysLeft } from '../../engine/systems/map';
import { isTravelling, regionName } from '../../engine/systems/place';
import { goalHave } from '../../engine/systems/presets';
import { currentTerm, inSeclusion, seclusionProgress } from '../../engine/systems/seclusion';
import { isUnlocked } from '../../engine/systems/tutorial';
import { storyLeads } from '../../engine/systems/story';
import { ActivityQueue } from '../ActivityQueue';
import { PageGlyph, RealmEmblem } from '../art/Art';
import { activityLabel, attention } from '../attention';
import { Bar, PageHeader } from '../components';
import { about, duration, fmt } from '../format';
import { useGo } from '../go';
import { useGame } from '../useGame';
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

interface Waiting {
  key: string;
  text: string;
  page: PageKey | 'ownSect';
  /** Where on the page, when it is a section of one (a Go target, ui/go.ts). */
  at?: string;
  /** The card to find on that page (ui/focus.ts). */
  focus?: string;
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
  add(claimable > 0, 'daily', `${claimable} of today’s tasks ${claimable === 1 ? 'is' : 'are'} done: claim ${claimable === 1 ? 'it' : 'them'}`, 'character', undefined, firstDone);
  add(wants.sect, 'sect', 'A sect mission is done: claim its reward', 'sect');
  add(wants.martial, 'martial', 'A challenge or a bout waits on the Martial Stage', 'martial');
  add(wants.gu, 'gu', 'A Gu is starving: feed it before it dies', 'gu');
  add(wants.lineage, 'lineage', 'Your master or a disciple has something for you', 'lineage');
  add(wants.opportunities, 'opportunities', 'An opportunity waits for your answer', 'opportunities');
  add(wants.treasures, 'treasures', 'A treasure waits to be subdued', 'treasures');
  add(wants.eggs, 'eggs', 'An egg waits, and an incubator stands empty', 'skill:beastTaming');
  add(wants.ownSect, 'ownSect', 'Your own sect has something waiting', 'ownSect');
  add(s.invasion.active !== null && s.action?.type !== 'invasion', 'invasion', 'A town is besieged, and nobody holds its gate', 'combat', 'events-invasions');
  add(openRealms > 0, 'realms', `${openRealms} secret ${openRealms === 1 ? 'realm is' : 'realms are'} open to you now`, 'combat', 'events-realms');
  add(s.worldBoss.slainAt !== null && !s.worldBoss.claimed, 'worldBoss', 'The world boss has fallen: claim your share', 'combat', 'events-boss');
  // Something you watch for at auction is on the board (a review, 2026-11-18): where, and how long the
  // hall stays open. The trip and the bid are still yours to judge.
  const watched = watchedLots(s, getSettings().auctionWatch);
  const hall = s.auction.townId ? SETTLEMENT_BY_ID[s.auction.townId] : undefined;
  if (watched.length && hall) {
    const what = watched.length === 1 ? `The ${ITEMS[watched[0].defId]?.name ?? 'lot'} you are watching is` : `${watched.length} lots you are watching are`;
    add(true, 'auctionWatch', `${what} on the board at ${hall.name}. The hall closes in ${duration(auctionClosesIn(s))}.`, 'world', hall.regionId, 'venue:auction');
  }
  return out;
}

/** The next goal, worked out no more often than the top bar's (it plays out laps to estimate). */
function useNextGoal(game: ReturnType<typeof useGame>): Goal {
  const s = game.state;
  const key = `${s.player.realm}:${s.player.stage}:${s.circulation.phase}:${s.action?.type ?? ''}:${s.tutorial.announced.length}`;
  const cache = useRef<{ key: string; at: number; goal: Goal } | null>(null);
  const now = Date.now();
  if (!cache.current || cache.current.key !== key || now - cache.current.at > 2000) cache.current = { key, at: now, goal: nextGoal(game) };
  return cache.current.goal;
}

export function OverviewPage() {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const p = s.player;
  const goal = useNextGoal(game);
  // The next lead in the story's journal (roadmap stage 45), its full list in the Codex.
  const lead = storyLeads(s, 1)[0] ?? null;
  const waiting = waitingList(game);
  const lifeNote = lifespanNotice(game);
  const left = ageless(s) ? null : yearsLeft(s, game.mods());
  const job = runningJob(s);
  const stalled = s.activityQueue.filter((j) => j.waiting);
  // What is hurting you, and what you took that is about to wear off: the few that matter now.
  const injuries = s.buffs.filter((b) => b.kind === 'injury' && b.remainingSec > 0);
  const fading = s.buffs.filter((b) => b.kind === 'pill' && b.remainingSec > 0 && b.remainingSec <= 15 * 60).sort((a, b) => a.remainingSec - b.remainingSec).slice(0, 4);
  const link = (key: string, label: string, focus?: string) => (
    <button className="small" onClick={() => go(key, focus)}>
      {label}
    </button>
  );

  return (
    <div>
      <PageHeader icon={<PageGlyph name="almanac" size={32} />} title="Overview" subtitle="Where you stand: what you are doing, what comes next, and what is waiting for you." />

      <div className="two-col">
        <div className="col stack-4">
          <section className="panel col overview-identity">
            <div className="row" style={{ gap: 12, alignItems: 'center' }}>
              <RealmEmblem realm={p.realm} size={44} />
              <div className="col" style={{ gap: 2, minWidth: 0 }}>
                <strong className="overview-name">{p.name}</strong>
                <span className="muted text-sm">{realmStageName(p.realm, p.stage)}</span>
                <span className="faint text-xs">
                  Life {s.legacy.lives + 1}
                  {left !== null && ` · about ${fmt(Math.max(0, Math.floor(left)))} years of this life left`}
                </span>
              </div>
            </div>
            {lifeNote && <span className="danger-text text-sm">{lifeNote}</span>}
          </section>

          <section className="panel col" aria-labelledby="ov-now">
            <h3 id="ov-now">Now</h3>
            <div className="spread wrap">
              <span>{activityLabel(s)}</span>
              {link(activityPage(s), 'Go there')}
            </div>
            {inSeclusion(s) && (
              <div className="spread wrap">
                <span className="text-sm">
                  🚪 Sealed in: {currentTerm(s)?.name}, opens in {duration(seclusionProgress(s).realSecLeft)}
                </span>
                {link('seclusion', 'Seclusion')}
              </div>
            )}
            {isTravelling(s) && s.map.travellingTo && (
              <div className="spread wrap">
                <span className="text-sm">
                  🗺️ On the road to {regionName(s.map.travellingTo)}, {travelDaysLeft(s)} days still to walk
                </span>
                {link('world', 'The World')}
              </div>
            )}
          </section>

          <section className="panel col" aria-labelledby="ov-next">
            <h3 id="ov-next">Next</h3>
            <div className="spread wrap">
              <span>
                {goal.text}
                {goal.etaSec !== null && <span className="faint text-sm"> · {about(goal.etaSec)}</span>}
              </span>
              <button className="small primary" onClick={() => go(goal.go ?? goal.page, goal.focus)}>
                Go there
              </button>
            </div>
            {goal.then && <span className="faint text-xs">Then: {goal.then.name} opens ({goal.then.requirement}).</span>}
            {lead && (
              <span className="faint text-xs">
                In the story: {lead.who ?? 'the story'} has more to tell {lead.when}.
              </span>
            )}
          </section>

          <section className="panel col" aria-labelledby="ov-waiting">
            <h3 id="ov-waiting">Waiting for you</h3>
            <RestockDue />
            {waiting.length === 0 ? (
              restockDue(s).length > 0 ? null : <span className="faint text-sm">Nothing is waiting for you right now.</span>
            ) : (
              <ul className="overview-list">
                {waiting.map((w) => (
                  <li key={w.key} className="spread wrap">
                    <span className="text-sm">{w.text}</span>
                    <span className="row wrap" style={{ gap: 6 }}>
                      {w.key === 'daily' && <ClaimAllDaily />}
                      {link(w.at ? `${w.page}:${w.at}` : w.page, 'Open', w.focus)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="col stack-4">
          <section className="panel col" aria-labelledby="ov-queue">
            <h3 id="ov-queue">The queue</h3>
            {s.activityQueue.length === 0 ? (
              <span className="faint text-sm">The queue is empty. Add jobs from a profession, Combat, or the page of what you want to do.</span>
            ) : (
              <>
                {job ? (
                  <span className="text-sm">
                    Under way: {jobName(job)} ({jobProgress(job)}), then {s.activityQueue.length - 1} more
                  </span>
                ) : queueWaiting(s) ? (
                  <span className="warning-text text-sm">Nothing in the queue can start now. You meditate, and it tries again every minute.</span>
                ) : (
                  <span className="text-sm">{s.activityQueue.length} jobs wait. The queue is not what you are doing now.</span>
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
                <ActivityQueue />
              </>
            )}
          </section>

          {(injuries.length > 0 || fading.length > 0) && (
            <section className="panel col" aria-labelledby="ov-effects">
              <h3 id="ov-effects">Wearing off</h3>
              <ul className="overview-list">
                {injuries.map((b) => (
                  <li key={b.id} className="text-sm">
                    <span className="danger-text">{b.name}</span> · {duration(b.remainingSec)} left
                  </li>
                ))}
                {fading.map((b) => (
                  <li key={b.id} className="text-sm">
                    {b.name} · {duration(b.remainingSec)} left
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.goals.length > 0 && (
            <section className="panel col" aria-labelledby="ov-goals">
              <h3 id="ov-goals">Your goals</h3>
              {s.goals.map((g) => {
                const have = goalHave(s, g.itemId);
                const def = ITEMS[g.itemId];
                return (
                  <div key={g.itemId} className="col" style={{ gap: 2 }}>
                    <span className="text-sm">
                      {def?.icon} {def?.name ?? g.itemId}
                    </span>
                    <Bar value={Math.min(have, g.qty)} max={g.qty} label={have >= g.qty ? 'Reached' : `${fmt(have)} / ${fmt(g.qty)}`} />
                  </div>
                );
              })}
              <span className="faint text-xs">Set goals from the Storage Ring.</span>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

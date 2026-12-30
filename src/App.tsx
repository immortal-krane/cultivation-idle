import { keyed } from './ui/keys';
import { Fragment, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { useCompactTopbar } from './ui/useCompactTopbar';
import { PATHS } from './data/combat';
import { ITEMS } from './data/items';
import { realmStageName } from './data/realms';
import { SKILL_ACTIONS, SKILL_ORDER, SKILLS } from './data/skills';
import type { SkillId } from './data/types';
import { pathLevel } from './engine/modifiers';
import { playerStats } from './engine/stats';
import { highestDaoLevel } from './engine/systems/dao';
import { skillLevel } from './engine/systems/skills';
import { Bar, Modal } from './ui/components';
import { LazyPageWait, QuickSearchShell } from './ui/LazyWait';
import { lazyPart } from './ui/lazyPart';
import { SessionSplash } from './ui/auth/Splash';
import { AwayHeadline, AwayNote } from './ui/AwayHeadline';
import { awayCounted } from './ui/awayNote';
import { forgetAwayOpened, useAwayOpened } from './ui/awayOpened';
import { duration, fmt, fmtInt, fmtBar } from './ui/format';
import { PathGlyph, SkillGlyph, PageGlyph, RealmEmblem } from './ui/art/Art';
import { BRAND_HAN, CHRONICLE_HAN, NAV_GROUP_HAN } from './ui/han';
import { OpenGuideContext, PageKeyContext } from './ui/pageKey';
import { BugReportButton } from './ui/BugReport';
import { CarriedHere } from './ui/FoundationsCarry'; // the Foundations audit, 8 Dec 2026
import { FxLayer } from './ui/fx/FxLayer';
import { PowerTag } from './ui/Power';
import { GoContext } from './ui/go';
import { duelPower } from './engine/systems/power';
import { playerDuelStats } from './engine/systems/rivals';
import { GameFeedback } from './ui/fx/GameFeedback';
import { useReminderSchedule } from './ui/useReminderSchedule';
import { CultivationPage } from './ui/pages/CultivationPage';
import { bondLevel, isDualCultivating } from './engine/systems/companions';
import { EffectsButton } from './ui/EffectsButton';
import { MAX_BOND_LEVEL } from './data/companions';
import { currentSect } from './engine/systems/sect';
import { ScreenEdge } from './ui/ScreenEdge';
import { TimeWidget } from './ui/TimeWidget';
import { QueueButton } from './ui/ActivityQueue';
import { queuePaused } from './engine/systems/activityQueue';
import { NextGoal } from './ui/NextGoal';
import { focusNext, useFocusTarget } from './ui/focus';
import { MovedNotice } from './ui/MovedNotice';
import { UndoLine } from './ui/UndoLine';
import { RaidWarning } from './ui/RaidWarning';
import { SaveWarning } from './ui/SaveWarning';
import { ReturnBar } from './ui/ReturnBar';
import { ShortcutHints } from './ui/ShortcutHints';
import { pressChoice } from './ui/pressChoice';
import { useAheadWarnings } from './ui/useAheadWarnings';
import { openQueueDrawer } from './ui/queueDrawer';
import { useNotifyEvents } from './ui/useNotifyEvents';
import { Goals } from './ui/Goals';
import { updateUnread } from './ui/updatesSeen';
import { PAGE_SHORTCUTS, typing } from './ui/shortcuts';
import { ChronicleFilter } from './ui/ChronicleFilter';
import { gatheredSummary, gatherRoutine, logShown } from './ui/chronicleFilters';
import { updateSettings, useSettings } from './platform/settings';
import { StoryWaiting, StoryWindow } from './ui/StoryWindow';
import { currentBeat } from './engine/systems/story';
import { usePlayStats } from './ui/usePlayStats';
import { TribulationScene } from './ui/TribulationScene';
import { useGame } from './ui/useGame';
import { currentTerm, inSeclusion, seclusionProgress } from './engine/systems/seclusion';
import { isTravelling, travelDaysLeft } from './engine/systems/map';
import { MaskShut } from './ui/Renown';
import { sceneArt } from './ui/art/gameArt';
import { isUnlocked } from './engine/systems/tutorial';
import { OpeningSequence, PageIntro, RevealModal } from './ui/Guidance';
import { activityLabel, attention } from './ui/attention';
import { moveGroup, navGroupOrder } from './ui/navOrder';
import { CloseMark } from './ui/CloseMark';

export type Page =
  | { id: 'overview' }
  | { id: 'cultivation' }
  | { id: 'dao' }
  | { id: 'meridians' }
  | { id: 'physique' }
  | { id: 'opportunities' }
  | { id: 'sect' }
  | { id: 'martial' }
  | { id: 'daoists' }
  | { id: 'companions' }
  | { id: 'world'; region?: string }
  | { id: 'abode' }
  | { id: 'treasures' }
  | { id: 'seclusion' }
  | { id: 'soul' }
  | { id: 'lineage' }
  | { id: 'clan' }
  | { id: 'universe' }
  | { id: 'galaxy' }
  | { id: 'gu' }
  | { id: 'ownSect'; meet?: boolean }
  | { id: 'legacy' }
  | { id: 'achievements' }
  | { id: 'codex' }
  | { id: 'skill'; skill: SkillId }
  | { id: 'combat'; region?: string }
  | { id: 'techniques' }
  | { id: 'bank' }
  | { id: 'character' }
  | { id: 'legal' }
  | { id: 'guide'; open?: string; asked?: number }
  | { id: 'settings' };

/**
 * The mark for "something here is waiting for you".
 *
 * A single character rather than a count: the count was never the thing the player needed from a
 * sidebar, and thirty counts down one column is the clutter this replaced.
 */
const DOT = '\u25CF';

/** The key a page is known by in the unlock table. See `src/data/unlocks.ts`. */
function pageKey(p: Page): string {
  return p.id === 'skill' ? `skill:${p.skill}` : p.id;
}

// Fetched the first time it is opened, not with the game.
const QuickSearch = lazy(() => import('./ui/QuickSearch').then((m) => ({ default: m.QuickSearch })));
// Every page but the one the game opens on is a download of its own, fetched ahead in quiet moments
// in this order (ui/lazyPart.tsx). Its stylesheet goes in ui/styles.ts.
const CharacterCreation = lazyPart(() => import('./ui/pages/CharacterCreation').then((m) => m.CharacterCreation));
const AbodePage = lazyPart(() => import('./ui/pages/AbodePage').then((m) => m.AbodePage));
const AchievementsPage = lazyPart(() => import('./ui/pages/AchievementsPage').then((m) => m.AchievementsPage));
const CodexPage = lazyPart(() => import('./ui/pages/CodexPage').then((m) => m.CodexPage));
const LegacyPage = lazyPart(() => import('./ui/pages/LegacyPage').then((m) => m.LegacyPage));
const LegalPage = lazyPart(() => import('./ui/pages/LegalPage').then((m) => m.LegalPage));
const GuidePage = lazyPart(() => import('./ui/pages/GuidePage').then((m) => m.GuidePage));
const RebirthScreen = lazyPart(() => import('./ui/pages/RebirthScreen').then((m) => m.RebirthScreen));
const BankPage = lazyPart(() => import('./ui/pages/BankPage').then((m) => m.BankPage));
const CharacterPage = lazyPart(() => import('./ui/pages/CharacterPage').then((m) => m.CharacterPage));
const CombatPage = lazyPart(() => import('./ui/pages/CombatPage').then((m) => m.CombatPage));
const DaoPage = lazyPart(() => import('./ui/pages/DaoPage').then((m) => m.DaoPage));
const MeridiansPage = lazyPart(() => import('./ui/pages/MeridiansPage').then((m) => m.MeridiansPage));
const OpportunitiesPage = lazyPart(() => import('./ui/pages/OpportunitiesPage').then((m) => m.OpportunitiesPage));
const PhysiquePage = lazyPart(() => import('./ui/pages/PhysiquePage').then((m) => m.PhysiquePage));
const CompanionsPage = lazyPart(() => import('./ui/pages/CompanionsPage').then((m) => m.CompanionsPage));
const SectPage = lazyPart(() => import('./ui/pages/SectPage').then((m) => m.SectPage));
const SettingsPage = lazyPart(() => import('./ui/pages/SettingsPage').then((m) => m.SettingsPage));
const SkillPage = lazyPart(() => import('./ui/pages/SkillPage').then((m) => m.SkillPage));
const TechniquesPage = lazyPart(() => import('./ui/pages/TechniquesPage').then((m) => m.TechniquesPage));
const OwnSectPage = lazyPart(() => import('./ui/pages/OwnSectPage').then((m) => m.OwnSectPage));
const TreasuresPage = lazyPart(() => import('./ui/pages/TreasuresPage').then((m) => m.TreasuresPage));
const SeclusionPage = lazyPart(() => import('./ui/pages/SeclusionPage').then((m) => m.SeclusionPage));
const SoulPage = lazyPart(() => import('./ui/pages/SoulPage').then((m) => m.SoulPage));
const LineagePage = lazyPart(() => import('./ui/pages/LineagePage').then((m) => m.LineagePage));
const ClanPage = lazyPart(() => import('./ui/pages/ClanPage').then((m) => m.ClanPage));
const GuPage = lazyPart(() => import('./ui/pages/GuPage').then((m) => m.GuPage));
const WorldPage = lazyPart(() => import('./ui/pages/WorldPage').then((m) => m.WorldPage));
const MartialStagePage = lazyPart(() => import('./ui/pages/MartialStagePage').then((m) => m.MartialStagePage));
const DaoistsPage = lazyPart(() => import('./ui/pages/DaoistsPage').then((m) => m.DaoistsPage));
const OverviewPage = lazyPart(() => import('./ui/pages/OverviewPage').then((m) => m.OverviewPage));
const UniversePage = lazyPart(() => import('./ui/pages/UniversePage').then((m) => m.UniversePage));
const GalaxyPage = lazyPart(() => import('./ui/pages/GalaxyPage').then((m) => m.GalaxyPage));

export default function App({ accountSlot }: { accountSlot?: ReactNode }) {
  const game = useGame();
  useNotifyEvents();
  useReminderSchedule();
  useCompactTopbar();
  const settings = useSettings();
  usePlayStats();
  // For the browser checks only (the dev server and the accessibility build, as the walker is in
  // WalkMode): the game, to set a scene up, such as a storm overhead.
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') Object.assign(window, { __game: game });
  }, [game]);
  const [page, setPage] = useState<Page>({ id: 'cultivation' });
  const mainRef = usePageScroll(pageKey(page));
  useFocusTarget(page);
  // A page's Guide button: the Guide, at that page's own section.
  const openGuide = useCallback((key: string) => setPage({ id: 'guide', open: key, asked: Date.now() }), []);
  // Go to a page from anywhere (ui/go.ts): a sect mission, a missing material, the codex.
  // `combat:<region>` and `world:<region>` open that hunting ground or that place on the map (codex.ts, ItemSource.to).
  // `focus`: the card to find on that page once it has drawn (ui/focus.ts).
  // Phone drawer and Chronicle sheet (only visible on narrow screens).
  const [navOpen, setNavOpen] = useState(false);
  const go = useCallback((key: string, focus?: string) => {
    focusNext(focus);
    setPage(pageFromKey(key));
    // Going somewhere from inside the phone's menu (a goal's Plan, say) shuts the menu behind you:
    // it was left open over the page it had just gone to.
    setNavOpen(false);
  }, []);

  // Warnings ahead of time you switched on (roadmap stage 52, ui/useAheadWarnings.ts).
  useAheadWarnings(game);

  // Quick search (Ctrl+K) and page shortcuts (Alt and a number): ui/QuickSearch.tsx, ui/shortcuts.ts.
  const [searching, setSearchingRaw] = useState(false);
  // Fetched as soon as the game is up (5 KB), so Ctrl+K opens it at once; the box in LazyWait.tsx
  // only stands in on a connection slow enough to still be fetching (finding 4).
  useEffect(() => {
    void import('./ui/QuickSearch');
  }, []);
  // What had focus when the search opened, given it back when it closes: the stand-in box and the
  // search are two dialogs one after the other, and the second would hand focus back to the first.
  const searchOpener = useRef<HTMLElement | null>(null);
  // The open state read from a ref, so the focus bookkeeping runs once per change, outside React's
  // state updater (which must stay pure: React may call it twice).
  const searchingNow = useRef(false);
  const setSearching = useCallback((next: boolean | ((open: boolean) => boolean)) => {
    const was = searchingNow.current;
    const now = typeof next === 'function' ? next(was) : next;
    if (now === was) return;
    searchingNow.current = now;
    if (now) searchOpener.current = document.activeElement as HTMLElement | null;
    setSearchingRaw(now);
  }, []);
  // Focus goes back once the search has gone from the page, after React has drawn it closed.
  useEffect(() => {
    if (searching) return;
    const back = searchOpener.current;
    if (!back) return;
    searchOpener.current = null;
    const t = setTimeout(() => {
      if (back.isConnected && !document.querySelector('.modal')) back.focus({ preventScroll: true });
    }, 0);
    return () => clearTimeout(t);
  }, [searching]);
  useGlobalKeys(go, setSearching);

  const [logOpen, setLogOpen] = useState(false);
  const chronicle = useChronicleUnread();
  // Escape closes the phone drawer and the chronicle sheet, the same way it closes a dialog.
  useEscapeCloses(navOpen || logOpen, () => {
    setNavOpen(false);
    setLogOpen(false);
  });

  if (game.state.legacy.ending || !game.state.created) {
    return <Suspense fallback={<SessionSplash text="Sensing the flow of qi…" />}>{game.state.legacy.ending ? <RebirthScreen /> : <CharacterCreation />}</Suspense>;
  }

  return (
    <GoContext.Provider value={go}>
      <div className={`app page-${page.id} ${navOpen ? 'nav-open' : ''} ${logOpen ? 'log-open' : ''} log-${settings.chronicleView}`}>
        {/* The night on the mountain, faded into the back of every page (art/scenes/cultivation.png).
            Decorative: behind everything, and faded out at the top where page titles sit. */}
        {sceneArt('cultivation') && <img className="app-backdrop" src={sceneArt('cultivation')} alt="" aria-hidden="true" />}
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <Sidebar
          page={page}
          onPage={(p) => {
            setPage(p);
            setNavOpen(false);
          }}
        />

        {/* Tapping beside the open menu closes it. A button, so it is one; out of the tab order, since
            the menu's own toggle and Escape already close it from the keyboard. */}
        <button type="button" className="nav-scrim" aria-label="Close menu" tabIndex={-1} onClick={() => setNavOpen(false)} />

        <TopBar menuOpen={navOpen} onMenu={() => setNavOpen((o) => !o)} onSearch={() => setSearching(true)} onGo={go} accountSlot={accountSlot} />

        {/* tabIndex 0, not -1: this region scrolls, so a keyboard user must be able to reach it and
            scroll it with the arrow keys. A page whose content is all locked has no other focusable
            child, and then -1 leaves the region unreachable entirely. */}
        <main className="main" id="main" tabIndex={0} aria-label="Page" ref={mainRef}>
          <PageNotices page={page} setPage={setPage} />
          {/* Keyed on the page, so arriving somewhere replays the entrance below. See .page-enter. */}
          <OpenGuideContext value={openGuide}>
            <PageKeyContext value={pageKey(page)}>
              <div key={pageKey(page)} className="page-enter">
                <PageBody page={page} setPage={setPage} />
              </div>
            </PageKeyContext>
          </OpenGuideContext>
        </main>

        <Chronicle open={logOpen} onOpen={() => setLogOpen(true)} onClose={() => setLogOpen(false)} {...chronicle} />

        {searching && (
          // Its own box at once, taking what is typed, while the search is fetched (ui/LazyWait.tsx).
          <Suspense fallback={<QuickSearchShell onClose={() => setSearching(false)} />}>
            <QuickSearch
              onGo={(key, focus) => {
                go(key, focus);
                setNavOpen(false);
              }}
              onClose={() => setSearching(false)}
            />
          </Suspense>
        )}

        <ChronicleSeal unread={chronicle.unread} onToggle={() => setLogOpen((o) => !o)} />

        <Overlays setPage={setPage} />
        <ScreenEdge />
        <GameFeedback />
        <FxLayer />
        {/* What just changed by a press, with Put it back (roadmap stage 55). */}
        <UndoLine />
      </div>
    </GoContext.Provider>
  );
}

/** A page from a `go` key: `skill:<id>`, `combat:<region>`, `world:<region>`, or a page's own id. */
function pageFromKey(key: string): Page {
  const [id, at] = key.split(':') as [string, string | undefined];
  if (id === 'skill') return { id: 'skill', skill: at as SkillId };
  if (id === 'combat') return { id: 'combat', region: at };
  if (id === 'world') return { id: 'world', region: at };
  // `guide:<section>` opens the Guide at that section (the Combat page's "How to get stronger").
  if (id === 'guide') return { id: 'guide', open: at, asked: Date.now() };
  return { id } as Page;
}

/**
 * Each page opens where you left it, and a new one at its top (a review, 2026-11-10). The page
 * scrolls in .main on a wide screen and in .app on a phone (layout.css), so whichever scrolls.
 */
function usePageScroll(here: string) {
  const mainRef = useRef<HTMLElement>(null);
  const scrolls = useRef(new Map<string, number>());
  const hereRef = useRef(here);
  const scroller = () => {
    const m = mainRef.current;
    if (!m) return null;
    return getComputedStyle(m).overflowY === 'visible' ? (m.closest('.app') as HTMLElement | null) : m;
  };
  // <main> is not there while the character screens show, and which element scrolls changes with
  // the phone breakpoint: so the listener follows the current scroller, checked after every render
  // and on resize, instead of being attached once.
  const bound = useRef<HTMLElement | null>(null);
  const keep = useRef(() => {});
  keep.current = () => {
    if (bound.current) scrolls.current.set(hereRef.current, bound.current.scrollTop);
  };
  const onScroll = useRef(() => keep.current()).current;
  // Which element scrolls changes at the phone breakpoint without the game rendering, so a resize
  // draws once more and the listener below moves to the new scroller.
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, []);
  // After every render, on whatever scrolls now, and taken off again with it.
  useEffect(() => {
    const el = scroller();
    bound.current = el;
    el?.addEventListener('scroll', onScroll, { passive: true });
    return () => el?.removeEventListener('scroll', onScroll);
  });
  useLayoutEffect(() => {
    if (hereRef.current === here) return;
    hereRef.current = here;
    const el = scroller();
    if (el) el.scrollTop = scrolls.current.get(here) ?? 0;
  }, [here]);
  return mainRef;
}

/** Ctrl+K for search, number keys for a choice, R to queue again, and Alt and a number for a page. */
function useGlobalKeys(go: (key: string) => void, setSearching: (f: (open: boolean) => boolean) => void) {
  const game = useGame();
  const unlockedRef = useRef(game.state);
  unlockedRef.current = game.state;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearching((o) => !o);
        return;
      }
      // Number keys pick a choice, and R queues again the last thing you queued (roadmap stage 52).
      if (pressChoice(e)) return;
      if (isRepeatKey(e)) {
        // Not over a window or the walk, where R means something else (the 3D walk uses it).
        const covered = [...document.querySelectorAll('dialog[open], [role="dialog"], .walk-mode')].some((el) => !el.classList.contains('queue-drawer'));
        if (!covered && game.repeatLast()) e.preventDefault();
        return;
      }
      if (!e.altKey || e.ctrlKey || e.metaKey || typing(e)) return;
      const hit = PAGE_SHORTCUTS.find((p) => p.key === e.key || `Digit${p.key}` === e.code);
      if (!hit || !isUnlocked(unlockedRef.current, hit.page)) return;
      e.preventDefault();
      go(hit.page);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [go, game, setSearching]);
}

/** R, alone, outside a text field. */
function isRepeatKey(e: KeyboardEvent): boolean {
  return e.key.toLowerCase() === 'r' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !typing(e);
}

/** While something is open, Escape closes it. */
function useEscapeCloses(open: boolean, close: () => void) {
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
}

// ── The sidebar ─────────────────────────────────────────────────────────────────────────────────

/** One sidebar entry, as data: where it goes, how it looks, and what it says of itself. */
interface NavEntry {
  page: Page;
  icon: ReactNode;
  label: string;
  /** A level (a number), a countdown, or DOT for "something here is waiting for you". */
  extra?: ReactNode;
  /** Something is under way there now. */
  active?: boolean;
  /** A profession keeps its level and can still say something waits there (an egg and a free incubator). */
  dot?: boolean;
  /** One of the three roads (Qi, Body, Soul): drawn as a compact sibling of the other two. */
  road?: boolean;
}

interface NavGroupDef {
  title: string;
  entries: NavEntry[];
}

/**
 * Sidebar badges.
 *
 * There used to be one on almost every row: a rank, an item count, an achievement fraction, a
 * bond level, an egg. Thirty rows each carrying a number is thirty numbers competing with the
 * thirty words that say where you are going, and none of them were things you could act on.
 *
 * So there are now two kinds, and nothing else. A NUMBER, only where it is a level you are
 * actively raising — a profession, a combat path, a Dao — because that is the one figure you
 * come to the sidebar to compare. And a DOT, which means "something here is waiting for you"
 * and nothing more precise, because the precise version was the page's job all along.
 *
 * Time is the exception that earns its text: days left on the road or behind a sealed door are
 * a countdown, and a dot cannot say how long.
 *
 * Grouped by what the player is actually doing, not by when the feature was built. Cultivation is
 * the daily loop; Fortune is what comes to you; the World is other people; Domain is what you own.
 */
function sidebarGroups(game: ReturnType<typeof useGame>, page: Page): NavGroupDef[] {
  const s = game.state;
  const action = s.action;
  // Worked out with the Cultivator Overview's, so the sidebar and that page always agree (ui/attention.ts).
  const { wants } = attention(game, Date.now());
  const dot = (on: boolean | undefined) => (on ? DOT : undefined);
  // Countdowns, which are the only badges that still carry text.
  const worldBadge = isTravelling(s) ? `${travelDaysLeft(s)}d` : s.secretRealms.run ? 'in' : dot(wants.world);
  const secludedDays = inSeclusion(s) ? `${seclusionProgress(s).left}d` : undefined;
  const fighting = action?.type === 'combat' || action?.type === 'dungeon' || action?.type === 'invasion';
  return [
    {
      title: 'Cultivation',
      entries: [
        // The three roads, each one press from anywhere, named as the switcher at the top of their
        // pages names them (ui/RoadSwitch.tsx), so Body reads as the Physique page it opens. Players
        // missed opening Body or Soul straight from the sidebar once they were tabs only (2026-11-25).
        { page: { id: 'cultivation' }, icon: <PageGlyph name="cultivation" />, label: 'Qi Cultivation', active: action?.type === 'meditate', road: true },
        { page: { id: 'physique' }, icon: <PageGlyph name="physique" />, label: 'Body · Physique', active: action?.type === 'temper', road: true },
        { page: { id: 'soul' }, icon: <PageGlyph name="soul" />, label: 'Soul Cultivation', active: action?.type === 'nurtureSoul', road: true },
        { page: { id: 'meridians' }, icon: <PageGlyph name="meridians" />, label: 'Meridians', extra: dot(wants.meridians) },
        { page: { id: 'dao' }, icon: <PageGlyph name="dao" />, label: 'Dao', extra: highestDaoLevel(s), active: action?.type === 'contemplate' || action?.type === 'comprehendUnique' },
        { page: { id: 'galaxy' }, icon: <PageGlyph name="galaxy" />, label: 'The Three Thousand', active: action?.type === 'tendWorld', extra: dot(wants.galaxy) },
        { page: { id: 'gu' }, icon: <PageGlyph name="gu" />, label: 'Gu Cultivation', extra: dot(wants.gu) },
        { page: { id: 'seclusion' }, icon: <PageGlyph name="seclusion" />, label: 'Seclusion', extra: secludedDays, active: inSeclusion(s) },
        { page: { id: 'character' }, icon: <PageGlyph name="character" />, label: 'Character', extra: dot(wants.character) },
      ],
    },
    {
      title: 'Your Domain',
      entries: [
        { page: { id: 'abode' }, icon: <PageGlyph name="abode" />, label: 'Cave Abode' },
        { page: { id: 'bank' }, icon: <PageGlyph name="storage" />, label: 'Storage Ring' },
      ],
    },
    {
      title: 'Combat',
      entries: [
        { page: { id: 'combat' }, icon: <PathGlyph id={s.player.activePath} />, label: 'Combat', extra: pathLevel(s, s.player.activePath), active: fighting },
        { page: { id: 'techniques' }, icon: <PageGlyph name="techniques" />, label: 'Techniques' },
      ],
    },
    {
      title: 'Fortune',
      entries: [
        { page: { id: 'opportunities' }, icon: <PageGlyph name="opportunities" />, label: 'Opportunities', extra: dot(wants.opportunities) },
        { page: { id: 'treasures' }, icon: <PageGlyph name="treasure" />, label: 'Treasures', extra: dot(wants.treasures) },
      ],
    },
    // The world at large first, then the particular institutions standing in it.
    {
      title: 'The World',
      entries: [
        { page: { id: 'world' }, icon: <PageGlyph name="map" />, label: 'The World', extra: worldBadge },
        { page: { id: 'sect' }, icon: <PageGlyph name="sect" />, label: currentSect(s) ? 'Sect' : 'Sects', extra: dot(wants.sect) },
        { page: { id: 'ownSect' }, icon: <PageGlyph name="ownSect" />, label: 'My Sect', extra: dot(wants.ownSect) },
        { page: { id: 'martial' }, icon: <PageGlyph name="martial" />, label: 'Martial Stage', extra: dot(wants.martial) },
        { page: { id: 'daoists' }, icon: <PageGlyph name="daoists" />, label: 'Fellow Daoists' },
        { page: { id: 'companions' }, icon: <PageGlyph name="companions" />, label: 'Dao Companion', active: isDualCultivating(s) && bondLevel(s) < MAX_BOND_LEVEL, extra: dot(wants.companions) },
        { page: { id: 'lineage' }, icon: <PageGlyph name="lineage" />, label: 'Master & Disciples', extra: dot(wants.lineage) },
        { page: { id: 'clan' }, icon: <PageGlyph name="clan" />, label: 'Clan' },
        { page: { id: 'universe' }, icon: <PageGlyph name="universe" />, label: 'Universe' },
      ],
    },
    {
      title: 'Professions',
      entries: SKILL_ORDER.map((id) => ({
        page: { id: 'skill', skill: id },
        icon: <SkillGlyph id={id} />,
        label: SKILLS[id].name,
        extra: skillLevel(s, id),
        active: action?.type === 'skill' && SKILL_ACTIONS[action.actionId].skill === id,
        dot: id === 'beastTaming' && wants.eggs,
      })),
    },
    {
      title: 'Legacy',
      entries: [
        { page: { id: 'legacy' }, icon: <PageGlyph name="legacy" />, label: 'Legacy', extra: dot(wants.legacy) },
        { page: { id: 'achievements' }, icon: <PageGlyph name="achievements" />, label: 'Achievements' },
        { page: { id: 'codex' }, icon: <PageGlyph name="codex" />, label: 'Codex' },
      ],
    },
    {
      title: 'Account',
      entries: [
        { page: { id: 'settings' }, icon: <PageGlyph name="settings" />, label: 'Settings', extra: dot(page.id !== 'settings' && updateUnread()) },
        { page: { id: 'guide' }, icon: <PageGlyph name="almanac" />, label: 'Guide' },
        { page: { id: 'legal' }, icon: <PageGlyph name="policies" />, label: 'Policies' },
      ],
    },
  ];
}

const samePage = (a: Page, b: Page) => JSON.stringify(a) === JSON.stringify(b);
/** Whether an entry is where you are: only the page itself, so one road is lit, not all three. */
const isHere = (entry: Page, page: Page) => samePage(entry, page);
/** Whether an entry has something under way or waiting: what a folded group's heading shows. */
const entryCalls = (e: NavEntry) => !!e.active || e.extra === DOT || !!e.dot;

function Sidebar({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  const game = useGame();
  const s = game.state;
  const settings = useSettings();
  // The sidebar's groups being moved about (NavGroups): their up and down arrows showing.
  const [arranging, setArranging] = useState(false);
  /**
   * A sidebar entry, or nothing at all when that part of the game has not opened yet.
   *
   * See `src/data/unlocks.ts`. Leaving it out rather than showing a disabled row is deliberate: a
   * list of thirty greyed-out names is the same wall of information with an apology attached.
   */
  const open = (e: NavEntry) => isUnlocked(s, pageKey(e.page));
  const groups = sidebarGroups(game, page).map((g) => ({ ...g, entries: g.entries.filter(open) }));
  const overview: NavEntry = { page: { id: 'overview' }, icon: <PageGlyph name="almanac" />, label: 'Overview' };
  return (
    <nav className="sidebar" aria-label="Sections">
      {/* The frame holds the background and the paper grain still; only this scrolls. With the
          grain on a scrolling box it scrolled away with the items and left a hard edge halfway
          down the phone's drawer. */}
      <div className="sidebar-scroll">
        {/* The roundel, the name, and a gold rule: the side menu's head, as on the World mockup. */}
        <div className="brand">
          <span className="brand-roundel" aria-hidden="true">
            <span className="han">{BRAND_HAN}</span>
          </span>
          <span className="brand-name">Ascendant Dao</span>
          <span className="brand-sub">Path of Cultivation</span>
          <span className="brand-rule" aria-hidden="true" />
        </div>
        <Goals />

        {/* Where you stand, above everything else once it opens (roadmap stage 37). */}
        {open(overview) && <NavItem entry={overview} here={samePage(overview.page, page)} onPage={onPage} />}

        <NavGroups groups={groups} page={page} onPage={onPage} arranging={arranging} />
        <div className="nav-arrange-row">
          <button type="button" className="small" aria-pressed={arranging} onClick={() => setArranging(!arranging)}>
            {arranging ? 'Done arranging' : 'Arrange the groups'}
          </button>
          {arranging && settings.navOrder.length > 0 && (
            <button type="button" className="small" onClick={() => updateSettings({ navOrder: [] })}>
              Back to the usual order
            </button>
          )}
          {!arranging && <BugReportButton page={pageKey(page)} />}
        </div>
      </div>
    </nav>
  );
}

function NavItem({ entry, here, onPage }: { entry: NavEntry; here: boolean; onPage: (p: Page) => void }) {
  const { extra } = entry;
  return (
    <button className={`nav-item ${entry.road ? 'nav-road' : ''} ${here ? 'active' : ''}`} aria-current={here ? 'page' : undefined} onClick={() => onPage(entry.page)}>
      <span className="icon">{entry.icon}</span>
      <span>{entry.label}</span>
      {entry.active && <span className="pulse" />}
      {/* A profession keeps its level and can still say something waits there (an egg and a free
          incubator). The dot comes before the level, so the level stays in the column the others
          are in: after it, both pushed for the right edge and the level slid to the middle of the
          row on a phone (Belberith). */}
      {entry.dot && extra !== DOT && <span className="nav-dot" aria-label="needs your attention" />}
      {extra === DOT ? <span className="nav-dot" aria-label="needs your attention" /> : extra !== undefined && <span className="lvl">{extra}</span>}
    </button>
  );
}

/**
 * The groups as you arranged them (roadmap stage 40, Haru: rearranged "like with discord servers",
 * folded "like channels in a server"): in your order, each folding on its heading. A folded group
 * still shows the page you are on, and a dot when something in it is waiting for you. A group with
 * nothing opened beneath it is left out entirely.
 */
function NavGroups({ groups, page, onPage, arranging }: { groups: NavGroupDef[]; page: Page; onPage: (p: Page) => void; arranging: boolean }) {
  const settings = useSettings();
  const shown = navGroupOrder(
    groups.filter((g) => g.entries.length > 0),
    settings.navOrder,
  );
  const foldedGroups = new Set(settings.navFolded);
  return (
    <>
      {shown.map((g, i) => (
        <NavGroup
          key={g.title}
          group={g}
          index={i}
          last={i === shown.length - 1}
          folded={foldedGroups.has(g.title)}
          page={page}
          onPage={onPage}
          arranging={arranging}
          move={(by) => updateSettings({ navOrder: moveGroup(shown.map((x) => x.title), i, by) })}
        />
      ))}
    </>
  );
}

function NavGroup({
  group: g,
  index: i,
  last,
  folded,
  page,
  onPage,
  arranging,
  move,
}: {
  group: NavGroupDef;
  index: number;
  last: boolean;
  folded: boolean;
  page: Page;
  onPage: (p: Page) => void;
  arranging: boolean;
  move: (by: number) => void;
}) {
  const settings = useSettings();
  const calls = g.entries.some(entryCalls);
  const shownEntries = folded ? g.entries.filter((e) => isHere(e.page, page)) : g.entries;
  const toggle = () => updateSettings({ navFolded: folded ? settings.navFolded.filter((t) => t !== g.title) : [...settings.navFolded, g.title] });
  return (
    <>
      <div className="nav-group">
        {NAV_GROUP_HAN[g.title] && (
          <span className="han" aria-hidden="true">
            {NAV_GROUP_HAN[g.title]}
          </span>
        )}
        <span id={`nav-group-${i}`}>{g.title}</span>
        {folded && calls && <span className="nav-dot" aria-hidden="true" />}
        {/* Laid over the whole heading, so it folds wherever it is pressed. Named Fold or Unfold,
            with the group's title as its description: named after the group, it would share its
            name with the page of the same name below it (Combat, Legacy, The World). */}
        <button
          type="button"
          className="nav-group-toggle"
          aria-expanded={!folded}
          aria-label={folded ? (calls ? 'Unfold, something in it needs your attention' : 'Unfold') : 'Fold'}
          aria-describedby={`nav-group-${i}`}
          onClick={toggle}
        >
          <span className="nav-fold-arrow" aria-hidden="true">
            {folded ? '▸' : '▾'}
          </span>
        </button>
        {arranging && (
          <span className="nav-arrange">
            <button type="button" className="small" aria-label={`Move ${g.title} up`} disabled={i === 0} onClick={() => move(-1)}>
              ↑
            </button>
            <button type="button" className="small" aria-label={`Move ${g.title} down`} disabled={last} onClick={() => move(1)}>
              ↓
            </button>
          </span>
        )}
      </div>
      {shownEntries.map((e) => (
        <NavItem key={pageKey(e.page)} entry={e} here={isHere(e.page, page)} onPage={onPage} />
      ))}
    </>
  );
}

// ── The top bar ─────────────────────────────────────────────────────────────────────────────────

/**
 * The top bar (DESIGN.md, "The top bar holds who you are"): who you are, your vitality and qi, your
 * purse and power, what you are doing, and where you are headed. It sits outside both scrolling
 * columns, so none of it scrolls away with the sidebar or the page. A desktop lays it out in two
 * rows (one on a wide screen); a phone stacks it and folds it while scrolling (useCompactTopbar.ts).
 */
function TopBar({ menuOpen, onMenu, onSearch, onGo, accountSlot }: { menuOpen: boolean; onMenu: () => void; onSearch: () => void; onGo: (key: string, focus?: string) => void; accountSlot?: ReactNode }) {
  const game = useGame();
  const s = game.state;
  const stats = playerStats(s, game.mods());
  // The goal folded to one line on a phone, the whole of it a press away.
  const [goalOpen, setGoalOpen] = useState(false);
  const realm = realmStageName(s.player.realm, s.player.stage);
  return (
    <header className="topbar">
      <button className="menu-toggle" aria-label="Open menu" aria-expanded={menuOpen} onClick={onMenu}>
        ☰
      </button>
      {/* Your name opens the rest of you: the Character page. */}
      <div className="who">
        <RealmEmblem realm={s.player.realm} size={30} />
        <div className="who-text">
          {isUnlocked(s, 'character') ? (
            <button type="button" className="name name-link" title={`${s.player.name}: your character`} onClick={() => onGo('character')}>
              {s.player.name}
            </button>
          ) : (
            <div className="name" title={s.player.name}>
              {s.player.name}
            </div>
          )}
          <div className="who-realm text-xs" title={realm}>
            {realm}
          </div>
        </div>
      </div>
      <div className={`topbar-goal ${goalOpen ? 'open' : ''}`}>
        <NextGoal onGo={onGo} />
        <button type="button" className="small goal-more" aria-expanded={goalOpen} aria-label={goalOpen ? 'Show less of the goal' : 'Show the whole goal'} onClick={() => setGoalOpen(!goalOpen)}>
          <span aria-hidden="true">{goalOpen ? '▴' : '▾'}</span>
        </button>
      </div>
      {/* data-tour marks the things the opening walk points at. See src/ui/Spotlight.tsx. */}
      <div className="vitals" data-tour="vitals">
        <Bar ariaLabel="Vitality" kind="hp" value={s.player.hp} max={stats.maxHp} label={`${fmtBar(s.player.hp)} / ${fmtBar(stats.maxHp)}`} tall />
        <Bar ariaLabel="Qi" kind="qi" value={s.player.qi} max={stats.maxQi} label={`Qi ${fmtBar(s.player.qi)} / ${fmtBar(stats.maxQi)}`} tall />
      </div>
      <TimeWidget />
      {/* Held together, so a phone never wraps the stones onto one row and the power onto the next. */}
      <div className="topbar-wallet">
        <div className="gold" title={`Spirit stones: ${Math.floor(s.spiritStones).toLocaleString()}`}>
          💠 {fmt(s.spiritStones)}
        </div>
        {/* Your combat power (engine/systems/power.ts): the number rivals and monsters are held against. */}
        <div className="topbar-power">
          <PowerTag power={duelPower(playerDuelStats(game)).power} mine={0} you />
        </div>
      </div>
      {/* A row of their own where the bar is three rows or four (the sidebar beside the page in a
          window of 1200px or less: layout.css, "The top bar in three rows"). Everywhere else this
          has no box of its own, and the three are items of the bar like the rest. */}
      <div className="topbar-doing">
        <StoryWaiting />
        <button className="small quick-search-button" aria-label="Quick search (Ctrl+K)" title="Quick search (Ctrl+K)" onClick={onSearch}>
          <PageGlyph name="search" size={16} />
        </button>
        <div className="current">
          <QueueButton />
          <EffectsButton />
          <span className="current-label">{activityLabel(s)}</span>
          {/* The queue stopped (a job started by hand, a lost fight): the way back on, on every page,
              rather than inside the queue's drawer (the interface redesign, 2026-11-24). */}
          {queuePaused(s) && (
            <button className="small primary" onClick={() => game.runQueue()} aria-label={`Resume the queue, ${s.activityQueue.length} ${s.activityQueue.length === 1 ? 'job' : 'jobs'}`}>
              Resume<span className="hide-narrow"> queue</span>
            </button>
          )}
          {s.action && (
            <button className="small danger" onClick={() => game.stopAction()}>
              Stop
            </button>
          )}
          {accountSlot}
        </div>
      </div>
    </header>
  );
}

// ── The page ────────────────────────────────────────────────────────────────────────────────────

/** What sits above every page: the day's fortune, warnings, the way back to a plan, and the page's intro. */
function PageNotices({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  // The Overview draws its own fortune, raid, absence line and intro, each where it belongs on it
  // (OverviewPage.tsx), so what you are doing is the first thing there.
  const own = page.id === 'overview';
  return (
    <>
      {/* The day's fortune sticks, on the first visit of each day (ui/DailyFortune.tsx), are drawn by
          the two pages a day begins on: the Cultivation page under its seat, the Overview in what is
          waiting for you (the interface redesign, 2026-11-24). */}
      {/* Only on ascendant-dao.pages.dev: the game's own address is ascendantdao.com now. */}
      {/* An absence with nothing in it to act on: one line, the full report a press away. */}
      {!own && <AwayNote />}
      <MovedNotice />
      {/* The way back to a plan after going for what it was missing (roadmap stage 52). */}
      <ReturnBar />
      {/* Shortcuts already in the game, offered once where they would save clicks (roadmap stage 52). */}
      <ShortcutHints />
      {/* The save could not be written to this device: said until it can (ui/SaveWarning.tsx). */}
      <SaveWarning onExport={() => setPage({ id: 'settings' })} />
      {/* Raiders on the road to your sect (Roadmap stage 3): go down to the gate and meet them. */}
      {!own && <RaidWarning onMeet={() => setPage({ id: 'ownSect', meet: true })} />}
      {/* One paragraph, the first time you stand here, saying what this page is for. */}
      {!own && <PageIntro pageKey={pageKey(page)} onGuide={(key) => setPage({ id: 'guide', open: key, asked: Date.now() })} />}
      {/* What a past life carried in, on the page where it first pays (the Foundations audit, 8 Dec 2026). */}
      <CarriedHere pageKey={pageKey(page)} />
    </>
  );
}

type PageRender = (page: Page, setPage: (p: Page) => void) => ReactNode;

/** Each page, by its id. */
const PAGE_BODIES: Record<Page['id'], PageRender> = {
  // A tribulation faced in person is met out in the walk: the World page opens under the storm.
  cultivation: (_, setPage) => <CultivationPage onStorm={() => setPage({ id: 'world' })} />,
  dao: () => <DaoPage />,
  meridians: () => <MeridiansPage />,
  physique: () => <PhysiquePage />,
  opportunities: () => <OpportunitiesPage />,
  sect: () => (
    <MaskShut what="sect">
      <SectPage />
    </MaskShut>
  ),
  martial: () => (
    <MaskShut what="stage">
      <MartialStagePage />
    </MaskShut>
  ),
  daoists: () => <DaoistsPage />,
  companions: () => <CompanionsPage />,
  world: (p, setPage) => {
    const region = p.id === 'world' ? p.region : undefined;
    return <WorldPage key={region ?? ''} region={region} onGo={(to, at) => setPage(to === 'combat' ? { id: 'combat', region: at } : { id: to })} />;
  },
  abode: () => <AbodePage />,
  treasures: () => <TreasuresPage />,
  seclusion: () => <SeclusionPage />,
  soul: () => <SoulPage />,
  lineage: () => <LineagePage />,
  clan: () => <ClanPage />,
  galaxy: () => <GalaxyPage />,
  universe: () => <UniversePage />,
  gu: () => <GuPage />,
  ownSect: (p, setPage) => (
    <MaskShut what="ownSect">
      <OwnSectPage meet={p.id === 'ownSect' && !!p.meet} onMet={() => setPage({ id: 'ownSect' })} />
    </MaskShut>
  ),
  legacy: () => <LegacyPage />,
  achievements: () => <AchievementsPage />,
  codex: () => <CodexPage />,
  skill: (p) => (p.id === 'skill' ? <SkillPage skill={p.skill} /> : null),
  combat: (p) => {
    const region = p.id === 'combat' ? p.region : undefined;
    return <CombatPage key={region ?? ''} region={region} />;
  },
  techniques: () => <TechniquesPage />,
  bank: () => <BankPage />,
  character: () => <CharacterPage />,
  overview: (_, setPage) => <OverviewPage onMeetRaid={() => setPage({ id: 'ownSect', meet: true })} />,
  guide: (p) => (p.id === 'guide' ? <GuidePage open={p.open} asked={p.asked} /> : null),
  legal: () => <LegalPage />,
  settings: () => <SettingsPage />,
};

function PageBody({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  return <Suspense fallback={<PageWait page={page} />}>{PAGE_BODIES[page.id](page, setPage)}</Suspense>;
}

/** A page still on its way, under the name and picture the sidebar gives it. */
function PageWait({ page }: { page: Page }) {
  const game = useGame();
  const key = pageKey(page);
  const entry = sidebarGroups(game, page)
    .flatMap((g) => g.entries)
    .find((e) => pageKey(e.page) === key);
  return <LazyPageWait title={entry?.label ?? 'Overview'} icon={entry?.icon} />;
}

// ── The Chronicle ───────────────────────────────────────────────────────────────────────────────

/** The entries worth a look even when the Chronicle is shut: danger and warnings. (A realm or an achievement is told by its own window.) */
const IMPORTANT_KINDS = new Set(['danger', 'warning']);

/**
 * What the Chronicle has said that you have not opened it to read, kept for the session: the line,
 * the phone's seal and the drawer all count from the same place.
 */
type ChronicleUnread = ReturnType<typeof useChronicleUnread>;

function useChronicleUnread() {
  const game = useGame();
  const lastId = () => game.state.log.reduce((m, e) => Math.max(m, e.id), 0);
  const [readTo, setReadTo] = useState(lastId);
  const unread = game.state.log.filter((e) => e.id > readTo && IMPORTANT_KINDS.has(e.kind));
  return { unread, markRead: () => setReadTo(lastId()) };
}

/**
 * The Chronicle (the interface redesign, 2026-11-24). On a wide screen it is either the latest entry
 * in one line under the page, opening the whole scroll as a drawer, or the whole scroll kept beside
 * the page (settings, chronicleView). On a phone it is the seal in the top bar and a sheet. A warning
 * you have not read stays on the line, ahead of whatever routine result came after it.
 */
function Chronicle({ open, onOpen, onClose, unread, markRead }: { open: boolean; onOpen: () => void; onClose: () => void } & ChronicleUnread) {
  const settings = useSettings();
  const line = settings.chronicleView === 'line';
  // Opening it is reading it.
  useEffect(() => {
    if (open) markRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const panel = useRef<HTMLElement>(null);
  // The drawer takes the focus when it opens, and gives it back to whatever opened it.
  useEffect(() => {
    if (!open) return;
    const from = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => {
      if (from?.isConnected) from.focus({ preventScroll: true });
    };
  }, [open]);
  return (
    <>
      {line && <ChronicleLine unread={unread.length} latestImportant={unread[unread.length - 1]} onOpen={onOpen} />}
      {/* Focusable, because it scrolls: once the chronicle is longer than the screen, a keyboard has to
          be able to reach it to scroll it. */}
      <aside ref={panel} className="log-panel" aria-label="Chronicle" role="log" aria-live="off" tabIndex={0} {...(!open ? { 'data-shut': '' } : {})}>
        {/* A hanging scroll: a roller across the top, then parchment written in dark ink. */}
        <div className="log-head">
          <h2>Chronicle</h2>
          <span className="han" aria-hidden="true">
            {CHRONICLE_HAN}
          </span>
          {/* On a wide screen: keep it beside the page, or fold it back to its one line. */}
          <button
            className="small log-view"
            aria-pressed={!line}
            title={line ? 'Keep the Chronicle open beside the page' : 'Show only the latest entry, in a line under the page'}
            onClick={() => {
              updateSettings({ chronicleView: line ? 'column' : 'line' });
              onClose();
            }}
          >
            {line ? 'Keep beside the page' : 'One line'}
          </button>
          <button className="small log-close" aria-label="Close chronicle" onClick={onClose}>
            <CloseMark />
          </button>
        </div>
        <ChronicleFilter />
        <ChronicleEntries />
      </aside>
    </>
  );
}

/**
 * The Chronicle in one line, under the page: the latest entry, or the newest warning you have not
 * read, with a count of the warnings waiting. Pressing it opens the whole scroll. Fixed to one line,
 * so a new entry every tick never moves the page above it.
 */
function ChronicleLine({ unread, latestImportant, onOpen }: { unread: number; latestImportant?: { text: string; kind: string }; onOpen: () => void }) {
  const s = useGame().state;
  const { logFilter, chronicleCrafts, chronicleFinds } = useSettings();
  const latest = latestImportant ?? s.log.findLast((e) => logShown(logFilter, e.kind, chronicleCrafts, chronicleFinds));
  return (
    <div className="chronicle-line" role="region" aria-label="Chronicle, latest entry">
      <button type="button" className="chronicle-line-open" aria-haspopup="dialog" onClick={onOpen}>
        <span className="han" aria-hidden="true">
          {CHRONICLE_HAN}
        </span>
        <span className={`chronicle-line-text log-ink ${latest?.kind ?? ''}`}>{latest?.text ?? 'Nothing written yet.'}</span>
        {unread > 0 && (
          <span className="chronicle-line-count">
            {unread > 9 ? '9+' : unread} unread {unread === 1 ? 'warning' : 'warnings'}
          </span>
        )}
        <span className="chronicle-line-more">Open the Chronicle</span>
      </button>
    </div>
  );
}

/** The phone's seal, with the count of warnings waiting in the Chronicle. */
function ChronicleSeal({ onToggle, unread }: { onToggle: () => void; unread: unknown[] }) {
  return (
    <button className="log-toggle" aria-label={`Chronicle${unread.length ? `, ${unread.length} unread ${unread.length === 1 ? 'warning' : 'warnings'}` : ''}`} onClick={onToggle}>
      <span className="han" aria-hidden="true">
        {CHRONICLE_HAN}
      </span>
      {unread.length > 0 && (
        <span className="log-toggle-count" aria-hidden="true">
          {unread.length > 9 ? '9+' : unread.length}
        </span>
      )}
    </button>
  );
}

function ChronicleEntries() {
  const s = useGame().state;
  const { logFilter, chronicleCrafts, chronicleFinds } = useSettings();
  // Gathered first, then cut to length: eighty lines of one find are a row or two, and what came
  // before them is still on the scroll.
  const rows = gatherRoutine([...s.log].reverse().filter((e) => logShown(logFilter, e.kind, chronicleCrafts, chronicleFinds))).slice(0, 80);
  return (
    <>
      {rows.map((row) =>
        'one' in row ? (
          <div key={row.one.id} className={`log-entry ${row.one.kind}`}>
            {row.one.text}
          </div>
        ) : (
          // Routine results within a minute, one line (roadmap stage 52); every line is inside.
          <details key={row.many[0].id} className={`log-entry ${row.many.every((e) => e.kind === 'find') ? 'find' : 'success'} log-gathered`}>
            <summary>
              {gatheredSummary(row.many)}
            </summary>
            {row.many.map((e) => (
              <div key={e.id} className={`log-entry ${e.kind}`}>
                {e.text}
              </div>
            ))}
          </details>
        ),
      )}
    </>
  );
}

// ── What comes up over the page ─────────────────────────────────────────────────────────────────

/**
 * The story comes first, before the tour and before any report (the owner, 2026-10-27), with one
 * exception: a tribulation's scene plays to its verdict, then the breakthrough's chapter is told,
 * then what the realm opens.
 */
function Overlays({ setPage }: { setPage: (p: Page) => void }) {
  const game = useGame();
  const s = game.state;
  const story = !!currentBeat(s) && !s.story.aside;
  // Last in the chain: a reveal can wait behind a tribulation report, but a tribulation report
  // cannot wait behind a reveal. Nor behind the story.
  // A quiet absence (a line over the page, ui/AwayHeadline.tsx) holds nothing back unless its report is open.
  const awayOpened = useAwayOpened();
  const awayWindow = !!game.offlineSummary && (!game.offlineSummary.quiet || awayOpened);
  // The first five minutes (the interface review, 2026-11-24): the doors that open as the qi route
  // does wait until the new cultivator has pressed Guide Qi once, so the first thing they can do is
  // not covered by news of other things. Ten minutes in, they come whether it has been pressed or not.
  const guidedYet = (s.stats.resonances ?? 0) + (s.stats.misguides ?? 0) > 0;
  const firstMinutes = s.player.realm === 0 && s.playSec < FIRST_REVEAL_WAIT_SEC && !guidedYet;
  // Nor while Guide Qi is being pressed: the press's result is read first (Just now), and a rhythm of
  // presses is never cut into. Four seconds' pause, and the news comes.
  const guiding = !!game.lastGuide && Date.now() - game.lastGuide.at < 4000;
  const reveal = !game.tribulationReport && !awayWindow && !s.seclusion.pendingReport && !story && !firstMinutes && !guiding;
  return (
    <>
      <FirstOverlay story={story} />
      {reveal && <RevealModal onGo={(key) => setPage(key.startsWith('skill:') ? { id: 'skill', skill: key.slice(6) as SkillId } : ({ id: key } as Page))} />}
    </>
  );
}

/** How long a new cultivator who has not pressed Guide Qi yet goes before the first doors are shown anyway. */
const FIRST_REVEAL_WAIT_SEC = 600;

/** The one window over the page, by precedence: the story, the opening, then each kind of report. */
function FirstOverlay({ story }: { story: boolean }) {
  const game = useGame();
  const s = game.state;
  const awayOpened = useAwayOpened();
  // A tribulation is the one thing ahead of the story (2026-11-25): the chapter of a new realm told
  // first would give away the verdict before the first bolt fell. It waits, and comes after Continue.
  if (game.tribulationReport) return <TribulationScene />;
  if (story) return <StoryWindow />;
  if (!s.tutorial.opened) return <OpeningSequence />;
  if (s.heartDemon.lastReport && !s.heartDemon.seen) return <HeartDemonModal />;
  if (s.seclusion.pendingReport) return <SeclusionModal />;
  if (game.offlineSummary && (!game.offlineSummary.quiet || awayOpened)) return <OfflineModal />;
  return null;
}

/** What the heart demon said, and whether you answered it. */
function HeartDemonModal() {
  const game = useGame();
  const r = game.state.heartDemon.lastReport!;
  return (
    <Modal title={r.passed ? 'The heart demon is answered' : 'The heart demon is not answered'} onClose={() => game.dismissHeartDemon()}>
      <div className="muted">{r.text}</div>
      <div className="section-title">What came for you</div>
      {r.demons.map((d) => (
        <div key={d.id} className="col stack-1">
          <strong className={r.passed ? '' : 'warning-text'}>{d.name}</strong>
          <span className="muted text-sm">{d.accusation}</span>
        </div>
      ))}
      <div className="kv">
        <span>Your resolve</span>
        <span className={r.passed ? 'jade' : 'danger-text'}>{Math.round(r.resolve)}</span>
        <span>What it asked</span>
        <span>{Math.round(r.difficulty)}</span>
      </div>
      <button className="primary" onClick={() => game.dismissHeartDemon()}>
        {r.passed ? 'Go on' : 'Carry it'}
      </button>
    </Modal>
  );
}

type SeclusionReport = NonNullable<ReturnType<typeof useGame>['state']['seclusion']['pendingReport']>;

/** A term served to its end deserves to be told, not just noticed. */
function SeclusionModal() {
  const game = useGame();
  const report = game.state.seclusion.pendingReport!;
  // Repeat is on and the door has already closed again: say so, and keep reading the report apart
  // from stopping the next term (review F34).
  const again = inSeclusion(game.state) ? currentTerm(game.state) : null;
  const title = report.karmaBefore !== undefined ? 'You turn from the wall' : again ? 'A term ends' : 'The door opens';
  return (
    <Modal title={title} onClose={() => game.dismissSeclusionReport()}>
      <div className="muted">{report.text}</div>
      <SeclusionNumbers report={report} />
      {report.insightOffered !== undefined && (
        <div className="warning-text text-sm">
          The term offered {report.insightOffered.toLocaleString()} insight, but {report.insight > 0 ? 'only this much' : 'none of it'} could be taken in:
          your Daos that can learn are full at their bottlenecks. Break through, or reach a realm that opens them, before the next term.
        </div>
      )}
      {report.missed.length > 0 && (
        <>
          <div className="section-title">While you were sealed in</div>
          {keyed(report.missed, (m) => m).map(({ item: m, key }) => (
            <div key={key} className="muted text-sm">
              {m}
            </div>
          ))}
        </>
      )}
      {again ? <SealedAgain name={again.name} /> : (
        <button className="primary" onClick={() => game.dismissSeclusionReport()}>
          Step outside
        </button>
      )}
    </Modal>
  );
}

/** The term's numbers: terms and days served, and what it paid, insight or (facing the wall) karma. */
function SeclusionNumbers({ report }: { report: SeclusionReport }) {
  const sign = (n: number) => (n > 0 ? '+' : '');
  return (
    <div className="kv">
      {(report.terms ?? 1) > 1 && (
        <>
          <span>Terms served</span>
          <span>{report.terms}</span>
        </>
      )}
      <span>Days served</span>
      <span>{report.daysServed.toLocaleString()}</span>
      {/* Facing the Wall pays in karma, not insight. */}
      {report.karmaBefore !== undefined ? (
        <>
          <span>Karma</span>
          <span className="jade">
            {sign(report.karmaBefore)}
            {Math.round(report.karmaBefore)} → {sign(report.karmaAfter ?? 0)}
            {Math.round(report.karmaAfter ?? 0)}
          </span>
        </>
      ) : (
        <>
          <span>Insight taken in</span>
          <span className="gold">+{report.insight.toLocaleString()}</span>
          {report.insightWhere && (
            <>
              <span>Where it went</span>
              <span>{report.insightWhere}</span>
            </>
          )}
        </>
      )}
    </div>
  );
}

/** Repeat is on and the door has closed again: stay sealed in, or stop after this term. */
function SealedAgain({ name }: { name: string }) {
  const game = useGame();
  return (
    <>
      <div className="muted text-sm">Repeat is on, so you are sealed in again: {name}.</div>
      <div className="row wrap">
        <button className="primary" onClick={() => game.dismissSeclusionReport()}>
          Stay sealed in
        </button>
        <button
          onClick={() => {
            game.setSeclusionRepeat(false);
            game.dismissSeclusionReport();
          }}
        >
          Stop after this term
        </button>
      </div>
      <div className="faint text-xs">To come out now, break the seal on the Seclusion page.</div>
    </>
  );
}

type OfflineSummary = NonNullable<ReturnType<typeof useGame>['offlineSummary']>;

function OfflineModal() {
  const game = useGame();
  const o = game.offlineSummary!;
  const done = () => {
    game.dismissOfflineSummary();
    forgetAwayOpened();
  };
  return (
    <Modal title="While you were away…" onClose={done}>
      {/* What became of the queue, in one line, and the one thing to do about it (ui/AwayHeadline.tsx). */}
      <AwayHeadline o={o} onDone={done} />
      {/* The absence as a passage first (engine/systems/away.ts), and the numbers folded beneath it
          for anyone who wants them. At the simplest level of detail, the passage is all there is. */}
      {o.simulatedSeconds < o.seconds && <p className="faint text-sm">{awayCounted(o)}. The days below are the world&rsquo;s.</p>}
      <div className="away-story">
        {keyed(o.story, (line) => line).map(({ item: line, key }) => (
          <p key={key}>{line}</p>
        ))}
      </div>
      {/* When the work changed while you were gone, and why (engine/systems/away.ts, WorkStretch). */}
      {o.work.length > 0 && <AwayWork o={o} />}
      <AwayNumbers o={o} />
      <button className={o.queue ? '' : 'primary'} onClick={done}>
        Continue cultivating
      </button>
    </Modal>
  );
}

/** Work, filling in and waiting told apart (roadmap stage 52): only waiting is time lost. */
function awayTotalsText(t: NonNullable<OfflineSummary['workTotals']>): string | null {
  if (!(t.fillin > 0 || t.waiting > 0 || t.stopped > 0)) return null;
  const parts = [
    t.work > 0 ? `${duration(t.work)} of work` : null,
    t.fillin > 0 ? `${duration(t.fillin)} filling in, as nothing was scheduled` : null,
    t.waiting > 0 ? `${duration(t.waiting)} with the queue waiting` : null,
    t.stopped > 0 ? `${duration(t.stopped)} doing nothing` : null,
  ];
  return parts.filter(Boolean).join(' · ');
}

/** What you did while away, stretch by stretch, and the way to the queue when it waited. */
function AwayWork({ o }: { o: OfflineSummary }) {
  const game = useGame();
  const totals = o.workTotals ? awayTotalsText(o.workTotals) : null;
  // The report's first line carries the queue's one action now (ui/AwayHeadline.tsx); this is for a report without one.
  const waited = !o.queue && o.work.some((w) => w.kind === 'waiting') && game.state.activityQueue.some((j) => j.waiting);
  return (
    <div className="col stack-1 away-work">
      <span className="muted text-sm">What you did</span>
      {totals && <span className="text-sm away-totals">{totals}</span>}
      {keyed(o.work, (w) => `${w.label}:${w.kind}:${w.sec}`).map(({ item: w, key }) => (
        <span key={key} className="text-sm">
          {w.label}
          {w.kind === 'fillin' && <span className="faint"> (filling in)</span>}
          {w.kind === 'waiting' && <span className="warning-text"> (the queue waiting{w.waitingFor ? `: ${w.waitingFor.replace(/\.$/, '')}` : ''})</span>}
          <span className="faint"> · {duration(w.sec)}</span>
          {w.why && <span className="faint text-xs"> · {w.why}</span>}
        </span>
      ))}
      {waited && (
        <span>
          <button
            className="small"
            onClick={() => {
              game.dismissOfflineSummary();
              openQueueDrawer();
            }}
          >
            Open the queue to fix what it waits for
          </button>
        </span>
      )}
    </div>
  );
}

/** The absence in numbers, folded. */
function AwayNumbers({ o }: { o: OfflineSummary }) {
  const items = Object.entries(o.items).sort((a, b) => b[1] - a[1]);
  const rows = awayRows(o);
  return (
    <details className="detail-2 away-numbers">
      <summary className="muted text-sm">The numbers</summary>
      {/* Past the cap the head of the report has already said how long, and how much counted. */}
      {o.simulatedSeconds >= o.seconds && <div className="faint text-xs">You were away for {duration(o.seconds)}.</div>}
      <div className="kv">
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <span>{label}</span>
            <span>{value}</span>
          </Fragment>
        ))}
      </div>
      {items.length > 0 && (
        <div className="row wrap">
          {items.map(([id, qty]) => (
            <span key={id} className={`item-qty ${qty < 0 ? 'short' : ''}`}>
              {ITEMS[id]?.icon} {qty > 0 ? '+' : ''}
              {fmt(qty)} {ITEMS[id]?.name}
            </span>
          ))}
        </div>
      )}
    </details>
  );
}

/** The away report's numbers, label and value, only those that moved. */
function awayRows(o: OfflineSummary): [string, ReactNode][] {
  // These spans are values in label/value pairs, not a rendered list: the key lives on the
  // <Fragment> where they are drawn. oxlint cannot see that, so the rule is silenced for this block only.
  /* oxlint-disable react/jsx-key */
  const rows: [string, ReactNode][] = [['Qi cultivated', <span className="jade">{fmt(o.cultivation)}</span>]];
  if (o.cycles > 0) rows.push(['Qi cycles completed', fmtInt(o.cycles)]);
  if (o.stagesGained > 0) rows.push(['Levels gained', <span className="gold">+{o.stagesGained}</span>]);
  if (o.insight > 0) rows.push(['Dao insight', `+${fmt(o.insight)}`]);
  if (o.spiritStones !== 0) rows.push(['Spirit stones', <span className="gold">+{fmt(o.spiritStones)}</span>]);
  if (o.kills > 0) rows.push(['Enemies slain', fmtInt(o.kills)]);
  for (const [k, v] of Object.entries(o.skillXp)) rows.push([`${SKILLS[k as SkillId].name} XP`, `+${fmt(v ?? 0)}`]);
  for (const [k, v] of Object.entries(o.pathXp)) rows.push([`${PATHS[k as keyof typeof PATHS].name} XP`, `+${fmt(v ?? 0)}`]);
  if (o.deviations > 0) rows.push(['Qi deviations', <span className="danger-text">{o.deviations}</span>]);
  if (o.opportunities > 0) rows.push(['Opportunities found', <span className="gold">{o.opportunities} 🍀</span>]);
  /* oxlint-enable react/jsx-key */
  return rows;
}

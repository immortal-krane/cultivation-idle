import { Fragment, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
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
import { duration, fmt, fmtInt, fmtBar } from './ui/format';
import './ui/layout.css';
import { AbodePage } from './ui/pages/AbodePage';
import { PathGlyph, SkillGlyph, PageGlyph } from './ui/art/Art';
import { BRAND_HAN, CHRONICLE_HAN, NAV_GROUP_HAN } from './ui/han';
import { OpenGuideContext, PageKeyContext } from './ui/pageKey';
import { FxLayer } from './ui/fx/FxLayer';
import { PowerTag } from './ui/Power';
import { GoContext } from './ui/go';
import { duelPower } from './engine/systems/power';
import { playerDuelStats } from './engine/systems/rivals';
import { GameFeedback } from './ui/fx/GameFeedback';
import { useReminderSchedule } from './ui/useReminderSchedule';
import { AchievementsPage } from './ui/pages/AchievementsPage';
import { CodexPage } from './ui/pages/CodexPage';
import { LegacyPage } from './ui/pages/LegacyPage';
import { LegalPage } from './ui/pages/LegalPage';
import { GuidePage } from './ui/pages/GuidePage';
import { RebirthScreen } from './ui/pages/RebirthScreen';
import { BankPage } from './ui/pages/BankPage';
import { CharacterCreation } from './ui/pages/CharacterCreation';
import { CharacterPage } from './ui/pages/CharacterPage';
import { CombatPage } from './ui/pages/CombatPage';
import { CultivationPage } from './ui/pages/CultivationPage';
import { DaoPage } from './ui/pages/DaoPage';
import { MeridiansPage } from './ui/pages/MeridiansPage';
import { OpportunitiesPage } from './ui/pages/OpportunitiesPage';
import { PhysiquePage } from './ui/pages/PhysiquePage';
import { CompanionsPage } from './ui/pages/CompanionsPage';
import { isDualCultivating } from './engine/systems/companions';
import { SectPage } from './ui/pages/SectPage';
import { currentSect } from './engine/systems/sect';
import { SettingsPage } from './ui/pages/SettingsPage';
import { SkillPage } from './ui/pages/SkillPage';
import { TechniquesPage } from './ui/pages/TechniquesPage';
import { TimeWidget } from './ui/TimeWidget';
import { QueueButton } from './ui/ActivityQueue';
import { NextGoal } from './ui/NextGoal';
import { focusNext, useFocusTarget } from './ui/focus';
import { DailyFortune } from './ui/DailyFortune';
import { MovedNotice } from './ui/MovedNotice';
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
import { gatherRoutine, logShown } from './ui/chronicleFilters';
import { updateSettings, useSettings } from './platform/settings';
import { StoryWaiting, StoryWindow } from './ui/StoryWindow';
import { currentBeat } from './engine/systems/story';
import { usePlayStats } from './ui/usePlayStats';
import { TribulationScene } from './ui/TribulationScene';
import { useGame } from './ui/useGame';
import { OwnSectPage } from './ui/pages/OwnSectPage';
import { TreasuresPage } from './ui/pages/TreasuresPage';
import { currentTerm, inSeclusion, seclusionProgress } from './engine/systems/seclusion';
import { SeclusionPage } from './ui/pages/SeclusionPage';
import { SoulPage } from './ui/pages/SoulPage';
import { LineagePage } from './ui/pages/LineagePage';
import { ClanPage } from './ui/pages/ClanPage';
import { GuPage } from './ui/pages/GuPage';
import { isTravelling, travelDaysLeft } from './engine/systems/map';
import { WorldPage } from './ui/pages/WorldPage';
import { MartialStagePage } from './ui/pages/MartialStagePage';
import { DaoistsPage } from './ui/pages/DaoistsPage';
import { OverviewPage } from './ui/pages/OverviewPage';
import { sceneArt } from './ui/art/gameArt';
import { isUnlocked } from './engine/systems/tutorial';
import { OpeningSequence, PageIntro, RevealModal } from './ui/Guidance';
import { activityLabel, attention } from './ui/attention';
import { moveGroup, navGroupOrder } from './ui/navOrder';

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
// Its own download: it carries the names of the Three Thousand Daos, and few players ever reach it.
const GalaxyPage = lazy(() => import('./ui/pages/GalaxyPage').then((m) => ({ default: m.GalaxyPage })));
const UniversePage = lazy(() => import('./ui/pages/UniversePage').then((m) => ({ default: m.UniversePage })));

export default function App({ accountSlot }: { accountSlot?: ReactNode }) {
  const game = useGame();
  useNotifyEvents();
  useReminderSchedule();
  useCompactTopbar();
  const settings = useSettings();
  // The sidebar's groups being moved about (renderGroups): their up and down arrows showing.
  const [arranging, setArranging] = useState(false);
  usePlayStats();
  // For the browser checks only (the dev server and the accessibility build, as the walker is in
  // WalkMode): the game, to set a scene up, such as a storm overhead.
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') Object.assign(window, { __game: game });
  }, [game]);
  const [page, setPage] = useState<Page>({ id: 'cultivation' });
  // Each page opens where you left it, and a new one at its top (a review, 2026-11-10). The page
  // scrolls in .main on a wide screen and in .app on a phone (layout.css), so whichever scrolls.
  const mainRef = useRef<HTMLElement>(null);
  const scrolls = useRef(new Map<string, number>());
  const here = pageKey(page);
  const hereRef = useRef(here);
  const scroller = () => {
    const m = mainRef.current;
    if (!m) return null;
    return getComputedStyle(m).overflowY === 'visible' ? (m.closest('.app') as HTMLElement | null) : m;
  };
  useEffect(() => {
    const el = scroller();
    if (!el) return;
    const keep = () => scrolls.current.set(hereRef.current, el.scrollTop);
    el.addEventListener('scroll', keep, { passive: true });
    return () => el.removeEventListener('scroll', keep);
  }, []);
  useLayoutEffect(() => {
    if (hereRef.current === here) return;
    hereRef.current = here;
    const el = scroller();
    if (el) el.scrollTop = scrolls.current.get(here) ?? 0;
  }, [here]);
  useFocusTarget(page);
  // A page's Guide button: the Guide, at that page's own section.
  const openGuide = useCallback((key: string) => setPage({ id: 'guide', open: key, asked: Date.now() }), []);
  // Go to a page from anywhere (ui/go.ts): a sect mission, a missing material, the codex.
  // `combat:<region>` and `world:<region>` open that hunting ground or that place on the map (codex.ts, ItemSource.to).
  // `focus`: the card to find on that page once it has drawn (ui/focus.ts).
  const go = useCallback((key: string, focus?: string) => {
    focusNext(focus);
    const [id, at] = key.split(':') as [string, string | undefined];
    if (id === 'skill') setPage({ id: 'skill', skill: at as SkillId });
    else if (id === 'combat') setPage({ id: 'combat', region: at });
    else if (id === 'world') setPage({ id: 'world', region: at });
    else setPage({ id } as Page);
  }, []);

  // Warnings ahead of time you switched on (roadmap stage 52, ui/useAheadWarnings.ts).
  useAheadWarnings(game);

  // Quick search (Ctrl+K) and page shortcuts (Alt and a number): ui/QuickSearch.tsx, ui/shortcuts.ts.
  const [searching, setSearching] = useState(false);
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
      if (e.key.toLowerCase() === 'r' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !typing(e)) {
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
  }, [go, game]);

  // Phone drawer and Chronicle sheet (only visible on narrow screens).
  const [navOpen, setNavOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  // The Chronicle folded on a wide screen (settings, chronicleFolded): what has come since worth a
  // look (a warning, danger, a realm) is counted on its strip.
  const [foldedAt, setFoldedAt] = useState(() => game.state.log.reduce((m, e) => Math.max(m, e.id), 0));
  const foldChronicle = (fold: boolean) => {
    setFoldedAt(game.state.log.reduce((m, e) => Math.max(m, e.id), 0));
    updateSettings({ chronicleFolded: fold });
  };
  const unread = settings.chronicleFolded ? game.state.log.filter((e) => e.id > foldedAt && (e.kind === 'danger' || e.kind === 'warning' || e.kind === 'realm')).length : 0;

  // Escape closes the phone drawer and the chronicle sheet, the same way it closes a dialog.
  useEffect(() => {
    if (!navOpen && !logOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setNavOpen(false);
      setLogOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navOpen, logOpen]);

  if (game.state.legacy.ending) return <RebirthScreen />;
  if (!game.state.created) return <CharacterCreation />;

  const s = game.state;
  const { logFilter, chronicleCrafts } = settings;
  const stats = playerStats(s, game.mods());
  const action = s.action;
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
   */
  // Worked out with the Cultivator Overview's, so the sidebar and that page always agree (ui/attention.ts).
  const { wants } = attention(game, Date.now());
  const sect = currentSect(s);

  // Countdowns, which are the only badges that still carry text.
  const worldBadge = isTravelling(s)
    ? `${travelDaysLeft(s)}d`
    : s.secretRealms.run
      ? 'in'
      : wants.world
        ? DOT
        : undefined;
  const secludedDays = inSeclusion(s) ? `${seclusionProgress(s).left}d` : undefined;

  const isPage = (p: Page) => JSON.stringify(p) === JSON.stringify(page);
  /**
   * A sidebar entry, or nothing at all when that part of the game has not opened yet.
   *
   * See `src/data/unlocks.ts`. Returning null rather than a disabled row is deliberate: a list of
   * thirty greyed-out names is the same wall of information with an apology attached.
   */
  // What each page in the sidebar says of itself, for a folded group's heading (renderGroups).
  const navFlags: Record<string, { here: boolean; calls: boolean }> = {};
  const nav = (p: Page, icon: ReactNode, label: string, extra?: ReactNode, active?: boolean, dot?: boolean) => {
    if (!isUnlocked(s, pageKey(p))) return null;
    navFlags[pageKey(p)] = { here: isPage(p), calls: !!active || extra === DOT || !!dot };
    return (
      <button
        key={pageKey(p)}
        className={`nav-item ${isPage(p) ? 'active' : ''}`}
        aria-current={isPage(p) ? 'page' : undefined}
        onClick={() => {
          setPage(p);
          setNavOpen(false);
        }}
      >
        <span className="icon">{icon}</span>
        <span>{label}</span>
        {active && <span className="pulse" />}
        {extra === DOT ? (
          <span className="nav-dot" aria-label="needs your attention" />
        ) : (
          extra !== undefined && <span className="lvl">{extra}</span>
        )}
        {/* A profession keeps its level and can still say something waits there (an egg and a free incubator). */}
        {dot && <span className="nav-dot" aria-label="needs your attention" />}
      </button>
    );
  };
  /** A group: its title and its pages, dropped entirely when nothing beneath it has opened yet. */
  const group = (title: string, items: ReactNode[]) => ({ title, items: items.filter(Boolean) as ReactElement[] });
  /**
   * The groups as you arranged them (roadmap stage 40, Haru: rearranged "like with discord servers",
   * folded "like channels in a server"): in your order, each folding on its heading. A folded group
   * still shows the page you are on, and a dot when something in it is waiting for you.
   */
  const renderGroups = (all: { title: string; items: ReactElement[] }[]) => {
    const shown = navGroupOrder(all.filter((g) => g.items.length > 0), settings.navOrder);
    return shown.map((g, i) => {
      const folded = settings.navFolded.includes(g.title);
      const keys = g.items.map((el) => String(el.key));
      const calls = keys.some((k) => navFlags[k]?.calls);
      const here = keys.find((k) => navFlags[k]?.here);
      const move = (by: number) => updateSettings({ navOrder: moveGroup(shown.map((x) => x.title), i, by) });
      return (
        <Fragment key={g.title}>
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
              onClick={() => updateSettings({ navFolded: folded ? settings.navFolded.filter((t) => t !== g.title) : [...settings.navFolded, g.title] })}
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
                <button type="button" className="small" aria-label={`Move ${g.title} down`} disabled={i === shown.length - 1} onClick={() => move(1)}>
                  ↓
                </button>
              </span>
            )}
          </div>
          {folded ? g.items.filter((el) => String(el.key) === here) : g.items}
        </Fragment>
      );
    });
  };

  const currentLabel = activityLabel(s);

  return (
    <GoContext.Provider value={go}>
    <div className={`app ${navOpen ? 'nav-open' : ''} ${logOpen ? 'log-open' : ''} ${settings.chronicleFolded ? 'log-folded' : ''}`}>
      {/* The night on the mountain, faded into the back of every page (art/scenes/cultivation.png).
          Decorative: behind everything, and faded out at the top where page titles sit. */}
      {sceneArt('cultivation') && <img className="app-backdrop" src={sceneArt('cultivation')} alt="" aria-hidden="true" />}
      <a className="skip-link" href="#main">
        Skip to content
      </a>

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

        {/* Grouped by what the player is actually doing, not by when the feature was built.
            Cultivation is the daily loop; Fortune is what comes to you; the World is other people;
            Domain is what you own. */}
        {/* Where you stand, above everything else once it opens (roadmap stage 37). */}
        {nav({ id: 'overview' }, <PageGlyph name="almanac" />, 'Overview')}

        {renderGroups([
          group('Cultivation', [
          nav({ id: 'cultivation' }, <PageGlyph name="cultivation" />, 'Cultivation', undefined, action?.type === 'meditate'),
          nav({ id: 'meridians' }, <PageGlyph name="meridians" />, 'Meridians'),
          nav({ id: 'dao' }, <PageGlyph name="dao" />, 'Dao', highestDaoLevel(s), action?.type === 'contemplate' || action?.type === 'comprehendUnique'),
          nav({ id: 'galaxy' }, <PageGlyph name="galaxy" />, 'The Three Thousand', undefined, action?.type === 'tendWorld'),
          nav({ id: 'physique' }, <PageGlyph name="physique" />, 'Physique', undefined, action?.type === 'temper'),
          nav({ id: 'gu' }, <PageGlyph name="gu" />, 'Gu Cultivation', wants.gu ? DOT : undefined),
          nav({ id: 'seclusion' }, <PageGlyph name="seclusion" />, 'Seclusion', secludedDays, inSeclusion(s)),
          nav({ id: 'soul' }, <PageGlyph name="soul" />, 'Soul', s.soul.rank || undefined, action?.type === 'nurtureSoul'),
          nav({ id: 'character' }, <PageGlyph name="character" />, 'Character', wants.character ? DOT : undefined),
          ]),

          group('Your Domain', [
          nav({ id: 'abode' }, <PageGlyph name="abode" />, 'Cave Abode'),
          nav({ id: 'bank' }, <PageGlyph name="storage" />, 'Storage Ring'),
          ]),

          group('Combat', [
          nav({ id: 'combat' }, <PathGlyph id={s.player.activePath} />, 'Combat', pathLevel(s, s.player.activePath), action?.type === 'combat' || action?.type === 'dungeon' || action?.type === 'invasion'),
          nav({ id: 'techniques' }, <PageGlyph name="techniques" />, 'Techniques'),
          ]),

          group('Fortune', [
          nav({ id: 'opportunities' }, <PageGlyph name="opportunities" />, 'Opportunities', wants.opportunities ? DOT : undefined),
          nav({ id: 'treasures' }, <PageGlyph name="treasure" />, 'Treasures', wants.treasures ? DOT : undefined),
          ]),

          // The world at large first, then the particular institutions standing in it.
          group('The World', [
          nav({ id: 'world' }, <PageGlyph name="map" />, 'The World', worldBadge),
          nav({ id: 'sect' }, <PageGlyph name="sect" />, sect ? 'Sect' : 'Sects', wants.sect ? DOT : undefined),
          nav({ id: 'ownSect' }, <PageGlyph name="ownSect" />, 'My Sect', wants.ownSect ? DOT : undefined),
          nav({ id: 'martial' }, <PageGlyph name="martial" />, 'Martial Stage', wants.martial ? DOT : undefined),
          nav({ id: 'daoists' }, <PageGlyph name="daoists" />, 'Fellow Daoists'),
          nav({ id: 'companions' }, <PageGlyph name="companions" />, 'Dao Companion', undefined, isDualCultivating(s)),
          nav({ id: 'lineage' }, <PageGlyph name="lineage" />, 'Master & Disciples', wants.lineage ? DOT : undefined),
          nav({ id: 'clan' }, <PageGlyph name="clan" />, 'Clan'),
          nav({ id: 'universe' }, <PageGlyph name="universe" />, 'Universe'),
          ]),

          group('Professions', SKILL_ORDER.map((id) =>
          nav(
            { id: 'skill', skill: id },
            <SkillGlyph id={id} />,
            SKILLS[id].name,
            skillLevel(s, id),
            action?.type === 'skill' && SKILL_ACTIONS[action.actionId].skill === id,
            id === 'beastTaming' && wants.eggs,
          ),
          )),

          group('Legacy', [
          nav({ id: 'legacy' }, <PageGlyph name="legacy" />, 'Legacy', s.legacy.imprints > 0 ? DOT : undefined),
          nav({ id: 'achievements' }, <PageGlyph name="achievements" />, 'Achievements'),
          nav({ id: 'codex' }, <PageGlyph name="codex" />, 'Codex'),
          ]),

          group('Account', [
          nav({ id: 'settings' }, <PageGlyph name="settings" />, 'Settings', page.id !== 'settings' && updateUnread() ? DOT : undefined),
          nav({ id: 'guide' }, <PageGlyph name="almanac" />, 'Guide'),
          nav({ id: 'legal' }, <PageGlyph name="settings" />, 'Policies'),
          ]),
        ])}
        <div className="nav-arrange-row">
          <button type="button" className="small" aria-pressed={arranging} onClick={() => setArranging(!arranging)}>
            {arranging ? 'Done arranging' : 'Arrange the groups'}
          </button>
          {arranging && settings.navOrder.length > 0 && (
            <button type="button" className="small" onClick={() => updateSettings({ navOrder: [] })}>
              Back to the usual order
            </button>
          )}
        </div>
        </div>
      </nav>

      <div className="nav-scrim" onClick={() => setNavOpen(false)} />

      <header className="topbar">
        <button className="menu-toggle" aria-label="Open menu" onClick={() => setNavOpen((o) => !o)}>
          ☰
        </button>
        <div className="who">
          <div className="name">{s.player.name}</div>
          <div className="muted text-xs">
            {realmStageName(s.player.realm, s.player.stage)}
          </div>
        </div>
        <NextGoal onGo={go} />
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
        <StoryWaiting />
        <button className="small quick-search-button" aria-label="Quick search (Ctrl+K)" title="Quick search (Ctrl+K)" onClick={() => setSearching(true)}>
          🔍
        </button>
        <div className="current">
          <QueueButton />
          <span>{currentLabel}</span>
          {action && (
            <button className="small danger" onClick={() => game.stopAction()}>
              Stop
            </button>
          )}
          {accountSlot}
        </div>
      </header>

      {/* tabIndex 0, not -1: this region scrolls, so a keyboard user must be able to reach it and
          scroll it with the arrow keys. A page whose content is all locked has no other focusable
          child, and then -1 leaves the region unreachable entirely. */}
      <main className="main" id="main" tabIndex={0} ref={mainRef}>
        {/* The day's fortune sticks, on the first visit of each day (ui/DailyFortune.tsx): on the two
            pages a day begins on, not above every page down to Settings and the Policies. */}
        {(page.id === 'overview' || page.id === 'cultivation') && <DailyFortune />}
        {/* Only on ascendant-dao.pages.dev: the game's own address is ascendantdao.com now. */}
        <MovedNotice />
        {/* The way back to a plan after going for what it was missing (roadmap stage 52). */}
        <ReturnBar />
        {/* Shortcuts already in the game, offered once where they would save clicks (roadmap stage 52). */}
        <ShortcutHints />
        {/* The save could not be written to this device: said until it can (ui/SaveWarning.tsx). */}
        <SaveWarning onExport={() => setPage({ id: 'settings' })} />
        {/* Raiders on the road to your sect (Roadmap stage 3): go down to the gate and meet them. */}
        <RaidWarning onMeet={() => setPage({ id: 'ownSect', meet: true })} />
        {/* One paragraph, the first time you stand here, saying what this page is for. */}
        <PageIntro pageKey={pageKey(page)} />
        {/* Keyed on the page, so arriving somewhere replays the entrance below. See .page-enter. */}
        <OpenGuideContext value={openGuide}>
        <PageKeyContext value={pageKey(page)}>
        <div key={pageKey(page)} className="page-enter">
        {/* A tribulation faced in person is met out in the walk: the World page opens under the storm. */}
        {page.id === 'cultivation' && <CultivationPage onStorm={() => setPage({ id: 'world' })} />}
        {page.id === 'dao' && <DaoPage />}
        {page.id === 'meridians' && <MeridiansPage />}
        {page.id === 'physique' && <PhysiquePage />}
        {page.id === 'opportunities' && <OpportunitiesPage />}
        {page.id === 'sect' && <SectPage />}
        {page.id === 'martial' && <MartialStagePage />}
        {page.id === 'daoists' && <DaoistsPage />}
        {page.id === 'companions' && <CompanionsPage />}
        {page.id === 'world' && <WorldPage key={page.region ?? ''} region={page.region} onGo={(to, at) => setPage(to === 'combat' ? { id: 'combat', region: at } : { id: to })} />}
        {page.id === 'abode' && <AbodePage />}
        {page.id === 'treasures' && <TreasuresPage />}
        {page.id === 'seclusion' && <SeclusionPage />}
        {page.id === 'soul' && <SoulPage />}
        {page.id === 'lineage' && <LineagePage />}
        {page.id === 'clan' && <ClanPage />}
        {page.id === 'galaxy' && (
          <Suspense fallback={null}>
            <GalaxyPage />
          </Suspense>
        )}
        {page.id === 'universe' && (
          <Suspense fallback={null}>
            <UniversePage />
          </Suspense>
        )}
        {page.id === 'gu' && <GuPage />}
        {page.id === 'ownSect' && <OwnSectPage meet={!!page.meet} onMet={() => setPage({ id: 'ownSect' })} />}
        {page.id === 'legacy' && <LegacyPage />}
        {page.id === 'achievements' && <AchievementsPage />}
        {page.id === 'codex' && <CodexPage />}
        {page.id === 'skill' && <SkillPage skill={page.skill} />}
        {page.id === 'combat' && <CombatPage key={page.region ?? ''} region={page.region} />}
        {page.id === 'techniques' && <TechniquesPage />}
        {page.id === 'bank' && <BankPage />}
        {page.id === 'character' && <CharacterPage />}
        {page.id === 'overview' && <OverviewPage />}
        {page.id === 'guide' && <GuidePage open={page.open} asked={page.asked} />}
        {page.id === 'legal' && <LegalPage />}
        {page.id === 'settings' && <SettingsPage />}
        </div>
        </PageKeyContext>
        </OpenGuideContext>
      </main>

      {/* Focusable, because it scrolls: once the chronicle is longer than the screen, a keyboard
          has to be able to reach it to scroll it, and on a desktop its one button (Close) is
          hidden. */}
      <aside className="log-panel" aria-label="Chronicle" role="log" aria-live="off" tabIndex={0}>
        {/* A hanging scroll: a roller across the top, then parchment written in dark ink. */}
        <div className="log-head">
          <h2>Chronicle</h2>
          <span className="han" aria-hidden="true">
            {CHRONICLE_HAN}
          </span>
          <button className="small log-close" aria-label="Close chronicle" onClick={() => setLogOpen(false)}>
            ✕
          </button>
          {/* On a wide screen: fold it to a strip beside the page, for more room (a review, 2026-11-10). */}
          <button className="small log-fold" aria-label="Fold the chronicle away" title="Fold away" onClick={() => foldChronicle(true)}>
            ⇥
          </button>
        </div>
        {/* Folded: a strip with the seal, and a mark when something worth reading has come since. */}
        <button className="log-strip" aria-label={`Open the chronicle${unread ? `, ${unread} new` : ''}`} onClick={() => foldChronicle(false)}>
          <span className="han" aria-hidden="true">
            {CHRONICLE_HAN}
          </span>
          {unread > 0 && <span className="log-strip-count">{unread > 9 ? '9+' : unread}</span>}
        </button>
        <ChronicleFilter />
        {gatherRoutine(
          [...s.log]
            .reverse()
            .filter((e) => logShown(logFilter, e.kind, chronicleCrafts))
            .slice(0, 80),
        ).map((row) =>
          'one' in row ? (
            <div key={row.one.id} className={`log-entry ${row.one.kind}`}>
              {row.one.text}
            </div>
          ) : (
            // Routine results within a minute, one line (roadmap stage 52); every line is inside.
            <details key={row.many[0].id} className="log-entry success log-gathered">
              <summary>
                {row.many.length} routine results · {row.many[0].text.replace(/^Queue: /, '')}
              </summary>
              {row.many.map((e) => (
                <div key={e.id} className={`log-entry ${e.kind}`}>
                  {e.text}
                </div>
              ))}
            </details>
          ),
        )}
      </aside>

      {searching && (
        <Suspense fallback={null}>
          <QuickSearch
            onGo={(key, focus) => {
              go(key, focus);
              setNavOpen(false);
            }}
            onClose={() => setSearching(false)}
          />
        </Suspense>
      )}

      <button className="log-toggle" aria-label="Chronicle" onClick={() => setLogOpen((o) => !o)}>
        <span className="han" aria-hidden="true">
          {CHRONICLE_HAN}
        </span>
      </button>

      {/* The story comes first, before the tour and before any report (the owner, 2026-10-27): a
          breakthrough's chapter is told, then its tribulation's report, then what the realm opens. */}
      {currentBeat(s) && !s.story.aside ? (
        <StoryWindow />
      ) : !s.tutorial.opened ? (
        <OpeningSequence />
      ) : game.tribulationReport ? (
        <TribulationScene />
      ) : s.heartDemon.lastReport && !s.heartDemon.seen ? (
        <HeartDemonModal />
      ) : s.seclusion.pendingReport ? (
        <SeclusionModal />
      ) : game.offlineSummary ? (
        <OfflineModal />
      ) : null}
      {/* Last in the chain: a reveal can wait behind a tribulation report, but a tribulation
          report cannot wait behind a reveal. Nor behind the story. */}
      {!game.tribulationReport && !game.offlineSummary && !s.seclusion.pendingReport && (!currentBeat(s) || s.story.aside) && <RevealModal onGo={(key) => setPage(key.startsWith('skill:') ? { id: 'skill', skill: key.slice(6) as SkillId } : ({ id: key } as Page))} />}
      <GameFeedback />
      <FxLayer />
    </div>
    </GoContext.Provider>
  );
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

/** A term served to its end deserves to be told, not just noticed. */
function SeclusionModal() {
  const game = useGame();
  const report = game.state.seclusion.pendingReport!;
  // Repeat is on and the door has already closed again: say so, and keep reading the report apart
  // from stopping the next term (review F34).
  const again = inSeclusion(game.state) ? currentTerm(game.state) : null;
  return (
    <Modal title={report.karmaBefore !== undefined ? 'You turn from the wall' : again ? 'A term ends' : 'The door opens'} onClose={() => game.dismissSeclusionReport()}>
      <div className="muted">{report.text}</div>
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
              {report.karmaBefore > 0 ? '+' : ''}
              {Math.round(report.karmaBefore)} → {report.karmaAfter! > 0 ? '+' : ''}
              {Math.round(report.karmaAfter!)}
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
      {report.insightOffered !== undefined && (
        <div className="warning-text text-sm">
          The term offered {report.insightOffered.toLocaleString()} insight, but {report.insight > 0 ? 'only this much' : 'none of it'} could be taken in:
          your Daos that can learn are full at their bottlenecks. Break through, or reach a realm that opens them, before the next term.
        </div>
      )}
      {report.missed.length > 0 && (
        <>
          <div className="section-title">While you were sealed in</div>
          {report.missed.map((m, i) => (
            <div key={`${m}-${i}`} className="muted text-sm">
              {m}
            </div>
          ))}
        </>
      )}
      {again ? (
        <>
          <div className="muted text-sm">Repeat is on, so you are sealed in again: {again.name}.</div>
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
      ) : (
        <button className="primary" onClick={() => game.dismissSeclusionReport()}>
          Step outside
        </button>
      )}
    </Modal>
  );
}

function OfflineModal() {
  const game = useGame();
  const o = game.offlineSummary!;
  const items = Object.entries(o.items).sort((a, b) => b[1] - a[1]);
  // These spans are values in label/value pairs, not a rendered list: the key lives on the
  // <Fragment> below. oxlint cannot see that, so the rule is silenced for this block only.
  /* oxlint-disable react/jsx-key */
  const rows: [string, ReactNode][] = [['Qi cultivated', <span className="jade">{fmt(o.cultivation)}</span>]];
  if (o.cycles > 0) rows.push(['Qi cycles completed', fmtInt(o.cycles)]);
  if (o.stagesGained > 0) rows.push(['Levels gained', <span className="gold">+{o.stagesGained}</span>]);
  if (o.insight > 0) rows.push(['Dao insight', `+${fmt(o.insight)}`]);
  if (o.spiritStones !== 0) rows.push(['Spirit stones', <span className="gold">+{fmt(o.spiritStones)}</span>]);
  if (o.kills > 0) rows.push(['Enemies slain', fmtInt(o.kills)]);
  for (const [k, v] of Object.entries(o.skillXp)) rows.push([`${SKILLS[k as SkillId].name} XP`, `+${fmt(v!)}`]);
  for (const [k, v] of Object.entries(o.pathXp)) rows.push([`${PATHS[k as keyof typeof PATHS].name} XP`, `+${fmt(v!)}`]);
  if (o.deviations > 0) rows.push(['Qi deviations', <span className="danger-text">{o.deviations}</span>]);
  if (o.opportunities > 0) rows.push(['Opportunities found', <span className="gold">{o.opportunities} 🍀</span>]);
  /* oxlint-enable react/jsx-key */

  return (
    <Modal title="While you were away…" onClose={() => game.dismissOfflineSummary()}>
      {/* The absence as a passage first (engine/systems/away.ts), and the numbers folded beneath it
          for anyone who wants them. At the simplest level of detail, the passage is all there is. */}
      <div className="away-story">
        {o.story.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
      {/* When the work changed while you were gone, and why (engine/systems/away.ts, WorkStretch). */}
      {o.work.length > 0 && (
        <div className="col stack-1 away-work">
          <span className="muted text-sm">What you did</span>
          {/* Work, filling in and waiting told apart (roadmap stage 52): only waiting is time lost. */}
          {o.workTotals && (o.workTotals.fillin > 0 || o.workTotals.waiting > 0 || o.workTotals.stopped > 0) && (
            <span className="text-sm away-totals">
              {[
                o.workTotals.work > 0 ? `${duration(o.workTotals.work)} of work` : null,
                o.workTotals.fillin > 0 ? `${duration(o.workTotals.fillin)} filling in, as nothing was scheduled` : null,
                o.workTotals.waiting > 0 ? `${duration(o.workTotals.waiting)} with the queue waiting` : null,
                o.workTotals.stopped > 0 ? `${duration(o.workTotals.stopped)} doing nothing` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          )}
          {o.work.map((w, i) => (
            <span key={i} className="text-sm">
              {w.label}
              {w.kind === 'fillin' && <span className="faint"> (filling in)</span>}
              {w.kind === 'waiting' && <span className="warning-text"> (the queue waiting{w.waitingFor ? `: ${w.waitingFor.replace(/\.$/, '')}` : ''})</span>}
              <span className="faint"> · {duration(w.sec)}</span>
              {w.why && <span className="faint text-xs"> · {w.why}</span>}
            </span>
          ))}
          {o.work.some((w) => w.kind === 'waiting') && game.state.activityQueue.some((j) => j.waiting) && (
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
      )}
      <details className="detail-2 away-numbers">
        <summary className="muted text-sm">The numbers</summary>
      <div className="faint text-xs">
        You were away for {duration(o.seconds)}
        {o.simulatedSeconds < o.seconds && ` (${duration(o.simulatedSeconds)} counted)`}.
      </div>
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
      <button className="primary" onClick={() => game.dismissOfflineSummary()}>
        Continue cultivating
      </button>
    </Modal>
  );
}

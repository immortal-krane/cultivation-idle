import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GUIDE_PAGE_OF, guideAnchor } from '../../wiki/guideIndex';
import { GuideGo, InGame } from '../../wiki/inGame';
import { isUnlocked } from '../../engine/systems/tutorial';
import { useGame } from '../useGame';
import { useGo } from '../go';
import { useKeptScroll } from '../useKeptScroll';
import { WIKI_PAGES } from '../../wiki/wikiPages';
import '../../wiki/content.css';
import { PageGlyph } from '../art/Art';
import { PageHeader } from '../components';

/**
 * The Guide: the wiki (src/wiki/), read inside the game. The same pages as ascendantdao.com/wiki/,
 * one tab each, so a player can look something up without leaving, offline, or on itch where the
 * website is a world away. The wiki's own home page is only a list of these, so it is left out.
 *
 * Most of it follows the sidebar (src/wiki/byPage.tsx), a tab for each group and a section for each
 * page; `open`, a page's key, opens the tab holding that page's section and brings it into view (a
 * page's Guide button).
 */
const GUIDE_PAGES = WIKI_PAGES.filter((p) => p.path !== 'wiki');
/** The tab you last read, kept while the game is open, so going to a page from a step and back lands on that step. */
let lastPath: string | null = null;

export function GuidePage({ open, asked }: { open?: string; asked?: number }) {
  const [path, setPathState] = useState(() => (open && GUIDE_PAGE_OF[open]) || lastPath || GUIDE_PAGES[0].path);
  const setPath = (p: string) => {
    lastPath = p;
    setPathState(p);
  };
  const game = useGame();
  const go = useGo();
  const link = { go: (key: string) => go(key), open: (key: string) => isUnlocked(game.state, key) };
  // Where you had read to in this tab, unless a page's Guide button asked for a section.
  useKeptScroll(open ? `guide:${path}:asked` : `guide:${path}`);
  const page = GUIDE_PAGES.find((p) => p.path === path) ?? GUIDE_PAGES[0];
  const Body = page.body;
  // A request (a page's Guide button) waits here until its tab is showing. The review found a
  // second request on an open Guide scrolled within the old tab and never switched: the tab is
  // chosen first, and `asked` makes the same request again count as a new one.
  const pending = useRef<string | null>(open ?? null);
  // A new request switches the tab in the same render, not in an effect after it (React's way of
  // following a prop: https://react.dev/learn/you-might-not-need-an-effect).
  const [request, setRequest] = useState({ open, asked });
  if (request.open !== open || request.asked !== asked) {
    setRequest({ open, asked });
    const want = open ? GUIDE_PAGE_OF[open] : undefined;
    if (want) setPath(want);
  }
  useLayoutEffect(() => {
    if (open) pending.current = open;
  }, [open, asked]);
  useEffect(() => {
    const key = pending.current;
    if (!key || (GUIDE_PAGE_OF[key] && GUIDE_PAGE_OF[key] !== path)) return;
    pending.current = null;
    const el = document.getElementById(guideAnchor(key));
    el?.scrollIntoView({ block: 'start' });
    // The heading takes focus, so a screen reader starts reading where the button promised.
    if (el) {
      el.tabIndex = -1;
      el.focus({ preventScroll: true });
    }
  }, [path, open, asked]);
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="almanac" size={32} />}
        title="Guide"
        subtitle="How the game works, page by page, and the world and the people in it. Every list here is read from the game itself."
      />
      {/* The opening walk, again, on the page it starts from (the Foundations audit, 8 Dec 2026). */}
      <p className="row wrap text-sm" style={{ gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          className="small"
          onClick={() => {
            go('cultivation');
            game.replayOpening();
          }}
        >
          Show me around
        </button>
        <span className="faint">The opening walk through meditation, your next goal and the sidebar.</span>
      </p>
      <div className="tabs" role="tablist" aria-label="Guide sections">
        {GUIDE_PAGES.map((p) => (
          <button key={p.path} role="tab" aria-selected={p.path === path} className={p.path === path ? 'active' : ''} onClick={() => setPath(p.path)}>
            {p.title}
          </button>
        ))}
      </div>
      <section className="panel wiki-body guide-body" role="tabpanel" aria-label={page.title}>
        <InGame.Provider value={true}>
          <GuideGo.Provider value={link}>
            <Body />
          </GuideGo.Provider>
        </InGame.Provider>
      </section>
    </div>
  );
}

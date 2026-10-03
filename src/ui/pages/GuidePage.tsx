import { useState } from 'react';
import { InGame } from '../../wiki/inGame';
import { WIKI_PAGES } from '../../wiki/wikiPages';
import '../../wiki/content.css';
import { PageGlyph } from '../art/Art';
import { PageHeader } from '../components';

/**
 * The Guide: the wiki (src/wiki/), read inside the game. The same pages as ascendantdao.com/wiki/,
 * one tab each, so a player can look something up without leaving, offline, or on itch where the
 * website is a world away. The wiki's own home page is only a list of these, so it is left out.
 */
const GUIDE_PAGES = WIKI_PAGES.filter((p) => p.path !== 'wiki');

export function GuidePage() {
  const [path, setPath] = useState(GUIDE_PAGES[0].path);
  const page = GUIDE_PAGES.find((p) => p.path === path) ?? GUIDE_PAGES[0];
  const Body = page.body;
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="almanac" size={32} />}
        title="Guide"
        subtitle="How the game works, the world, and the people in it. Every list here is read from the game itself."
      />
      <div className="tabs" role="tablist" aria-label="Guide sections">
        {GUIDE_PAGES.map((p) => (
          <button key={p.path} role="tab" aria-selected={p.path === path} className={p.path === path ? 'active' : ''} onClick={() => setPath(p.path)}>
            {p.title}
          </button>
        ))}
      </div>
      <section className="panel wiki-body guide-body" role="tabpanel" aria-label={page.title}>
        <InGame.Provider value={true}>
          <Body />
        </InGame.Provider>
      </section>
    </div>
  );
}

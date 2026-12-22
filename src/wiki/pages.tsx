import { useContext, type ReactNode } from 'react';
import { GuideGo, InGame } from './inGame';
import { Scroll } from './parts';
import type { WikiPage } from './wikiPages';
import { PATHS } from '../data/combat';
import { PACES } from '../data/cycles';
import { MANUALS, STARTER_MANUALS } from '../data/manuals';
import { REALMS, realmTitle } from '../data/realms';
import { ELEMENT_INFO, FIVE_LAMPS_LEVEL, PURITY_FLOOR, ROOT_COUNT, ROOT_GRADES, rootOddsText, rootPace } from '../data/roots';
import type { RootGrade } from '../data/types';
import { MARTIAL_PATHS } from '../data/types';
import { UNLOCKS } from '../data/unlocks';
import { MAX_OFFLINE_SEC } from '../engine/game';
import { ROOT_REROLLS } from '../engine/systems/character';

/**
 * The wiki on ascendantdao.com (docs/SPEC.md, "The wiki"): plain pages for reading, outside the
 * game. Every list on them is read from the game's own data, so a renamed manual or a page that
 * opens at a different realm changes here too; `npm run wiki` writes them out as static HTML
 * (scripts/wiki.test.ts), and a test fails if the committed pages have fallen behind the data.
 */


const PLAY = '/';
const HOME = '/wiki/';

/** The nine realms of the mortal world, before the crossing into the immortal ones. */
const MORTAL_REALMS = REALMS.filter((r) => r.index <= 8);

function Layout({ page, all, children }: { page: WikiPage; all: WikiPage[]; children: ReactNode }) {
  return (
    <>
      <a className="wiki-skip" href="#content">
        Skip to the guide
      </a>
      <header className="wiki-header">
        <a className="wiki-brand" href={HOME}>
          <img src="/wordmark.svg" alt="Ascendant Dao" width="180" height="40" />
          <span>Wiki</span>
        </a>
        <a className="wiki-play" href={PLAY}>
          Play the game
        </a>
      </header>
      <nav aria-label="Wiki" className="wiki-nav">
        <ul>
          {all.map((p) => (
            <li key={p.path}>
              <a href={`/${p.path}/`} aria-current={p.path === page.path ? 'page' : undefined}>
                {p.path === 'wiki' ? 'Home' : p.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main id="content" className="wiki-main wiki-body">
        {page.path !== 'wiki' && (
          <nav aria-label="Breadcrumb" className="wiki-crumbs">
            <a href={HOME}>Wiki</a> <span aria-hidden="true">›</span> <span aria-current="page">{page.title}</span>
          </nav>
        )}
        <h1>{page.title}</h1>
        {children}
      </main>
      <footer className="wiki-footer">
        <p>
          Ascendant Dao is a free xianxia cultivation game you play in your browser. <a href={PLAY}>Start cultivating</a>.
        </p>
      </footer>
    </>
  );
}

/** Cultivation pace at the middle of a grade's purity roll: its number of roots, moved by purity (systems/character.ts, rootMultiplier). */
const middlePace = (grade: RootGrade) => rootPace(ROOT_COUNT[grade]) * (0.5 + Math.round((PURITY_FLOOR[grade] + 100) / 2) / 100);

/** A press that opens a game page from the Guide, once that page is open to you; nothing on the website. */
function OpenPage({ page, name, own }: { page: string; name: string; own?: boolean }) {
  const link = useContext(GuideGo);
  if (!link || !link.open(page)) return null;
  const press = (
    <button type="button" className="small" style={{ marginLeft: own ? 0 : 'var(--space-2)' }} onClick={() => link.go(page)}>
      Open {name}
    </button>
  );
  return own ? <p>{press}</p> : press;
}

export function GettingStarted() {
  const inGame = useContext(InGame);
  const roots = Object.keys(ROOT_GRADES) as RootGrade[];
  const pages = UNLOCKS.filter((u) => !['legal', 'settings', 'guide'].includes(u.key) && !u.key.startsWith('skill:'));
  const professions = UNLOCKS.filter((u) => u.key.startsWith('skill:'));
  return (
    <>
      <p className="wiki-lede">
        Ascendant Dao is an idle game about cultivating immortality. You sit, draw qi into yourself, and climb from a
        mortal tempering their body to the edge of heaven. This page covers your first hour: making a cultivator, your first
        breakthroughs, and what opens up as you go.
      </p>
      <p>
        You do not have to watch. Cultivation carries on while the game is closed, for up to {MAX_OFFLINE_SEC / 3600} hours
        at a time, so the best first habit is to start meditating and come back later.
      </p>

      <h2 id="your-cultivator">1. Making your cultivator</h2>
      <h3>Your spirit root</h3>
      <p>
        Your spirit root decides how fast you cultivate and which elements come easily to you. It is rolled for you, and you
        can test it again {ROOT_REROLLS} times before you accept one. The fewer elements a root has, the faster it
        cultivates and the purer it tends to be. Its grade also carries a talent, which counts at the Heavenly Gates and in
        how fast your children grow, not in your own cultivation.
      </p>
      <Scroll label="The spirit roots">
      <table>
        <caption>The spirit roots, rarest first</caption>
        <thead>
          <tr>
            <th scope="col">Root</th>
            <th scope="col">Chance</th>
            <th scope="col">Elements</th>
            <th scope="col">Cultivation pace</th>
            <th scope="col">Grade talent</th>
            <th scope="col">What it is</th>
          </tr>
        </thead>
        <tbody>
          {roots.map((g) => (
            <tr key={g}>
              <th scope="row">{ROOT_GRADES[g].name}</th>
              <td>{rootOddsText(g)}</td>
              <td>{ROOT_COUNT[g]}</td>
              <td>×{middlePace(g).toFixed(2)}</td>
              <td>×{ROOT_GRADES[g].mult.toFixed(1)}</td>
              <td>{ROOT_GRADES[g].description}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </Scroll>
      <p>
        The pace shown is for a root in the middle of its purity roll. A root holding earth, water and wood is taught the{' '}
        {MANUALS.threeTalentScripture.name} at {REALMS[2].name}. A root holding all five elements that raises all five of
        their Daos to level {FIVE_LAMPS_LEVEL} is taught the {MANUALS.fiveElementsPrimordialSutra.name} at {REALMS[4].name}.
      </p>
      <p>
        Most cultivators are born with a Human or Mixed root, and that is fine: a common root climbs more slowly, not less
        far. You are also given a fortune (your luck), and, rarely, a special physique with gifts of its own.
      </p>

      <h3>Your cultivation manual</h3>
      <p>
        An old wanderer offers you one manual to start. Pick one whose element is in your spirit root. A matching manual
        flows far more easily, and the choice screen shows how well each one suits you.
      </p>
      <ul>
        {STARTER_MANUALS.map((id) => {
          const m = MANUALS[id];
          return (
            <li key={id}>
              <strong>{m.name}</strong> ({m.element ? ELEMENT_INFO[m.element].name : 'any element'}): {m.description}
            </li>
          );
        })}
      </ul>

      <h3>How you fight</h3>
      <p>
        Choose a martial path. It sets your starting weapon and the techniques you learn first. Learning a technique from
        another path opens that path too, so pick the one that sounds most like you.
      </p>
      <ul>
        {MARTIAL_PATHS.map((id) => {
          const p = PATHS[id];
          return (
            <li key={id}>
              <strong>{p.name}</strong>
              {p.english ? ` (${p.english})` : ''}: {p.description}
            </li>
          );
        })}
      </ul>

      <h2 id="first-minutes">2. Your first minutes</h2>
      <p>
        Everything starts on the Cultivation page. Press <strong>Meditate</strong>. Qi travels around a route through your
        body, and every lap adds to the level you are on.
      </p>
      <OpenPage page="cultivation" name="Cultivation" own />
      <ul>
        <li>
          <strong>Guide qi.</strong> While you meditate, a pulse runs along the route. Press Guide Qi (or the space bar) as it
          reaches a glowing acupoint for resonance, a bonus to that lap. It is optional; meditation works without it.
        </li>
        <li>
          <strong>Choose a pace.</strong>{' '}
          {Object.values(PACES)
            .map((p) => `${p.name}: ${p.description}`)
            .join(' ')}
        </li>
        <li>
          <strong>Fill, then stabilise.</strong> When a level fills, keep circulating to stabilise your base. A stable base
          carries you to the next level.
        </li>
        <li>
          <strong>Break through.</strong> At the last level of a realm you attempt a breakthrough. The game shows your chance
          first. Failure tears your meridians, scatters some of your qi and collapses your stabilised base, so build the
          chance up before you try once the stakes rise.
        </li>
      </ul>

      <h2 id="what-opens">3. What opens, and when</h2>
      <p>
        The game starts with one page and reveals the rest as you earn them, so it never hands you everything at once. Once a
        page opens it stays open, even after rebirth.
      </p>
      <Scroll label="Pages, and when they open">
      <table>
        <caption>Pages, in the order they usually open</caption>
        <thead>
          <tr>
            <th scope="col">Page</th>
            <th scope="col">Opens when you</th>
            <th scope="col">What it is for</th>
            <th scope="col">Do this first</th>
          </tr>
        </thead>
        <tbody>
          {pages.map((u) => (
            <tr key={u.key}>
              <th scope="row">{u.name}</th>
              <td>{u.requirement || 'Start'}</td>
              <td>{u.blurb}</td>
              <td>
                {u.first || '–'}
                <OpenPage page={u.key} name={u.name} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </Scroll>
      <p>Professions open the same way, each as soon as you could actually do something in it:</p>
      <Scroll label="Professions, and when they open">
      <table>
        <caption>Professions</caption>
        <thead>
          <tr>
            <th scope="col">Profession</th>
            <th scope="col">Opens when you</th>
            <th scope="col">What it is for</th>
          </tr>
        </thead>
        <tbody>
          {professions.map((u) => (
            <tr key={u.key}>
              <th scope="row">{u.name}</th>
              <td>{u.requirement || 'Start'}</td>
              <td>{u.blurb}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </Scroll>

      <h2 id="road-ahead">4. The road ahead</h2>
      <p>
        The mortal world has nine realms. Each is split into levels or stages, and each ends in a breakthrough. Beyond them
        lies the crossing into the immortal realms.
      </p>
      <ol className="wiki-realms">
        {MORTAL_REALMS.map((r) => (
          <li key={r.id}>
            <strong>{realmTitle(r.index)}</strong> ({r.stageNames.length} {r.stageNames[0].startsWith('Level') ? 'levels' : 'stages'}):{' '}
            {r.flavor}
          </li>
        ))}
      </ol>

      <h2 id="tips">5. Tips for the first hour</h2>
      <ul>
        <li>Keep meditating. It is the engine everything else runs on.</li>
        <li>Open acupoints on the Meridians page early. They get costlier, so the first ones are the best value you will ever get.</li>
        <li>Choose one Dao to contemplate and stay with it for a while. The one you choose grows fastest, and the others still learn from what you do.</li>
        <li>Read a sect’s alignment before you join. Leaving costs you.</li>
        <li>Your progress saves as you play, on this device. Sign in if you want it kept in the cloud as well.</li>
      </ul>
      {!inGame && (
        <p>
          <a className="wiki-cta" href={PLAY}>
            Start cultivating
          </a>
        </p>
      )}
    </>
  );
}

export function Home() {
  return (
    <>
      <p className="wiki-lede">
        A guide to Ascendant Dao, the xianxia cultivation idle game. Its lists are written from the game itself, so they
        match what you see when you play.
      </p>
      <ul className="wiki-index">
        <li>
          <a href="/wiki/getting-started/">Getting started</a>: making a cultivator, your first breakthroughs, and what
          opens as you climb.
        </li>
        <li>
          <a href="/wiki/questions/">Questions</a>: what players ask most, answered briefly.
        </li>
        <li>
          <a href="/wiki/stats/">What every stat means</a>: every number on your cultivator, in plain words.
        </li>
        <li>
          The game, page by page, in the order of its sidebar:{' '}
          <a href="/wiki/cultivation/">Cultivation</a>, <a href="/wiki/domain/">Your Domain</a>,{' '}
          <a href="/wiki/combat/">Combat</a>, <a href="/wiki/fortune/">Fortune</a>, <a href="/wiki/the-world/">The World</a>,{' '}
          <a href="/wiki/professions/">Professions</a> and <a href="/wiki/legacy/">Legacy</a>.
        </li>
        <li>
          <a href="/wiki/world/">Regions</a>: every region, its town and sect, and what you will find there.
        </li>
        <li>
          <a href="/wiki/cast/">The cast</a>: the rivals and wanderers, where to look for them, and what they treasure.
        </li>
      </ul>
    </>
  );
}

export function WikiBody({ page, all }: { page: WikiPage; all: WikiPage[] }) {
  const Body = page.body;
  return (
    <Layout page={page} all={all}>
      <Body />
    </Layout>
  );
}

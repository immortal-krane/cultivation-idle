import { techniqueEffects } from '../techniqueEffects';
import type { ReactNode } from 'react';
import { itemStatLines } from '../itemStats';
import { howToLearn, sourcesOf } from '../../data/techniqueSources';
import { MARK_NAMES, ORIGIN_BY_ID } from '../../data/story';
import { seenBeats } from '../../engine/systems/story';
import { StoryLines, StoryReplay } from '../StoryWindow';
import { useState } from 'react';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { BEAST_SPECIES } from '../../data/beasts';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_LIST } from '../../data/combat';
import { realmStageName } from '../../data/realms';
import { CATEGORY_NAMES } from '../recipeFind';
import { CODEX_ITEMS, codexCompletion, itemSources, itemUses, knownTechniques, type ItemSource, type ItemUse } from '../../engine/systems/codex';
import { goalHave } from '../../engine/systems/presets';
import { ITEMS } from '../../data/items';
import { isUnlocked } from '../../engine/systems/tutorial';
import { useGo } from '../go';
import { usePageTab } from '../usePageTab';
import { Bar, GradeTag, PageHeader } from '../components';
import { fmtInt, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';

type Tab = 'items' | 'monsters' | 'techniques' | 'beasts' | 'story';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'items', label: 'Items', icon: '🎒' },
  { id: 'monsters', label: 'Bestiary', icon: '🐺' },
  { id: 'techniques', label: 'Techniques', icon: '📜' },
  { id: 'beasts', label: 'Spirit Beasts', icon: '🐾' },
  { id: 'story', label: 'Story', icon: '📜' },
];
const TAB_IDS = TABS.map((t) => t.id);

export function CodexPage() {
  const game = useGame();
  const s = game.state;
  // The tab last open is remembered on this device, so coming back lands where you were.
  const [tab, setTab] = usePageTab('codex', TAB_IDS, 'items');
  const completion = codexCompletion(s);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="codex" size={32} />} title="Cultivation Codex" subtitle="Everything you have found, slain, learned and raised, across every life.">
        <span className="gold">{pct(completion.overall, 1)} complete</span>
      </PageHeader>

      <div className="tabs mb-4">
        {TABS.map((t) => {
          // The story is read, not collected, so it has no count toward completion.
          const part = t.id === 'story' ? null : completion[t.id];
          return (
            <button key={t.id} className={tab === t.id ? 'active' : ''} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
              {part && ` (${part.found}/${part.total})`}
            </button>
          );
        })}
      </div>

      {tab === 'items' && <ItemsTab />}
      {tab === 'monsters' && <MonstersTab />}
      {tab === 'techniques' && <TechniquesTab />}
      {tab === 'beasts' && <BeastsTab />}
      {tab === 'story' && <StoryTab />}
    </div>
  );
}

/**
 * One group in the codex, folded.
 *
 * The Items tab alone was 318 cards in twelve stacked panels, ten thousand pixels of scroll, and
 * the thing a player actually wants from a codex — how much of it they have found — was scattered
 * down the page as twelve little counters. Folded, those counters ARE the page, and the cards are
 * one click away when you want to look at something.
 */
function CodexSection({ title, found, total, children }: { title: ReactNode; found: number; total: number; children: ReactNode }) {
  const complete = found >= total;
  return (
    <details className="panel venue mb-3">
      <summary>
        <span className="venue-title">{title}</span>
        <span className={complete ? 'jade text-xs' : 'faint text-xs'}>
          {found} / {total} recorded{complete ? ' · complete' : ''}
        </span>
      </summary>
      <Bar value={found} max={total} />
      <div className="grid">{children}</div>
    </details>
  );
}

function Unknown({ hint }: { hint?: string }) {
  return (
    <div className="card locked">
      <strong>❔ ???</strong>
      {hint && <span className="faint text-xs">{hint}</span>}
    </div>
  );
}

/** How many search results show at once; the rest come a page at a time, so every match is reachable. */
export const CODEX_PAGE = 60;

let lastQuery = '';

function ItemsTab() {
  const game = useGame();
  const s = game.state;
  const [query, setQueryState] = useState(lastQuery);
  const [shown, setShown] = useState(CODEX_PAGE);
  const setQuery = (v: string) => {
    lastQuery = v;
    setQueryState(v);
    setShown(CODEX_PAGE);
  };
  const categories = [...new Set(CODEX_ITEMS.map((i) => i.category))];
  // A search looks through what you have recorded, by name: an unknown item has no name to find.
  const q = query.trim().toLowerCase();
  const matches = q ? CODEX_ITEMS.filter((i) => s.codex.items[i.id] && i.name.toLowerCase().includes(q)) : [];
  return (
    <>
      <input
        type="search"
        className="mb-3"
        placeholder="Find something you have recorded…"
        aria-label="Search the codex's items"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {q ? (
        <section className="panel col">
          <span className="faint text-xs">
            {matches.length === 0
              ? 'Nothing you have recorded goes by that name.'
              : matches.length > shown
                ? `${matches.length} found · showing ${shown}`
                : `${matches.length} found`}
          </span>
          <div className="grid">
            {matches.slice(0, shown).map((i) => (
              <ItemCard key={i.id} id={i.id} />
            ))}
          </div>
          {matches.length > shown && (
            <span className="row">
              <button onClick={() => setShown(shown + CODEX_PAGE)}>
                Show {Math.min(CODEX_PAGE, matches.length - shown)} more ({matches.length - shown} left)
              </button>
            </span>
          )}
        </section>
      ) : (
        categories.map((cat) => {
          const items = CODEX_ITEMS.filter((i) => i.category === cat);
          const found = items.filter((i) => s.codex.items[i.id]).length;
          return (
            <CodexSection key={cat} title={CATEGORY_NAMES[cat] ?? cat} found={found} total={items.length}>
              {items.map((i) => (s.codex.items[i.id] ? <ItemCard key={i.id} id={i.id} /> : <Unknown key={i.id} hint={unknownHint(i.id)} />))}
            </CodexSection>
          );
        })
      )}
    </>
  );
}

/** Where to look for an item not found yet: the kinds of place, never its name. */
function unknownHint(id: string): string {
  return [...new Set(itemSources(id).map((x) => x.hint))].slice(0, 2).join(' · ');
}

/** How many places a card names before folding the rest away. */
const SOURCES_SHOWN = 3;

/**
 * A recorded item, and where it comes from (the roadmap's complete codex): every place the game
 * hands it out, each with a way straight there when that page is open to you.
 */
function ItemCard({ id }: { id: string }) {
  const s = useGame().state;
  const i = ITEMS[id];
  const sources = itemSources(id);
  const uses = itemUses(id);
  return (
    <div className="card" data-focus={`item:${id}`}>
      <strong>
        {i.icon} {i.name}
      </strong>
      <span className="faint text-xs">{i.description}</span>
      {itemStatLines(id).map((line) => (
        <span key={line} className="jade text-xs">
          {line}
        </span>
      ))}
      <span className="faint text-xs">
        Obtained {fmtInt(s.codex.items[id] ?? 0)}× · you hold {fmtInt(goalHave(s, id))}
      </span>
      <LinkList title="Comes from" lines={sources} noun={['place', 'places']} />
      <LinkList title="Used in" lines={uses} noun={['use', 'uses']} />
    </div>
  );
}

/** A card's list of places (where it comes from, what uses it), the first few shown and the rest folded. */
function LinkList({ title, lines, noun }: { title: string; lines: (ItemSource | ItemUse)[]; noun: [string, string] }) {
  if (lines.length === 0) return null;
  const rest = lines.length - SOURCES_SHOWN;
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="faint text-xs">{title}</span>
      {lines.slice(0, SOURCES_SHOWN).map((src) => (
        <SourceLine key={src.text} src={src} />
      ))}
      {rest > 0 && (
        <details>
          <summary className="faint text-xs" style={{ cursor: 'pointer' }}>
            {rest} more {rest === 1 ? noun[0] : noun[1]}
          </summary>
          <div className="col" style={{ gap: 2 }}>
            {lines.slice(SOURCES_SHOWN).map((src) => (
              <SourceLine key={src.text} src={src} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function SourceLine({ src }: { src: ItemSource | ItemUse }) {
  const s = useGame().state;
  const go = useGo();
  const open = src.page && isUnlocked(s, src.page);
  const to = 'to' in src && src.to ? src.to : src.page!;
  return (
    <span className="spread text-xs" style={{ gap: 6 }}>
      <span className="muted">{src.text}</span>
      {open && (
        <button className="small" onClick={() => go(to, src.focus)}>
          Go
        </button>
      )}
    </span>
  );
}

function MonstersTab() {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  const canHunt = isUnlocked(s, 'combat');
  return (
    <>
      {REGIONS.map((region) => (
        <CodexSection
          key={region.id}
          title={region.name}
          found={region.monsters.filter((id) => (s.stats[`kill_${id}`] ?? 0) > 0).length}
          total={region.monsters.length}
        >
          {region.monsters.map((id) => {
              const m = MONSTERS[id];
              const kills = s.stats[`kill_${id}`] ?? 0;
              if (!kills) return <Unknown key={id} hint={realmStageName(m.realm, m.stage)} />;
              return (
                <div key={id} className="card">
                  <div className="spread">
                    <strong>
                      {m.icon} {m.name}
                    </strong>
                    {m.boss && <span className="tag gold">Boss</span>}
                  </div>
                  <span className="faint text-xs">{m.description}</span>
                  <span className="faint text-xs">
                    {realmStageName(m.realm, m.stage)} · slain {fmtInt(kills)}×
                  </span>
                  {/* What it drops: by name once you have had one, otherwise still a mystery. */}
                  {(m.loot ?? []).length > 0 && (
                    <span className="muted text-xs">
                      Drops {[...new Set(m.loot.map((l) => ITEMS[l.itemId]?.baseId ?? l.itemId))].map((id) => (s.codex.items[id] ? ITEMS[id].name : '???')).join(', ')}
                    </span>
                  )}
                  {canHunt && (
                    <span className="row">
                      {/* The exact hunting ground, with this beast's card found and lit (ui/focus.ts). */}
                      <button className="small" onClick={() => go(`combat:${region.id}`, `beast:${id}`)}>
                        Hunt it
                      </button>
                    </span>
                  )}
                </div>
            );
          })}
        </CodexSection>
      ))}
    </>
  );
}

function TechniquesTab() {
  const game = useGame();
  const known = knownTechniques(game.state);
  return (
    <>
      {Object.values(PATHS).map((path) => (
        <CodexSection
          key={path.id}
          title={
            <>
              <GameIcon src={pathArt(path.id)} fallback={path.icon} /> {path.name}
            </>
          }
          found={TECHNIQUE_LIST.filter((t) => t.path === path.id && known.has(t.id)).length}
          total={TECHNIQUE_LIST.filter((t) => t.path === path.id).length}
        >
          {TECHNIQUE_LIST.filter((t) => t.path === path.id).map((t) =>
              known.has(t.id) ? (
                <div key={t.id} className="card">
                  <div className="spread">
                    <strong>{t.name}</strong>
                    <GradeTag grade={t.grade} />
                  </div>
                  <span className="faint text-xs">{t.description}</span>
                  <span className="text-xs">{techniqueEffects(t).join(' ')}</span>
                </div>
              ) : (
            <Unknown key={t.id} hint={howToLearn(t)} />
            ),
          )}
        </CodexSection>
      ))}
    </>
  );
}

function BeastsTab() {
  const game = useGame();
  const s = game.state;
  return (
    <section className="panel col">
      <div className="grid">
        {BEAST_SPECIES.map((b) =>
          s.codex.beasts[b.id] ? (
            <div key={b.id} className="card">
              <strong>
                {b.icon} {b.name}
              </strong>
              <span className="faint text-xs">{b.description}</span>
              <span className="faint text-xs">Hatched {fmtInt(s.codex.beasts[b.id])}×</span>
            </div>
          ) : (
            <Unknown key={b.id} hint={`Beast Taming ${b.tamingLevel}. The egg: ${sourcesOf(b.eggItem).join('; ') || 'not yet in the world'}.`} />
          ),
        )}
      </div>
    </section>
  );
}

/** The story so far, to read again: every beat told in this life, in the order of the story. */
function StoryTab() {
  const s = useGame().state;
  const beats = seenBeats(s);
  const [watching, setWatching] = useState<string | null>(null);
  const replay = beats.find((b) => b.id === watching);
  const origin = s.story.origin ? ORIGIN_BY_ID[s.story.origin] : null;
  return (
    <section className="panel col">
      {origin && (
        <span className="muted text-sm">
          Your origin: <strong>{origin.name}</strong>. {origin.line}
        </span>
      )}
      {beats.length === 0 && <span className="faint">Nothing told yet.</span>}
      {beats.map((b) => (
        <details key={b.id} className="art-fold">
          <summary>
            {b.title} <span className="faint text-xs">· {MARK_NAMES[b.mark]}</span>
          </summary>
          <StoryLines beat={b} state={s} />
          <button className="small" onClick={() => setWatching(b.id)}>
            Watch it again
          </button>
        </details>
      ))}
      {replay && <StoryReplay key={replay.id} beat={replay} onDone={() => setWatching(null)} />}
    </section>
  );
}

import { COMPANION_BY_ID } from '../../data/companions';
import { COMBO_MULT, COMBO_WINDOW_SEC, comboName, MARKS, REACTIONS } from '../../data/moments';
import { reactionsFound } from '../../engine/systems/moments';
import { NAMED_ROOTS } from '../../data/namedRoots';
import { rootFound } from '../../engine/systems/namedRoots';
import { techniqueEffects } from '../techniqueEffects';
import type { ReactNode } from 'react';
import { itemStatLines } from '../itemStats';
import { howToLearn, sourcesOf } from '../../data/techniqueSources';
import { MARK_NAMES, ORIGIN_BY_ID, STORY_ORDER, type StoryBeat } from '../../data/story';
import {
  beatChoices,
  beatView,
  choiceRecords,
  currentBeat,
  fillView,
  learnedOf,
  liveView,
  otherRoadOpen,
  pastView,
  resultIn,
  roadFrom,
  seenBeats,
  storyLeads,
  wasPassed,
  worldRemembers,
  type StoryView,
} from '../../engine/systems/story';
import { StoryLines, StoryReplay, StoryScene, sceneArtFor } from '../StoryWindow';
import { STORY_BEAT_BY_ID } from '../../data/story';
import type { PastLife } from '../../engine/state';
import { bonds, keepsakes, travelling } from '../../engine/systems/travellers';
import { metPastLife, pastLifeMeeting } from '../../engine/systems/pastLifeMeeting';
import { auctionBand } from '../../engine/systems/auction';
import { LAST_OPEN_REALM, realmTitle } from '../../data/realms';
import { updateSettings, useSettings } from '../../platform/settings';
import type { BondDef } from '../../data/travellers';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useKeptScroll } from '../useKeptScroll';
import { useFocusRequest } from '../focus';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { BEAST_SPECIES } from '../../data/beasts';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_LIST, TECHNIQUES } from '../../data/combat';
import { realmStageName } from '../../data/realms';
import { CATEGORY_NAMES } from '../recipeFind';
import { EffectPicker } from '../EffectPicker';
import { itemEffects } from '../itemEffects';
import { CODEX_ITEMS, codexCompletion, itemSources, itemUses, knownTechniques } from '../../engine/systems/codex';
import { SourceLines, UseLines } from '../ItemConnections';
import { CodexTabRule } from '../SetRule'; // the Foundations audit, 8 Dec 2026
import { goalHave } from '../../engine/systems/presets';
import { ITEMS } from '../../data/items';
import { isUnlocked } from '../../engine/systems/tutorial';
import { useGo } from '../go';
import { usePageTab } from '../usePageTab';
import { Bar, ConfirmButton, GradeTag, PageHeader } from '../components';
import { describeModifier } from '../format';
import { fmtInt, pctDown } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { CONTRIBUTORS } from '../../data/contributors';
import { playerStats } from '../../engine/stats';
import { mechanics } from '../mechanics';

type Tab = 'items' | 'monsters' | 'techniques' | 'beasts' | 'mechanics' | 'story' | 'contributors';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'items', label: 'Items', icon: '🎒' },
  { id: 'monsters', label: 'Bestiary', icon: '🐺' },
  { id: 'techniques', label: 'Techniques', icon: '📜' },
  { id: 'beasts', label: 'Spirit Beasts', icon: '🐾' },
  { id: 'mechanics', label: 'How it works', icon: '⚙️' },
  { id: 'story', label: 'Story', icon: '📜' },
  // The Contributor Tablet: shown once a player who agreed to be named is on it (data/contributors.ts).
  ...(CONTRIBUTORS.length ? [{ id: 'contributors' as const, label: 'Contributors', icon: '🏮' }] : []),
];
const TAB_IDS = TABS.map((t) => t.id);

export function CodexPage() {
  const game = useGame();
  const s = game.state;
  // The tab last open is remembered on this device, so coming back lands where you were.
  const [tab, setTab] = usePageTab('codex', TAB_IDS, 'items');
  // Back on the Codex, back where you were in this tab (the UI review, 2026-12-09): the search
  // and the groups you opened are kept too, so the spot is still there to come back to.
  useKeptScroll(`codex:${tab}`);
  // A focus target (search "In the codex") opens the tab that holds it, not the one last viewed.
  useFocusRequest((key) => {
    const to: Partial<Record<string, Tab>> = { item: 'items', traveller: 'beasts', lead: 'story' };
    const t = to[key.split(':')[0]];
    if (t) setTab(t);
  });
  const completion = codexCompletion(s);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="codex" size={32} />} title="Cultivation Codex" subtitle="Everything you have found, slain, learned and raised, across every life.">
        <span className="gold">{pctDown(completion.overall, 1)} complete</span>
      </PageHeader>

      <div className="tabs mb-4">
        {TABS.map((t) => {
          // The story is read, not collected, so it has no count toward completion.
          const part = t.id === 'mechanics' || t.id === 'story' || t.id === 'contributors' ? null : completion[t.id];
          return (
            <button key={t.id} className={tab === t.id ? 'active' : ''} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
              {part && ` (${part.found}/${part.total})`}
            </button>
          );
        })}
      </div>

      {/* What the open tab's count is out of, and what counts (the Foundations audit, 8 Dec 2026). */}
      {(tab === 'items' || tab === 'monsters' || tab === 'techniques' || tab === 'beasts') && (
        <CodexTabRule tab={tab} found={completion[tab].found} total={completion[tab].total} />
      )}

      {tab === 'items' && <ItemsTab />}
      {tab === 'monsters' && <MonstersTab />}
      {tab === 'techniques' && <TechniquesTab />}
      {tab === 'beasts' && <BeastsTab />}
      {tab === 'mechanics' && <MechanicsTab />}
      {tab === 'story' && <StoryTab />}
      {tab === 'contributors' && <ContributorsTab />}
    </div>
  );
}

/** How fights are reckoned, from the game's own numbers (ui/mechanics.ts): read, not collected. */
function MechanicsTab() {
  const game = useGame();
  const s = game.state;
  const stats = playerStats(s, game.mods());
  return (
    <div className="col stack-4">
      {mechanics(s.player.realm, stats.defense, reactionsFound(s).map((x) => x.id)).map((part) => (
        <section key={part.title} className="panel col" style={{ gap: 8 }}>
          <h2 className="h3" style={{ margin: 0 }}>{part.title}</h2>
          <ul className="text-sm" style={{ margin: 0, paddingLeft: '1.1em' }}>
            {part.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** The Contributor Tablet: the players whose ideas are in the game, newest first, by the names they chose. */
function ContributorsTab() {
  const rows = [...CONTRIBUTORS].sort((a, b) => b.shipped.localeCompare(a.shipped));
  return (
    <section className="panel col" style={{ gap: 8 }}>
      <h2 className="h3" style={{ margin: 0 }}>The Contributor Tablet</h2>
      <span className="muted text-sm">Players whose ideas are now part of the game, named as they asked to be. Suggest yours on the Discord.</span>
      <ul className="col" style={{ gap: 6, listStyle: 'none', margin: 0, padding: 0 }}>
        {rows.map((c) => (
          <li key={`${c.name}:${c.idea}`} className="spread wrap">
            <span>
              <strong>{c.name}</strong> <span className="muted">· {c.idea}</span>
            </span>
            <span className="faint text-xs">{c.shipped}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * One group in the codex, folded.
 *
 * The Items tab alone was 318 cards in twelve stacked panels, ten thousand pixels of scroll, and
 * the thing a player actually wants from a codex — how much of it they have found — was scattered
 * down the page as twelve little counters. Folded, those counters ARE the page, and the cards are
 * one click away when you want to look at something.
 *
 * The cards are made when the group is opened, and a page at a time (CODEX_PAGE): a closed fold still
 * held every card, so the Items tab drew 1,994 of them and 39,500 elements to show twelve headings,
 * and took over two seconds to open (a review, 2026-11-28). `reveal` is the place of a card that must
 * be seen (ui/focus.ts): the group opens at the page that holds it, with the pages before it one
 * press away, so a card deep in a long group does not bring hundreds with it. It is opened on the
 * element, as ui/focus.ts opens a fold, never by an `open` attribute: every fold starts closed
 * (ui/folds.test.ts).
 */
function CodexSection({ title, found, total, cards, reveal, onClosed }: { title: ReactNode; found: number; total: number; cards: () => ReactNode[]; reveal?: number; onClosed?: () => void }) {
  // An open-ended group (combos) has no total: it counts what was found, and is never complete.
  const complete = total > 0 && found >= total;
  const fold = useRef<HTMLDetailsElement>(null);
  // A group you opened is open again when you come back to the Codex (the UI review, 2026-12-09):
  // you asked for it, so it is not a fold opening itself (ui/folds.test.ts).
  const memo = typeof title === 'string' ? title : null;
  const [opened, setOpened] = useState(() => !!memo && openedGroups.has(memo));
  // The stretch of the group in view: its first page, or the page of the card asked for.
  const [[from, to], setShown] = useState<[number, number]>([0, CODEX_PAGE]);
  const [asked, setAsked] = useState(reveal);
  if (reveal !== asked) {
    setAsked(reveal);
    if (reveal !== undefined && (reveal < from || reveal >= to)) {
      const start = Math.floor(reveal / CODEX_PAGE) * CODEX_PAGE;
      setShown([start, start + CODEX_PAGE]);
    }
  }
  const open = opened || reveal !== undefined;
  const list = open ? cards() : [];
  const after = list.length - to;
  useEffect(() => {
    if (reveal !== undefined && fold.current) fold.current.open = true;
  }, [reveal]);
  useEffect(() => {
    if (memo && openedGroups.has(memo) && fold.current) fold.current.open = true;
  }, [memo]);
  return (
    <details
      ref={fold}
      className="panel venue mb-3"
      onToggle={(e) => {
        const now = e.currentTarget.open;
        setOpened(now);
        if (memo) {
          if (now) openedGroups.add(memo);
          else openedGroups.delete(memo);
        }
        if (!now) {
          setShown([0, CODEX_PAGE]);
          onClosed?.();
        }
      }}
    >
      <summary>
        <span className="venue-title">{title}</span>
        <span className={complete ? 'jade text-xs' : 'faint text-xs'}>
          {total > 0 ? <>{found} / {total} recorded{complete ? ' · complete' : ''}</> : <>{found} found</>}
        </span>
      </summary>
      {total > 0 && <Bar value={found} max={total} />}
      {open && (
        <>
          {from > 0 && (
            <span className="row">
              <button onClick={() => setShown([Math.max(0, from - CODEX_PAGE), to])}>
                Show {Math.min(CODEX_PAGE, from)} earlier ({from} before)
              </button>
            </span>
          )}
          <div className="grid">{list.slice(from, to)}</div>
          {after > 0 && (
            <span className="row">
              <button onClick={() => setShown([from, to + CODEX_PAGE])}>
                Show {Math.min(CODEX_PAGE, after)} more ({after} left)
              </button>
            </span>
          )}
        </>
      )}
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
let lastEffect = '';
let lastBeastQuery = '';
let lastArtQuery = '';
/** The groups you opened, by name, for as long as the game is open. */
const openedGroups = new Set<string>();

function ItemsTab() {
  const game = useGame();
  const s = game.state;
  const [query, setQueryState] = useState(lastQuery);
  const [effect, setEffectState] = useState(lastEffect);
  const [shown, setShown] = useState(CODEX_PAGE);
  const setEffect = (v: string) => {
    lastEffect = v;
    setEffectState(v);
    setShown(CODEX_PAGE);
  };
  const setQuery = (v: string) => {
    lastQuery = v;
    setQueryState(v);
    setShown(CODEX_PAGE);
  };
  const categories = [...new Set(CODEX_ITEMS.map((i) => i.category))];
  // The item asked for from elsewhere (search, a goal, an ingredient): its group opens to the page that
  // holds it, and a search left in the box steps aside, so the card is there to be found (ui/focus.ts).
  const [focus, setFocus] = useState<string | null>(null);
  useFocusRequest((key) => {
    const [kind, id] = key.split(':');
    if (kind !== 'item' || !s.codex.items[id]) return;
    setQuery('');
    setEffect('');
    setFocus(id);
  });
  // A search looks through what you have recorded, by name: an unknown item has no name to find.
  const q = query.trim().toLowerCase();
  const recorded = CODEX_ITEMS.filter((i) => s.codex.items[i.id]);
  const matches = q || effect ? recorded.filter((i) => i.name.toLowerCase().includes(q) && (!effect || itemEffects(i.id).includes(effect))) : [];
  return (
    <>
      <div className="ring-tools mb-3">
        <label className="row stack-1 text-sm">
          Search
          <input
            type="search"
            placeholder="Find something you have recorded…"
            aria-label="Search the codex's items"
            // Wide enough for its own hint: at the browser's width for a search box (157px) the hint
            // ended "Find something you ha…" (a review, 2026-11-29).
            style={{ flex: '1 1 16rem', maxWidth: '22rem', minWidth: 0 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <EffectPicker className="ring-sort" ids={recorded.map((i) => i.id)} value={effect} onChange={setEffect} />
      </div>
      {q || effect ? (
        <section className="panel col">
          <span className="faint text-xs">
            {matches.length === 0
              ? effect ? 'Nothing you have recorded matches.' : 'Nothing you have recorded goes by that name.'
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
          const at = focus ? items.findIndex((i) => i.id === focus) : -1;
          return (
            <CodexSection
              key={cat}
              title={CATEGORY_NAMES[cat] ?? cat}
              found={found}
              total={items.length}
              reveal={at >= 0 ? at : undefined}
              onClosed={() => setFocus(null)}
              cards={() => items.map((i) => (s.codex.items[i.id] ? <ItemCard key={i.id} id={i.id} /> : <Unknown key={i.id} hint={unknownHint(i.id)} />))}
            />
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

/**
 * A recorded item, and where it comes from (the roadmap's complete codex): every place the game
 * hands it out, each with a way straight there when that page is open to you.
 */
function ItemCard({ id }: { id: string }) {
  const s = useGame().state;
  const i = ITEMS[id];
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
      <SourceLines id={id} back={{ label: `${i.name} in the Codex`, page: 'codex' }} />
      <UseLines uses={uses} here="codex" />
      <AuctionWatch id={id} />
    </div>
  );
}

/**
 * Watch for an item at auction (a review, 2026-11-18): the town crier keeps an ear out, and the
 * Overview says when it is on a board. Only for what a hall ever sells, and kept on this device.
 */
function AuctionWatch({ id }: { id: string }) {
  const { auctionWatch } = useSettings();
  const band = auctionBand(id);
  if (!band) return null;
  const on = auctionWatch.includes(id);
  return (
    <div className="spread wrap text-xs" style={{ gap: 6 }}>
      <span className="faint">
        Comes up at auction from {realmTitle(band.minRealm)}
        {band.maxRealm < LAST_OPEN_REALM ? ` to ${realmTitle(band.maxRealm)}` : ' on'}
      </span>
      <button className="small" aria-pressed={on} onClick={() => updateSettings({ auctionWatch: on ? auctionWatch.filter((x) => x !== id) : [...auctionWatch, id] })}>
        {on ? 'Stop watching' : '🔔 Watch for it'}
      </button>
    </div>
  );
}

function MonstersTab() {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  const canHunt = isUnlocked(s, 'combat');
  const [query, setQueryState] = useState(lastBeastQuery);
  const setQuery = (v: string) => {
    lastBeastQuery = v;
    setQueryState(v);
  };
  const q = query.trim().toLowerCase();
  const recorded = REGIONS.flatMap((r) => r.monsters.map((id) => ({ id, region: r.id }))).filter((x) => (s.stats[`kill_${x.id}`] ?? 0) > 0);
  const matches = q ? recorded.filter((x) => MONSTERS[x.id].name.toLowerCase().includes(q)) : [];
  const card = (id: string, regionId: string) => {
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
            <button className="small" onClick={() => go(`combat:${regionId}`, `beast:${id}`)}>
              Hunt it
            </button>
          </span>
        )}
      </div>
    );
  };
  return (
    <>
      <CodexSearch label="Search the bestiary" value={query} onChange={setQuery} found={matches.length} total={recorded.length} />
      {q ? (
        <section className="panel col">
          <div className="grid">{matches.map((x) => card(x.id, x.region))}</div>
        </section>
      ) : (
        REGIONS.map((region) => (
          <CodexSection
            key={region.id}
            title={region.name}
            found={region.monsters.filter((id) => (s.stats[`kill_${id}`] ?? 0) > 0).length}
            total={region.monsters.length}
            cards={() => region.monsters.map((id) => card(id, region.id))}
          />
        ))
      )}
    </>
  );
}

/** A search box for a Codex tab: finds what you have recorded by name, says "N of M", and says so when none match. */
function CodexSearch({ label, value, onChange, found, total }: { label: string; value: string; onChange: (v: string) => void; found: number; total: number }) {
  const q = value.trim();
  return (
    <>
      <label className="row stack-1 text-sm mb-3">
        Search
        <input type="search" placeholder="Find something you have recorded…" aria-label={label} style={{ flex: '1 1 16rem', maxWidth: '22rem', minWidth: 0 }} value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
      {q && (
        <span className="faint text-xs" role="status">
          {found === 0 ? 'Nothing you have recorded goes by that name.' : `${found} of ${total} recorded`}
        </span>
      )}
    </>
  );
}

function TechniquesTab() {
  const game = useGame();
  const known = knownTechniques(game.state);
  const reactions = reactionsFound(game.state).map((x) => x.id);
  const combos = game.state.fights?.combos ?? [];
  const [query, setQueryState] = useState(lastArtQuery);
  const setQuery = (v: string) => {
    lastArtQuery = v;
    setQueryState(v);
  };
  const q = query.trim().toLowerCase();
  const recorded = TECHNIQUE_LIST.filter((t) => known.has(t.id));
  const matches = q ? recorded.filter((t) => t.name.toLowerCase().includes(q)) : [];
  return (
    <>
      <CodexSearch label="Search the codex's techniques" value={query} onChange={setQuery} found={matches.length} total={recorded.length} />
      {q ? (
        <section className="panel col">
          <div className="grid">
            {matches.map((t) => (
              <div key={t.id} className="card">
                <div className="spread">
                  <strong>{t.name}</strong>
                  <GradeTag grade={t.grade} />
                </div>
                <span className="faint text-xs">{t.description}</span>
                <span className="text-xs">{techniqueEffects(t).join(' ')}</span>
              </div>
            ))}
          </div>
        </section>
      ) : (
    <>
      {/* Reactions and combos, found by fighting and kept for every life (roadmap stage 61). */}
      <CodexSection
        title={<>🌀 Reactions</>}
        found={reactions.length}
        total={REACTIONS.length}
        cards={() =>
          REACTIONS.map((x) =>
            reactions.includes(x.id) ? (
              <div key={x.id} className="card">
                <strong>
                  {MARKS[x.by].icon} {x.name}
                </strong>
                <span className="text-xs">{x.line}</span>
              </div>
            ) : (
              <Unknown key={x.id} hint={`Land ${x.by === 'lightning' ? 'lightning' : x.by === 'ice' ? 'cold' : `a ${x.by} art`} on a foe already ${MARKS[x.on].name.toLowerCase()}.`} />
            ),
          )
        }
      />
      {/* Named roots, found by a deed and kept for every life (data/namedRoots.ts). */}
      <CodexSection
        title={<>🌱 Spirit Roots</>}
        found={NAMED_ROOTS.filter((r) => rootFound(game.state, r.id)).length}
        total={NAMED_ROOTS.length}
        cards={() =>
          NAMED_ROOTS.map((r) =>
            rootFound(game.state, r.id) ? (
              <div key={r.id} className="card">
                <strong>
                  {r.icon} {r.name}
                </strong>
                <span className="faint text-xs">
                  {r.says} Needs {r.needs}.
                </span>
                <span className="text-xs">
                  {r.effect} {r.cost}
                </span>
              </div>
            ) : (
              <Unknown key={r.id} hint={r.deed} />
            ),
          )
        }
      />
      {combos.length > 0 && (
        <CodexSection
          title={<>🎴 Combos</>}
          found={combos.length}
          total={0}
          cards={() =>
            combos.map((id) => {
              const [a, b] = id.split('>');
              return (
                <div key={id} className="card">
                  <strong>{comboName(a, b)}</strong>
                  <span className="text-xs">
                    {TECHNIQUES[a]?.name ?? a}, then {TECHNIQUES[b]?.name ?? b} within {COMBO_WINDOW_SEC} s: the second strikes {Math.round((COMBO_MULT - 1) * 100)}% harder.
                  </span>
                </div>
              );
            })
          }
        />
      )}
      {[...Object.values(PATHS).map((path) => ({ id: path.id as string, title: <><GameIcon src={pathArt(path.id)} fallback={path.icon} /> {path.name}</>, arts: TECHNIQUE_LIST.filter((t) => t.path === path.id && !t.sixPath) })),
        // The Six Paths arts belong to no one path (data/sixPaths.ts).
        { id: 'sixPaths', title: <>☸️ The Six Paths</>, arts: TECHNIQUE_LIST.filter((t) => t.sixPath) }].map((group) => (
        <CodexSection
          key={group.id}
          title={group.title}
          found={group.arts.filter((t) => known.has(t.id)).length}
          total={group.arts.length}
          cards={() =>
            group.arts.map((t) =>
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
            )
          }
        />
      ))}
    </>
      )}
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
              {/* What it gives at level 1, the base it grows from (hentaiko, 2026-11-20). */}
              {b.perLevel.length > 0 && <span className="text-xs">At level 1: {b.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}</span>}
              {/* Where its egg comes from and what it asks, kept once found (Summer Leon and Agralian, 2026-11-28). */}
              <span className="faint text-xs">
                Beast Taming {b.tamingLevel}. The egg: {sourcesOf(b.eggItem).join('; ') || 'not yet in the world'}.
              </span>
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

/**
 * A chapter's other road, read as a memory (roadmap stage 45, release 3): the choice asked again,
 * any answer taken, and the scenes that would have followed it. Nothing in this life changes.
 */
function OtherRoad({ beatId, onDone }: { beatId: string; onDone: () => void }) {
  const s = useGame().state;
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const first = STORY_BEAT_BY_ID[beatId];
  const road = chosen[beatId] ? roadFrom(s, beatId, chosen[beatId]) : [];
  const beats = [first, ...road];
  const beat = beats[step];
  if (!beat) return null;
  // Read as though the other answer had been given: the lines that hang on it are the ones shown.
  // Only a view: nothing here reaches the game.
  const live = liveView(s);
  const view: StoryView = { ...live, choices: { ...live.choices, ...chosen }, seen: [...live.seen.filter((id) => id !== beatId), ...beats.slice(0, step).map((b) => b.id)] };
  return (
    <StoryScene
      key={`${beat.id}:${step}`}
      beat={beat}
      state={s}
      view={view}
      played={{}}
      chosen={chosen[beat.id]}
      art={sceneArtFor(beat.id, s)}
      onChoose={(id) => setChosen((c) => ({ ...c, [beat.id]: id }))}
      onDone={() => (step + 1 < beats.length ? setStep(step + 1) : onDone())}
    />
  );
}

/**
 * Who from the story travels with you now, and every choice that still stands in your life as a bond
 * or a debt (roadmap stage 45, release 2).
 */
function TravellersPanel() {
  const game = useGame();
  const s = game.state;
  const now = travelling(s);
  const ties = bonds(s);
  const held = keepsakes(s);
  // Your Dao partner travels with you while the vow holds, and leaves with it (Laughterer,
  // 2026-11-28). What they give is the Dao Companion page's, so nothing is added here.
  const partner = s.companions.partner ? COMPANION_BY_ID[s.companions.partner] : undefined;
  if (!now.length && !ties.length && !held.length && !partner) return null;
  return (
    <section className="panel col" aria-labelledby="story-travel">
      <h2 className="h3" id="story-travel">Travelling with you</h2>
      {partner && (
        <div className="col">
          <strong>
            {partner.icon} {partner.name}
          </strong>
          <span className="muted text-sm">{partner.title.replace(/^t/, 'T')}, your Dao partner, at your side while the vow holds.</span>
          <span className="text-sm">What your bond gives is on the Dao Companion page.</span>
        </div>
      )}
      {now.length === 0 && <span className="faint text-sm">Nobody from your story travels with you just now.</span>}
      {now.map((t) => (
        <div key={t.id} className="spread wrap" data-focus={`traveller:${t.id}`}>
          <span className="col">
            <strong>{t.name}</strong>
            <span className="muted text-sm">{t.who}</span>
            <span className="text-sm">{t.help}</span>
          </span>
          <ConfirmButton
            className="small"
            question={`Part ways with ${t.name}? They will not travel with you again in this life.`}
            confirm="Part ways"
            onConfirm={() => game.partWays(t.id)}
          >
            Part ways
          </ConfirmButton>
        </div>
      ))}
      {held.length > 0 && (
        <>
          <h3 className="h4">Keepsakes</h3>
          <ul className="text-sm">
            {held.map((k) => (
              <li key={k.id} title={k.description}>
                {k.icon} <strong>{k.name}</strong> <span className="faint text-xs">· {k.help}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {ties.length > 0 && (
        <>
          <h3 className="h4">Bonds and debts</h3>
          <ul className="text-sm">
            {ties.map((b) => (
              <li key={`${b.def.beat}:${b.def.choice}`}>
                <span className="faint text-xs">{BOND_WORDS[b.def.kind]} · </span>
                {b.text}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

const BOND_WORDS: Record<BondDef['kind'], string> = { debt: 'A debt', spared: 'Spared', ended: 'Ended', ally: 'A bond', mark: 'A mark' };

const ACT_NAMES: Record<StoryBeat['act'], string> = { 0: 'The world after', 1: 'Act I: The Mortal Road', 2: 'Act II: The Severed Sky', 3: 'Act III: The Gate', 4: 'Act IV: Above the Clouds' };

/** A told scene as plain prose, with the answer given and what came of it, as it was told. */
function ToldScene({ beat, view }: { beat: StoryBeat; view: StoryView }) {
  const made = view.choices[beat.id] ?? (beat.choices?.length ? beat.default : undefined);
  const c = beat.choices?.find((x) => x.id === made);
  return (
    <>
      <StoryLines beat={beat} view={view} />
      {c && (
        <div className="story-result">
          <p className="story-answer text-sm">
            {view.choices[beat.id] ? 'You chose' : 'The story took this road for you'}: {fillView(view, beatChoices(view, beat).find((o) => o.choice.id === c.id)?.label ?? c.label)}
          </p>
          {resultIn(view, beat, c).map((t, i) => (
            <p key={i}>{fillView(view, t)}</p>
          ))}
        </div>
      )}
    </>
  );
}

/** A past life's answers in story order, in that life's words. */
function pastChoices(life: PastLife): { beat: StoryBeat; label: string; asked: boolean }[] {
  const st = life.story;
  if (!st) return [];
  return STORY_ORDER.filter((id) => st.choices[id] || (st.seen?.includes(id) && STORY_BEAT_BY_ID[id].choices?.length))
    .map((id) => STORY_BEAT_BY_ID[id])
    .map((beat) => {
      const view = pastView(life, beat.id);
      const made = st.choices[beat.id] ?? beat.default;
      const c = beat.choices?.find((x) => x.id === made);
      const label = c ? (st.choices[beat.id] ? (beatChoices(view, beat).find((o) => o.choice.id === c.id)?.label ?? c.label) : c.label) : '';
      return { beat, label: fillView(view, label), asked: !!st.choices[beat.id] };
    })
    .filter((x) => x.label);
}

/**
 * The story so far, as a journal (roadmap stage 45): what the world remembers of the life before,
 * the leads still open, every choice with what came of it, and every scene told in this life, read
 * or passed by, to read again.
 */
function StoryTab() {
  const game = useGame();
  const s = game.state;
  const beats = seenBeats(s);
  const [watching, setWatching] = useState<string | null>(null);
  const [otherRoad, setOtherRoad] = useState<string | null>(null);
  const [pastScene, setPastScene] = useState<{ life: PastLife; beat: StoryBeat } | null>(null);
  const replay = beats.find((b) => b.id === watching);
  const origin = s.story.origin ? ORIGIN_BY_ID[s.story.origin] : null;
  const leads = storyLeads(s);
  const choices = choiceRecords(s);
  const remembered = worldRemembers(s);
  const read = beats.filter((b) => !wasPassed(s, b.id));
  const passed = beats.filter((b) => wasPassed(s, b.id));
  const waitingNow = s.story.queue.length;
  const pending = currentBeat(s);
  const lives = s.legacy.pastLives.filter((l) => l.story && Object.keys(l.story.choices).length > 0);
  return (
    <div className="col stack-4">
      <section className="panel col" aria-labelledby="story-leads">
        <h2 className="h3" id="story-leads">Leads</h2>
        {origin && (
          <span className="muted text-sm">
            Your origin: <strong>{origin.name}</strong>. {origin.line}
          </span>
        )}
        {remembered.map((line) => (
          <span key={line} className="muted text-sm">
            {line}
          </span>
        ))}
        {/* The figure that stepped forward at the Hall of Past Lives this life, and what was said. */}
        {metPastLife(s) && (
          <span className="muted text-sm">
            <strong>At the Hall of Past Lives:</strong> {pastLifeMeeting(s)?.text}
          </span>
        )}
        {/* The scene waiting now, so it can be found from here, put aside or not. */}
        {pending && (
          <div className="spread wrap" data-focus="story-pending">
            <span>
              {pending.choices?.length ? 'A decision waits' : 'A scene waits'}: <strong>{pending.title}</strong>
              {waitingNow > 1 && <span className="faint text-xs"> · and {waitingNow - 1} more after it</span>}
              {s.story.aside && <span className="faint text-xs"> · put aside; your cultivation goes on meanwhile</span>}
            </span>
            <button className="small primary" onClick={() => game.setStoryAside(false)}>
              Open it
            </button>
          </div>
        )}
        {leads.length > 0 ? (
          <ul className="story-leads">
            {leads.map((l) => (
              <li key={l.beatId} data-focus={`lead:${l.beatId}`}>
                {l.who ? <strong>{l.who}</strong> : <strong>The story</strong>} has more to tell {l.when}.
              </li>
            ))}
          </ul>
        ) : (
          waitingNow === 0 && <span className="faint text-sm">No leads for now. The story goes on as you climb.</span>
        )}
      </section>

      <TravellersPanel />

      {choices.length > 0 && (
        <section className="panel col" aria-labelledby="story-choices">
          <h2 className="h3" id="story-choices">Your choices</h2>
          {choices.map((c, i) => {
            const v = beatView(s, c.beat.id);
            // An answer the story took for an older save is told plainly: the scenes that would colour it
            // were never played either.
            const label = c.asked ? (beatChoices(v, c.beat).find((o) => o.choice.id === c.choice.id)?.label ?? c.choice.label) : c.choice.label;
            const learned = learnedOf(v, c.beat.id);
            const firstOfAct = i === 0 || choices[i - 1].beat.act !== c.beat.act;
            return (
              <Fragment key={c.beat.id}>
                {firstOfAct && <h3 className="h4 story-act">{ACT_NAMES[c.beat.act]}</h3>}
                <details className="art-fold">
                  <summary>
                    {c.beat.title}: <strong>{fillView(v, label)}</strong> <span className="faint text-xs">· {c.asked ? '' : 'taken for you · '}{c.open ? 'still unfolding' : 'settled'}</span>
                  </summary>
                  {c.asked ? (
                    <span className="faint text-sm">You chose this.</span>
                  ) : (
                    <span className="faint text-sm">Not your answer: you had climbed past this moment before it was written, so the story took its first road for you.</span>
                  )}
                  {(c.asked ? resultIn(v, c.beat, c.choice) : c.choice.result).map((t, j) => (
                    <p key={j} className="muted text-sm">
                      {fillView(v, t)}
                    </p>
                  ))}
                  {learned.map((note) => (
                    <p key={note} className="text-sm">
                      {note}
                    </p>
                  ))}
                  {c.cameOf.length > 0 && <span className="text-sm">What came of it: {c.cameOf.map((b) => b.title).join(', ')}.</span>}
                  {c.open && <span className="faint text-sm">More is still to come of it in this life.</span>}
                  {otherRoadOpen(s, c.beat) ? (
                    <button className="small" style={{ alignSelf: 'flex-start' }} onClick={() => setOtherRoad(c.beat.id)}>
                      Walk the other road
                    </button>
                  ) : (
                    <span className="faint text-xs">Its other road opens to read once you have climbed past this realm.</span>
                  )}
                </details>
              </Fragment>
            );
          })}
        </section>
      )}

      <section className="panel col" aria-labelledby="story-told">
        <h2 className="h3" id="story-told">Told in this life</h2>
        {read.length === 0 && <span className="faint">Nothing told yet.</span>}
        {read.map((b) => (
          <details key={b.id} className="art-fold">
            <summary>
              {b.title} <span className="faint text-xs">· {MARK_NAMES[b.mark]}</span>
            </summary>
            <ToldScene beat={b} view={beatView(s, b.id)} />
            <button className="small" onClick={() => setWatching(b.id)}>
              Watch it again
            </button>
          </details>
        ))}
      </section>

      {/* Earlier lives, by life and act, as they were told (the story rework): read-only. */}
      {lives.length > 0 && (
        <section className="panel col" aria-labelledby="story-lives">
          <h2 className="h3" id="story-lives">Earlier lives</h2>
          {lives
            .slice()
            .reverse()
            .map((life) => (
              <details key={life.life} className="art-fold">
                <summary>
                  {life.name}, life {life.life}
                  {life.story?.origin && <span className="faint text-xs"> · {ORIGIN_BY_ID[life.story.origin].name}</span>}
                </summary>
                {pastChoices(life).map(({ beat, label, asked }, i, all) => (
                  <Fragment key={beat.id}>
                    {(i === 0 || all[i - 1].beat.act !== beat.act) && <h3 className="h4 story-act">{ACT_NAMES[beat.act]}</h3>}
                    <div className="spread wrap">
                      <span className="text-sm">
                        {beat.title}: <strong>{label}</strong>
                        {!asked && <span className="faint text-xs"> · taken for them</span>}
                      </span>
                      {life.story?.seen && (
                        <button className="small" onClick={() => setPastScene({ life, beat })}>
                          Read it
                        </button>
                      )}
                    </div>
                  </Fragment>
                ))}
                {!life.story?.seen && <span className="faint text-xs">This life was kept before its scenes were, so only its answers remain.</span>}
              </details>
            ))}
        </section>
      )}

      {passed.length > 0 && (
        <section className="panel col" aria-labelledby="story-passed">
          <h2 className="h3" id="story-passed">Passed by</h2>
          <span className="faint text-sm">Scenes whose moment came while you were already past them. They are part of your story all the same.</span>
          {passed.map((b) => (
            <div key={b.id} className="spread wrap">
              <span>
                {b.title} <span className="faint text-xs">· {MARK_NAMES[b.mark]}</span>
              </span>
              <button className="small" onClick={() => setWatching(b.id)}>
                Read it
              </button>
            </div>
          ))}
        </section>
      )}

      {otherRoad && <OtherRoad key={otherRoad} beatId={otherRoad} onDone={() => setOtherRoad(null)} />}
      {pastScene && (
        <StoryReplay
          key={`${pastScene.life.life}:${pastScene.beat.id}`}
          beat={pastScene.beat}
          view={pastView(pastScene.life, pastScene.beat.id)}
          played={pastScene.life.story?.played ?? {}}
          onDone={() => setPastScene(null)}
        />
      )}
      {replay && (
        <StoryReplay
          key={replay.id}
          beat={replay}
          onDone={() => {
            game.readPassedStory(replay.id);
            setWatching(null);
          }}
        />
      )}
    </div>
  );
}

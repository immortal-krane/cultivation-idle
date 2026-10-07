import type { ReactNode } from 'react';
import { howToLearn, sourcesOf } from '../../data/techniqueSources';
import { MARK_NAMES, ORIGIN_BY_ID } from '../../data/story';
import { seenBeats } from '../../engine/systems/story';
import { StoryLines } from '../StoryWindow';
import { useState } from 'react';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { BEAST_SPECIES } from '../../data/beasts';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_LIST } from '../../data/combat';
import { realmStageName } from '../../data/realms';
import type { ItemCategory } from '../../data/types';
import { CODEX_ITEMS, codexCompletion, knownTechniques } from '../../engine/systems/codex';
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

const CATEGORY_NAMES: Partial<Record<ItemCategory, string>> = {
  herb: 'Herbs', ore: 'Ores', wood: 'Woods', material: 'Materials', pill: 'Pills', food: 'Food', weapon: 'Weapons',
  robe: 'Robes', treasure: 'Treasures', manual: 'Manuals & Scrolls', talisman: 'Talismans', tool: 'Tools & Flames',
  formation: 'Formation Discs', egg: 'Eggs', puppet: 'Puppets', currency: 'Currency',
};

export function CodexPage() {
  const game = useGame();
  const s = game.state;
  const [tab, setTab] = useState<Tab>('items');
  const completion = codexCompletion(s);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="codex" size={32} />} title="Cultivation Codex" subtitle="Everything you have found, slain, learned and raised, across every life.">
        <span className="gold">{pct(completion.overall, 1)} complete</span>
      </PageHeader>

      <div className="row wrap mb-4">
        {TABS.map((t) => {
          // The story is read, not collected, so it has no count toward completion.
          const part = t.id === 'story' ? null : completion[t.id];
          return (
            <button key={t.id} className={tab === t.id ? 'primary' : ''} onClick={() => setTab(t.id)}>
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

function ItemsTab() {
  const game = useGame();
  const s = game.state;
  const categories = [...new Set(CODEX_ITEMS.map((i) => i.category))];
  return (
    <>
      {categories.map((cat) => {
        const items = CODEX_ITEMS.filter((i) => i.category === cat);
        const found = items.filter((i) => s.codex.items[i.id]).length;
        return (
          <CodexSection key={cat} title={CATEGORY_NAMES[cat] ?? cat} found={found} total={items.length}>
            {items.map((i) =>
                s.codex.items[i.id] ? (
                  <div key={i.id} className="card">
                    <strong>
                      {i.icon} {i.name}
                    </strong>
                    <span className="faint text-xs">{i.description}</span>
                    <span className="faint text-xs">Obtained {fmtInt(s.codex.items[i.id])}×</span>
                  </div>
                ) : (
              <Unknown key={i.id} />
            ),
          )}
          </CodexSection>
        );
      })}
    </>
  );
}

function MonstersTab() {
  const game = useGame();
  const s = game.state;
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
        </details>
      ))}
    </section>
  );
}

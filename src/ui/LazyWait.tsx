import { PageGlyph } from './art/Art';
import { Modal, PageHeader } from './components';
import { forgetTypedSearch, setTypedSearch, typedSearch } from './typedSearch';

// What stands in while a part of the game fetched on first use arrives (the interface review,
// 2026-11-24, finding 4). Each used to draw nothing at all: a blank page under a working sidebar,
// or, for search, no box to type in while key presses fell through to the game behind.

/**
 * A page arriving: its own band and a quiet panel the size of the page's first screen, saying what is
 * opening. Nothing moves; a page already fetched never shows it.
 */
export function LazyPageWait({ title, glyph }: { title: string; glyph: 'galaxy' | 'universe' }) {
  return (
    <div>
      <PageHeader icon={<PageGlyph name={glyph} size={32} />} title={title} />
      <section className="panel lazy-wait" role="status">
        <span className="muted">Opening {title}…</span>
      </section>
    </div>
  );
}

/**
 * Quick search's own box, at once, while the search itself is fetched: typing goes into it, not to
 * the game behind (where R would have queued the last job again), and carries over when it arrives.
 */
export function QuickSearchShell({ onClose }: { onClose: () => void }) {
  return (
    <Modal
      title="Quick search"
      onClose={() => {
        forgetTypedSearch();
        onClose();
      }}
    >
      <input
        type="search"
        autoFocus
        data-autofocus
        aria-label="Search for a page, an item, a recipe, a beast or a region"
        placeholder="A page, an item, a recipe, a beast, a region…"
        defaultValue={typedSearch()}
        onChange={(e) => {
          setTypedSearch(e.target.value);
        }}
      />
      <span className="faint text-sm" role="status">
        Opening the search…
      </span>
    </Modal>
  );
}

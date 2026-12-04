export interface JumpLink {
  id: string;
  label: string;
}

/**
 * A short row of in-page links to a long page's sections, shown on a phone under the page title
 * (players, 2026-12: Dao, Divination, Beast Taming, Enchanting and Gu are long to scroll). Real
 * links, so they are reached by Tab; Enter scrolls to the section and moves focus to it.
 */
export function JumpLinks({ links }: { links: JumpLink[] }) {
  return (
    <nav className="tabs jump-links" aria-label="Jump to a section">
      {links.map((l) => (
        <a
          key={l.id}
          href={`#${l.id}`}
          onClick={(e) => {
            const el = document.getElementById(l.id);
            if (!el) return;
            e.preventDefault();
            el.scrollIntoView({ block: 'start' });
            el.focus({ preventScroll: true });
          }}
        >
          {l.label}
        </a>
      ))}
    </nav>
  );
}


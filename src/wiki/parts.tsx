import type { ReactNode } from 'react';

/**
 * A table that may be wider than a phone scrolls inside a box of its own, which a keyboard can reach
 * and scroll too (WCAG 2.1.1). Shared by the wiki's pages (src/wiki/).
 */
export function Scroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    // data-scroll-x: a strip that scrolls sideways on purpose, which e2e/overflow.spec.ts allows.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must take focus to be scrolled by keyboard
    <div className="wiki-scroll" role="region" aria-label={label} tabIndex={0} data-scroll-x>
      {children}
    </div>
  );
}

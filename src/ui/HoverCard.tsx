import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * A word or a name that tells you more when you point at it (the roadmap's help on hover and item
 * cards on hover): a card on hover or keyboard focus, and on a tap where there is no hover.
 *
 * The card is drawn at the top of the page rather than inside whatever holds the word, so a card
 * in a narrow panel or a scrolling list is never cut off by its edge, and it turns to fit the
 * screen: below the word unless there is no room, and towards the middle of the screen.
 */
export function HoverCard({ children, card, className = '', focusable = true }: { children: ReactNode; card: () => ReactNode; className?: string; focusable?: boolean }) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<{ top: number; left: number; up: boolean; right: boolean } | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const id = useId();
  // A tap opens and closes; a mouse opens on arrival and closes on leaving.
  const touched = useRef(false);

  useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const r = anchor.current.getBoundingClientRect();
    const up = r.bottom + 220 > window.innerHeight && r.top > 220;
    const right = r.left > window.innerWidth / 2;
    setAt({ top: up ? r.top - 6 : r.bottom + 6, left: right ? r.right : r.left, up, right });
  }, [open]);

  // A tap anywhere else, or scrolling, puts it away.
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.type === 'pointerdown' && anchor.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  return (
    <span
      ref={anchor}
      className={`hover-anchor ${className}`}
      /* a11y: the tap only shows what hover and keyboard focus already show. It is a tab stop of
         its own except inside something that already is one (a recipe card is a button), where a
         control inside a control is one a screen reader cannot reach properly. */
      tabIndex={focusable ? 0 : undefined}
      aria-describedby={open ? id : undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setOpen(false);
      }}
      onPointerDown={(e) => {
        touched.current = e.pointerType !== 'mouse';
      }}
      onClick={(e) => {
        if (!touched.current) return;
        // Inside a button (a recipe card is one), a tap on the name explains it, not presses it.
        e.stopPropagation();
        e.preventDefault();
        setOpen((o) => !o);
      }}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      {children}
      {open &&
        at &&
        createPortal(
          <div
            id={id}
            role="tooltip"
            className="hover-card"
            style={{
              top: at.top,
              left: at.left,
              transform: `translate(${at.right ? '-100%' : '0'}, ${at.up ? '-100%' : '0'})`,
            }}
          >
            {card()}
          </div>,
          document.body,
        )}
    </span>
  );
}

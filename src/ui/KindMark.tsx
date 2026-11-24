import type { ReactNode } from 'react';
import type { MarkKind } from './itemMark';

const SHAPES: Record<MarkKind, ReactNode> = {
  pill: <circle cx="5" cy="5" r="3.2" />,
  scroll: <path d="M2 2.5h6M2 5h6M2 7.5h4" />,
  material: <path d="M5 1.2 8.8 5 5 8.8 1.2 5Z" />,
  gear: <path d="M5 1.2 8.4 2.6v2.6c0 1.6-1.4 2.9-3.4 3.6C3 8.1 1.6 6.8 1.6 5.2V2.6Z" />,
  food: <path d="M1.5 4.5h7a3.5 3.5 0 0 1-7 0ZM3 2.5c0-.8.8-.8.8-1.5" />,
  glyph: <path d="M5 1 6 4 9 5 6 6 5 9 4 6 1 5 4 4Z" />,
};

/** A small mark of what kind of thing this is, drawn in code: the shape says it, not a colour. */
export function KindMark({ kind }: { kind: MarkKind }) {
  return (
    <svg className="bank-kind" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false">
      {SHAPES[kind]}
    </svg>
  );
}

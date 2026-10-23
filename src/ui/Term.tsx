import type { ReactNode } from 'react';
import { GLOSSARY, type GlossaryKey } from '../data/glossary';
import { HoverCard } from './HoverCard';

/** A game word with its meaning on hover, focus or tap (data/glossary.ts). */
export function Term({ k, children }: { k: GlossaryKey; children?: ReactNode }) {
  const g = GLOSSARY[k];
  return (
    <HoverCard
      className="term"
      card={() => (
        <>
          <span className="hc-title">{g.term}</span>
          <span>{g.text}</span>
        </>
      )}
    >
      {children ?? g.term}
    </HoverCard>
  );
}

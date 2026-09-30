import type { ReactNode } from 'react';
import { fmt } from './format';
import { powerTone, type Side } from './powerTone';

/**
 * Combat Power (engine/systems/power.ts), as the pages show it: the number, coloured against yours,
 * and a fold with the stats behind it side by side.
 */

/** "Power 12.3K", coloured against yours, with how it compares said in words for a screen reader. */
export function PowerTag({ power, mine, you = false }: { power: number; mine: number; you?: boolean }) {
  const tone = you ? { className: 'gold', word: 'your combat power' } : powerTone(power, mine);
  return (
    <span className={`power-tag ${tone.className}`} title={you ? 'Your combat power' : `Combat power, ${tone.word}`}>
      <span aria-hidden="true">⚔ </span>
      {fmt(power)}
      <span className="sr-only">, {tone.word}</span>
    </span>
  );
}

/** Their stats beside yours. */
export function PowerCompare({ mine, theirs, name, summary = 'Compare' }: { mine: Side; theirs: Side; name: string; summary?: ReactNode }) {
  const rows: [string, (s: Side) => number, (n: number) => string, boolean][] = [
    ['Vitality', (s) => s.maxHp, fmt, true],
    ['Attack', (s) => s.attack, fmt, true],
    ['Defence', (s) => s.defense, fmt, true],
    ['Strikes every', (s) => s.attackIntervalSec, (n) => `${n.toFixed(2)}s`, false],
    ['Critical chance', (s) => s.critChance, (n) => `${Math.round(n)}%`, true],
    ['Accuracy', (s) => s.accuracy, fmt, true],
    ['Evasion', (s) => s.evasion, fmt, true],
  ];
  return (
    <details className="power-compare">
      <summary className="faint text-xs">{summary}</summary>
      <div className="power-grid text-xs">
        <span />
        <span className="faint">You</span>
        <span className="faint">{name}</span>
        {rows.map(([label, get, show, higherBetter]) => {
          const a = get(mine);
          const b = get(theirs);
          const better = higherBetter ? a > b : a < b;
          return [
            <span key={`${label}-l`} className="faint">
              {label}
            </span>,
            <span key={`${label}-a`} className={better ? 'jade' : ''}>
              {show(a)}
            </span>,
            <span key={`${label}-b`} className={!better && a !== b ? 'danger-text' : ''}>
              {show(b)}
            </span>,
          ];
        })}
      </div>
    </details>
  );
}

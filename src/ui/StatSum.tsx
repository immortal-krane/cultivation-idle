import type { ReactNode } from 'react';
import './statSum.css';

/** One line of a sum: what it is, what it does to the number, and what is inside it if it folds more. */
export interface SumRow {
  label: string;
  /** What the line does, as written: "×1.40", "+120", "+35%". */
  text: string;
  /** The running value after this line, if the sum is shown that way. */
  after?: string;
  sub?: { label: string; text: string }[];
}

/**
 * The arithmetic behind a number, folded away so the number itself stays easy to scan. The rows are
 * given in the order the game works them out, the last line is the total.
 */
export function StatSum({ summary = 'How it adds up', children }: { summary?: string; children: ReactNode }) {
  return (
    <details className="statsum">
      <summary className="muted text-sm">{summary}</summary>
      {children}
    </details>
  );
}

export function SumRows({ title, rows, total }: { title?: string; rows: SumRow[]; total?: { label: string; text: string } }) {
  return (
    <div className="statsum-block">
      {title && <div className="statsum-title">{title}</div>}
      <ol className="statsum-rows">
        {rows.map((r, i) => (
          <li key={`${i}:${r.label}`}>
            <span className="statsum-label">{r.label}</span>
            <span className="statsum-text">
              {r.text}
              {r.after && <span className="statsum-after"> = {r.after}</span>}
            </span>
            {r.sub && (
              <ul className="statsum-sub">
                {r.sub.map((x, j) => (
                  <li key={`${j}:${x.label}`}>
                    <span>{x.label}</span>
                    <span>{x.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
        {total && (
          <li className="statsum-total">
            <span className="statsum-label">{total.label}</span>
            <span className="statsum-text">{total.text}</span>
          </li>
        )}
      </ol>
    </div>
  );
}

import { useState, type CSSProperties, type Ref } from 'react';
import { draftValue, settleDraft } from './draftNumberLogic';

/**
 * A number box that lets you type (Xardio and the auto-heal box, 2026-11-25). Each keystroke used to
 * go straight into a setting clamped to its limits, so emptying the box put the lowest number back
 * and "30" typed after it came out as "530"; on a phone the box rewriting itself under the keyboard
 * fought the typing too. Now what is typed stays as typed until you leave the box or press Enter:
 * then a number outside the limits is brought inside them, and an empty or unreadable box goes back
 * to what it held. A game tick redraws the page without touching what you are typing.
 *
 * `live` also hands on each keystroke that already reads as a number inside the limits (a count a
 * button beside it says back), without rewriting the box. A setting the game keeps leaves it off and
 * hears once, when you are done.
 */
export function DraftNumber({
  value,
  onCommit,
  min,
  max = Infinity,
  whole = true,
  live = false,
  selectOnFocus = true,
  ref,
  ...rest
}: {
  value: number;
  onCommit: (n: number) => void;
  min: number;
  /** No upper limit when left out. */
  max?: number;
  whole?: boolean;
  live?: boolean;
  /** Focusing the box selects its number, so typing replaces it. Default true. */
  selectOnFocus?: boolean;
  ref?: Ref<HTMLInputElement>;
  'aria-label'?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  title?: string;
}) {
  // null while the box is not being typed in: it shows the value as it is now.
  const [draft, setDraft] = useState<string | null>(null);
  const limits = { min, max, whole };
  const commit = (text: string) => {
    setDraft(null);
    const n = settleDraft(text, value, limits);
    if (n !== value) onCommit(n);
  };
  return (
    <input
      {...rest}
      ref={ref}
      type="number"
      inputMode={whole && min >= 0 ? 'numeric' : 'decimal'}
      min={min}
      max={Number.isFinite(max) ? max : undefined}
      step={whole ? 1 : 'any'}
      value={draft ?? String(value)}
      onFocus={(e) => {
        if (selectOnFocus) e.currentTarget.select();
      }}
      onChange={(e) => {
        const text = e.target.value;
        setDraft(text);
        if (live) {
          const n = draftValue(text, limits);
          if (n !== null && n !== value) onCommit(n);
        }
      }}
      onBlur={(e) => {
        if (draft !== null) commit(e.currentTarget.value);
      }}
      onKeyDown={(e) => {
        // Not while a Chinese or Japanese keyboard is still composing: its Enter picks the character.
        if (e.key === 'Enter' && !e.nativeEvent.isComposing && draft !== null) commit(e.currentTarget.value);
        else if (e.key === 'Escape' && draft !== null) {
          // Back to what it held; the Escape goes on to close whatever the box sits in.
          setDraft(null);
        }
      }}
    />
  );
}

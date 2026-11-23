// One way to say how many (the roadmap's stage 52): the number itself, and only the presets that
// mean something here: the most you can, what a tracked goal or the plan you left still needs, what
// fits before a cap. Each preset names its number, so nothing is spent on a guess.

export interface AmountPreset {
  label: string;
  n: number;
  title?: string;
}

/** The amount box and its presets. The action stays the caller's, beside it. */
export function AmountPicker({ label, value, max, onChange, presets }: { label: string; value: number; max: number; onChange: (n: number) => void; presets: AmountPreset[] }) {
  const cap = Math.max(1, Math.floor(max));
  const seen = new Set<number>();
  const shown = presets
    .map((p) => ({ ...p, n: Math.min(cap, Math.floor(p.n)) }))
    .filter((p) => p.n >= 1 && !seen.has(p.n) && (seen.add(p.n), true));
  return (
    <span className="row wrap amount-picker" style={{ gap: 4 }}>
      <input
        type="number"
        min={1}
        max={cap}
        inputMode="numeric"
        aria-label={label}
        value={value}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          onChange(Number.isFinite(n) ? Math.max(1, Math.min(cap, n)) : 1);
        }}
        style={{ width: '5.5em' }}
      />
      {shown.map((p) => (
        <button key={p.label} type="button" className={`small${p.n === value ? ' active' : ''}`} aria-pressed={p.n === value} title={p.title} onClick={() => onChange(p.n)}>
          {p.label} {p.n.toLocaleString()}
        </button>
      ))}
    </span>
  );
}


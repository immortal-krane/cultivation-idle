import { effectsAmong } from './itemEffects';

/** Narrow a list of items to those with one effect (ui/itemEffects.ts). '' is any effect. */
export function EffectPicker({ ids, value, onChange, className }: { ids: Iterable<string>; value: string; onChange: (effect: string) => void; className?: string }) {
  const found = effectsAmong(ids);
  // The one chosen stays in the list when the last item with it is used, so the box never shows a blank.
  const list = value && !found.some((f) => f.effect === value) ? [...found, { effect: value, count: 0 }] : found;
  return (
    <label className={className}>
      <span className="text-sm">Effect</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Any effect</option>
        {list.map((f) => (
          <option key={f.effect} value={f.effect}>
            {f.effect} ({f.count})
          </option>
        ))}
      </select>
    </label>
  );
}

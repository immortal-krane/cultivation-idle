import { updateSettings, useSettings } from '../platform/settings';
import { CHRONICLE_FILTERS } from './chronicleFilters';

/** A row of filters at the head of the Chronicle, remembered on this device. */
export function ChronicleFilter() {
  const { logFilter, chronicleCrafts, chronicleFinds } = useSettings();
  return (
    <>
    <div className="log-filters" role="radiogroup" aria-label="Show in the Chronicle">
      {CHRONICLE_FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          role="radio"
          aria-checked={logFilter === f.id}
          className={`log-filter ${logFilter === f.id ? 'active' : ''}`}
          onClick={() => updateSettings({ logFilter: f.id })}
        >
          {f.label}
        </button>
      ))}
    </div>
    <label className="log-crafts text-xs">
      <input type="checkbox" checked={chronicleCrafts} onChange={(e) => updateSettings({ chronicleCrafts: e.target.checked })} /> Fine crafts (Perfection, Beyond Peak)
    </label>
    <label className="log-crafts text-xs">
      <input type="checkbox" checked={chronicleFinds} onChange={(e) => updateSettings({ chronicleFinds: e.target.checked })} /> Rare finds (gathering, puppets, drops)
    </label>
    </>
  );
}

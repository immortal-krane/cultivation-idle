import { ITEMS } from '../../data/items';
import { compareItems, itemName } from '../../data/itemNames';
import { TEMPER_MIN_HP_PCT } from '../../data/physiques';
import { useGame } from '../useGame';

/**
 * Food eaten while tempering instead of resting (XjoeCZ ate by hand every fifty seconds): one at the
 * start of a session when vitality is below the share chosen. Food only, so it adds no toxicity. On
 * every tab of the Physique page that tempers, the Body Road's among them.
 */
export function TemperFood() {
  const game = useGame();
  const s = game.state;
  const eat = s.physique.autoEat ?? { itemId: null, thresholdPct: 50 };
  const foods = Object.keys(s.bank).filter((id) => ITEMS[id]?.food && s.bank[id] > 0).sort(compareItems);
  if (!foods.length && !eat.itemId) return null;
  return (
    <section className="panel row wrap">
      <strong>Eat while tempering</strong>
      <select aria-label="Food to eat while tempering" value={eat.itemId ?? ''} onChange={(e) => game.setTemperFood(e.target.value || null, eat.thresholdPct)}>
        <option value="">Nothing: rest instead</option>
        {eat.itemId && !foods.includes(eat.itemId) && <option value={eat.itemId}>{itemName(eat.itemId)} (0)</option>}
        {foods.map((id) => (
          <option key={id} value={id}>
            {itemName(id)} ({s.bank[id]})
          </option>
        ))}
      </select>
      <span className="muted">below</span>
      <input
        aria-label="Eat below this share of vitality"
        type="number"
        min={10}
        max={95}
        value={eat.thresholdPct}
        onChange={(e) => game.setTemperFood(eat.itemId, Number(e.target.value))}
        style={{ width: 70 }}
      />
      <span className="muted">% vitality</span>
      <span className="faint text-xs" style={{ flexBasis: '100%' }}>
        One at the start of a session, at most. Food adds no toxicity; if it cannot keep up, tempering still rests below {TEMPER_MIN_HP_PCT}%.
      </span>
    </section>
  );
}

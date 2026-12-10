// The three places a Dao is counted, told apart by one worked example (the Foundations audit,
// 8 Dec 2026). No game state: the wiki on the website shows it too. Words from
// engine/systems/foundationsUniverse.ts.
import { threeCountersExample } from '../engine/systems/foundationsUniverse';

/** One worked example: which activity moves which of the three Dao counters, and which survive rebirth. */
export function ThreeCountersExample() {
  const rows = threeCountersExample();
  return (
    <div className="col" style={{ gap: 4 }}>
      <p style={{ margin: 0 }}>
        <strong>Three places a Dao is counted, by one example.</strong>
      </p>
      <ul style={{ margin: 0 }}>
        {rows.map((r) => (
          <li key={r.where}>
            <strong>{r.where}.</strong> {r.moves} <em>Rebirth:</em> {r.rebirth}
          </li>
        ))}
      </ul>
    </div>
  );
}

import { fmt } from './format';

/**
 * A rounded number that shows itself in full on hover (the roadmap: "hover over 1.5K or 2.3M to see
 * 1,542 or 2,305,100"). Only where it is rounded: a number under a thousand has nothing to add.
 */
export function Num({ n, digits }: { n: number; digits?: number }) {
  const text = fmt(n, digits);
  const full = Math.floor(n).toLocaleString();
  if (Math.abs(n) < 1000 || !Number.isFinite(n)) return <>{text}</>;
  return (
    <span className="num-exact" title={full}>
      {text}
    </span>
  );
}

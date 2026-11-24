import { carryWords, type CarryThing } from '../engine/systems/legacy';

/** Says whether this reaches the next life. The words come from legacy.ts, beside rebirthState. */
export function CarryTag({ thing }: { thing: CarryThing }) {
  return <span className="tag carry-tag">{carryWords(thing)}</span>;
}

// One place with its second layer laid over it: everything is added after what is there, so nothing that was read is changed.
import type { Changed, Spot, SpotPerson, SpotThing } from '../spots/types';
import type { More } from './types';

const join = <T>(a: T[] | undefined, b: T[] | undefined): T[] | undefined => (a || b ? [...(a ?? []), ...(b ?? [])] : undefined);
const clean = <T extends object>(x: T): T => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined)) as T;
/** Without what is for the layout alone. */
const asOurs = <T>(x: object): T => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'by' && k !== 'model')) as T;

export function withMore(spot: Spot, more: More | undefined): Spot {
  if (!more) return spot;
  return clean<Spot>({
    ...spot,
    people: [
      ...spot.people.map((p): SpotPerson => {
        const m = more.people?.[p.id];
        return m ? clean<SpotPerson>({ ...p, lines: [...p.lines, ...(m.lines ?? [])], asks: join(p.asks, m.asks), offers: join(p.offers, m.offers), serves: join(p.serves, m.serves), goods: join(p.goods, m.goods), works: join(p.works, m.works) }) : p;
      }),
      ...(more.newPeople ?? []).map((p) => asOurs<SpotPerson>(p)),
    ],
    things: [
      ...spot.things.map((x): SpotThing => {
        const m = more.things?.[x.id];
        return m ? clean<SpotThing>({ ...x, text: [...x.text, ...(m.text ?? [])], asks: join(x.asks, m.asks), offers: join(x.offers, m.offers), serves: join(x.serves, m.serves), works: join(x.works, m.works), seat: x.seat ?? m.seat }) : x;
      }),
      ...(more.newThings ?? []).map((x) => asOurs<SpotThing>(x)),
    ],
    changed: join(spot.changed, more.changed?.map((c) => asOurs<Changed>(c))),
  });
}

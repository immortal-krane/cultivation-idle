// What has been written for places whose second layer the owner has already read (more/<land>.ts): it waits here, group by group, and is
// laid over that layer once its name is in the list of what they have said yes to. NOTHING OF THE GAME MAY IMPORT THIS FOLDER.
import { DEF_LISTS, type More, type MorePerson, type MoreThing } from '../../../works/types';

/** One group of new words, by its name in the list of words to read (docs/world-plan/finish/). */
export interface Waiting { id: string; more: More[] }

const join = <T>(a: T[] | undefined, b: T[] | undefined): T[] | undefined => (a || b ? [...(a ?? []), ...(b ?? [])] : undefined);
const clean = <T extends object>(x: T): T => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined)) as T;
const person = (p: MorePerson, m: MorePerson): MorePerson => ({ lines: join(p.lines, m.lines), asks: join(p.asks, m.asks), offers: join(p.offers, m.offers), serves: join(p.serves, m.serves), goods: join(p.goods, m.goods), works: join(p.works, m.works) });
const thing = (x: MoreThing, m: MoreThing): MoreThing => ({ text: join(x.text, m.text), asks: join(x.asks, m.asks), offers: join(x.offers, m.offers), serves: join(x.serves, m.serves), works: join(x.works, m.works), seat: x.seat ?? m.seat });

/** One place's second layer with something laid over it. Whoever came with that layer is found among its new people and things. */
export function over(base: More, m: More): More {
  const newPeople = base.newPeople?.map((p) => (m.people?.[p.id] ? clean({ ...p, ...person(p, m.people[p.id]) }) as typeof p : p));
  const newThings = base.newThings?.map((x) => (m.things?.[x.id] ? clean({ ...x, ...thing(x, m.things[x.id]) }) as typeof x : x));
  const people = { ...base.people }, things = { ...base.things };
  for (const [id, p] of Object.entries(m.people ?? {})) if (!base.newPeople?.some((x) => x.id === id)) people[id] = clean(person(people[id] ?? {}, p));
  for (const [id, x] of Object.entries(m.things ?? {})) if (!base.newThings?.some((y) => y.id === id)) things[id] = clean(thing(things[id] ?? {}, x));
  return clean<More>({
    ...base, people, things, newPeople: join(newPeople, m.newPeople), newThings: join(newThings, m.newThings), changed: join(base.changed, m.changed), tasks: join(base.tasks, m.tasks),
    ...Object.fromEntries(DEF_LISTS.map((k) => [k, join<unknown>(base[k], m[k])])),
  });
}

/** A land's second layer with every group laid over it that has a yes. */
export const layOver = (base: More[], waiting: Waiting[], yes: string[]): More[] =>
  waiting.filter((w) => yes.includes(w.id)).flatMap((w) => w.more).reduce((all, m) => (all.some((b) => b.id === m.id) ? all.map((b) => (b.id === m.id ? over(b, m) : b)) : [...all, m]), base);

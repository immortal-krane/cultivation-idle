// The shape of the lore of the Steam world: who and what can be spoken to or read, by the ids of the owner's document
// (docs/world-plan/LORE-TO-READ.md). Text only; what is done with it is doorLore.ts.

export interface Gift { itemId: string; qty: number }

/** Something they want brought. `id` is the place in the save's store that counts its steps (engine/systems/known.ts). */
export interface Wish {
  id: string;
  /** How they ask, in their own words. */
  says?: string;
  /** What is to be done, as the document puts it. */
  does?: string;
  /** What is given, any one of these ways. */
  gives: Gift[][];
  /** How many times over, once when left out; `daily`: no more than once a day of the game's calendar. */
  times?: number;
  daily?: true;
  /** The thing it is given at, when it is not given to them. */
  at?: string;
  /** What happens when the last of it is given. */
  end?: string;
}

export interface LorePerson {
  id: string;
  name: string;
  who: string;
  land: string;
  lines: string[];
  /** Of the Returning Lamp: what they do, then what is noticed of them on later days. */
  about?: string[];
  /** Of an order: the order they speak for. */
  order?: { name: string; kind: string; history: string; custom: string };
  wish?: Wish;
  /** What they would have done rather than brought (tasks/list.ts). */
  offers?: string[];
}

export interface LoreThing {
  id: string;
  title: string;
  land: string;
  /** Its pages, each a few short pieces. */
  parts: string[][];
  /** Something that can be asked about it, and the answer. */
  asked?: { label: string; answer: string };
}

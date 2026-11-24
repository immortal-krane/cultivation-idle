// Lines that remember (NPC dialogue pass). A pool of lines, some with a condition over what the game
// already remembers about you and that person. The picker prefers lines whose condition holds over
// the plain rotation, and walks through them one after another so the same line never comes twice
// in a row (a lone fitting line trades turns with the plain ones). It reads memory only: nothing here is saved.

export interface Line<C> {
  text: string;
  /** Holds when this line fits what the game remembers. A line with none is part of the plain rotation. */
  when?: (c: C) => boolean;
}

/** The lines that fit now: the conditional ones that hold, or else the plain ones. */
export function fitting<C>(lines: Line<C>[], ctx: C): Line<C>[] {
  const hit = lines.filter((l) => l.when && l.when(ctx));
  return hit.length ? hit : lines.filter((l) => !l.when);
}

/** A small stable hash, so each speaker starts the rotation in a different place. */
export function saltOf(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * The line for this turn of the rotation. `turn` goes up by one each time this speaker talks, so while
 * the pool holds two or more lines, no turn repeats the one before it. `salt` offsets the start.
 */
export function pickLine<C>(lines: Line<C>[], ctx: C, turn: number, salt = 0): string | null {
  const hit = lines.filter((l) => l.when && l.when(ctx));
  const plain = lines.filter((l) => !l.when);
  const n = Math.max(0, turn);
  if (hit.length >= 2 || (hit.length === 1 && !plain.length)) return hit[(n + salt) % hit.length].text;
  if (hit.length === 1) {
    // One line fits: it leads, and the plain rotation fills the turns between, so it is not said every time.
    return n % 2 === 0 ? hit[0].text : plain[(Math.floor(n / 2) + salt) % plain.length].text;
  }
  return plain.length ? plain[(n + salt) % plain.length].text : null;
}

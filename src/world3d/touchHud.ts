/**
 * The phone's walking controls, as rules (TouchControls.tsx): which buttons stand where, what the
 * one contextual button does, and when the cluster is in a fight. Pure, so they are tested without a
 * finger (touchHud.test.ts).
 *
 * The cluster keeps its places. Strike is always the big button in the corner and Jump always the
 * one above it. In a fight Roll takes the place beside Strike and Burst the one above it (Guard,
 * on the sword path, beside Burst); out of one, the place beside Strike is the one thing you can do
 * where you stand (talk, go in, gather, ride). A button is known by what it does, never by its
 * place, so one that changes under a thumb is a new button and the old press does nothing.
 */

/** One thing the contextual button can do: `verb` on the button, `label` its full name. */
export interface ContextOption {
  key: string;
  verb: string;
  label: string;
  /** Who or what it is done to, shown under the verb ("Elder Mo"). */
  target?: string;
  run: () => void;
}

/** How long the cluster stays in its fighting layout after the last sign of a fight, in seconds. */
export const FIGHT_LINGER_SEC = 3;

/**
 * Whether the cluster shows its fighting buttons. A fight is something in reach, something coming
 * for you, heaven's storm overhead (rolling clears a bolt's mark) or a raid at the gate; it lingers
 * a moment after the last sign, so the buttons do not flicker as a beast steps in and out of reach.
 */
export function inFight(now: number, signs: { target: boolean; threatened: boolean; storm: boolean; raid: boolean }, lastSign: number): { fighting: boolean; lastSign: number } {
  const sign = signs.target || signs.threatened || signs.storm || signs.raid;
  const last = sign ? now : lastSign;
  return { fighting: sign || now - last < FIGHT_LINGER_SEC, lastSign: last };
}

/** What a gathering spot's button says: the tree is cut, the ore mined, the rest gathered. */
export function gatherVerb(kind: string): string {
  return kind === 'tree' ? 'Cut' : kind === 'ore' ? 'Mine' : 'Gather';
}

/** A short word for a secret's search ("Search the cairn" is Search; "Open the urn" is Open). */
export function firstWord(phrase: string): string {
  return phrase.split(' ')[0];
}

/**
 * The buttons of the cluster and where each stands, by what it does. Places are fixed: `strike`
 * bottom right, `jump` above it, `beside` left of Strike, `above` left of Jump, `far` left of that.
 */
export type Slot = 'strike' | 'jump' | 'beside' | 'above' | 'far';
export interface ClusterButton {
  slot: Slot;
  action: 'strike' | 'jump' | 'roll' | 'burst' | 'guard' | 'context';
}

export function cluster(fighting: boolean, opts: { guard: boolean; context: boolean }): ClusterButton[] {
  const out: ClusterButton[] = [
    { slot: 'strike', action: 'strike' },
    { slot: 'jump', action: 'jump' },
  ];
  if (fighting) {
    out.push({ slot: 'beside', action: 'roll' }, { slot: 'above', action: 'burst' });
    if (opts.guard) out.push({ slot: 'far', action: 'guard' });
  } else if (opts.context) out.push({ slot: 'beside', action: 'context' });
  return out;
}

/** The capitalised words of an art's name, its possessives dropped ("Heaven's Wrath" is Heaven, Wrath). */
function nameWords(name: string): string[] {
  const words = name
    .replace(/[’']s\b/g, '')
    .split(/[\s-]+/)
    .filter((w) => /^[A-Z]/.test(w));
  return words.length ? words : [name];
}

/** An art's initials for its slot ("Heaven's Wrath Lightning" is HW), so two arts drawn alike still differ. */
export function initials(name: string): string {
  return nameWords(name)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/** The longer mark: the first word's initial and the second word's first two letters (CPi). */
function longMark(name: string): string {
  const w = nameWords(name);
  return w.length > 1 ? `${w[0][0]}${w[1].slice(0, 2)}` : name.slice(0, 3);
}

/**
 * The marks of the arts on one belt, by slot: their initials, made longer where two would read the
 * same ("Cloud-Piercing Thrust" and "Cloud-Parting Palm" are CPi and CPa, not CP twice), and
 * numbered by slot if even those match.
 */
export function beltMarks(names: (string | null)[]): (string | null)[] {
  const short = names.map((n) => (n ? initials(n) : null));
  return short.map((m, i) => {
    const name = names[i];
    if (!m || !name || short.filter((x) => x === m).length < 2) return m;
    const longer = longMark(name);
    const clash = names.some((other, j) => j !== i && !!other && short[j] === m && longMark(other) === longer);
    return clash ? `${m}${i + 1}` : longer;
  });
}

/** What a cooling art says, for its name and its face: the whole seconds left, never "0". */
export function coolingSeconds(wait: number): number {
  return Math.max(1, Math.ceil(wait));
}

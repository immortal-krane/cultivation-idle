/**
 * The spirit root a cultivator is born with, held on the device until they are born.
 *
 * A character is not saved until it is created, so the roll lived only in the page: reloading it
 * rolled again for free, and a player wrote that they reloaded twice to get the root they wanted.
 * The roll, the generator it came from and the tests used are now kept here, so a reload shows the
 * same fate with the same tests left, and the rest of the draft with it. Keyed by save slot and
 * life, so a new life rolls afresh.
 * Browser storage can be cleared, but that is a wipe, not a reload.
 */

export interface BirthRoll<F> {
  seed: number;
  fate: F;
  used: number;
  /**
   * The rest of the choices so far (roadmap stage 39, review F49): name, gender, race, manual, path
   * and the step you were on, so a reload loses nothing. Checked by the screen that reads it.
   */
  draft?: unknown;
  /**
   * A fate kept aside while the tests are spent (roadmap stage 55): some players rolled again and
   * again and lost a start they liked. Swapping it back costs no test. First life only.
   */
  kept?: F;
}

const keyFor = (storageKey: string, lives: number) => `ascendant-dao:birth:${storageKey}:${lives}`;

export function loadBirthRoll<F>(storageKey: string, lives: number, valid: (fate: unknown) => fate is F): BirthRoll<F> | null {
  try {
    const raw = localStorage.getItem(keyFor(storageKey, lives));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<BirthRoll<unknown>>;
    if (typeof v.seed !== 'number' || typeof v.used !== 'number' || !valid(v.fate)) return null;
    return { seed: v.seed, fate: v.fate, used: v.used, draft: v.draft, kept: valid(v.kept) ? v.kept : undefined };
  } catch {
    return null;
  }
}

export function saveBirthRoll<F>(storageKey: string, lives: number, roll: BirthRoll<F>): void {
  try {
    localStorage.setItem(keyFor(storageKey, lives), JSON.stringify(roll));
  } catch {
    // Storage refused (a private window): the roll lasts as long as the page does.
  }
}

export function clearBirthRoll(storageKey: string, lives: number): void {
  try {
    localStorage.removeItem(keyFor(storageKey, lives));
  } catch {
    // Nothing to clear.
  }
}

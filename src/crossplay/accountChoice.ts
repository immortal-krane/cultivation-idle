/**
 * The first account screen of the Steam edition, and linking a Steam cultivator to an account
 * (docs/CROSSPLAY-DESIGN.md, "Linking without losing a cultivator").
 *
 * Rule one: nothing is merged and nothing is overwritten while linking. A cultivator that exists only
 * on the PC and one that exists only on the account are two cultivators, and both are kept until the
 * player chooses. The same cultivator on both (same identity: the moment it was first made) is one
 * cultivator in two copies, and the ordinary sync rules (platform/syncRules.ts) decide between copies.
 *
 * The website already does this for a device save brought into an account (session.ts, the claim),
 * but only onto an empty account. Here a PC cultivator goes into the first free slot beside what the
 * account holds, so having played both editions never forces a choice of which to lose.
 */

export interface CharacterCard {
  /** Stable across lives (handoff.ts, identity). */
  identity: number;
  name: string;
  realm: number;
  stage: number;
  realmName: string;
  /** The account slot, or null for a cultivator only on this PC. */
  slot: number | null;
  /** Wall-clock ms it was last played. */
  lastPlayed: number;
  where: 'account' | 'pc' | 'both';
}

export type LinkStep =
  /** The same cultivator is on the account: open the slot; syncRules decides between the copies. */
  | { kind: 'same'; slot: number }
  /** A cultivator only on this PC: offer it into this free slot. Nothing on the account changes. */
  | { kind: 'newSlot'; slot: number }
  /** The account is full: the PC cultivator stays on the PC, playable, until the player frees a slot. */
  | { kind: 'full' };

/** How a cultivator on this PC goes onto the account. Never onto an occupied slot. */
export function linkStep(pc: { identity: number }, account: { identity: number; slot: number }[], maxSlots: number): LinkStep {
  const same = account.find((a) => a.identity === pc.identity);
  if (same) return { kind: 'same', slot: same.slot };
  const used = new Set(account.map((a) => a.slot));
  for (let i = 0; i < maxSlots; i++) if (!used.has(i)) return { kind: 'newSlot', slot: i };
  return { kind: 'full' };
}

/**
 * The cards the first screen shows: every cultivator on the account and every one only on this PC,
 * each once, newest first. A PC copy of an account cultivator shows as one card ('both').
 */
export function accountCards(pc: Omit<CharacterCard, 'slot' | 'where'>[], account: Omit<CharacterCard, 'where'>[]): CharacterCard[] {
  const out: CharacterCard[] = account.map((a) => ({ ...a, where: 'account' as const }));
  for (const p of pc) {
    const twin = out.find((c) => c.identity === p.identity);
    if (twin) {
      twin.where = 'both';
      twin.lastPlayed = Math.max(twin.lastPlayed, p.lastPlayed);
    } else out.push({ ...p, slot: null, where: 'pc' });
  }
  return out.sort((a, b) => b.lastPlayed - a.lastPlayed || (a.slot ?? 99) - (b.slot ?? 99));
}

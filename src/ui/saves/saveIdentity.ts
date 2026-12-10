// The Foundations audit, 8 Dec 2026: before a save is overwritten, deleted, loaded, imported or a cloud
// conflict is settled, each save is named by who, how far, which life, and when it was last played,
// so two copies of one cultivator are told apart by more than a name.
import { realmStageName } from '../../data/realms';
import { duration } from '../format';

export interface SaveWho {
  name: string;
  realm: number;
  stage: number;
  /** Which life (the first is 1), when known. The account's roster does not hold it. */
  life?: number;
  /** When it was last saved, epoch ms. */
  at: number;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "10 Dec, 14:05", in this device's time. */
export function savedStamp(at: number): string {
  const d = new Date(at);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** "2h 5m ago", "just now", or "in the future" for a clock set ahead on another device. */
export function playedAgo(at: number, now: number): string {
  const sec = (now - at) / 1000;
  if (sec < -60) return 'later than this device’s clock';
  if (sec < 60) return 'just now';
  return `${duration(sec)} ago`;
}

/** "Lin Yuan · Core Formation, Stage 3 · life 4 · last played 2h 5m ago (10 Dec, 14:05)". */
export function saveIdentity(who: SaveWho, now: number): string {
  const parts = [who.name || 'Nameless Cultivator', realmStageName(who.realm, who.stage)];
  if (who.life) parts.push(`life ${who.life}`);
  parts.push(`last played ${playedAgo(who.at, now)} (${savedStamp(who.at)})`);
  return parts.join(' · ');
}

/** A save read for the save tools (platform/savePreview.ts), as named above. */
export function whoOfSummary(s: { name: string; realm: number; stage: number; life: number; savedAt: number }): SaveWho {
  return { name: s.name, realm: s.realm, stage: s.stage, life: s.life, at: s.savedAt };
}

/** The question before one save replaces another, both named, and the way back. */
export function replaceQuestion(incoming: SaveWho, current: SaveWho | null, now: number, verb = 'Put in place'): string {
  const coming = `${verb}: ${saveIdentity(incoming, now)}.`;
  if (!current) return `${coming} Nothing is there now.`;
  return `${coming} Replaced: ${saveIdentity(current, now)}. The one replaced is kept under Earlier copies first, so this can be undone.`;
}

/**
 * The question before a cultivator is deleted from the account. Deleting keeps no copy anywhere
 * (platform/session.ts deleteCharacter clears the account row and this device's save), so the way
 * back is a file saved first.
 */
export function deleteQuestion(who: SaveWho, now: number): string {
  return `Delete ${saveIdentity(who, now)}? Everything they have done is lost, on every device, and no copy is kept. To keep a way back, Continue with them and use Save as a file in Settings first.`;
}

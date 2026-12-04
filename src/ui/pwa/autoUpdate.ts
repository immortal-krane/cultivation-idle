import type { SessionStatus } from '../../platform/session';

/**
 * Whether a new version that is waiting can take over by itself, with no prompt: only out of the game,
 * where a reload loses nothing. On the cultivator list, the main menu or the signed-out screen, and
 * not while something is being typed (an email, a name) or a choice is being made (which save to keep,
 * a new password).
 *
 * A device left on an old version could not open a save a newer one had written, and its "Reload"
 * only reloaded the old version (InvisibleOP, PC and phone, 2026-12-04; a dozen players were still
 * writing saves from versions days old). Taken over on the menu, the old version goes as soon as the
 * new one is ready.
 */
export function quietToUpdate(status: SessionStatus, inGame: boolean, typing: boolean): boolean {
  if (inGame || typing) return false;
  return status === 'roster' || status === 'signedOut' || status === 'loading' || status === 'elsewhere';
}

/** Whether the focus is in a field being typed in. */
export function typingNow(): boolean {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['button', 'checkbox', 'radio', 'submit'].includes((el as HTMLInputElement).type));
}

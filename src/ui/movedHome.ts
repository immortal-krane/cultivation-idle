// Helpers for src/ui/MovedNotice.tsx, kept apart so that file holds only components.

/**
 * The game's own address since 2026-10-01 is ascendantdao.com; ascendant-dao.pages.dev still serves
 * the same build and stays up, because a save made without an account lives in that address's
 * browser storage and does not follow the domain. This says so, there and nowhere else.
 */
export const NEW_HOME = 'https://ascendantdao.com/';
const OLD_HOST = 'ascendant-dao.pages.dev';

/** True on the old address, where the notice belongs. */
export function onOldAddress(hostname: string): boolean {
  return hostname === OLD_HOST;
}

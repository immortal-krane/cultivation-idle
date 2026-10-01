import { describe, expect, it } from 'vitest';
import { NEW_HOME, onOldAddress } from './movedHome';

// The pointer to ascendantdao.com shows on the old pages.dev address and nowhere else: not on the
// domain itself, not on itch, not in development.
describe('the notice that the game has moved', () => {
  it('shows only on the old address', () => {
    expect(onOldAddress('ascendant-dao.pages.dev')).toBe(true);
    for (const host of ['ascendantdao.com', 'www.ascendantdao.com', 'html-classic.itch.zone', 'localhost', '127.0.0.1', 'abc123.ascendant-dao.pages.dev']) {
      expect(onOldAddress(host), host).toBe(false);
    }
  });

  it('points at the game’s own domain', () => {
    expect(NEW_HOME).toBe('https://ascendantdao.com/');
  });
});

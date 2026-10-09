import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DISCORD_INVITE, DISCORD_SHORT } from './links';

describe('the Discord links', () => {
  it('is a permanent discord.gg invite, or not yet set', () => {
    if (!DISCORD_INVITE) return;
    expect(DISCORD_INVITE).toMatch(/^https:\/\/discord\.(gg|com\/invite)\/[A-Za-z0-9-]+$/);
  });

  it('forwards the short link to the same invite, ahead of the app shell', () => {
    expect(DISCORD_SHORT).toBe('https://ascendantdao.com/discord');
    const lines = readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    const discord = lines.findIndex((l) => l.startsWith('/discord '));
    if (!DISCORD_INVITE) {
      expect(discord, 'a /discord redirect with no invite to point it at').toBe(-1);
      return;
    }
    expect(discord, 'no /discord redirect in public/_redirects').toBeGreaterThanOrEqual(0);
    expect(lines[discord].split(/\s+/)).toEqual(['/discord', DISCORD_INVITE, '302']);
    // First match wins: it must come before the catch-all that serves the app.
    expect(discord).toBeLessThan(lines.findIndex((l) => l.startsWith('/*')));
  });
});

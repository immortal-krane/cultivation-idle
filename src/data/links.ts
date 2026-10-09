/**
 * Where the game's community lives. The Discord invite is a permanent one (Server Settings →
 * Invites, never expiring); `ascendantdao.com/discord` forwards to it too (public/_redirects,
 * checked against this by links.test.ts). Empty until the server exists: every Discord button
 * hides itself then, rather than leading nowhere.
 */
export const DISCORD_INVITE = 'https://discord.gg/MGAFPWNq7Q';

/** The short link to share anywhere: it forwards to the invite, and can be changed without a release. */
export const DISCORD_SHORT = 'https://ascendantdao.com/discord';

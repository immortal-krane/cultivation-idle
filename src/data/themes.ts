/**
 * The themes a player can pick under Settings, and the accent colour on top (the owner's picks,
 * 2026-10-23). The colours themselves are in src/themes.css, where `npm run contrast` checks every
 * theme with every accent; this is only what they are called.
 */

export const THEMES = [
  { id: 'lacquer', name: 'Lacquer and Jade', description: 'Black lacquer, aged gold and jade. The game as it was painted.' },
  { id: 'indigo', name: 'Moonlit Indigo', description: 'Night-blue lacquer with a silver-blue light. Cooler and calmer.' },
  { id: 'cinnabar', name: 'Cinnabar Hall', description: 'Warm red-brown lacquer and gold, like a sect hall at lamp-light.' },
  { id: 'contrast', name: 'High Contrast', description: 'The darkest ground, the brightest text and the strongest edges, for reading with ease.' },
  { id: 'mist', name: 'Jade Mist', description: 'A softer grey-green ground and gentler gold. Less stark, still dark.' },
  { id: 'plum', name: 'Plum Blossom', description: 'Deep plum lacquer with blossom-pink light. A thank-you for supporters.', supporter: true },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];

/** The highlight of buttons, progress and good news. 'theme' is each theme's own. */
export const ACCENTS = [
  { id: 'theme', name: 'The theme’s own' },
  { id: 'jade', name: 'Jade' },
  { id: 'azure', name: 'Azure' },
  { id: 'gold', name: 'Gold' },
  { id: 'violet', name: 'Violet' },
] as const;
export type AccentId = (typeof ACCENTS)[number]['id'];

export const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);
export const isAccent = (v: unknown): v is AccentId => ACCENTS.some((a) => a.id === v);

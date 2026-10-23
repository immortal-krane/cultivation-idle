/**
 * Page shortcuts (the roadmap): Alt and a number goes straight to a page, from anywhere, as long as
 * the page has opened. Ctrl+K (or Cmd+K) opens quick search (ui/QuickSearch.tsx).
 */
export const PAGE_SHORTCUTS: { key: string; page: string; name: string }[] = [
  { key: '1', page: 'cultivation', name: 'Cultivation' },
  { key: '2', page: 'dao', name: 'Dao' },
  { key: '3', page: 'combat', name: 'Combat' },
  { key: '4', page: 'bank', name: 'Storage Ring' },
  { key: '5', page: 'world', name: 'The World' },
  { key: '6', page: 'sect', name: 'Sects' },
  { key: '7', page: 'codex', name: 'Codex' },
  { key: '8', page: 'guide', name: 'Guide' },
  { key: '9', page: 'settings', name: 'Settings' },
];

/** Whether a key press belongs to whatever is being typed in, and so is not a shortcut. */
export function typing(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
}

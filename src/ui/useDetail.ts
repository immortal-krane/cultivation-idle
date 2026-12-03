import { useEffect } from 'react';
import { detailId, type DetailLevel } from '../data/detail';
import { useSettings } from '../platform/settings';

/**
 * The current detail level, for the handful of places that need to choose different WORDS rather
 * than simply show less.
 *
 * Most of the interface should use the `detail-2` / `detail-3` classes instead: a CSS rule costs
 * nothing, needs no re-render, and cannot be forgotten by a component that does not subscribe.
 * Reach for this only when Simple wants a shorter sentence rather than a subset of the same one.
 */
export function useDetail(): DetailLevel {
  return useSettings().detail;
}

/**
 * Keep `data-detail` on <html> in step with the setting.
 *
 * On the document element rather than on `.app`, because character creation, the title screen and
 * every dialog live outside `.app`, and those are some of the densest screens in the game.
 */
export function useDetailAttribute(): void {
  const { detail: level, reducedMotion, flashes, theme, accent, textSize, compactHeader, compactView } = useSettings();
  // Tighter spacing everywhere (index.css, data-view), for a player who knows the pages.
  useEffect(() => {
    if (compactView) document.documentElement.dataset.view = 'compact';
    else delete document.documentElement.dataset.view;
  }, [compactView]);
  // A shorter band at the top of each page (layout.css, data-header).
  useEffect(() => {
    if (compactHeader) document.documentElement.dataset.header = 'compact';
    else delete document.documentElement.dataset.header;
  }, [compactHeader]);
  useEffect(() => {
    document.documentElement.dataset.detail = detailId(level);
  }, [level]);
  // The in-game Reduced motion switch, as an attribute every stylesheet can read. Until now it was
  // honoured only by components that happened to subscribe to it, which meant every new CSS
  // animation had to remember to — and the monster portraits, page transitions and reward bursts
  // added since would each have been one more place to forget. One rule in index.css now stills
  // all of them.
  useEffect(() => {
    if (reducedMotion) document.documentElement.dataset.motion = 'reduced';
    else delete document.documentElement.dataset.motion;
  }, [reducedMotion]);
  // Flashes and shake off (roadmap stage 61, Release 2): one attribute, read by index.css.
  useEffect(() => {
    if (!flashes) document.documentElement.dataset.flash = 'off';
    else delete document.documentElement.dataset.flash;
  }, [flashes]);
  // The theme and accent (src/themes.css), on the document for the same reason: dialogs and the
  // title screen are outside `.app`. The browser's bar follows the ground colour on a phone.
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'lacquer') delete root.dataset.theme;
    else root.dataset.theme = theme;
    if (accent === 'theme') delete root.dataset.accent;
    else root.dataset.accent = accent;
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  }, [theme, accent]);
  useEffect(() => {
    if (textSize === 'normal') delete document.documentElement.dataset.text;
    else document.documentElement.dataset.text = textSize;
  }, [textSize]);
}

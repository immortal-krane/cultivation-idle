/**
 * The tab you chose, brought whole into view (UI audit, 2026-12-21).
 *
 * On a phone a tab strip scrolls sideways and fades at its edges, and the last tab in sight is often
 * half under the fade. Pressing it opened its page and left its name hidden, so nothing on screen
 * said where you were. Moves the strip only, sideways, never the page.
 */

/** Clear of the edge fade (28px, layout.css), with a little of the next tab still showing. */
const ROOM = 36;

export function showTab(tab: Element) {
  const strip = tab.closest('.tabs, .room-tabs');
  if (!strip || strip.scrollWidth <= strip.clientWidth) return;
  const at = tab.getBoundingClientRect();
  const seen = strip.getBoundingClientRect();
  // The strip snaps to the start of a tab (layout.css), so it is sent to one: anywhere between two
  // and the browser would pull it back, as far as leaving the chosen tab hidden again.
  const starts = [...strip.querySelectorAll('button')].map((b) => b.getBoundingClientRect().left - seen.left + strip.scrollLeft);
  if (at.left < seen.left + ROOM) {
    const want = strip.scrollLeft + at.left - seen.left - ROOM;
    strip.scrollLeft = Math.max(0, ...starts.filter((x) => x <= want));
  } else if (at.right > seen.right - ROOM) {
    const want = strip.scrollLeft + at.right - seen.right + ROOM;
    strip.scrollLeft = starts.find((x) => x >= want) ?? strip.scrollWidth;
  }
}

/** Every tab strip in the game, by one listener. Returns the undo, for a test. */
export function keepChosenTabInView(target: Document = document) {
  const onPress = (e: Event) => {
    const tab = (e.target as Element | null)?.closest?.('.tabs button');
    if (tab) showTab(tab);
  };
  target.addEventListener('click', onPress);
  return () => target.removeEventListener('click', onPress);
}

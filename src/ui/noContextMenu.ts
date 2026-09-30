/**
 * No right-click menu over the game.
 *
 * "Back, Reload, Save as, Inspect" over a cultivator's meditation is a web page showing through.
 * Text fields keep theirs, because pasting a name or a code is what that menu is for there.
 * Returns the undo, for a test.
 */
export function refuseContextMenu(target: Document = document) {
  const onMenu = (e: Event) => {
    const el = e.target as Element | null;
    if (el?.closest?.('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
  };
  target.addEventListener('contextmenu', onMenu);
  return () => target.removeEventListener('contextmenu', onMenu);
}

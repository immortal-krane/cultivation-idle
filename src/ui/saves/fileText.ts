// Getting a save out of the game as text: to the clipboard, or as a file. Kept apart from the
// components (SaveTools.tsx, SettingsPage.tsx) so fast refresh can reload those on their own.

/** Copy text to the clipboard. Whether it worked: itch's frame refuses the clipboard API. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard) throw new Error('no clipboard API');
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // itch.io runs the game in a frame that is not allowed the clipboard API. The old way of copying,
    // from a selected text box, still works there.
    const box = document.createElement('textarea');
    box.value = text;
    box.setAttribute('readonly', '');
    box.style.position = 'fixed';
    box.style.left = '-9999px';
    document.body.appendChild(box);
    box.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    box.remove();
    return ok;
  }
}

/** Save text as a file the player keeps. */
export function downloadText(text: string, name: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `ascendant-dao-${name.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase() || 'save'}-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

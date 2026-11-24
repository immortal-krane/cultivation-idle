/**
 * The player's latest choice of save to bring in: pasted text or an opened file. Reading a file
 * takes a moment, and a slow first file used to land after a second file, or after text pasted
 * meanwhile, and replace it, so the preview and the Replace button described an older choice than
 * the one on screen (bug sprint 2026-11-24, finding 7). Each choice takes a ticket; only the newest
 * ticket's result is shown.
 */
export function latestChoice() {
  let newest = 0;
  return {
    /** A new choice: any read still under way for an older one is now stale. */
    take(): number {
      return ++newest;
    },
    isLatest(ticket: number): boolean {
      return ticket === newest;
    },
  };
}

/** Read a chosen file and hand its text on only if it is still the latest choice; a failed read says so. */
export async function readLatest(
  choice: ReturnType<typeof latestChoice>,
  file: { text(): Promise<string> },
  onText: (t: string) => void,
  onError: (reason: string) => void,
): Promise<void> {
  const ticket = choice.take();
  try {
    const t = await file.text();
    if (choice.isLatest(ticket)) onText(t);
  } catch {
    if (choice.isLatest(ticket)) onError('That file could not be read. Try opening it again, or paste the save as text.');
  }
}

import updates from '../data/updates.json';

/**
 * The update log (Settings, data/updates.json from the devlogs): which update this device last
 * read, so a returning player is told there is something new and the newest is marked.
 */
const KEY = 'ascendant-dao:updates-seen';

export interface UpdateEntry {
  date: string;
  title: string;
  intro: string;
  sections: { heading: string; items: string[] }[];
  next: string;
}

export const UPDATES = updates as UpdateEntry[];

/** The newest update's key: its date and title, since two can share a day. */
export const latestUpdate = () => (UPDATES[0] ? `${UPDATES[0].date} ${UPDATES[0].title}` : '');

export function updateUnread(): boolean {
  try {
    const seen = localStorage.getItem(KEY);
    // A device that has never kept the mark (a newcomer, or the first build to have the log):
    // everything so far counts as read, so the dot means "since you last looked", never "ever".
    if (seen === null) {
      markUpdatesRead();
      return false;
    }
    return !!latestUpdate() && seen !== latestUpdate();
  } catch {
    return false;
  }
}

export function markUpdatesRead(): void {
  try {
    localStorage.setItem(KEY, latestUpdate());
  } catch {
    // Storage refused: the mark comes back, which is harmless.
  }
}

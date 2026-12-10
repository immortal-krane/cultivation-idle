// The walk's way out, always in sight on a phone (the Foundations audit, 8 Dec 2026). A computer
// has Leave in its corner; a phone kept it behind the menu, so a finger had no visible exit. This is
// what the phone's corner button says: one short word on its face, and its whole meaning to a reader.

/** Leave as it means here (WalkMode.tsx, leaveWords): its words and what it does. */
export interface LeaveWords {
  label: string;
  hint: string;
}

/**
 * The corner button's face and its accessible name. `armed`: a first press under a storm or a raid
 * has only warned (WalkMode.tsx, leave), so the face asks for the second press it needs.
 */
export function cornerLeave(words: LeaveWords, armed: boolean): { text: string; label: string } {
  return armed
    ? { text: 'Leave again', label: `${words.label}: press again to go. ${words.hint}` }
    : { text: 'Leave', label: `${words.label}. ${words.hint}` };
}

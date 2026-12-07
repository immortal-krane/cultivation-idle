import { typing } from './shortcuts';

// Number keys for choices (the roadmap's stage 52): pressing n picks the choice marked
// `data-choice={n}` (ui/choiceKeys.tsx draws the number), apart so that file holds only components.

const visible = (el: Element) => (el as HTMLElement).offsetParent !== null;

/** Press the choice numbered by this key, if there is exactly one place it can mean. Whether it did. */
export function pressChoice(e: KeyboardEvent): boolean {
  // A key held down repeats: only a fresh press picks, so holding a key never answers anything.
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e) || !/^[1-9]$/.test(e.key)) return false;
  const lists = [...document.querySelectorAll('[data-choices]')].filter(visible);
  const inWindow = lists.filter((l) => l.closest('dialog[open], [role="dialog"]'));
  const scope = inWindow.length ? inWindow[inWindow.length - 1] : lists.length === 1 ? lists[0] : null;
  // Answers that have only just appeared (the story's, StoryWindow ARMING_MS) cannot be picked yet.
  if (scope?.hasAttribute('data-arming')) return false;
  const button = scope?.querySelector<HTMLButtonElement>(`[data-choice="${e.key}"]`);
  if (!button || button.disabled) return false;
  e.preventDefault();
  button.click();
  return true;
}

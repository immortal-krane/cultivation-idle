import { typing } from './shortcuts';

// Number keys for choices (the roadmap's stage 52): a window or list of choices marks itself
// `data-choices` and each choice `data-choice={n}`; pressing n picks it. The one to answer is the
// choices in an open window first (the story), else the only list of choices on the page.

/** The small number shown on a choice, so the key is never a secret. */
export function ChoiceKey({ n }: { n: number }) {
  return (
    <span className="choice-key" aria-hidden="true">
      {n}
    </span>
  );
}

const visible = (el: Element) => (el as HTMLElement).offsetParent !== null;

/** Press the choice numbered by this key, if there is exactly one place it can mean. Whether it did. */
export function pressChoice(e: KeyboardEvent): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey || typing(e) || !/^[1-9]$/.test(e.key)) return false;
  const lists = [...document.querySelectorAll('[data-choices]')].filter(visible);
  const inWindow = lists.filter((l) => l.closest('dialog[open], [role="dialog"]'));
  const scope = inWindow.length ? inWindow[inWindow.length - 1] : lists.length === 1 ? lists[0] : null;
  const button = scope?.querySelector<HTMLButtonElement>(`[data-choice="${e.key}"]`);
  if (!button || button.disabled) return false;
  e.preventDefault();
  button.click();
  return true;
}

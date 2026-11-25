// What was typed into quick search's stand-in box (ui/LazyWait.tsx, QuickSearchShell) before the
// search itself arrived: read by the search when it does (QuickSearch.tsx), let go when it closes.

let typed = '';

export function typedSearch(): string {
  return typed;
}

export function setTypedSearch(text: string): void {
  typed = text;
}

export function forgetTypedSearch(): void {
  typed = '';
}

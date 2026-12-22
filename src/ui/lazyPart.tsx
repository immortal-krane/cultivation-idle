import { use, type ComponentType } from 'react';
import { withoutReload } from './staleChunk';

// Parts of the game that are downloads of their own (docs/PERFORMANCE-PLAN.md, part 3): the main menu
// used to wait for every page of the game. Now the game follows the menu, and each page is its own
// file, fetched behind the game in quiet moments, so by the time a page is opened it is usually here
// and is drawn in the same frame as the press. React.lazy cannot do that: its first draw always waits.

const AGAIN_MS = 1_000;

/** Every part declared, in the order declared: what fetchAhead works through. */
const parts: (() => Promise<unknown>)[] = [];

/**
 * A component fetched on its own. Drawn at once when it is here, or under the nearest <Suspense> while
 * it is not. A fetch that fails is tried once more before it is an error: the second failure is what
 * reloads a tab whose version a release replaced (main.tsx, staleChunk.ts).
 */
export function lazyPart<P extends object>(get: () => Promise<ComponentType<P>>): ComponentType<P> & { fetch: () => Promise<ComponentType<P>> } {
  let here: ComponentType<P> | null = null;
  let coming: Promise<ComponentType<P>> | null = null;
  const arrived = (c: ComponentType<P>) => (here = c);
  const fetch = () => {
    coming ??= withoutReload(get)
      .catch(() => new Promise((r) => setTimeout(r, AGAIN_MS)).then(get))
      .then(arrived);
    return coming;
  };
  // In quiet moments: one try, and nothing said if it fails. It is asked for again when it is opened.
  parts.push(async () => {
    if (!here && !coming) await withoutReload(get).then(arrived);
  });
  // Once a draw has waited on use(), every draw goes on asking it: React replays a waiting draw and throws if the
  // part, arrived in between, is handed over without it (the Overview logged that error once).
  let waited = false;
  const Part = (props: P) => {
    if (!here) waited = true;
    const C = here && !waited ? here : use(fetch());
    return <C {...props} />;
  };
  return Object.assign(Part, { fetch });
}

const quiet = (fn: () => void) => {
  // Safari has no requestIdleCallback.
  if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 3_000 });
  else setTimeout(fn, 200);
};

/** Fetch every part not here yet, one at a time, each in a quiet moment. Stops at the first that fails. */
export function fetchAhead(): void {
  const waiting = [...parts];
  const next = () => {
    const part = waiting.shift();
    if (part) quiet(() => void part().then(next, () => {}));
  };
  next();
}

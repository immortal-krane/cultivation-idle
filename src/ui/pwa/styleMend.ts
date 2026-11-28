// The game notices when its stylesheet did not apply, and mends it without the player doing anything.
//
// 2026-11-26: two players had the whole game with no styling, on every page. The site had answered
// the stylesheet's address with the home page, and that wrong answer was then kept in up to three
// places, none of which a reload reaches: Cloudflare, the browser's own store (for a year), and the
// offline worker's store (which never asks again for a file whose name has not changed). The host
// no longer gives that answer (public/404.html, public/_headers), but a copy already kept stays
// kept, and a player cannot be told to clear site data: device-only saves live there.
//
// So: when a stylesheet on the page has no rules, fetch it again under an address nobody has a
// copy of (a query string), check it really is a stylesheet, apply it, and put the good copy back
// where the offline worker keeps it so the next load is right by itself.
//
// This lives in the start-up code, not index.html: the site's security policy blocks inline scripts.
// It reads and writes nothing in localStorage, so no save or setting is ever touched. The itch
// build has no offline worker and ships as one folder, so it does nothing there.

/** Set on the root by the game's stylesheet (src/index.css). Missing means the stylesheet did not apply. */
const PROBE = '--bg';
/** The offline worker's store of the build's files (Workbox names it from the site's address). */
const WORKER_STORE = /^workbox-precache/;
/** A second try for a mend that failed, in case the first met a moment without a connection. */
const RETRY_MS = 10_000;
const HELP_ID = 'style-help';

export type StyleMend = 'fine' | 'mended' | 'failed';

/** The same file under an address no store holds a copy of. */
export function freshAddress(href: string, stamp: string): string {
  const url = new URL(href);
  url.searchParams.set('mend', stamp);
  return url.href;
}

/** True when an answer really is a stylesheet: the wrong answer was a web page, sent as "200 OK". */
export function isStylesheet(status: number, contentType: string | null, text: string): boolean {
  return status === 200 && /^text\/css\b/i.test(contentType ?? '') && text.trim() !== '' && !text.trimStart().startsWith('<');
}

let state: StyleMend = 'fine';
const listeners = new Set<() => void>();
function set(next: StyleMend) {
  state = next;
  listeners.forEach((fn) => fn());
}

/** What the mend did, for the one line the player is shown (ui/pwa/UpdateToast.tsx). */
export const styleMend = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getState: () => state,
  dismiss() {
    if (state === 'mended') set('fine');
  },
};

function probeApplied(): boolean {
  return getComputedStyle(document.documentElement).getPropertyValue(PROBE).trim() !== '';
}

function sameSiteSheets(): HTMLLinkElement[] {
  return [...document.querySelectorAll<HTMLLinkElement>('link[rel~="stylesheet"][href]')].filter((link) => new URL(link.href).origin === window.location.origin);
}

/**
 * A stylesheet the browser refused, or one that arrived with nothing in it. Only ever asked about
 * this site's own links (sameSiteSheets), whose rules a browser always lets the page read.
 */
function hasNoRules(link: HTMLLinkElement): boolean {
  try {
    return !link.sheet || link.sheet.cssRules.length === 0;
  } catch {
    // So rules that cannot be read are the fault itself. The live site sends "nosniff" on every
    // answer, and under it Chromium keeps a stylesheet object for a file it refused for its type
    // but throws when its rules are read. This once answered false, taking it for another site's
    // stylesheet, and on the real fault the mend did nothing at all (AD-0136).
    return true;
  }
}

/** Puts the good copy where the offline worker looks, and past the browser's own kept copy. */
async function restock(href: string, good: Response): Promise<void> {
  try {
    if (!('caches' in window)) return;
    for (const name of await caches.keys()) {
      if (!WORKER_STORE.test(name)) continue;
      // The worker keeps a file with a hashed name under its plain address, and when it next
      // installs it uses what is already there instead of asking: so this copy is the one it keeps.
      await (await caches.open(name)).put(href, good.clone());
    }
  } catch {
    // No store to write to (a private window, a full disk): the next load mends itself again.
  }
  // For a browser that kept the wrong copy itself: asking past its store replaces that copy. Under
  // the offline worker this is answered from the store just put right, and costs nothing.
  void fetch(href, { cache: 'reload' }).catch(() => {});
}

async function mendOne(link: HTMLLinkElement): Promise<boolean> {
  const href = link.href;
  const fresh = freshAddress(href, Date.now().toString(36));
  let good: Response;
  try {
    const res = await fetch(fresh);
    good = res.clone();
    if (!isStylesheet(res.status, res.headers.get('content-type'), await res.text())) return false;
  } catch {
    return false;
  }
  // In the old one's place, so nothing that comes after it in the page changes order.
  const next = link.cloneNode() as HTMLLinkElement;
  const loaded = new Promise<boolean>((resolve) => {
    next.addEventListener('load', () => resolve(true), { once: true });
    next.addEventListener('error', () => resolve(false), { once: true });
  });
  next.href = fresh;
  link.after(next);
  if (!(await loaded) || hasNoRules(next)) {
    next.remove();
    return false;
  }
  link.remove();
  await restock(href, good);
  return true;
}

/** The one plain line for when the mend itself failed. The page has no styling then, so neither has this. */
function showHelp() {
  if (document.getElementById(HELP_ID)) return;
  const help = document.createElement('p');
  help.id = HELP_ID;
  help.setAttribute('role', 'alert');
  // Pinned to the corner of the window: the unstyled page is long, and the title's button takes
  // the focus and scrolls it, so a line at the top of the page itself would be out of sight. Kept
  // narrow, because the unstyled paintings make the page far wider than a phone and a box "as wide
  // as the page" ran off the side of the screen. The browser's own page and text colours, since
  // none of the game's are there to use.
  help.style.cssText = 'position:fixed;top:0;left:0;z-index:2147483647;box-sizing:border-box;max-width:19em;margin:0;padding:8px 12px;background:Canvas;color:CanvasText;border:2px solid CanvasText';
  help.append('The game’s styling did not load, so it looks plain. Your save is safe. ');
  const reload = document.createElement('a');
  reload.href = './';
  reload.textContent = 'Reload the game';
  help.append(reload, '. If it stays plain, tell us in Discord which browser you use.');
  document.body.prepend(help);
}

let mending = false;
async function mend(retry: boolean): Promise<void> {
  if (mending) return;
  mending = true;
  try {
    const broken = sameSiteSheets().filter(hasNoRules);
    // Nothing to fetch again and still no styling: only the plain line can help.
    let mended = broken.length > 0;
    for (const link of broken) mended = (await mendOne(link)) && mended;
    if (mended && probeApplied()) {
      document.getElementById(HELP_ID)?.remove();
      set('mended');
      return;
    }
    showHelp();
    set('failed');
    if (retry) {
      setTimeout(() => void mend(false), RETRY_MS);
      window.addEventListener('online', () => void mend(false), { once: true });
    }
  } finally {
    mending = false;
  }
}

/** Call once as the game starts. Does nothing when the styling is there, which is nearly always. */
export function mendStylesAtStart(): void {
  // In development the styling arrives through scripts, and the itch build has no stores to mend.
  if (!import.meta.env.PROD || import.meta.env.MODE === 'itch') return;
  const check = () => {
    if (!probeApplied() || sameSiteSheets().some(hasNoRules)) void mend(true);
  };
  // A stylesheet still on its way has no rules yet either. By `load` every one has arrived or failed.
  if (document.readyState === 'complete') check();
  else window.addEventListener('load', check, { once: true });
}

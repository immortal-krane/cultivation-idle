// How the site answers for its own files, asked the way a browser or the offline worker asks.
//
// Shared by the check on Cloudflare's local server (scripts/check-not-found.mjs) and the check on
// the live site after a deploy (scripts/check-live-assets.mjs). It exists because of 2026-11-26:
// the live site answered any address under /assets/ that did not exist with the home page, as
// "200, text/html", to be kept for a year. A browser refuses a web page as a stylesheet, so for two
// players the whole game ran with no styling at all, on every page (docs/SPEC.md, "The game with no
// styling").

/**
 * True when a Cache-Control value lets a browser or Cloudflare use the answer again without asking
 * the server first. `no-store` and `no-cache` always ask; otherwise any lifetime above zero, or
 * `immutable`, keeps it.
 */
export function keepsWithoutAsking(cacheControl) {
  const parts = String(cacheControl ?? '').toLowerCase().split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.includes('no-store') || parts.includes('no-cache')) return false;
  if (parts.includes('immutable')) return true;
  return parts.some((p) => /^(s-maxage|max-age)=\s*"?[1-9]\d*"?$/.test(p));
}

/** Every file the offline worker fetches when it installs, read from a built sw.js. */
export function precacheList(swText) {
  return [...String(swText).matchAll(/\{\s*"?url"?\s*:\s*"([^"]+)"\s*,\s*"?revision"?\s*:\s*(?:null|"[^"]*")\s*\}/g)].map((m) => m[1]);
}

/** The stylesheets and scripts a built page asks for by name. */
export function pageFiles(html) {
  return [...String(html).matchAll(/<(?:link|script)\b[^>]*?\b(?:href|src)="([^"]+\.(?:css|js))"/g)].map((m) => m[1]);
}

const isPage = (path) => /\.html$/.test(path) || path.endsWith('/');

/**
 * What is wrong with the answer for a file that should be there: anything but 200, or a web page
 * where a stylesheet, script, picture or font was asked for. Null when it is right.
 */
export function wrongFile(path, status, contentType) {
  if (status !== 200) return `${path} answered ${status}, not 200`;
  if (!isPage(path) && /^text\/html\b/i.test(contentType ?? '')) return `${path} answered with a web page (text/html), not the file`;
  return null;
}

/**
 * What is wrong with the answer for a file that does not exist. It must say so (404), and nobody
 * may keep that answer: the real file can arrive under the same name a moment later.
 */
export function wrongMissing(path, status, cacheControl) {
  if (status === 200) return `${path} does not exist and was answered 200: a missing file is being answered with a page`;
  if (status !== 404) return `${path} does not exist and was answered ${status}, not 404`;
  if (keepsWithoutAsking(cacheControl)) return `${path} is missing, and that answer may be kept (Cache-Control: ${cacheControl})`;
  return null;
}

async function ask(base, path, fetcher) {
  const res = await fetcher(new URL(path, base), { redirect: 'follow', cache: 'no-store' });
  // Only the status and the headers are read, so the download is dropped.
  await res.body?.cancel().catch(() => {});
  return { status: res.status, type: res.headers.get('content-type'), cache: res.headers.get('cache-control'), headers: res.headers };
}

/** Asks for every listed file, a few at a time. Returns what was wrong, in the list's order. */
export async function checkListed(base, paths, { fetcher = fetch, atOnce = 6 } = {}) {
  const problems = new Array(paths.length).fill(null);
  let next = 0;
  async function worker() {
    while (next < paths.length) {
      const i = next++;
      try {
        const a = await ask(base, paths[i], fetcher);
        problems[i] = wrongFile(paths[i], a.status, a.type);
      } catch (error) {
        problems[i] = `${paths[i]} could not be asked for (${error.cause?.code ?? error.message})`;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(atOnce, paths.length) }, worker));
  return problems.filter(Boolean);
}

/** Names nobody has asked for before, so no earlier answer to them is stored anywhere. */
export function madeUpNames(stamp = Date.now().toString(36)) {
  return ['css', 'js', 'webp'].map((ext) => `assets/no-such-file-${stamp}.${ext}`);
}

/**
 * Asks for files that do not exist. Returns what was wrong with the answers, and each answer as it
 * came (`seen`), for the report.
 */
export async function checkMissing(base, { fetcher = fetch, names = madeUpNames() } = {}) {
  const problems = [];
  const seen = [];
  for (const name of names) {
    try {
      const a = await ask(base, name, fetcher);
      seen.push(`${name}: ${a.status}, Cache-Control: ${a.cache ?? '(none)'}`);
      const wrong = wrongMissing(name, a.status, a.cache);
      if (wrong) problems.push(wrong);
    } catch (error) {
      problems.push(`${name} could not be asked for (${error.cause?.code ?? error.message})`);
    }
  }
  return { problems, seen };
}

/**
 * The Cache-Control a _headers file gives a path, or null when no rule sets one (the host's own
 * default then applies). Cloudflare joins the values of every rule that matches, so this does too.
 * `*` matches anything; `:name` matches up to the next slash.
 */
export function cacheControlFor(headersText, path) {
  const values = [];
  let applies = false;
  for (const raw of String(headersText).split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      const pattern = raw.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:[A-Za-z]\w*/g, '[^/]+');
      applies = new RegExp(`^${pattern}$`).test(path);
    } else if (applies) {
      const set = /^\s+Cache-Control:\s*(.+)$/i.exec(raw);
      if (set) values.push(set[1].trim());
      else if (/^\s+!\s*Cache-Control\s*$/i.test(raw)) values.length = 0;
    }
  }
  return values.length ? values.join(', ') : null;
}

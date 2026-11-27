// A missing file must be answered as missing, and nobody may keep a wrong answer for a stylesheet
// or a script. 2026-11-26: the live site answered a stylesheet's address with the home page, the
// answer was kept for a year, and two players had the whole game with no styling (docs/SPEC.md,
// "The game with no styling"). These hold the host's files in the shape that stops it; `npm run
// notfound` asks Cloudflare's own local server, and `npm run headers` asks the live site.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, shared with the checks that run outside the tests
import { cacheControlFor, checkListed, checkMissing, keepsWithoutAsking, pageFiles, precacheList, wrongFile, wrongMissing } from './asset-answers.mjs';

const headers = readFileSync('public/_headers', 'utf8');
const redirects = readFileSync('public/_redirects', 'utf8');

describe('what the host is told (public/)', () => {
  it('has a top-level 404.html: without one Cloudflare answers every missing address with the home page', () => {
    expect(existsSync('public/404.html')).toBe(true);
    // The site's policy blocks inline scripts, and the page is also the body of every missing file.
    expect(readFileSync('public/404.html', 'utf8')).not.toMatch(/<script/i);
  });

  it('has no catch-all to the home page', () => {
    const rules = redirects.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
    expect(rules.filter((l) => /^\s*\/\*\s/.test(l))).toEqual([]);
    expect(rules.some((l) => l.startsWith('/discord'))).toBe(true);
  });

  it('lets no stylesheet or script be kept without asking', () => {
    for (const path of ['/assets/main-55YKMXm5.css', '/assets/main-BX1a2b3c.js', '/assets/WalkMode-abc.js', '/assets/anything.else']) {
      expect(keepsWithoutAsking(cacheControlFor(headers, path)), path).toBe(false);
    }
  });

  it('still keeps the pictures, models, sounds and fonts, which are most of the download', () => {
    for (const path of ['/assets/wolf-abc.webp', '/assets/hall-abc.glb', '/assets/gong-abc.ogg', '/assets/gong-abc.mp3', '/assets/cinzel-abc.woff2', '/assets/cinzel-abc.woff']) {
      expect(cacheControlFor(headers, path), path).toBe('public, max-age=31536000, immutable');
    }
  });

  it('never caches the offline worker', () => {
    expect(cacheControlFor(headers, '/sw.js')).toBe('no-cache');
  });

  it('keeps the spare host (vercel.json) on the same lifetimes', () => {
    const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
    const kept = vercel.headers.filter((h) => h.headers.some((x) => x.key === 'Cache-Control' && keepsWithoutAsking(x.value)));
    expect(kept.map((h) => h.source)).toEqual(['/assets/(.*)\\.(webp|glb|ogg|mp3|woff2|woff)']);
  });
});

describe('reading a Cache-Control', () => {
  it('knows which answers may be used again without asking', () => {
    expect(keepsWithoutAsking('public, max-age=31536000, immutable')).toBe(true);
    expect(keepsWithoutAsking('max-age=60')).toBe(true);
    expect(keepsWithoutAsking('public, s-maxage=600, max-age=0')).toBe(true);
    expect(keepsWithoutAsking('public, max-age=0, must-revalidate')).toBe(false);
    expect(keepsWithoutAsking('no-store')).toBe(false);
    expect(keepsWithoutAsking('no-cache, max-age=31536000')).toBe(false);
    expect(keepsWithoutAsking(null)).toBe(false);
  });

  it('joins every rule that matches, as Cloudflare does, and honours a detached header', () => {
    const text = '/*\n  X-Frame-Options: DENY\n\n/assets/*\n  Cache-Control: public, max-age=60\n\n/assets/*.js\n  Cache-Control: no-cache\n\n/assets/:name/keep\n  ! Cache-Control\n';
    expect(cacheControlFor(text, '/assets/a.css')).toBe('public, max-age=60');
    expect(cacheControlFor(text, '/assets/a.js')).toBe('public, max-age=60, no-cache');
    expect(cacheControlFor(text, '/assets/x/keep')).toBeNull();
    expect(cacheControlFor(text, '/index.html')).toBeNull();
  });
});

describe('judging an answer', () => {
  it('reads the offline worker’s list and the page’s own files', () => {
    const sw = 'e.precacheAndRoute([{url:"wordmark.svg",revision:"333d"},{url:"assets/main-55YKMXm5.css",revision:null},{url:"index.html",revision:"0f36"}],{})';
    expect(precacheList(sw)).toEqual(['wordmark.svg', 'assets/main-55YKMXm5.css', 'index.html']);
    expect(pageFiles('<script type="module" crossorigin src="/assets/main-a.js"></script><link rel="stylesheet" crossorigin href="/assets/main-b.css"><link rel="icon" href="/icon.svg">')).toEqual(['/assets/main-a.js', '/assets/main-b.css']);
  });

  it('refuses the home page handed over as a stylesheet: the fault itself', () => {
    expect(wrongFile('assets/main-55YKMXm5.css', 200, 'text/html; charset=utf-8')).toMatch(/web page/);
    expect(wrongFile('assets/main-55YKMXm5.css', 404, 'text/html')).toMatch(/404/);
    expect(wrongFile('assets/main-55YKMXm5.css', 200, 'text/css; charset=utf-8')).toBeNull();
    expect(wrongFile('index.html', 200, 'text/html; charset=utf-8')).toBeNull();
    expect(wrongFile('wiki/index.html', 200, 'text/html')).toBeNull();
  });

  it('wants a missing file answered 404, in a way nobody keeps', () => {
    expect(wrongMissing('assets/x.css', 200, 'public, max-age=31536000, immutable')).toMatch(/answered 200/);
    expect(wrongMissing('assets/x.css', 404, 'public, max-age=31536000, immutable')).toMatch(/may be kept/);
    expect(wrongMissing('assets/x.css', 404, 'no-store')).toBeNull();
    expect(wrongMissing('assets/x.css', 404, null)).toBeNull();
  });

  it('catches the live fault of 2026-11-26 when asked the way the checks ask', async () => {
    // What ascendantdao.com did: every address under /assets/ that was no file got the home page.
    const asLive = async (url: URL) =>
      url.pathname === '/assets/main-good.css'
        ? new Response('body{}', { status: 200, headers: { 'content-type': 'text/css' } })
        : new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable' } });
    expect(await checkListed('https://example.test/', ['assets/main-good.css', 'assets/main-bad.css'], { fetcher: asLive })).toEqual(['assets/main-bad.css answered with a web page (text/html), not the file']);
    const missing = await checkMissing('https://example.test/', { fetcher: asLive, names: ['assets/made-up.css'] });
    expect(missing.problems).toHaveLength(1);
    expect(missing.problems[0]).toMatch(/does not exist and was answered 200/);

    // And what it must do instead.
    const mended = async (url: URL) =>
      url.pathname === '/assets/main-good.css'
        ? new Response('body{}', { status: 200, headers: { 'content-type': 'text/css' } })
        : new Response('<!doctype html>', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
    expect((await checkMissing('https://example.test/', { fetcher: mended, names: ['assets/made-up.css'] })).problems).toEqual([]);
  });
});

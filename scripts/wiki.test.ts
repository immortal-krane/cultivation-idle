// The wiki on ascendantdao.com (src/wiki/pages.tsx), written out as static HTML for Vite to build
// alongside the game. `npm run wiki` writes the pages; the ordinary test run renders them again and
// fails if the committed ones have fallen behind the game's data, so a renamed manual or a page that
// opens at a different realm cannot leave the guide telling players something untrue.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { WikiBody } from '../src/wiki/pages';
import { WIKI_PAGES, type WikiPage } from '../src/wiki/wikiPages';

const WRITE = import.meta.env.MODE === 'wiki';
const SITE = 'https://ascendantdao.com';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function render(page: WikiPage): string {
  const title = page.path === 'wiki' ? page.title : `${page.title} · Ascendant Dao Wiki`;
  return [
    '<!doctype html>',
    '<!-- Written by `npm run wiki` from src/wiki/pages.tsx. Do not edit by hand. -->',
    '<html lang="en">',
    '<head>',
    '<meta charset="UTF-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    `<link rel="canonical" href="${SITE}/${page.path}/" />`,
    '<link rel="icon" type="image/svg+xml" href="/icon.svg" />',
    '<link rel="stylesheet" href="/src/wiki/wiki.css" />',
    '</head>',
    `<body class="wiki">${renderToStaticMarkup(createElement(WikiBody, { page, all: WIKI_PAGES }))}</body>`,
    '</html>',
    '',
  ].join('\n');
}

const fileOf = (page: WikiPage) => `${page.path}/index.html`;

describe('the wiki', () => {
  it.skipIf(!WRITE)('is written out', () => {
    for (const page of WIKI_PAGES) {
      mkdirSync(page.path, { recursive: true });
      writeFileSync(fileOf(page), render(page));
    }
  });

  it.skipIf(WRITE)('matches the game: run `npm run wiki` if this fails', () => {
    for (const page of WIKI_PAGES) {
      const committed = readFileSync(fileOf(page), 'utf8').replace(/\r\n/g, '\n');
      expect(committed, `${fileOf(page)} is out of date`).toBe(render(page));
    }
  });
});

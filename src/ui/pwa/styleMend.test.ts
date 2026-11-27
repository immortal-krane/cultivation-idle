import { describe, expect, it } from 'vitest';
import { freshAddress, isStylesheet } from './styleMend';

// The mend itself runs in a browser (e2e/style-mend.spec.ts). These are its two judgements.
describe('mending a stylesheet that did not apply', () => {
  it('asks under an address no store has a copy of, for the same file', () => {
    const fresh = freshAddress('https://ascendantdao.com/assets/main-55YKMXm5.css', 'abc');
    expect(fresh).toBe('https://ascendantdao.com/assets/main-55YKMXm5.css?mend=abc');
    expect(new URL(fresh).pathname).toBe('/assets/main-55YKMXm5.css');
    // A second mend of the same page does not pile the mark up.
    expect(freshAddress(fresh, 'def')).toBe('https://ascendantdao.com/assets/main-55YKMXm5.css?mend=def');
  });

  it('takes only a real stylesheet: the wrong answer was the home page, sent as "200 OK"', () => {
    expect(isStylesheet(200, 'text/css; charset=utf-8', ':root{--bg:#000}')).toBe(true);
    expect(isStylesheet(200, 'text/html; charset=utf-8', '<!doctype html><html>')).toBe(false);
    // The page under a stylesheet's type would still be no stylesheet.
    expect(isStylesheet(200, 'text/css', '\n<!doctype html>')).toBe(false);
    expect(isStylesheet(404, 'text/html', '<!doctype html>')).toBe(false);
    expect(isStylesheet(200, 'text/css', '   ')).toBe(false);
    expect(isStylesheet(200, null, ':root{}')).toBe(false);
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/ui/fx/fx.css', 'utf8');

/** Every rule block whose selector mentions the reduced-motion layer or media query. */
function reducedBlocks(): string {
  const layer = [...css.matchAll(/\.fx-layer\.reduced[^{]*\{[^}]*\}/g)].map((m) => m[0]);
  const media = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n\}/g)].map((m) => m[0]);
  return [...layer, ...media].join('\n');
}

describe('reduced motion in the fx layer', () => {
  it('never runs a fade that ends invisible (the in-game switch would finish it at once)', () => {
    // index.css squeezes every animation to 0.01ms under data-motion=reduced, so any fx-fade,
    // fx-title or fx-burst-out here would hide a toast, banner or burst the moment it appears.
    expect(reducedBlocks()).not.toMatch(/animation:\s*fx-(fade|title|burst-out)/);
  });

  it('turns off the animation on toasts, the breakthrough banner, its title and the burst', () => {
    const blocks = reducedBlocks();
    for (const sel of ['.fx-toast', '.fx-title', '.fx-breakthrough', '.fx-burst']) {
      const re = new RegExp(String.raw`\.${sel.slice(1)}[^{;]*\{[^}]*animation:\s*none`);
      expect(blocks, sel).toMatch(re);
    }
  });
});

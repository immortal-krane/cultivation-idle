import { describe, expect, it } from 'vitest';
import { withoutMade } from './prompt-files';

const D = '-'.repeat(79);
const E = '='.repeat(79);

const FILE = [
  'TITLE', '', 'HOW TO USE', '',
  E, 'STYLE', E, '', 'the style', '',
  E, 'PART 1 - SKILLS', E,
  '', D, 'SAVE AS: art/skills/a.png', D, '', 'prompt a',
  '', D, 'SAVE AS: art/skills/b.png   (STRETCH)', 'WHERE: x', D, '', 'prompt b',
  '', '', E, 'PART 2 - TECHNIQUES', E,
  '', D, 'SAVE AS: art/techniques/c.png', D, '', 'prompt c',
];

describe('a prompt file leaves out what has been made', () => {
  it('drops a made piece, and keeps the rest and the style', () => {
    const { lines, left } = withoutMade(FILE, (p) => p === 'art/skills/a.png');
    expect(left).toBe(2);
    expect(lines).not.toContain('prompt a');
    expect(lines).toContain('prompt b');
    expect(lines).toContain('the style');
    expect(lines).toContain('PART 1 - SKILLS');
  });

  it('drops a part once every piece in it is made', () => {
    const { lines, left } = withoutMade(FILE, (p) => p.startsWith('art/skills/'));
    expect(left).toBe(1);
    expect(lines).not.toContain('PART 1 - SKILLS');
    expect(lines).toContain('PART 2 - TECHNIQUES');
    expect(lines).toContain('prompt c');
  });

  it('with everything made, has nothing left', () => {
    expect(withoutMade(FILE, () => true).left).toBe(0);
  });

  it('reads the path past a note after it', () => {
    const seen: string[] = [];
    withoutMade(FILE, (p) => (seen.push(p), false));
    expect(seen).toContain('art/skills/b.png');
  });
});

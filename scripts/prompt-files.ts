// Writing an art prompt file, leaving out what has already been made.
//
// Every prompt file is a list of pieces, each headed "SAVE AS: art/<folder>/<name>.png" between two
// rules of dashes, grouped into parts under rules of equals signs. A piece whose file already exists
// is done, so it is left out; a part left with no pieces is left out with it; and a file with
// nothing left to make is not written at all, so a finished list stops coming back every time
// `npm run prompts` runs. The style blocks and the instructions, which name no file, always stay.
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

const isRule = (line: string | undefined, ch: string) => !!line && line.length >= 20 && line === ch.repeat(line.length);
const savePath = (line: string) => line.slice('SAVE AS: '.length).trim().split(/\s+/)[0];

/** The lines, less every piece already made and every part emptied by that. Pure, for the test. */
export function withoutMade(lines: string[], made: (path: string) => boolean): { lines: string[]; left: number } {
  // Where each piece starts: its opening dash rule, and the blank line before that.
  const starts: number[] = [];
  lines.forEach((l, i) => {
    if (!l.startsWith('SAVE AS: ')) return;
    let s = isRule(lines[i - 1], '-') ? i - 1 : i;
    if (lines[s - 1] === '') s--;
    starts.push(s);
  });
  // Where each part starts: its opening equals rule, with the blank lines before it.
  const parts: number[] = [];
  lines.forEach((l, i) => {
    if (isRule(l, '=') && isRule(lines[i + 2], '=') && !isRule(lines[i - 2], '=')) {
      let s = i;
      while (lines[s - 1] === '') s--;
      parts.push(s);
    }
  });
  const drop = new Set<number>();
  let left = 0;
  for (const [n, s] of starts.entries()) {
    const at = lines.findIndex((l, i) => i >= s && l.startsWith('SAVE AS: '));
    const bounds = [starts[n + 1] ?? lines.length, ...parts.filter((p) => p > at)];
    const end = Math.min(...bounds);
    if (made(savePath(lines[at]))) for (let i = s; i < end; i++) drop.add(i);
    else left++;
  }
  // A part that had pieces and has none left goes too.
  for (const [n, s] of parts.entries()) {
    const end = parts[n + 1] ?? lines.length;
    const pieces = starts.filter((p) => p >= s && p < end);
    if (pieces.length && pieces.every((p) => drop.has(p))) for (let i = s; i < end; i++) drop.add(i);
  }
  return { lines: lines.filter((_, i) => !drop.has(i)), left };
}

/**
 * Write a prompt file with only what is still to make. Returns how many pieces are left; with none,
 * the file is not written (and an old copy, if there is one, is the owner's to throw away).
 */
export function writePromptFile(file: string, lines: string[]): number {
  const { lines: kept, left } = withoutMade(lines, (p) => existsSync(p));
  if (left > 0) writeFileSync(file, kept.join('\n') + '\n');
  else {
    // An old list left behind would still ask for pieces already made (MONSTER-PROMPTS.txt did, 2026-12-10).
    rmSync(file, { force: true });
    console.log(`prompts: every piece in ${file} has been made; the list is removed.`);
  }
  return left;
}

/**
 * Everything that is neither a monster nor a technique goes into one file, art/OTHER-ART-PROMPTS.txt
 * (the owner, 2026-11-17). Each writer leaves its part here, less what is made, and
 * scripts/join-prompts.mjs puts the parts together, in order, once every writer has run.
 */
export const PARTS_DIR = 'node_modules/.cache/art-prompt-parts';

/** Write one part of the everything-else file. With nothing left to make, the part is removed. */
export function writePromptPart(name: string, lines: string[]): number {
  const { lines: kept, left } = withoutMade(lines, (p) => existsSync(p));
  mkdirSync(PARTS_DIR, { recursive: true });
  const file = `${PARTS_DIR}/${name}.txt`;
  if (left > 0) writeFileSync(file, kept.join('\n') + '\n');
  else rmSync(file, { force: true });
  return left;
}

// Puts the art prompt parts together into art/OTHER-ART-PROMPTS.txt, after `npm run prompts` has
// written them (scripts/prompt-files.ts, writePromptPart). The owner (2026-11-17): the monsters in
// one file, the techniques in one file, and everything else still to make in one more.
//
// Each part keeps its own instructions and its own STYLE block, because each is its own ChatGPT
// conversation. A part with nothing left to make is not in the file, and with no part left the file
// is removed.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const PARTS_DIR = 'node_modules/.cache/art-prompt-parts';
const OUT = 'art/OTHER-ART-PROMPTS.txt';

// In the order worth making them: what players see most first, the 3D references last.
const ORDER = [
  ['SCENE', 'The painted scenes: story moments, battlegrounds, encounters, towns and loading scenes'],
  ['WORLD', 'The world map, the regions, the sect emblems and the storm'],
  ['PORTRAIT', 'Character portraits and the meridian body'],
  ['UI', 'The interface kit and the page headers'],
  ['SKILL', 'The profession icons'],
  ['MODEL', 'Reference pictures for the 3D models'],
];

const parts = ORDER.filter(([name]) => existsSync(`${PARTS_DIR}/${name}.txt`)).map(([name, title]) => ({
  title,
  text: readFileSync(`${PARTS_DIR}/${name}.txt`, 'utf8'),
  pieces: readFileSync(`${PARTS_DIR}/${name}.txt`, 'utf8').split('\n').filter((l) => l.startsWith('SAVE AS: ')).length,
}));

if (!parts.length) {
  rmSync(OUT, { force: true });
  console.log(`prompts: nothing left to make outside the monsters and techniques; ${OUT} removed.`);
} else {
  const hash = '#'.repeat(79);
  const out = [
    'ASCENDANT DAO - EVERYTHING STILL TO MAKE, EXCEPT THE MONSTERS AND THE TECHNIQUES',
    '=================================================================================',
    '',
    'Written by `npm run prompts` from the game data. Do not edit by hand. The monsters are in',
    'MONSTER-PROMPTS.txt and the technique icons in TECHNIQUE-PROMPTS.txt.',
    '',
    'Each part below is its own NEW ChatGPT conversation, starting with that part’s STYLE block.',
    'Run `npm run art` when you have some done; a finished piece drops out the next time this is written.',
    '',
    'WHAT IS IN HERE, IN ORDER',
    '',
    ...parts.map((p, i) => `PART ${String.fromCharCode(65 + i)}  ${p.title}. ${p.pieces} ${p.pieces === 1 ? 'picture' : 'pictures'}.`),
    '',
  ];
  parts.forEach((p, i) => out.push('', '', hash, `# PART ${String.fromCharCode(65 + i)} - ${p.title.toUpperCase()}`, hash, '', p.text.trimEnd()));
  writeFileSync(OUT, out.join('\n') + '\n');
  console.log(`prompts: ${OUT} written, ${parts.reduce((n, p) => n + p.pieces, 0)} pieces in ${parts.length} parts.`);
}

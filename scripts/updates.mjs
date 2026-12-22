// The update log in Settings (src/data/updates.json), written from the devlogs (devlogs/*.md).
// Run with: npm run updates — after each new devlog, so the game says what changed in it.
//
// The devlogs come in two shapes: the early ones (# Title, ## Section, prose and bullets) and the
// later ones (**Update: Title**, **Section**, bullets, "Next up: …"). Both are read; the bold
// markers are dropped, since the log is plain text in the game.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIR = join(ROOT, 'devlogs');
/** How many updates the game keeps: enough to catch up after a while away. */
const KEEP = 20;

const plain = (s) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

function parse(file) {
  const date = file.slice(0, 10);
  const lines = readFileSync(join(DIR, file), 'utf8').split(/\r?\n/);
  let title = '';
  let intro = '';
  let next = '';
  const sections = [];
  let current = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    let m;
    if (!title && (m = line.match(/^#\s+(.*)$/) ?? line.match(/^\*\*Update:\s*(.*)\*\*$/))) {
      title = plain(m[1]);
    } else if ((m = line.match(/^##\s+(.*)$/) ?? line.match(/^\*\*([^*]+)\*\*(?:\s*\([^)]*\))?$/))) {
      // "**Sects** (Sect page → mission board)": the place in brackets is kept with the heading.
      if (line.endsWith(')') && line.startsWith('**')) m[1] = line;
      current = { heading: plain(m[1]), items: [] };
      sections.push(current);
    } else if ((m = line.match(/^[-*]\s+(.*)$/))) {
      if (!current) {
        current = { heading: 'What changed', items: [] };
        sections.push(current);
      }
      current.items.push(plain(m[1]));
    } else if ((m = line.match(/^Next up:\s*(.*)$/i))) {
      next = plain(m[1]);
    } else if (!line.startsWith('![') && !line.startsWith('#')) {
      // Prose: the opening paragraph is the update's summary; later ones belong to their section.
      if (!current && !intro) intro = plain(line);
      else if (current) current.items.push(plain(line));
    }
  }
  return { date, title: title || file.slice(11, -3).replace(/-/g, ' '), intro, sections: sections.filter((s) => s.items.length), next };
}

// Newest first: by the date in the name, and two on the same day by which was written last.
const files = readdirSync(DIR)
  .filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(f))
  // A roadmap post or a set of polls for the Discord says what is coming, not what changed: not an update.
  .filter((f) => !/-(roadmap|polls)/.test(f))
  .map((f) => ({ f, at: statSync(join(DIR, f)).mtimeMs }))
  .sort((a, b) => b.f.slice(0, 10).localeCompare(a.f.slice(0, 10)) || b.at - a.at)
  .map((x) => x.f)
  .slice(0, KEEP);
const updates = files.map(parse);
writeFileSync(join(ROOT, 'src', 'data', 'updates.json'), `${JSON.stringify(updates, null, 2)}\n`);
console.log(`updates: ${updates.length} updates written to src/data/updates.json (newest ${updates[0]?.date}).`);

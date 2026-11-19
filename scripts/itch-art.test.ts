// Which monster portraits go in the itch zip. itch.io takes at most 1,000 files in a game played in the
// browser, and the portraits alone had grown to 251 of them, past the limit with everything else (the
// owner, 2026-11-19: "have the monster images only go up to 100"). This picks the hundred a player
// meets first, lowest realm first and in the order the data lists them, and writes their ids where the
// itch build reads them (vite.config.ts, itchArtCap). The rest are left out of that build, and their
// monsters show their emoji there. The web build keeps every portrait.
//
// `npm run build:itch` runs this first, every time, so the list follows the art as it arrives. Skipped
// in the normal test run.
import { readdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../src/data/combat';
import { MONSTER_ART_ALIASES } from '../src/ui/art/gameArt';

const RUN = import.meta.env.MODE === 'itchart';

/** How many monster portraits the itch build carries. */
const ITCH_MONSTER_ART_MAX = 100;
/** Where the build reads the list (src/assets/art/ is generated and ignored by git, like the art). */
const OUT = 'src/assets/art/itch-monsters.json';

describe.skipIf(!RUN)('the itch build’s monster portraits', () => {
  it(`writes the ${ITCH_MONSTER_ART_MAX} met first to ${OUT}`, () => {
    const files = new Set(readdirSync('src/assets/art/monsters').filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -'.webp'.length)));
    const fileOf = (id: string) => MONSTER_ART_ALIASES[id] ?? id;
    const painted = Object.values(MONSTERS).filter((m) => files.has(fileOf(m.id)));
    // A stable sort: within a realm, the order the data lists them.
    const first = painted
      .map((m, i) => ({ m, i }))
      .sort((a, b) => a.m.realm - b.m.realm || a.i - b.i)
      .slice(0, ITCH_MONSTER_ART_MAX)
      .map(({ m }) => fileOf(m.id));
    expect(first.length).toBeGreaterThan(0);
    writeFileSync(OUT, `${JSON.stringify(first, null, 1)}\n`);
    console.log(`itch-art: ${first.length} of ${files.size} monster portraits go in the itch build (${OUT}).`);
  });
});

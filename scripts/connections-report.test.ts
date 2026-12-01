// Connections report: `npm run connections` writes docs/CONNECTIONS-INVENTORY.csv and
// docs/CONNECTIONS-REPORT.md. Skipped during the normal test run.
//
// Every base item in the Codex, with how many places the game says it comes from and what it is used
// for, by kind of use, and whether an empty row is a known endpoint (sold, a keepsake, a decoration)
// or a gap. The counts are read from the same index the game shows (engine/systems/codex.ts), so
// the report changes when the index does and never disagrees with it.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ITEM_LIST, ITEMS } from '../src/data/items';
import { MONSTERS } from '../src/data/combat';
import { TECHNIQUE_LIST } from '../src/data/combat';
import { SKILL_ACTIONS, SKILLS } from '../src/data/skills';
import { CODEX_ITEMS, itemEndpoint, itemSources, itemUses } from '../src/engine/systems/codex';

const RUN = import.meta.env.MODE === 'connections';
const CSV = process.env.CONNECTIONS_OUT ?? 'docs/CONNECTIONS-INVENTORY.csv';
const MD = process.env.CONNECTIONS_MD ?? 'docs/CONNECTIONS-REPORT.md';

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

describe.skipIf(!RUN)('connections report', () => {
  it('writes the inventory', () => {
    const rows: string[] = [['item', 'name', 'category', 'sources', 'uses', 'use_kinds', 'spends', 'endpoint', 'status'].join(',')];
    const byCategory: Record<string, { items: number; noUse: number; endpoint: number }> = {};
    let noSource = 0;
    let noUse = 0;
    let endpoints = 0;
    for (const item of CODEX_ITEMS) {
      const sources = itemSources(item.id);
      const uses = itemUses(item.id);
      const endpoint = itemEndpoint(item.id);
      const kinds = [...new Set(uses.map((u) => u.verb ?? 'use'))].join(' ');
      const spends = [...new Set(uses.map((u) => u.spends ?? 'spent'))].join(' ');
      const status = uses.length ? 'connected' : endpoint ? 'endpoint' : 'no indexed use';
      const c = (byCategory[item.category] ??= { items: 0, noUse: 0, endpoint: 0 });
      c.items++;
      if (!sources.length) noSource++;
      if (!uses.length) {
        if (endpoint) {
          endpoints++;
          c.endpoint++;
        } else {
          noUse++;
          c.noUse++;
        }
      }
      rows.push([item.id, item.name, item.category, sources.length, uses.length, kinds, spends, endpoint ?? '', status].map(csvCell).join(','));
    }
    writeFileSync(CSV, rows.join('\n') + '\n');

    const variants = ITEM_LIST.length - CODEX_ITEMS.length;
    const md = [
      '# Connections report',
      '',
      `Written by \`npm run connections\` from the game's own index (engine/systems/codex.ts). The full table is \`${CSV}\`.`,
      '',
      `- Item definitions: ${ITEM_LIST.length} (${CODEX_ITEMS.length} base items in the Codex, ${variants} grade and quality variants).`,
      `- Profession actions: ${Object.keys(SKILL_ACTIONS).length} across ${Object.keys(SKILLS).length} professions. Monsters: ${Object.keys(MONSTERS).length}. Techniques: ${TECHNIQUE_LIST.length}.`,
      `- Base items with no indexed source: ${noSource}.`,
      `- Base items with no indexed use and no known endpoint: **${noUse}**.`,
      `- Base items whose only purpose is a known endpoint (sold, kept, shown): ${endpoints}.`,
      '',
      '| Category | Items | No indexed use | Known endpoint |',
      '| --- | ---: | ---: | ---: |',
      ...Object.entries(byCategory)
        .sort((a, b) => b[1].noUse - a[1].noUse || a[0].localeCompare(b[0]))
        .map(([cat, c]) => `| ${cat} | ${c.items} | ${c.noUse} | ${c.endpoint} |`),
      '',
    ].join('\n');
    writeFileSync(MD, md);
    expect(ITEMS).toBeTruthy();
  });
});

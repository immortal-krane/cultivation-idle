// The galaxy: `npm run galaxy` writes the whole game into the Obsidian vault as linked notes, under
// Galaxy/ (git ignores it). Skipped during the normal test run.
//
// One note per realm, monster, technique, item, recipe, sect and so on, read from src/data. KINDS names the
// large tables; every other table of named things gets its own folder by itself, and whatever has no name
// (odds, prices, constants) is written out on its data file's note, so nothing exported there is left out.
// Each engine system and page has a note too, read from its imports. A value that names another thing becomes a link, so the
// graph view draws how the game fits together. Only notes carrying the mark below are ever rewritten or
// removed: a note written by hand inside Galaxy/ is left alone.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const WRITE = import.meta.env.MODE === 'galaxy';
const OUT = 'Galaxy';
const MARK = 'generated: galaxy';

type Def = Record<string, unknown>;
/** Where things sit in a picture: numbers for drawing, nothing about the game. */
const PICTURE = /(_POS|_LOOK|_LAYOUT|_SPOTS|GATE_TAG)$/;
/** One thing written once per realm band: a single note, listing the realms it comes at. */
const FOLDED: Kind[] = [
  { kind: 'Festival Realms', file: 'secretRealms', tables: ['FESTIVAL_REALMS'] },
  { kind: 'Festival Guardians', file: 'secretRealms', tables: ['FESTIVAL_GUARDIANS'] },
];
/** Tables keyed by an id two kinds share: what the key names. */
const KEYED: Record<string, string> = { DAO_UNITY: 'dao', FUSED_EFFECTS: 'dao', DAO_FACETS: 'dao', ROOT_GIFTS: 'element', NASCENT_RECIPE_BY_ELEMENT: 'element' };

interface Kind {
  /** The folder and the map note's name. */
  kind: string;
  file: string;
  tables: string[];
}

const KINDS: Kind[] = [
  { kind: 'Realms', file: 'realms', tables: ['REALMS'] },
  { kind: 'Paths', file: 'combat', tables: ['PATHS'] },
  { kind: 'Techniques', file: 'combat', tables: ['TECHNIQUE_LIST'] },
  { kind: 'Supreme Arts', file: 'supremeArts', tables: ['SUPREME_ARTS'] },
  { kind: 'Manuals', file: 'manuals', tables: ['MANUAL_LIST'] },
  { kind: 'Monsters', file: 'combat', tables: ['MONSTERS'] },
  { kind: 'World Bosses', file: 'worldBosses', tables: ['WORLD_BOSSES'] },
  { kind: 'Regions', file: 'combat', tables: ['REGIONS'] },
  { kind: 'Settlements', file: 'settlements', tables: ['SETTLEMENTS'] },
  { kind: 'Landmarks', file: 'explore', tables: ['LANDMARKS'] },
  { kind: 'Secrets', file: 'explore', tables: ['SECRETS'] },
  { kind: 'Hidden Places', file: 'hiddenPlaces', tables: ['HIDDEN_PLACES'] },
  { kind: 'Hunting Grounds', file: 'hunt', tables: ['HUNTING_GROUNDS'] },
  { kind: 'Dungeons', file: 'dungeons', tables: ['DUNGEON_BY_ID'] },
  { kind: 'Secret Realms', file: 'secretRealms', tables: ['SECRET_REALMS'] },
  { kind: 'Items', file: 'items', tables: ['ITEM_LIST'] },
  { kind: 'Equipment Sets', file: 'equipSets', tables: ['EQUIP_SETS'] },
  { kind: 'Treasures', file: 'treasures', tables: ['TREASURES'] },
  { kind: 'Skills', file: 'skills', tables: ['SKILLS'] },
  { kind: 'Recipes', file: 'skills', tables: ['SKILL_ACTIONS'] },
  { kind: 'Crops', file: 'farming', tables: ['CROPS'] },
  { kind: 'Waters', file: 'fishing', tables: ['WATERS'] },
  { kind: 'Formations', file: 'formations', tables: ['FORMATIONS'] },
  { kind: 'Spirit Beasts', file: 'beasts', tables: ['BEAST_SPECIES'] },
  { kind: 'Puppets', file: 'puppets', tables: ['PUPPETS'] },
  { kind: 'Gu', file: 'gu', tables: ['GU_LIST'] },
  { kind: 'Killer Moves', file: 'gu', tables: ['KILLER_MOVES'] },
  { kind: 'Sects', file: 'sects', tables: ['SECTS'] },
  { kind: 'Sect Elders', file: 'sectElders', tables: ['ELDERS'] },
  { kind: 'Sect Halls', file: 'ownSect', tables: ['HALLS'] },
  { kind: 'Companions', file: 'companions', tables: ['COMPANIONS'] },
  { kind: 'Masters', file: 'lineage', tables: ['MASTERS'] },
  { kind: 'Rivals', file: 'rivals', tables: ['RIVALS'] },
  { kind: 'Travellers', file: 'travellers', tables: ['TRAVELLERS'] },
  { kind: 'Merchants', file: 'merchants', tables: ['MERCHANTS'] },
  { kind: 'Upper Names', file: 'upperSlab', tables: ['UPPER_NAMES'] },
  { kind: 'Races', file: 'races', tables: ['RACES'] },
  { kind: 'Bloodlines', file: 'bodyRoad', tables: ['BLOODLINES'] },
  { kind: 'Inheritances', file: 'bodyRoad', tables: ['INHERITANCES'] },
  { kind: 'Spirit Roots', file: 'namedRoots', tables: ['NAMED_ROOTS'] },
  { kind: 'Physiques', file: 'physiqueRanks', tables: ['RANKED_PHYSIQUES'] },
  { kind: 'Forged Bodies', file: 'physiques', tables: ['ALL_PHYSIQUES', 'FUSED_BODIES'] },
  { kind: 'Secret Bodies', file: 'secretBodies', tables: ['SECRET_BODIES'] },
  { kind: 'Dao Families', file: 'daos', tables: ['DAO_CATEGORIES'] },
  { kind: 'Daos', file: 'daos', tables: ['DAOS', 'UNIQUE_DAOS'] },
  { kind: 'Dao Laws', file: 'daoLaws', tables: ['DAO_LAWS'] },
  { kind: 'Epochs', file: 'universe', tables: ['EPOCH_BY_ID'] },
  { kind: 'Meridians', file: 'cycles', tables: ['ACUPOINTS', 'MAJOR_ACUPOINTS', 'HEAVENLY_GATES', 'IMMORTAL_GATES'] },
  { kind: 'Qi Cycles', file: 'cycles', tables: ['ROUTES'] },
  { kind: 'Constellations', file: 'divination', tables: ['CONSTELLATIONS'] },
  { kind: 'Star Mansions', file: 'divination', tables: ['MANSIONS'] },
  { kind: 'Legacy Perks', file: 'legacy', tables: ['PERKS'] },
  { kind: 'Vows', file: 'legacy', tables: ['VOWS'] },
  { kind: 'Roads', file: 'routes', tables: ['ROUTES'] },
  { kind: 'Story', file: 'story', tables: ['STORY_BEATS'] },
  { kind: 'Opportunities', file: 'opportunities', tables: ['OPPORTUNITIES'] },
  { kind: 'Festivals', file: 'festivals', tables: ['FESTIVALS'] },
  { kind: 'Spirit Veins', file: 'veins', tables: ['VEINS'] },
  { kind: 'Abodes', file: 'abode', tables: ['ABODE_LOCATIONS'] },
  { kind: 'Abode Rooms', file: 'abode', tables: ['ROOMS'] },
  { kind: 'Achievements', file: 'achievements', tables: ['ACHIEVEMENTS'] },
  { kind: 'Titles', file: 'titles', tables: ['TITLES'] },
];

/** A field that only ever names these kinds of thing. An id two kinds share is only linked through these. */
const HINTS: Record<string, string[]> = {
  path: ['Paths'],
  weaponType: ['Paths'],
  weapons: ['Paths'],
  element: ['Daos'],
  elements: ['Daos'],
  category: ['Dao Families'],
  sect: ['Sects'],
  heldBy: ['Sects'],
  regionId: ['Regions'],
  neighbours: ['Regions'],
  monsters: ['Monsters'],
  guardian: ['Monsters', 'Festival Guardians'],
  skill: ['Skills'],
  skills: ['Skills'],
  dao: ['Daos'],
  daos: ['Daos'],
  parents: ['Daos', 'Forged Bodies'],
  gu: ['Gu'],
  constellation: ['Constellations'],
  mansions: ['Star Mansions'],
  achievement: ['Achievements'],
  itemId: ['Items'],
  items: ['Items'],
  inputs: ['Items'],
  outputs: ['Items'],
  loot: ['Items'],
  seed: ['Items'],
  harvest: ['Items'],
  eggItem: ['Items'],
  pieces: ['Items'],
  materials: ['Items'],
  loves: ['Items'],
  likes: ['Items'],
  dislikes: ['Items'],
  goods: ['Items'],
  fish: ['Items'],
  herbs: ['Items'],
  chest: ['Items'],
  food: ['Items'],
  keepsake: ['Items'],
  starterWeapon: ['Items'],
  specialty: ['Items'],
};
const REALM_KEYS = new Set(['realm', 'realmReq', 'minRealm', 'maxRealm', 'qiRealm', 'comesAt', 'stageRealms', 'levelRealmReq']);
/** Words and labels that can spell an id by chance. */
const NEVER = new Set(
  'id name title icon han description flavor text lore line lines says kind tier terrain key slot grade rank damageType talent alignment personality weather theme when mark stat resource shape epithet gender role family danger hint found root shelf nature default choice pivotal counts'.split(' '),
);
const DROP = new Set(['id', 'name', 'icon', 'x', 'y', 'angle', 'color', 'positions', 'figure', 'glyph', 'index']);
const PROSE = ['description', 'flavor', 'text', 'lore', 'says', 'line', 'motto', 'about', 'who', 'meaning', 'trait'];

const clean = (s: string) => s.replace(/[\\/:*?"<>|#^[\]]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
const label = (k: string) => {
  const s = k.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return s[0].toUpperCase() + s.slice(1);
};
const isDef = (v: unknown): v is Def => !!v && typeof v === 'object' && !Array.isArray(v);
const titleOf = (d: Def) => [d.name, d.title, d.label, d.term, Array.isArray(d.names) ? d.names[0] : undefined].find((n) => typeof n === 'string' && clean(n)) as string | undefined;
const nameOf = (d: Def) => clean(titleOf(d) ?? String(d.id));
/** A table's rows with their keys, whatever it is kept in. */
const rowsOf = (v: object): [string, unknown][] => (v instanceof Map ? [...v].map(([k, x]) => [String(k), x]) : v instanceof Set ? [...v].map((x, i) => [String(i), x]) : Array.isArray(v) ? v.map((x, i) => [String(i), x]) : Object.entries(v));

interface Note {
  kind: string;
  name: string;
  path: string;
  def: Def;
}

/** The comment a source file opens with, or the first block it writes after its imports. */
function headComment(src: string): string {
  const lines = src.replace(/\r/g, '').split('\n');
  const out: string[] = [];
  for (const l of lines) {
    if (/^(\/\/|\/\*\*?| \*)/.test(l)) out.push(l.replace(/^(\/\*\*?|\/\/| \*\/| \*)\s?/, '').replace(/\*\/\s*$/, ''));
    else if (out.length) break;
  }
  return out.join('\n').trim();
}

function walk(dir: string, ext: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`;
    return e.isDirectory() ? walk(p, ext) : e.name.endsWith(ext) ? [p] : [];
  });
}

describe('the galaxy', () => {
  it.skipIf(!WRITE)(
    'is written into the vault',
    async () => {
      const modules = import.meta.glob<Record<string, unknown>>(['../src/data/*.ts', '!../src/data/*.test.ts']);
      const load = (file: string) => modules[`../src/data/${file}.ts`]();
      const mapNotes = (await load('map')).REGION_MAP_BY_ID as Record<string, Def>;

      const notes: Note[] = [];
      const byId = new Map<string, Map<string, Note>>(); // kind, then id
      const taken = new Set<string>();
      const aliases: [string, string, string][] = [];
      const keyOf = new Map<Note, [string, string]>(); // a note from a keyed table, and its key
      const covered = new Set<unknown>(Object.values(mapNotes)); // every object a note already shows
      const itemNames = new Set<string>();
      const forms = new Map<string, string[]>(); // a base item, and the names its grades go by
      const add = (kind: string, id: string, def: Def) => {
        const ids = byId.get(kind) ?? new Map<string, Note>();
        byId.set(kind, ids);
        const name = nameOf(def);
        let path = `${OUT}/${kind}/${name}`;
        for (let n = 2; taken.has(path.toLowerCase()); n++) path = `${OUT}/${kind}/${name} (${n === 2 ? clean(id) : n})`;
        taken.add(path.toLowerCase());
        const note: Note = { kind, name, path, def };
        ids.set(id, note);
        notes.push(note);
      };
      for (const k of [...KINDS, ...FOLDED]) {
        byId.set(k.kind, new Map());
        const ids = byId.get(k.kind)!;
        const fold = FOLDED.includes(k);
        const mod = await load(k.file);
        for (const table of k.tables) {
          expect(mod[table], `${k.file}.ts no longer exports ${table}`).toBeTruthy();
          const defs = rowsOf(mod[table] as object).flatMap(([, d]) => (isDef(d) && typeof d.id === 'string' ? [d] : []));
          for (const d of defs) {
            covered.add(d);
            const id = d.id as string;
            if (k.kind === 'Items') itemNames.add(nameOf(d));
            if (ids.has(id)) continue;
            // A grade of an item, or one dose of a pill, is its base item's note.
            const base = (d.baseId ?? d.doseOf) as string | undefined;
            if (base && base !== id) {
              aliases.push([k.kind, id, base]);
              forms.set(base, [...(forms.get(base) ?? []), nameOf(d)]);
              continue;
            }
            if (fold) {
              const same = defs.filter((x) => nameOf(x) === nameOf(d));
              if (same[0] === d) add(k.kind, id, { ...d, comesAt: same.map((x) => x.realm ?? x.minRealm) });
              else ids.set(id, ids.get(same[0].id as string)!);
            } else add(k.kind, id, k.kind === 'Regions' ? { ...mapNotes[id], ...d } : d);
          }
        }
      }
      const known = new Map(notes.map((n) => [`${n.def.id}|${n.name}`, n.def]));
      // A row some note already shows: the same object, a copy saying nothing more, or a table of nothing but items.
      const copy = (d: Def) => {
        const of = known.get(`${d.id}|${nameOf(d)}`);
        return !!of && Object.entries(d).every(([k, v]) => k === 'icon' || JSON.stringify(v) === JSON.stringify(of[k]));
      };
      const has = (d: unknown, rows: [string, unknown][]) =>
        covered.has(d) || (isDef(d) && typeof d.id === 'string' && copy(d)) || rows.every(([, x]) => isDef(x) && titleOf(x) && itemNames.has(nameOf(x)));

      // Every other table. Named things get a folder of their own; the rest waits for its file's note.
      const kinds: Kind[] = [...KINDS, ...FOLDED];
      const main = new Set(kinds.map((k) => k.kind));
      const dataFiles = new Map<string, { table: string; value: unknown }[]>();
      const shown = new Set<unknown>();
      for (const key of Object.keys(modules).sort()) {
        const file = key.slice('../src/data/'.length, -3);
        const rest: { table: string; value: unknown }[] = [];
        dataFiles.set(file, rest);
        for (const [table, value] of Object.entries(await modules[key]())) {
          if (PICTURE.test(table)) continue;
          if (value === null || typeof value !== 'object') {
            rest.push({ table, value });
            continue;
          }
          if (shown.has(value)) continue; // passed on from another file
          shown.add(value);
          const rows = rowsOf(value);
          const left = rows.filter(([, d]) => !has(d, rows));
          if (rows.length && !left.length) continue; // the same things, by another key
          if (left.length > 1 && left.every(([, d]) => isDef(d) && titleOf(d))) {
            const plain = label(table.toLowerCase().replace(/_(info|list|by_id)$/, '').replace(/_/g, ' '));
            const kind = byId.has(plain) || main.has(plain) ? `${plain} (${file})` : plain;
            for (const [k, d] of left as [string, Def][]) {
              covered.add(d);
              const id = typeof d.id === 'string' ? d.id : Array.isArray(value) ? nameOf(d) : k;
              if (typeof d.id === 'string') known.set(`${d.id}|${nameOf(d)}`, d);
              const of = Array.isArray(value) || d.id ? undefined : k;
              add(kind, id, d);
              if (of) keyOf.set(notes.at(-1)!, [KEYED[table] ?? 'of', of]);
            }
            kinds.push({ kind, file, tables: [table] });
          } else rest.push({ table, value });
        }
      }
      for (let pass = 0; pass < 3; pass++)
        for (const [kind, id, base] of aliases) {
          const to = byId.get(kind)!.get(base);
          if (to) byId.get(kind)!.set(id, to);
        }

      const owners = new Map<string, Set<Note>>();
      for (const ids of byId.values()) for (const [id, n] of ids) owners.set(id, (owners.get(id) ?? new Set()).add(n));
      const realms = [...new Set(byId.get('Realms')!.values())].sort((a, b) => (a.def.index as number) - (b.def.index as number));

      const defNote = new Map(notes.map((n) => [n.def, n]));
      // What a bonus raises, each its own note, so everything that gives the same stat meets there.
      const stats = new Set<string>();
      const stat = (key: string) => {
        stats.add(key);
        return `[[${OUT}/Stats/${label(key)}|${label(key)}]]`;
      };

      const link = (n: Note) => `[[${n.path}|${n.name}]]`;
      const find = (key: string, value: string): Note | undefined => {
        if (HINTS[key]) return HINTS[key].map((kind) => byId.get(kind)!.get(value)).find(Boolean);
        if (NEVER.has(key)) return undefined;
        const all = [...(owners.get(value) ?? [])];
        const big = all.filter((n) => main.has(n.kind)); // a small table never takes an id from a main one
        const of = big.length ? big : all;
        return of.length === 1 ? of[0] : undefined;
      };

      // A value, as text, with everything it names turned into a link.
      const show = (key: string, v: unknown): string => {
        if (v === null || v === undefined || typeof v === 'function') return '';
        if (typeof v === 'number' && REALM_KEYS.has(key) && realms[v]) return link(realms[v]);
        if (typeof v === 'number') return String(Math.round(v * 1000) / 1000);
        if (typeof v === 'boolean') return v ? 'yes' : 'no';
        if (typeof v === 'string') {
          const n = find(key, v);
          return n ? link(n) : v.replace(/\[\[/g, '[ [').replace(/\n+/g, ' ');
        }
        if (Array.isArray(v)) {
          const parts = v.map((x) => show(key, x)).filter(Boolean);
          return parts.some((p) => p.length > 60 && !p.startsWith('[[')) || v.some(isDef) ? parts.map((p) => `\n  - ${p}`).join('') : parts.join(', ');
        }
        const d = v as Def;
        if (key && defNote.has(d)) return link(defNote.get(d)!);
        if (typeof d.key === 'string' && typeof d.value === 'number') {
          const { key: _k, value: _v, ...more } = d;
          const also = show('', more);
          return `${stat(d.key)} ${d.value > 0 ? '+' : ''}${d.value}` + (also && ` · ${also}`);
        }
        if (typeof d.itemId === 'string') {
          const qty = d.qty ?? (d.min === undefined ? undefined : d.min === d.max ? d.min : `${d.min} to ${d.max}`);
          const chance = typeof d.chance === 'number' && d.chance < 1 ? ` (${Math.round(d.chance * 1000) / 10}%)` : '';
          const { itemId: _i, qty: _q, min: _a, max: _b, chance: _c, ...more } = d;
          const also = show('', more);
          return `${show('itemId', d.itemId)}${qty === undefined ? '' : ` x${qty}`}${chance}${also && ` · ${also}`}`;
        }
        if (typeof d.kind === 'string' && typeof d.id === 'string') {
          const kinds: Record<string, string[]> = { technique: ['Techniques'], manual: ['Manuals'], method: ['Forged Bodies'], physique: ['Forged Bodies', 'Physiques'], item: ['Items'], treasure: ['Treasures'] };
          for (const kind of kinds[d.kind] ?? []) {
            const n = byId.get(kind)!.get(d.id);
            if (n) return `${label(d.kind)}: ${link(n)}`;
          }
        }
        return Object.entries(d)
          .filter(([k]) => k !== 'icon')
          .map(([k, x]) => {
            const named = HINTS[key] && find(key, k); // a table of ids to amounts
            const text = show(named ? key : k, x).replace(/\n {2}- /g, '; ').replace(/^; /, '');
            return text && `${named ? link(named) : label(k)}: ${text}`;
          })
          .filter(Boolean)
          .join(' · ');
      };

      const files = new Map<string, string>();
      const put = (path: string, tags: string, body: string[]) => files.set(`${path}.md`, ['---', MARK, `tags: [${tags}]`, '---', ...body, ''].join('\n'));
      const tag = (s: string) => `galaxy/${s.toLowerCase().replace(/ /g, '-')}`;
      const hub = (kind: string) => `[[${OUT}/Maps/${kind} map|${kind}]]`;

      // The owner's art, found by the game's own rules (src/ui/art/gameArt.ts), so a new painting turns up
      // here as it does there. `npm run art` writes the files; without them the notes are only words.
      const art = await import('../src/ui/art/gameArt');
      const used = new Set<string>();
      const embed = (url: string | undefined, width: number) => {
        const file = url && decodeURI(url.split('?')[0]).replace(/^\//, '');
        if (!file || !existsSync(file)) return [];
        used.add(file);
        return [`![[${file}|${width}]]`];
      };
      const people = (id: string) => [...embed(art.portraitArt(id), 320), ...embed(art.meetingArt(id), 700)];
      const ART: Record<string, (id: string, d: Def) => string[]> = {
        Monsters: (id) => embed(art.monsterArt(id), 320),
        'World Bosses': (id) => embed(art.monsterArt(id), 320),
        'Festival Guardians': (id) => embed(art.monsterArt(id), 320),
        Companions: people,
        Rivals: people,
        Travellers: people,
        Regions: (id) => [...embed(art.regionArt(id), 700), ...embed(art.battlegroundArt(id), 700)],
        Settlements: (_, d) => embed(art.townArt(String(d.tier)), 700),
        Sects: (id) => embed(art.sectArt(id), 320),
        Opportunities: (id) => embed(art.momentArt(id), 700),
        Story: (id) => [...new Set([art.storyArt(id, 'male'), art.storyArt(id, 'female'), art.storyArt(id)])].flatMap((u) => embed(u, 700)),
        Skills: (id) => [...embed(art.skillArt(id), 160), ...embed(art.headerArt(`skill:${id}`), 700)],
        Techniques: (id) => embed(art.techniqueArt(id), 160),
        Paths: (id) => embed(art.pathArt(id), 160),
        Daos: (id) => embed(art.daoArt(id), 160),
        Element: (id) => embed(art.elementArt(id), 160),
        Gu: (id) => embed(art.guArt(id), 160),
        'Body realms': (_, d) => embed(art.trialArt(d.realm as number), 700),
        'Soul ranks': (_, d) => embed(art.SEA_PAINTINGS.some((p) => p.fromRank === d.rank) ? art.seaArt(d.rank as number) : undefined, 700),
      };
      const idOf = new Map<Note, string>();
      for (const ids of byId.values()) for (const [id, n] of ids) if (!idOf.has(n)) idOf.set(n, id);
      const picture = (n: Note) => {
        const found = ART[n.kind]?.(idOf.get(n)!, n.def) ?? [];
        return found.length ? [...found, ''] : [];
      };

      for (const n of notes) {
        const prose = PROSE.filter((k) => typeof n.def[k] === 'string');
        const facts = Object.entries(n.def)
          .filter(([k]) => !DROP.has(k) && !prose.includes(k))
          .map(([k, v]) => [k, show(k, v)] as const)
          .filter(([, t]) => t !== '')
          .map(([k, t]) => `- **${label(k)}**: ${t}`);
        const key = keyOf.get(n);
        const of = key && find(key[0], key[1]);
        if (of) facts.unshift(`- **Of**: ${link(of)}`);
        const names = n.kind === 'Items' ? forms.get(n.def.id as string) : undefined;
        if (names) facts.push(`- **Also as**: ${[...new Set(names)].join(', ')}`);
        put(n.path, tag(n.kind), [`# ${n.name}`, '', ...picture(n), ...prose.flatMap((k) => [`> ${show(k, n.def[k])}`, '']), ...facts, '', `Part of ${hub(n.kind)}.`]);
      }

      // A note per data file: what it is for, what it holds, and all it exports that has no name.
      const dataNote = (file: string) => `[[${OUT}/Data Files/${file}|${file}]]`;
      for (const [file, rest] of dataFiles) {
        const holds = kinds.filter((k) => k.file === file).map((k) => hub(k.kind));
        const doing = rest.filter((x) => typeof x.value === 'function').map((x) => `\`${x.table}\``);
        const body = rest
          .filter((x) => typeof x.value !== 'function')
          .flatMap(({ table, value }) => {
            if (value === null || typeof value !== 'object') return [`- **${table}**: ${show('', value)}`];
            const rows = rowsOf(value);
            if (rows.every(([, x]) => x === null || typeof x !== 'object') && (Array.isArray(value) || value instanceof Set)) return [`- **${table}**: ${show('of', rows.map(([, x]) => x))}`];
            return ['', `## ${table}`, '', ...rows.map(([k, x]) => {
              const to = Array.isArray(value) || value instanceof Set ? undefined : find(KEYED[table] ?? 'of', k);
              const text = show('of', x).replace(/\n {2}- /g, '; ').replace(/^; /, '');
              return Array.isArray(value) || value instanceof Set ? `- ${text}` : `- ${to ? link(to) : k}: ${text}`;
            }), ''];
          });
        put(`${OUT}/Data Files/${file}`, tag('Data Files'), [
          `# ${file}`, '', headComment(readFileSync(`src/data/${file}.ts`, 'utf8')).replace(/\[\[/g, '[ ['), '', `- **File**: \`src/data/${file}.ts\``,
          ...(holds.length ? [`- **Holds**: ${holds.join(', ')}`] : []),
          ...(doing.length ? [`- **Works out**: ${doing.join(', ')}`] : []),
          ...body, '', `Part of ${hub('Data Files')}.`,
        ]);
      }
      put(`${OUT}/Maps/Data Files map`, tag('map'), ['# Data Files', '', `Part of [[${OUT}/Galaxy|the galaxy]].`, '', ...[...dataFiles.keys()].map((f) => `- ${dataNote(f)}`)]);

      for (const key of stats) put(`${OUT}/Stats/${label(key)}`, tag('Stats'), [`# ${label(key)}`, '', `What raises or lowers it is under Backlinks. In the code: \`${key}\`.`, '', `Part of ${hub('Stats')}.`]);
      put(`${OUT}/Maps/Stats map`, tag('map'), ['# Stats', '', `Part of [[${OUT}/Galaxy|the galaxy]].`, '', ...[...stats].sort().map((k) => `- ${stat(k)}`)]);

      // The code: each engine system and page, joined by what it imports.
      const code = [
        { kind: 'Systems', files: walk('src/engine/systems', '.ts') },
        { kind: 'Pages', files: walk('src/ui/pages', '.tsx') },
      ].map((g) => ({ ...g, files: g.files.filter((f) => !f.includes('.test.')) }));
      const codeNote = new Map<string, string>();
      for (const g of code)
        for (const f of g.files) {
          const base = f.split('/').pop()!.replace(/\.tsx?$/, '');
          codeNote.set(f.replace(/\.tsx?$/, ''), `[[${OUT}/${g.kind}/${base}|${base}]]`);
        }
      for (const g of code)
        for (const f of g.files) {
          const src = readFileSync(f, 'utf8');
          const uses = new Set<string>();
          const reads = new Set<string>();
          for (const [, spec] of src.matchAll(/from '(\.[^']+)'/g)) {
            const target = join(dirname(f), spec).replace(/\\/g, '/').replace(/\.tsx?$/, '');
            const to = codeNote.get(target);
            if (to) uses.add(to);
            if (target.startsWith('src/data/')) if (dataFiles.has(target.slice(9))) reads.add(dataNote(target.slice(9)));
          }
          const base = f.split('/').pop()!.replace(/\.tsx?$/, '');
          put(`${OUT}/${g.kind}/${base}`, tag(g.kind), [
            `# ${base}`,
            '',
            ...(g.kind === 'Pages' ? embed(art.headerArt(base[0].toLowerCase() + base.slice(1).replace(/Page$/, '')), 700) : []),
            '',
            headComment(src).replace(/\[\[/g, '[ ['),
            '',
            `- **File**: \`${f}\``,
            ...(uses.size ? [`- **Uses**: ${[...uses].sort().join(', ')}`] : []),
            ...(reads.size ? [`- **Reads**: ${[...reads].sort().join(', ')}`] : []),
            '',
            `Part of ${hub(g.kind)}.`,
          ]);
        }

      // The maps: one per kind, the documents already written, and the centre.
      for (const k of kinds) {
        const mine = notes.filter((n) => n.kind === k.kind);
        put(`${OUT}/Maps/${k.kind} map`, tag('map'), [`# ${k.kind}`, '', `${mine.length} notes, from \`src/data/${k.file}.ts\`. Part of [[${OUT}/Galaxy|the galaxy]].`, '', ...mine.map((n) => `- ${link(n)}`)]);
      }
      for (const g of code) put(`${OUT}/Maps/${g.kind} map`, tag('map'), [`# ${g.kind}`, '', `Part of [[${OUT}/Galaxy|the galaxy]].`, '', ...g.files.map((f) => `- ${codeNote.get(f.replace(/\.tsx?$/, ''))}`)]);
      const written = [
        { kind: 'Documents', files: [...walk('docs', '.md'), ...readdirSync('.').filter((f) => f.endsWith('.md'))] },
        { kind: 'Dev Logs', files: walk('devlogs', '.md') },
        { kind: 'Work Notes', files: ['Projects', 'Sessions', 'Reference'].flatMap((d) => walk(d, '.md')) },
      ];
      for (const g of written)
        put(`${OUT}/Maps/${g.kind} map`, tag('map'), [`# ${g.kind}`, '', `Part of [[${OUT}/Galaxy|the galaxy]].`, '', ...g.files.map((f) => `- [[${f.slice(0, -3)}|${f.split('/').pop()!.slice(0, -3)}]]`)]);
      // Every painting no one note claims: the world maps, loading scenes, icons and interface pieces.
      const loose = walk('src/assets/art', '.webp').filter((f) => !used.has(f));
      const folders = [...new Set(loose.map((f) => f.split('/')[3]))];
      put(`${OUT}/Maps/Pictures map`, tag('map'), [
        '# Pictures', '', `The art that belongs to no single note. Part of [[${OUT}/Galaxy|the galaxy]].`,
        ...folders.flatMap((d) => ['', `## ${d}`, ...loose.filter((f) => f.split('/')[3] === d).flatMap((f) => ['', f.split('/').pop()!.slice(0, -5), '', ...embed(f, 500)])]),
      ]);
      const groups: [string, string[]][] = [
        ['The project', [...[...written, ...code].map((g) => g.kind), 'Data Files', 'Pictures']],
        ['The game', [...kinds.map((k) => k.kind), 'Stats']],
      ];
      put(`${OUT}/Galaxy`, tag('map'), [
        '# Ascendant Dao: the galaxy',
        '',
        `${files.size} notes, written by \`npm run galaxy\` from the game itself. Run it again after adding content. Anything typed into these notes is lost on the next run, so keep your own notes in your own files and link here. Status is in [[Home]].`,
        ...groups.flatMap(([title, kinds]) => ['', `## ${title}`, '', ...kinds.map((k) => `- ${hub(k)}`)]),
      ]);

      // Nothing exported from src/data may be missing: each row is a note, or is written on its file's note.
      const lost: string[] = [];
      for (const key of Object.keys(modules))
        for (const [table, value] of Object.entries(await modules[key]())) {
          if (PICTURE.test(table) || typeof value === 'function') continue;
          const onFile = [...dataFiles.values()].some((rest) => rest.some((x) => x.table === table && x.value === value));
          if (onFile) continue;
          const rows = rowsOf(value as object);
          for (const [k, d] of rows) if (!has(d, rows)) lost.push(`${key} ${table} ${k}`);
        }
      expect(lost).toEqual([]);

      // Every link inside the galaxy must land on a note.
      const broken: string[] = [];
      for (const [f, body] of files) for (const [, to] of body.matchAll(/\[\[([^|\]]+)/g)) if (!files.has(`${to}.md`) && !existsSync(`${to}.md`) && !(to.endsWith('.webp') && existsSync(to))) broken.push(`${f} -> ${to}`);
      expect(broken).toEqual([]);

      for (const old of walk(OUT, '.md')) if (!files.has(old) && readFileSync(old, 'utf8').startsWith(`---\n${MARK}\n`)) rmSync(old);
      for (const [f, body] of files) {
        if (existsSync(f)) {
          const now = readFileSync(f, 'utf8');
          if (now === body) continue;
          expect(now.startsWith(`---\n${MARK}\n`), `${f} was written by hand: rename it`).toBe(true);
        }
        mkdirSync(dirname(f), { recursive: true });
        writeFileSync(f, body);
      }
    },
    300_000,
  );
});

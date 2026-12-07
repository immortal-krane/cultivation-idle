import { ITEMS } from '../data/items';
import { MONSTERS, REGIONS } from '../data/combat';
import { ALL_MAP_REGIONS } from '../data/map';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { UNLOCKS } from '../data/unlocks';
import type { GameState } from '../engine/state';
import { regionName } from '../engine/systems/place';
import { isUnlocked } from '../engine/systems/tutorial';
import { computeTotals } from '../engine/modifiers';
import type { ModifierKey } from '../data/types';
import { recipeFound } from './recipeFound';

/**
 * The pages by name, for search: every page in the unlock registry (src/data/unlocks.ts), the
 * professions included, so a new page cannot go missing from search. It was a second list kept by
 * hand, and the Cultivator Overview was never added to it.
 */
export const PAGES: { key: string; name: string }[] = UNLOCKS.map((u) => ({ key: u.key, name: u.name }));

export interface Hit {
  key: string;
  label: string;
  kind: string;
  page: string;
  /** The card to find on that page (ui/focus.ts). */
  focus?: string;
}

/**
 * Your stats, each with the bonus keys that feed it. A search for one lands on the Character page's
 * Bonuses tab, on the first of these keys that you have a bonus in, open on where it comes from
 * (focus key `stat:<modifier key>`, see CharacterPage). Cultivation speed has its own breakdown on
 * the Cultivation page, and fortune and karma sit on the You tab.
 */
export const STATS: { id: string; name: string; keys: ModifierKey[] }[] = [
  { id: 'attack', name: 'Attack', keys: ['attackFlat', 'attackPct', 'attackMorePct', 'foundationPct'] },
  { id: 'maxHp', name: 'Max vitality', keys: ['maxHpFlat', 'maxHpPct', 'maxHpMorePct', 'foundationPct'] },
  { id: 'accuracy', name: 'Accuracy', keys: ['accuracyFlat', 'accuracyPct'] },
  { id: 'evasion', name: 'Evasion', keys: ['evasionFlat', 'evasionPct'] },
  { id: 'crit', name: 'Crit chance', keys: ['critChancePct'] },
  { id: 'attackSpeed', name: 'Attack speed', keys: ['attackSpeedPct'] },
  { id: 'physique', name: 'Physique', keys: ['physiqueFlat', 'physiquePct'] },
  { id: 'qiShield', name: 'Qi shield', keys: ['qiShieldFlat', 'qiShieldPct'] },
  { id: 'soulDefense', name: 'Soul defence', keys: ['soulDefenseFlat', 'soulDefensePct'] },
  { id: 'maxQi', name: 'Max qi', keys: ['maxQiFlat', 'maxQiPct'] },
  { id: 'qiRegen', name: 'Qi regen', keys: ['qiRegenFlat', 'qiRegenPct'] },
  { id: 'hpRegen', name: 'Vitality regen', keys: ['hpRegenFlat', 'hpRegenPct'] },
  { id: 'lifesteal', name: 'Lifesteal', keys: ['lifestealPct'] },
  { id: 'lootChance', name: 'Loot chance', keys: ['lootChancePct'] },
  { id: 'breakthrough', name: 'Breakthrough chance', keys: ['breakthroughChance'] },
  { id: 'lifespan', name: 'Lifespan', keys: ['lifespanFlat', 'lifespanPct'] },
];

/** The stats whose name `has` accepts, each only when there is something to show about it. */
function statHits(s: GameState, has: (name: string) => boolean): Hit[] {
  const out: Hit[] = [];
  if (isUnlocked(s, 'cultivation') && has('Cultivation speed')) out.push({ key: 'stat:cultivationSpeed', label: 'Cultivation speed', kind: 'Stat, on the Cultivation page', page: 'cultivation', focus: 'stat:cultivationSpeed' });
  if (!isUnlocked(s, 'character')) return out;
  const named = STATS.filter((st) => has(st.name));
  const mods = named.length ? computeTotals(s) : null;
  for (const st of named) {
    const key = st.keys.find((k) => (mods?.[k] ?? 0) !== 0);
    if (key) out.push({ key: `stat:${st.id}`, label: st.name, kind: 'Stat, on the Bonuses tab', page: 'character', focus: `stat:${key}` });
  }
  if (has('Luck') || has('Fortune')) out.push({ key: 'stat:luck', label: 'Luck', kind: 'Stat, on the You tab', page: 'character', focus: 'stat:luck' });
  if (has('Karma')) out.push({ key: 'stat:karma', label: 'Karma', kind: 'Stat, on the You tab', page: 'character', focus: 'stat:karma' });
  return out;
}

/** Every place quick search can take this cultivator whose name `has` accepts: only what is open to them. */
function collectHits(s: GameState, has: (name: string) => boolean): Hit[] {
  const hits: Hit[] = [];
  for (const p of PAGES) if (isUnlocked(s, p.key) && has(p.name)) hits.push({ key: `page:${p.key}`, label: p.name, kind: 'Page', page: p.key });
  for (const id of Object.keys(s.codex.items)) {
    const def = ITEMS[id];
    if (!def || def.baseId || !has(def.name)) continue;
    // Both, when you hold it: the ring to use it, the codex to read where it comes from (Summer Leon).
    if (s.bank[id]) hits.push({ key: `item:${id}`, label: `${def.icon} ${def.name}`, kind: 'In your storage ring', page: 'bank', focus: `item:${id}` });
    hits.push({ key: `codex:${id}`, label: `${def.icon} ${def.name}`, kind: 'In the codex', page: 'codex', focus: `item:${id}` });
  }
  for (const a of Object.values(SKILL_ACTIONS)) {
    const page = `skill:${a.skill}`;
    // A recipe as the profession's page lists it: not lost, level reached, realm reached (recipeFound).
    if (isUnlocked(s, page) && recipeFound(s, a) && has(a.name)) hits.push({ key: `recipe:${a.id}`, label: a.name, kind: SKILLS[a.skill].name, page, focus: `recipe:${a.id}` });
  }
  if (isUnlocked(s, 'combat')) {
    for (const [id, m] of Object.entries(MONSTERS)) {
      if ((s.stats[`kill_${id}`] ?? 0) === 0 || !has(m.name)) continue;
      // Its own hunting ground, where its card is (ui/focus.ts).
      const region = REGIONS.find((r) => r.monsters.includes(id));
      hits.push({ key: `beast:${id}`, label: `${m.icon} ${m.name}`, kind: 'Beast', page: region ? `combat:${region.id}` : 'combat', focus: `beast:${id}` });
    }
  }
  if (isUnlocked(s, 'world')) {
    for (const r of ALL_MAP_REGIONS) if (s.map.visited.includes(r.id) && has(regionName(r.id))) hits.push({ key: `region:${r.id}`, label: regionName(r.id), kind: 'Region', page: `world:${r.id}` });
  }
  hits.push(...statHits(s, has));
  return hits;
}

/** What a search finds for this cultivator. */
export function searchHits(s: GameState, rawQuery: string): Hit[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  return collectHits(s, (name) => name.toLowerCase().includes(query));
}

/** The remembered places this cultivator may still be shown: each one found again among what is open to them. */
export function recentFor(s: GameState, stored: Hit[]): Hit[] {
  const open = new Map(collectHits(s, () => true).map((h) => [h.key, h]));
  const out: Hit[] = [];
  for (const h of stored) {
    const now = open.get(h.key);
    if (now) out.push(now);
  }
  return out;
}


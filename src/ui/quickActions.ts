import { DUNGEONS } from '../data/dungeons';
import { MONSTERS, REGIONS } from '../data/combat';
import type { Game } from '../engine/game';
import { isUnlocked } from '../engine/systems/tutorial';

// Quick search does things, not only goes places (roadmap stage 52): Meditate, Stop, Hunt a beast
// you have slain, Enter a dungeon you have cleared. A breakthrough is never fired from here: it opens
// the Cultivation page, where its pills and the ready list are.

export interface QuickAction {
  key: string;
  label: string;
  /** Does it, then returns the page to show, or null to stay. */
  run: (g: Game) => string | null;
}

export function quickActions(g: Game, query: string): QuickAction[] {
  const s = g.state;
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out: QuickAction[] = [];
  const add = (a: QuickAction) => {
    if (a.label.toLowerCase().includes(q)) out.push(a);
  };
  add({ key: 'do:meditate', label: 'Meditate', run: (game) => (game.meditate(), 'cultivation') });
  if (s.action || s.combat) add({ key: 'do:stop', label: 'Stop what you are doing', run: (game) => (game.stopAction(), null) });
  add({ key: 'do:breakthrough', label: 'Breakthrough', run: () => 'cultivation' });
  if (isUnlocked(s, 'combat')) {
    for (const [id, m] of Object.entries(MONSTERS)) {
      if ((s.stats[`kill_${id}`] ?? 0) === 0) continue;
      const region = REGIONS.find((r) => r.monsters.includes(id));
      if (!region) continue;
      add({ key: `do:hunt:${id}`, label: `Hunt ${m.name}`, run: (game) => (game.startCombat(region.id, id), `combat:${region.id}`) });
    }
  }
  if (isUnlocked(s, 'combat')) {
    for (const d of DUNGEONS) {
      if ((s.stats[`dungeon_${d.id}`] ?? 0) === 0) continue;
      add({ key: `do:dungeon:${d.id}`, label: `Enter ${d.name}`, run: (game) => (game.startDungeon(d.id), 'combat') });
    }
  }
  return out.slice(0, 8);
}

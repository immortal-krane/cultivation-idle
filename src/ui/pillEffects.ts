import { andList } from '../engine/numText';
import { ITEMS } from '../data/items';
import { potency } from '../data/resistance';
import type { GameContext } from '../engine/state';
import { pillEfficacy } from '../engine/stats';
import { pillReplaces } from '../engine/systems/inventory';
import { describeModifier, duration, fmt } from './format';

/**
 * What a pill does for you now, in plain lines, and how well it lands: toxicity over its limit and
 * the body's resistance to a pill taken often both weaken it (systems/inventory.ts, consumePill).
 * Shown on the page rather than in a hover, which a phone never has.
 */
export function pillEffects(g: GameContext, itemId: string): { lines: string[]; efficacy: number; toxicity: number; replaces?: string } {
  const s = g.state;
  const pill = ITEMS[itemId]?.pill;
  if (!pill) return { lines: [], efficacy: 1, toxicity: 0 };
  const efficacy = pillEfficacy(s.player.toxicity, g.mods()) * potency(s.resistance.byPill[itemId] ?? 0);
  const lines: string[] = [];
  if (pill.cultivation) lines.push(`+${fmt(pill.cultivation * efficacy * (1 + s.player.realm * 4))} qi`);
  if (pill.purity) lines.push(`+${(pill.purity * efficacy).toFixed(1)} Qi Purity`);
  if (pill.stability) lines.push(`+${Math.round(pill.stability * efficacy)} stability, on a settling or full base`);
  if (pill.turbulence) lines.push(pill.turbulence < 0 ? `Calms turbulence by ${Math.round(-pill.turbulence * efficacy)}` : `+${Math.round(pill.turbulence)} turbulence`);
  if (pill.heal) lines.push(`Restores ${fmt(pill.heal * efficacy)} vitality`);
  if (pill.buff) {
    const what = pill.buff.modifiers.map((m) => describeModifier(m.key, m.value * efficacy)).join(', ');
    lines.push(`${pill.buff.name} for ${duration(pill.buff.durationSec)}: ${what}`);
  }
  if (pill.lifespan) lines.push(`Up to +${Math.round(pill.lifespan * efficacy)} years of lifespan, less each time`);
  if (pill.rootPurity) lines.push(`+${pill.rootPurity} purity to every spirit root`);
  if (pill.cleanse?.length) lines.push(`Cures ${andList(pill.cleanse.map((id) => id.replace(/([A-Z])/g, ' $1').toLowerCase()))}`);
  return { lines, efficacy, toxicity: pill.toxicity, replaces: pillReplaces(g, itemId, efficacy) ?? undefined };
}

import { WORLD_BOSS_RESPAWN_HOURS } from '../../data/worldBosses';
import type { GameContext } from '../state';
import { localDay, upcomingFestivals } from './festivals';
import { describeTide, nextTide, tideTouches } from './heavensWill';
import { yearsLeft } from './legacy';
import { inSeclusion, seclusionProgress } from './seclusion';

// Warnings ahead of time (the roadmap's stage 52, release 4; the owner's choices, 2026-11-22): each
// kind a switch in Settings, off until chosen, said once in the Chronicle as it comes into reach.

export type AheadKind = 'lifespan' | 'festival' | 'worldBoss' | 'seclusion' | 'tide';
export const AHEAD_KINDS: { id: AheadKind; label: string }[] = [
  { id: 'lifespan', label: 'About a month of your lifespan left' },
  { id: 'festival', label: 'A festival begins within a day' },
  { id: 'worldBoss', label: 'A world boss returns within 15 minutes' },
  { id: 'seclusion', label: 'A seclusion ends within 10 minutes' },
  { id: 'tide', label: 'A tide of heaven in your favour begins tomorrow' },
];

/** A warning due now: its kind, a key that makes it once only, and what it says. */
export interface Ahead {
  kind: AheadKind;
  key: string;
  text: string;
}

const MONTH_YEARS = 1 / 12;

export function aheadWarnings(g: GameContext, now: number): Ahead[] {
  const s = g.state;
  const out: Ahead[] = [];
  const years = yearsLeft(s, g.mods());
  if (Number.isFinite(years) && years > 0 && years <= MONTH_YEARS) {
    out.push({ kind: 'lifespan', key: `life:${s.legacy.lives}:${s.player.realm}`, text: 'About a month of your lifespan is left. A breakthrough or a longevity pill would buy more.' });
  }
  const fest = upcomingFestivals(now).find((f) => f.start > now && f.start - now <= 24 * 3600_000);
  if (fest) out.push({ kind: 'festival', key: `fest:${fest.def.id}:${fest.year}`, text: `The ${fest.def.name} begins within a day.` });
  const wb = s.worldBoss;
  if (wb.slainAt !== null) {
    const back = wb.slainAt + WORLD_BOSS_RESPAWN_HOURS * 3600_000;
    if (back > now && back - now <= 15 * 60_000) out.push({ kind: 'worldBoss', key: `boss:${wb.slainAt}`, text: 'A new world boss appears within 15 minutes.' });
  }
  if (inSeclusion(s)) {
    const left = seclusionProgress(s).realSecLeft;
    if (left > 0 && left <= 600) out.push({ kind: 'seclusion', key: `secl:${Math.round(now / 3600_000)}`, text: `Your seclusion ends in about ${Math.max(1, Math.round(left / 60))} min.` });
  }
  const today = localDay(now);
  const tide = nextTide(today);
  if (tide && tide.startDay === today + 1 && tide.favour && tideTouches(s, tide)) {
    out.push({ kind: 'tide', key: `tide:${tide.key}`, text: `Tomorrow heaven turns your way: ${describeTide(tide)}` });
  }
  return out;
}

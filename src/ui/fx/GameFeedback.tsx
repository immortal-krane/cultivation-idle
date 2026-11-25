import { useEffect, useRef } from 'react';
import { playSfx, type SfxId } from '../../audio/engine';
import { music } from '../../audio/music';
import { getSettings, type SoundCue } from '../../platform/settings';
import { cueSound, craftBurstKind, heldCueSound } from './soundCues';
import { useResumeTribulation } from '../useResumeTribulation';
import { MONSTERS } from '../../data/combat';
import { realmStageName } from '../../data/realms';
import type { LogEntry } from '../../engine/state';
import { calendar } from '../../engine/systems/time';
import { useGame } from '../useGame';
import { emitFx, type FxEvent } from './bus';

// Turns new Chronicle entries into sound and visual feedback. See docs/SPEC.md (M8) §3–4.

interface Feedback {
  sfx: SfxId | null;
  fx: FxEvent | null;
  priority: number;
  /** Which kind of event, for the sound the player chose for it (Settings, Sounds). */
  cue?: SoundCue;
}

const NONE: Feedback = { sfx: null, fx: null, priority: 0 };


function classify(entry: LogEntry, realmLabel: string): Feedback {
  const t = entry.text;
  switch (entry.kind) {
    case 'realm':
      if (t.includes('Achievement unlocked')) {
        return { cue: 'achievement', sfx: 'levelUp', priority: 4, fx: { type: 'toast', icon: '🏅', title: 'Achievement', text: t.replace(/^🏅 Achievement unlocked: /, ''), tone: 'gold' } };
      }
      if (t.includes('you break through to')) {
        return { cue: 'breakthrough', sfx: 'gong', priority: 5, fx: { type: 'breakthrough', title: realmLabel, subtitle: 'Heaven and earth tremble' } };
      }
      if (t.startsWith('You break through! The Dao')) {
        return { cue: 'insight', sfx: 'levelUp', priority: 4, fx: { type: 'burst', icon: '☯️', title: 'Dao Breakthrough', subtitle: t.replace('You break through! ', '').replace(/\.$/, ''), tone: 'violet' } };
      }
      // One of the eight great gates, forced open. Rare, permanent, and worth stopping for.
      const gate = t.match(/^The (.+) bursts open!/);
      if (gate) return { cue: 'insight', sfx: 'gong', priority: 4, fx: { type: 'burst', icon: '◆', title: 'Gate Opened', subtitle: gate[1], tone: 'gold' } };
      if (t.includes('passes away') || t.includes('wheel of reincarnation')) return { sfx: 'gong', priority: 5, fx: null };
      if (t.startsWith('Dark clouds gather')) return NONE; // The tribulation modal handles its own thunder.
      if (t.startsWith('Your base holds firm')) {
        return { cue: 'stage', sfx: 'success', priority: 3, fx: { type: 'burst', icon: '⬆️', title: realmLabel, subtitle: 'A new stage', tone: 'jade' } };
      }
      return { cue: 'progress', sfx: 'success', priority: 2, fx: null };
    case 'success': {
      const point = t.match(/^Qi bursts through (.+?) \(/);
      if (point) return { cue: 'level', sfx: 'chime', priority: 3, fx: { type: 'burst', icon: '✦', title: 'Acupoint Opened', subtitle: point[1], tone: 'jade' } };
      const level = t.match(/^(.+) reached level (\d+)\.$/);
      if (level) return { cue: 'level', sfx: 'levelUp', priority: 3, fx: { type: 'toast', icon: '✨', title: `${level[1]} ${level[2]}`, tone: 'gold' } };
      return { cue: 'progress', sfx: 'success', priority: 1, fx: null };
    }
    case 'loot': {
      const clear = t.match(/^First clear of the (.+?)!/);
      if (clear) return { cue: 'find', sfx: 'gong', priority: 4, fx: { type: 'burst', icon: '🏯', title: 'First Clear', subtitle: clear[1], tone: 'gold' } };
      return { cue: 'find', sfx: 'chime', priority: 2, fx: { type: 'toast', icon: '💎', title: 'Rare find', text: t, tone: 'gold' } };
    }
    case 'danger':
      return { cue: 'danger', sfx: 'danger', priority: 3, fx: null };
    // A fine craft: no toast of its own, every batch (WhirlyKing). Its burst is throttled below.
    case 'craft':
      return NONE;
    default:
      return NONE;
  }
}

/** Bursts bigger than this (offline catch-up, a long fight) collapse to their single most important cue. */
const BURST = 6;

/**
 * Bursts for things the Chronicle does not log: a boss falling, and a craft at the top quality.
 *
 * Kills are not logged one by one — a fight kills every few seconds and the log would be nothing
 * else — but every kill is counted, per monster, in `stats`. A boss's counter going up is the boss
 * going down. Read in the UI rather than added to the engine, because this is presentation.
 *
 * The top-quality craft is throttled: an alchemist on a good streak makes one every few seconds,
 * and a burst that fires that often stops meaning anything by the third.
 */
const CRAFT_BURST_EVERY_MS = 90_000;

function tally(stats: Record<string, number>, keys: string[]): number {
  let n = 0;
  for (const k of keys) n += stats[k] ?? 0;
  return n;
}

const BOSSES = Object.values(MONSTERS).filter((m) => m.boss);

/** A boss being hunted gets its banner again only after this long. */
const BOSS_BURST_EVERY_MS = 10 * 60_000;

function useStatBursts() {
  const game = useGame();
  const s = game.state;
  // A signature of every boss counter, so the effect below re-runs exactly when one moves.
  const bossSig = BOSSES.map((m) => s.stats[`kill_${m.id}`] ?? 0).join(',');
  const perfect = Object.keys(s.stats).filter((k) => k.startsWith('quality_') && k.endsWith('_3'));
  const perfectCount = tally(s.stats, perfect);
  // Tier 4 (Heaven-Grade, Mythic, Heaven-Made) is above Perfect and gets its own, grander burst.
  const peak = Object.keys(s.stats).filter((k) => k.startsWith('quality_') && k.endsWith('_4'));
  const peakCount = tally(s.stats, peak);
  const seen = useRef({ bossSig, perfectCount, peakCount, lastCraftBurst: 0, lastBossBurst: {} as Record<string, number> });

  useEffect(() => {
    const was = seen.current;
    if (bossSig !== was.bossSig) {
      // Which boss: the one whose own counter rose. Not the current fight's monster, because a
      // dungeon has already moved on — or ended — by the time the counter is read.
      const before = was.bossSig.split(',').map(Number);
      const after = bossSig.split(',').map(Number);
      const fallen = BOSSES.filter((_, i) => (after[i] ?? 0) > (before[i] ?? 0));
      // More than one at once is an offline catch-up, and a burst per boss would be a slideshow.
      // And a boss being farmed falls every few seconds: the fight itself shows each kill now (the
      // ink it dissolves into), so the banner is kept for the first time a boss falls, and for a
      // return to it after a while - not for every kill of a hunt.
      const boss = fallen.length === 1 ? fallen[0] : null;
      const i = boss ? BOSSES.indexOf(boss) : -1;
      const first = boss && (before[i] ?? 0) === 0;
      const stale = boss && Date.now() - (was.lastBossBurst[boss.id] ?? 0) > BOSS_BURST_EVERY_MS;
      if (boss && (first || stale)) {
        emitFx({ type: 'burst', icon: '💀', title: first ? 'Boss Slain' : 'Boss Slain Again', subtitle: boss.name, tone: 'crimson' });
        playSfx('gong');
        was.lastBossBurst[boss.id] = Date.now();
      }
    }
    // Fine crafts switched off in the Chronicle make no burst and no sound either.
    const craft = craftBurstKind({ peakUp: peakCount > was.peakCount, perfectUp: perfectCount > was.perfectCount, sinceLastMs: Date.now() - was.lastCraftBurst, minGapMs: CRAFT_BURST_EVERY_MS, crafts: getSettings().chronicleCrafts });
    if (craft === 'peak') {
      emitFx({ type: 'burst', icon: '🌠', title: 'Beyond Peak', subtitle: 'Heaven would keep it', tone: 'violet' });
      playSfx('gong');
    } else if (craft === 'perfect') {
      emitFx({ type: 'burst', icon: '✨', title: 'Flawless Work', subtitle: 'Perfect quality', tone: 'gold' });
    }
    if (craft) was.lastCraftBurst = Date.now();
    was.bossSig = bossSig;
    was.perfectCount = perfectCount;
    was.peakCount = peakCount;
  }, [bossSig, perfectCount, peakCount]);
}

export function GameFeedback() {
  const game = useGame();
  const lastId = useRef(game.state.log.reduce((m, e) => Math.max(m, e.id), 0));

  // Music follows the day, and swells while heaven's lightning falls.
  const s = game.state;
  const mood = game.tribulationReport ? 'tribulation' : calendar(s).isDay ? 'day' : 'night';
  useEffect(() => music.setMood(mood), [mood]);
  useEffect(() => {
    music.start();
    return () => music.stop();
  }, []);

  // A quiet click for every button press.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button:not(:disabled)')) playSfx('click');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useStatBursts();
  useResumeTribulation();

  // While a tribulation scene plays, nothing here speaks: the engine has already written "you break
  // through" (or the fall) into the Chronicle, and its gong, banner and achievements would tell the
  // outcome before the first bolt is shown. The lines wait, and come once Continue is pressed.
  const storm = !!game.tribulationReport;
  const held = useRef(false);
  useEffect(() => {
    if (storm) {
      held.current = true;
      return;
    }
    const entries = s.log.filter((e) => e.id > lastId.current);
    const released = held.current;
    held.current = false;
    if (!entries.length) return;
    lastId.current = entries[entries.length - 1].id;
    const label = realmStageName(s.player.realm, s.player.stage);
    const cues = entries.map((e) => classify(e, label)).filter((c) => c.priority > 0);
    if (!cues.length) return;
    // The scene rang the verdict itself; what waited behind it is not rung a second time.
    const soundOf = released ? heldCueSound : cueSound;
    if (entries.length > BURST) {
      const top = cues.reduce((a, b) => (b.priority > a.priority ? b : a));
      const sound = soundOf(top.cue, top.sfx, getSettings().sounds);
      if (sound) playSfx(sound);
      if (top.fx?.type === 'breakthrough') emitFx(top.fx);
      return;
    }
    for (const c of cues) {
      const sound = soundOf(c.cue, c.sfx, getSettings().sounds);
      if (sound) playSfx(sound);
      if (c.fx) emitFx(c.fx);
    }
  });

  return null;
}

import type { SfxId } from '../audio/engine';
import { BOLT_REGEN_PCT, type BoltResult, type TribulationReport } from '../engine/systems/tribulation';

/**
 * How the tribulation scene plays (TribulationScene.tsx), worked out ahead as a plan: when the
 * clouds gather, when each bolt builds and lands and what met it, when the heart demon steps out,
 * the quiet, and the verdict last of all. The scene turns the plan into one GSAP timeline; the plan
 * is plain data so the order can be tested without a browser (nothing that tells the outcome may
 * come before the verdict).
 *
 * A tribulation is 5 bolts at Core Formation and 83 at Dao Ancestor. At a steady pace the first is
 * over before it lands and the last takes a minute and a half; so the first few bolts fall slowly
 * enough to watch, and a long storm speeds up to fit in about fifteen seconds. Skip is always there.
 */
export const GATHER_MS = 1800;
export const DEMON_MS = 2800;
/** However many bolts there are, the storm itself takes about this long. */
export const STORM_MS = 15_000;
export const SLOWEST_BOLT_MS = 1100;
export const FASTEST_BOLT_MS = 260;
/** The storm's last bolt gathers longer than the others: heaven's final word. */
export const LAST_BUILD_MS = 1500;
/** The last bolt's line stays up this long after it lands, before anything else is said. */
export const LAST_HOLD_MS = 1300;
/** Then the light dies down and the ground stops ringing. */
export const SETTLE_MS = 900;
/** Nothing at all, for a breath, before the verdict. */
export const QUIET_MS = 900;
/** Below this pace a ward's chime is left out: at four bolts a second it would be a rattle. */
const CHIME_MIN_INTERVAL_MS = 500;

export function boltInterval(bolts: number): number {
  return Math.round(Math.min(SLOWEST_BOLT_MS, Math.max(FASTEST_BOLT_MS, STORM_MS / Math.max(1, bolts))));
}

/**
 * The sky flashes white with a bolt only if the last flash was at least this long ago. A
 * whole-screen flash more than three times a second can bring on a seizure (WCAG 2.3.1), and a
 * long storm drops bolts four times a second; so it flashes at most twice a second however fast
 * they fall, and the bolts in between are thin lines only.
 */
export const MIN_FLASH_GAP_MS = 500;

export function mayFlash(now: number, lastFlash: number): boolean {
  return now - lastFlash >= MIN_FLASH_GAP_MS;
}

// ── What each bolt met ──────────────────────────────────────────────────────────────────────

/** A bolt as the in-person storm records it (StormState): the report's bolt with what you did. */
type MetBolt = BoltResult & { graze?: boolean; companion?: boolean; inArray?: boolean; treasure?: string | null };

/**
 * What the picture shows a bolt landing on. A ward (a talisman, a raised treasure, your companion,
 * the grey figure of a favour) takes the bolt somewhere other than you, and is drawn so; `hit` and
 * `graze` land on you.
 */
export type StrikeKind = 'hit' | 'graze' | 'talisman' | 'treasure' | 'companion' | 'saved';

export interface StrikeView {
  index: number;
  damage: number;
  hpAfter: number;
  kind: StrikeKind;
  talisman: boolean;
  graze: boolean;
  inArray: boolean;
  treasure: string | null;
  /** What a pill gave back, beyond the little the body recovers between bolts on its own. */
  pill: number;
  /** This bolt left nothing standing. */
  fatal: boolean;
  /** The storm's own last bolt (not just the last one reported). */
  final: boolean;
}

/** Whether a strike was met by something other than your own body. */
export const warded = (k: StrikeKind) => k === 'talisman' || k === 'treasure' || k === 'companion' || k === 'saved';

export function strikeView(r: TribulationReport, i: number): StrikeView {
  const b = r.bolts[i] as MetBolt;
  // Every bolt survived gives back a little on its own (BOLT_REGEN_PCT); a pill only shows when it
  // gave more than that. The pill is never taken near full, so the regen is never what was capped.
  const regen = Math.round((r.maxHp * BOLT_REGEN_PCT) / 100);
  const pill = b.healed - regen > 1 ? b.healed - regen : 0;
  const treasure = b.treasure ?? null;
  const kind: StrikeKind = b.companion ? 'companion' : treasure ? 'treasure' : b.damage === 0 ? 'saved' : b.talisman ? 'talisman' : b.graze ? 'graze' : 'hit';
  return {
    index: b.index,
    damage: b.damage,
    hpAfter: b.hpAfter,
    kind,
    talisman: b.talisman,
    graze: !!b.graze,
    inArray: !!b.inArray,
    treasure,
    pill,
    fatal: b.hpAfter <= 0,
    final: b.index === r.totalBolts - 1,
  };
}

/** The bolt in words: what struck, what met it, what is left. Read the same with every effect off. */
export function strikeCaption(v: StrikeView, fmt: (n: number) => string, companionName?: string): string {
  const n = `Bolt ${v.index + 1}`;
  const minus = `−${fmt(v.damage)}`;
  let line: string;
  switch (v.kind) {
    case 'companion':
      line = `${n}: ${companionName ?? 'Your Dao companion'} throws themself in front of it and takes it whole.`;
      break;
    case 'saved':
      line = `${n}: a figure in grey stands in its path and takes it for you.`;
      break;
    case 'treasure':
      line = v.damage === 0 ? `${n}: the ${v.treasure} drinks it whole.` : `${n}: the ${v.treasure} takes half of it${v.talisman ? ', and a talisman burns for more' : ''}, ${minus}.`;
      break;
    case 'talisman':
      line = `${n}: a talisman burns to take part of it${v.graze ? ', and you step out from under the rest' : ''}, ${minus}.`;
      break;
    case 'graze':
      line = `${n}: you step out from under it, a graze, ${minus}.`;
      break;
    default:
      line = `${n} strikes you full on, ${minus}.`;
  }
  if (v.inArray) line += ' Your array takes some of it.';
  if (v.pill > 0) line += ` A pill restores ${fmt(v.pill)}.`;
  return `${line} ${fmt(v.hpAfter)} left.`;
}

// ── The plan ────────────────────────────────────────────────────────────────────────────────

export interface Cue {
  id: SfxId;
  pitch?: number;
}

export type BeatKind = 'gather' | 'build' | 'strike' | 'heal' | 'settle' | 'demon' | 'quiet' | 'verdict';

export interface Beat {
  /** Milliseconds from the start of the scene. */
  at: number;
  kind: BeatKind;
  /** The bolt (its index in the report) a build, strike or heal belongs to. */
  strike?: number;
  /** How long a build gathers before its strike, in ms. */
  build?: number;
  /** A strike that may flash the whole sky (MIN_FLASH_GAP_MS), with effects on. */
  flash?: boolean;
  sound?: Cue[];
}

export interface StormPlan {
  beats: Beat[];
  /** When the verdict lands, which is also the length of the scene. */
  total: number;
  /** The first bolt shown: an in-person storm has already shown you the ones you stood under. */
  from: number;
}

/** The first bolt the scene shows. A storm met by hand or in the walk was lived bolt by bolt there. */
export function firstUnseen(r: TribulationReport): number {
  return Math.max(0, Math.min(r.bolts.length, r.inPersonBolts ?? 0));
}

/**
 * The scene, beat by beat. `reduced` (reduced motion) keeps the order and the words but plays it
 * shorter; effects on or off does not change the timing, only what is drawn.
 */
export function planStorm(r: TribulationReport, { reduced = false }: { reduced?: boolean } = {}): StormPlan {
  const k = reduced ? 0.55 : 1;
  const from = firstUnseen(r);
  const shown = r.bolts.length - from;
  const beats: Beat[] = [];
  let t = 0;
  // The storm gathers; if every bolt was already met by hand, there is only the last of it to settle.
  beats.push({ at: 0, kind: 'gather', sound: shown > 0 ? [{ id: 'thunder', pitch: 0.55 }] : undefined });
  t += shown > 0 ? GATHER_MS * k : 700 * k;
  const interval = Math.max(reduced ? 200 : FASTEST_BOLT_MS, boltInterval(shown) * k);
  let lastFlash = -Infinity;
  for (let i = from; i < r.bolts.length; i++) {
    const v = strikeView(r, i);
    const lastShown = i === r.bolts.length - 1;
    // Only the storm's true last bolt gathers long: a long build-up on a bolt that falls early
    // would tell you it was about to break you.
    const build = Math.round(v.final ? LAST_BUILD_MS * k : interval * 0.45);
    beats.push({ at: Math.round(t), kind: 'build', strike: i, build });
    const at = Math.round(t + build);
    const flash = mayFlash(at, lastFlash);
    if (flash) lastFlash = at;
    const sound: Cue[] = [{ id: 'thunder', pitch: v.final || v.fatal ? 0.72 : warded(v.kind) ? 1.18 : 0.94 + (i % 3) * 0.04 }];
    if (warded(v.kind) && interval >= CHIME_MIN_INTERVAL_MS) sound.push({ id: 'chime', pitch: 1.25 });
    beats.push({ at, kind: 'strike', strike: i, flash, sound });
    if (v.pill > 0) beats.push({ at: at + Math.round(Math.min(300, interval * 0.4)), kind: 'heal', strike: i, sound: interval >= CHIME_MIN_INTERVAL_MS ? [{ id: 'chime', pitch: 0.8 }] : undefined });
    t = at + (lastShown ? LAST_HOLD_MS * k : interval * 0.55);
  }
  if (shown > 0) {
    beats.push({ at: Math.round(t), kind: 'settle' });
    t += SETTLE_MS * k;
  }
  if (r.heartDemon) {
    beats.push({ at: Math.round(t), kind: 'demon', sound: [{ id: 'whoosh', pitch: 0.6 }] });
    t += DEMON_MS * k;
  }
  beats.push({ at: Math.round(t), kind: 'quiet' });
  t += QUIET_MS * k;
  const total = Math.round(t);
  beats.push({ at: total, kind: 'verdict', sound: [{ id: r.success ? 'gong' : 'danger' }] });
  return { beats, total, from };
}

/** The sounds that give the outcome away: only the verdict may make them. */
export const VERDICT_SOUNDS: readonly SfxId[] = ['gong', 'danger'];

/**
 * Fires once. The verdict is reached by the timeline running out, by Skip, by Escape, or by the
 * scene coming back after a reload; whichever comes first reveals it, and the rest do nothing.
 */
export function once(): () => boolean {
  let done = false;
  return () => {
    if (done) return false;
    done = true;
    return true;
  };
}

import { shortNumber } from '../engine/numText';

// The ladder runs far past Dao Ancestor, so the short forms run to a vigintillion; the list and its
// reasons live in engine/numText.ts, shared with the Chronicle's lines.
export function fmt(n: number, digits = 1): string {
  return shortNumber(n, digits);
}

/**
 * A whole number with every digit, up to a trillion. Past that the late game's amounts ran to thirty
 * digits, the last dozen of them float noise ("1,543,880,824,525,066,600,000,000,000"), so it takes the
 * short form there, as the purse does (purseText).
 */
export function fmtInt(n: number): string {
  return Math.abs(n) < 1e12 ? Math.floor(n).toLocaleString() : fmt(n);
}

/**
 * A small bonus with its sign, rounded so sums of fractional effects read "+18.9", not
 * "+18.919999999999998". Whole numbers stay whole ("+3", "-1").
 */
export function signed(n: number, digits = 1): string {
  const f = Math.pow(10, digits);
  const r = Math.round(n * f) / f || 0;
  return `${r >= 0 ? '+' : ''}${Number.isInteger(r) ? r : r.toFixed(digits)}`;
}

export function pct(n: number, digits = 0): string {
  return `${(n * 100).toFixed(digits)}%`;
}

/** A rare find's chance with the precision to see a bonus: two decimals under ten percent. */
export function rarePct(n: number): string {
  return pct(n, n < 0.1 ? 2 : 1);
}

/**
 * Progress toward a goal or threshold, as a percentage that never rounds up into it: 99.6% reads
 * "99.6%" at one digit and "99%" at none, and 0.96% of a boss reads "0.96%", never "1%". Floors,
 * with a small tolerance so 0.29 (stored as 0.28999..) still reads 29.
 */
export function pctDown(n: number, digits = 0): string {
  const f = Math.pow(10, digits);
  const v = Math.max(0, Math.floor(n * 100 * f + 1e-7) / f);
  return `${v.toFixed(digits)}%`;
}

/** An estimate, said as one: "about 4 min", not a countdown to the second that pretends to be exact. */
export function about(sec: number): string {
  if (sec < 60) return 'under a minute';
  const min = Math.round(sec / 60);
  if (min < 60) return `about ${min} min`;
  const h = sec / 3600;
  if (h < 24) return `about ${h < 10 ? Math.round(h * 2) / 2 : Math.round(h)} h`;
  const d = Math.round(h / 24);
  return `about ${d} day${d === 1 ? '' : 's'}`;
}

export function duration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

const MODIFIER_LABELS: Record<string, [string, 'pct' | 'flat']> = {
  cultivationPct: ['Cultivation speed', 'pct'],
  cultivationMorePct: ['Cultivation speed, on top of every other bonus', 'pct'],
  attackMorePct: ['Attack, on top of every other bonus', 'pct'],
  maxHpMorePct: ['Max vitality, on top of every other bonus', 'pct'],
  foundationPct: ['Attack and max vitality, multiplied by themselves', 'pct'],
  skillXpPct: ['Skill XP', 'pct'],
  skillSpeedPct: ['Skill speed', 'pct'],
  gatherYieldPct: ['Double gather chance', 'pct'],
  preserveChancePct: ['Preserve materials', 'pct'],
  breakthroughChance: ['Breakthrough chance', 'pct'],
  maxHpFlat: ['Max vitality', 'flat'],
  maxHpPct: ['Max vitality', 'pct'],
  attackFlat: ['Attack', 'flat'],
  attackPct: ['Attack', 'pct'],
  physiqueFlat: ['Physique', 'flat'],
  qiShieldFlat: ['Qi shield', 'flat'],
  soulDefenseFlat: ['Soul defence', 'flat'],
  accuracyFlat: ['Accuracy', 'flat'],
  evasionFlat: ['Evasion', 'flat'],
  critChancePct: ['Crit chance', 'pct'],
  attackSpeedPct: ['Attack speed', 'pct'],
  maxQiFlat: ['Max qi', 'flat'],
  qiRegenFlat: ['Qi regen/s', 'flat'],
  hpRegenFlat: ['Vitality regen/s', 'flat'],
  lifestealPct: ['Lifesteal', 'pct'],
  pathXpPct: ['Path XP', 'pct'],
  swordIntentGainPct: ['Sword intent gain', 'pct'],
  bloodQiGainPct: ['Blood qi gain', 'pct'],
  toxicityThreshold: ['Toxicity tolerance', 'flat'],
  lootChancePct: ['Loot chance', 'pct'],
  luckFlat: ['Luck', 'flat'],
  tribulationResistPct: ['Tribulation resistance', 'pct'],
  insightPct: ['Dao insight', 'pct'],
  stabilityPct: ['Stability gain', 'pct'],
  heartDemonResist: ['Heart demon resistance', 'flat'],
  turbulenceDecayPct: ['Turbulence decay', 'pct'],
  toxicityDecayPct: ['Toxicity cleared', 'pct'],
  acupointChancePct: ['Gate breach chance', 'pct'],
  opportunityChancePct: ['Opportunity chance', 'pct'],
  purityCapFlat: ['Purity cap', 'flat'],
  farmingSpeedPct: ['Farm growth speed', 'pct'],
  farmingYieldPct: ['Harvest size', 'pct'],
  temperingPct: ['Tempering speed', 'pct'],
  soulPacePct: ['Soul cultivation speed', 'pct'],
  craftQualityFlat: ['Craft quality', 'flat'],
  lifespanFlat: ['Years of lifespan', 'flat'],
  lifespanPct: ['Lifespan', 'pct'],
  skillSpeedMorePct: ['Skill speed, on top of every other bonus', 'pct'],
  physiquePct: ['Physique', 'pct'],
  qiShieldPct: ['Qi shield', 'pct'],
  soulDefensePct: ['Soul defence', 'pct'],
  accuracyPct: ['Accuracy', 'pct'],
  evasionPct: ['Evasion', 'pct'],
  maxQiPct: ['Max qi', 'pct'],
  qiRegenPct: ['Qi regen', 'pct'],
  hpRegenPct: ['of max vitality regained a minute', 'pct'],
};

/** A bonus's name alone, as lists and filters show it: "cultivation speed". */
export function modifierLabel(key: string): string {
  return (MODIFIER_LABELS[key] ?? [key])[0];
}

export function describeModifier(key: string, value: number): string {
  const [label, kind] = MODIFIER_LABELS[key] ?? [key, 'flat'];
  const v = Math.round(value * 10) / 10;
  // A late realm's bonuses run to billions; they read as 285.0K rather than 285000, the way every
  // other number in the game does.
  const shown = Math.abs(v) >= 10_000 ? fmt(v) : String(v);
  return `${v >= 0 ? '+' : ''}${shown}${kind === 'pct' ? '%' : ''} ${label}`;
}

/**
 * A bonus that multiplies everything else (engine/modifiers.ts, a layer): "×1.20 Cultivation speed,
 * on top of every other bonus". The progression rework put lasting milestones in layers, and "+20%"
 * would read as one more share of the pile.
 */
export function describeLayered(key: string, value: number): string {
  const [label] = MODIFIER_LABELS[key] ?? [key];
  return `×${(1 + value / 100).toFixed(2)} ${label}, on top of every other bonus`;
}

/**
 * A number for a bar's label: every digit while that fits, the short form from a million up. A
 * late cultivator's "187,846,472 / 187,846,472" broke onto two lines and out of the top bar.
 */
/**
 * Spirit stones in a purse, where a purchase must visibly change the number: every whole stone below
 * a trillion, the short form above it (a late purse of twenty figures ran off a phone).
 */
export function purseText(n: number): string {
  const whole = Math.floor(n);
  return Math.abs(whole) < 1e12 ? whole.toLocaleString() : fmt(whole);
}

export function fmtBar(n: number): string {
  return Math.abs(n) < 1_000_000 ? fmtInt(n) : fmt(n);
}

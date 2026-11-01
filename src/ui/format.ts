// The ladder now runs to Dao Ancestor, whose stage requirement is about 4.3e21, so the list has to
// reach further than quintillions or the endgame prints "4300000.0Qi".
//
// Quintillion is 'Qn' rather than the usual 'Qi': in this game Qi is a resource with a bar at the
// top of the screen, and "16.0Qi of qi" is a sentence nobody should have to parse. Nothing has ever
// been large enough to print the old suffix — the previous ceiling was 4e10 — so no display changes.
// The realms past Dao Ancestor (data/realms.ts, BEYOND) climb another twenty-odd powers of ten, so
// the list runs on through the decillions to a vigintillion.
const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qn', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'];

export function fmt(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs < 1000) return abs < 10 && n % 1 !== 0 ? n.toFixed(digits) : Math.floor(n).toLocaleString();
  const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(abs) / 3));
  return `${(n / Math.pow(1000, tier)).toFixed(digits)}${SUFFIXES[tier]}`;
}

export function fmtInt(n: number): string {
  return Math.floor(n).toLocaleString();
}

export function pct(n: number, digits = 0): string {
  return `${(n * 100).toFixed(digits)}%`;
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
  soulDefenseFlat: ['Soul defense', 'flat'],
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
  craftQualityFlat: ['Craft quality', 'flat'],
  lifespanFlat: ['Years of lifespan', 'flat'],
  lifespanPct: ['Lifespan', 'pct'],
  skillSpeedMorePct: ['Skill speed, on top of every other bonus', 'pct'],
  physiquePct: ['Physique', 'pct'],
  qiShieldPct: ['Qi shield', 'pct'],
  soulDefensePct: ['Soul defense', 'pct'],
  accuracyPct: ['Accuracy', 'pct'],
  evasionPct: ['Evasion', 'pct'],
  maxQiPct: ['Max qi', 'pct'],
  qiRegenPct: ['Qi regen', 'pct'],
  hpRegenPct: ['of max vitality regained a minute', 'pct'],
};

export function describeModifier(key: string, value: number): string {
  const [label, kind] = MODIFIER_LABELS[key] ?? [key, 'flat'];
  const v = Math.round(value * 10) / 10;
  // A late realm's bonuses run to billions; they read as 285.0K rather than 285000, the way every
  // other number in the game does.
  const shown = Math.abs(v) >= 10_000 ? fmt(v) : String(v);
  return `${v >= 0 ? '+' : ''}${shown}${kind === 'pct' ? '%' : ''} ${label}`;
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

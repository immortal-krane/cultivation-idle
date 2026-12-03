import type { DaoId } from './daos';
import type { DamageType, Modifier, PathId, TechniqueDef } from './types';

// Techniques you make from Daos you have mastered (players, 2026-11-21). At Dao Ancestor, two Daos
// at their highest level and your martial path make an art of your own: the first Dao decides how it
// lands (its delivery), the second what it does besides (its rider), and some pairs work on each other.
// The art is named `dao:<path>:<first>+<second>` and built from this file whenever it is asked for,
// so a save holds only the name, and its numbers stay bounded by the path's own best art of the realm.

export const CREATED_ART_REALM = 17;
export const CREATED_ART_MAX = 3;
export const CREATED_ART_COST = { itemId: 'dao_fragment', qty: 5 };

interface Delivery {
  says: string;
  damageType?: DamageType;
  mult?: number;
  hits?: number;
  cannotMiss?: boolean;
  bossMult?: number;
  hpCostPct?: number;
  cooldown?: number;
}

interface Rider {
  says: string;
  stunSec?: number;
  shred?: { pct: number; sec: number };
  suppress?: { pct: number; sec: number };
  dot?: { mult: number; sec: number };
  venomStacks?: number;
  healPctMaxHp?: number;
  buff?: Modifier;
  cooldown?: number;
}

/** What each Dao lends as the first (delivery) and as the second (rider). Unlisted Daos lend a buff of their own nature. */
export const DAO_FACETS: Partial<Record<DaoId, { delivery?: Delivery; rider?: Rider }>> = {
  lightning: { delivery: { says: 'lands as lightning: qi damage, fast', damageType: 'qi', cooldown: -1 }, rider: { says: 'stuns for 1.2s', stunSec: 1.2, cooldown: 2 } },
  spear: { delivery: { says: 'a thrust that cannot miss, harder on bosses', cannotMiss: true, bossMult: 1.15 }, rider: { says: 'pierces armour: shreds 20% for 8s', shred: { pct: 20, sec: 8 } } },
  sword: { delivery: { says: 'a clean cut, 10% harder', mult: 1.1 }, rider: { says: 'opens a wound: shreds 12% for 8s', shred: { pct: 12, sec: 8 } } },
  saber: { delivery: { says: 'one heavy chop, 18% harder, a second slower', mult: 1.18, cooldown: 1 } },
  fist: { delivery: { says: 'two blows', hits: 2 } },
  fire: { delivery: { says: 'lands as fire: qi damage', damageType: 'qi' }, rider: { says: 'burns: 60% of attack a second for 6s', dot: { mult: 0.6, sec: 6 } } },
  ice: { delivery: { says: 'lands as frost: qi damage', damageType: 'qi' }, rider: { says: 'chills: the foe strikes 25% weaker for 6s', suppress: { pct: 25, sec: 6 } } },
  wind: { delivery: { says: 'three quick cuts', hits: 3, mult: 1.05 }, rider: { says: 'quickens you: +20% attack speed for 10s', buff: { key: 'attackSpeedPct', value: 20 } } },
  poison: { rider: { says: 'leaves 4 stacks of venom', venomStacks: 4 } },
  blood: { delivery: { says: 'paid in blood: 25% harder, costs 5% of your vitality', mult: 1.25, hpCostPct: 5 } },
  soul: { delivery: { says: 'strikes the soul: soul damage', damageType: 'soul' } },
  space: { delivery: { says: 'folds the distance: cannot miss', cannotMiss: true } },
  wood: { rider: { says: 'heals you 4% of your vitality', healPctMaxHp: 4 } },
  earth: { rider: { says: 'raises a qi shield: +30% for 10s', buff: { key: 'qiShieldPct', value: 30 } } },
  time: { rider: { says: 'returns sooner: 2s off its cooldown', cooldown: -2 } },
};

/** Pairs that work on each other, either way round. */
export const SYNERGIES: { pair: [DaoId, DaoId]; name: string; says: string; shredMult?: number; stunAdd?: number; multAdd?: number }[] = [
  {
    pair: ['lightning', 'spear'],
    name: 'Thunder-Piercing',
    says: 'The lightning locks the guard and the spear goes through it: the stun lasts 0.5s longer and the armour shred is doubled.',
    shredMult: 2,
    stunAdd: 0.5,
  },
  { pair: ['fire', 'wind'], name: 'Wildfire', says: 'Wind feeds the fire: 15% harder.', multAdd: 0.15 },
  { pair: ['ice', 'sword'], name: 'Frost Edge', says: 'A blade of frost: the chill and the cut each last 2s longer.' },
];

export function synergyOf(a: DaoId, b: DaoId) {
  return SYNERGIES.find((x) => (x.pair[0] === a && x.pair[1] === b) || (x.pair[0] === b && x.pair[1] === a)) ?? null;
}

// ── The Forbidden Technique workshop (roadmap stage 61, an experiment) ──
// An art may take one drawback for one extra effect. Both go into the art's name in the save
// (`dao:qiang:lightning+spear~blood.harder`), so nothing new is saved. Only a drawback paid in your
// own vitality makes the art Forbidden; the others are a plain trade and say so.

export type Drawback = 'blood' | 'qi' | 'slow';
export type Extra = 'harder' | 'hold' | 'shred';

export const DRAWBACKS: Record<Drawback, { name: string; says: string; forbidden: boolean }> = {
  blood: { name: 'Paid in blood', says: 'costs 5% of your vitality each cast', forbidden: true },
  qi: { name: 'Qi-burning', says: 'costs twice the qi', forbidden: false },
  slow: { name: 'Slow-gathered', says: 'half again the cooldown', forbidden: false },
};

export const EXTRAS: Record<Extra, { name: string; says: string }> = {
  harder: { name: 'Harder', says: 'lands 20% harder' },
  hold: { name: 'Holding', says: 'holds the foe 1s longer' },
  shred: { name: 'Rending', says: 'shreds 15% more armour for 6s' },
};

export interface ArtTrade {
  drawback: Drawback;
  extra: Extra;
}

export function createdArtId(path: PathId, a: DaoId, b: DaoId, trade?: ArtTrade | null): string {
  return `dao:${path}:${a}+${b}${trade ? `~${trade.drawback}.${trade.extra}` : ''}`;
}

export function parseCreatedArt(id: string): { path: PathId; a: DaoId; b: DaoId; trade: ArtTrade | null } | null {
  const m = /^dao:([a-z]+):([a-zA-Z]+)\+([a-zA-Z]+)(?:~([a-z]+)\.([a-z]+))?$/.exec(id);
  if (!m) return null;
  if (m[4] && (!(m[4] in DRAWBACKS) || !(m[5] in EXTRAS))) return null;
  return { path: m[1] as PathId, a: m[2] as DaoId, b: m[3] as DaoId, trade: m[4] ? { drawback: m[4] as Drawback, extra: m[5] as Extra } : null };
}

/** The drawback and the extra, in words, for the preview. */
export function tradeSays(trade: ArtTrade | null): string[] {
  if (!trade) return [];
  const d = DRAWBACKS[trade.drawback];
  return [`${d.forbidden ? 'Forbidden' : 'A trade'}: it ${d.says}, and for it ${EXTRAS[trade.extra].says}.`];
}

/** What each Dao contributed, in words, for the preview and the art's description. */
export function contributions(a: DaoId, b: DaoId, names: (d: DaoId) => string, fallback: (d: DaoId) => Modifier | undefined): string[] {
  const d = DAO_FACETS[a]?.delivery;
  const r = DAO_FACETS[b]?.rider;
  const fb = fallback(b);
  const syn = synergyOf(a, b);
  return [
    `${names(a)} (how it lands): ${d ? d.says : 'a single strike'}`,
    `${names(b)} (what it does besides): ${r ? r.says : fb ? `lends its nature for 10s (${fb.key} +${Math.round(fb.value * 5 * 10) / 10})` : 'nothing more'}`,
    ...(syn ? [`${syn.name}: ${syn.says}`] : []),
  ];
}

/**
 * Build the art from the path's own best art of its realm (`baseline`), so it is never beyond what the
 * path already does at Dao Ancestor: a rider costs 15% of the strike and two seconds; the rest follows.
 */
export function buildCreatedArt(
  id: string,
  baseline: (path: PathId) => TechniqueDef | undefined,
  names: (d: DaoId) => string,
  fallback: (d: DaoId) => Modifier | undefined,
): TechniqueDef | undefined {
  const p = parseCreatedArt(id);
  if (!p || p.a === p.b) return undefined;
  const base = baseline(p.path);
  if (!base) return undefined;
  const d = DAO_FACETS[p.a]?.delivery;
  const r = DAO_FACETS[p.b]?.rider;
  const fb = r ? undefined : fallback(p.b);
  const syn = synergyOf(p.a, p.b);
  const hits = d?.hits ?? 1;
  let mult = (base.damageMult ?? 1) * (d?.mult ?? 1) * (r || fb ? 0.85 : 1) * (1 + (syn?.multAdd ?? 0));
  mult = mult / hits;
  const extra = syn?.name === 'Frost Edge' ? 2 : 0;
  const tr = p.trade;
  if (tr?.extra === 'harder') mult *= 1.2;
  const plain = `${syn ? syn.name : `${names(p.a).replace(/^Dao of (the )?/, '')}-${names(p.b).replace(/^Dao of (the )?/, '')}`} Art`;
  const cooldown = Math.max(3, base.cooldownSec + (d?.cooldown ?? 0) + (r?.cooldown ?? 0) + (r || fb ? 2 : 0));
  const stun = (r?.stunSec ? r.stunSec + (syn?.stunAdd ?? 0) : 0) + (tr?.extra === 'hold' ? 1 : 0);
  const shred = r?.shred
    ? { pct: r.shred.pct * (syn?.shredMult ?? 1) + (tr?.extra === 'shred' ? 15 : 0), sec: r.shred.sec + extra }
    : tr?.extra === 'shred'
      ? { pct: 15, sec: 6 }
      : undefined;
  const hpCost = (d?.hpCostPct ?? 0) + (tr?.drawback === 'blood' ? 5 : 0);
  const t: TechniqueDef = {
    id,
    path: p.path,
    name: !tr ? plain : DRAWBACKS[tr.drawback].forbidden ? `Forbidden ${plain}` : `${plain}, ${DRAWBACKS[tr.drawback].name}`,
    grade: base.grade,
    realm: CREATED_ART_REALM,
    pathLevel: 1,
    cooldownSec: tr?.drawback === 'slow' ? Math.round(cooldown * 1.5 * 10) / 10 : cooldown,
    qiCost: tr?.drawback === 'qi' ? base.qiCost * 2 : base.qiCost,
    ...(base.ammo !== undefined ? { ammo: base.ammo } : {}),
    damageMult: Math.round(mult * 100) / 100,
    ...(hits > 1 ? { hits } : {}),
    ...(d?.damageType ? { damageType: d.damageType } : base.damageType ? { damageType: base.damageType } : {}),
    ...(d?.cannotMiss ? { cannotMiss: true } : {}),
    ...(d?.bossMult ? { bossMult: d.bossMult } : {}),
    ...(hpCost ? { hpCostPct: hpCost } : {}),
    ...(stun ? { stunSec: stun } : {}),
    ...(shred ? { shred } : {}),
    ...(r?.suppress ? { suppress: { pct: r.suppress.pct, sec: r.suppress.sec + extra } } : {}),
    ...(r?.dot ? { dot: r.dot } : {}),
    ...(r?.venomStacks ? { venomStacks: r.venomStacks } : {}),
    ...(r?.healPctMaxHp ? { healPctMaxHp: r.healPctMaxHp } : {}),
    ...(r?.buff ? { buff: { id: `${id}:buff`, name: `${names(p.b)}`, modifiers: [r.buff], durationSec: 10 } } : {}),
    ...(fb ? { buff: { id: `${id}:buff`, name: `${names(p.b)}`, modifiers: [{ key: fb.key, value: Math.round(fb.value * 5 * 10) / 10 }], durationSec: 10 } } : {}),
    description: `An art of your own making. ${[...contributions(p.a, p.b, names, fallback), ...tradeSays(tr)].join(' ')}`,
  };
  return t;
}

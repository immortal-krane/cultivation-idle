import { amount } from '../engine/numText';
import { gradeForRealm } from './grades';
import { REALMS } from './realms';
import type { BaseElement, PathId, TechniqueDef, TechniqueGrade } from './types';

/**
 * Two techniques for every path at every rank of the ladder: eleven paths, eighteen ranks, 396.
 *
 * They are generated rather than typed out, and that is a deliberate trade with a clear line down
 * the middle. **Numbers** are generated, because 396 hand-tuned multipliers is 396 opportunities
 * for a dead rank, and because a curve can be measured and tested where a list of hand-picked
 * values can only be read. **Words** are not generated in the usual sense — every path carries
 * curated pools of real names, and a rank draws from them in a fixed order, so a technique is
 * called "Heaven-Parting Crescent" rather than "Sword Strike XII".
 *
 * The hand-written techniques that predate this ladder are NOT replaced. They sit at the bottom of
 * their paths where they always have, and are worth more than anything here because somebody
 * thought about each one.
 *
 * These are INNATE: the path teaches them as you climb, the way the weapon arts already work. They
 * are not sold, and there are no 396 scrolls. What a scroll is for is the thing your path does NOT
 * teach — the hand-written techniques, and whatever the Scripture Pavilion ends up stocking.
 *
 * What a rank actually gives you, at every rank, for every path:
 *   - a STRIKE, the path's way of hurting something, and
 *   - a SIGNATURE, the thing only that path does — a stance, a debuff, a heal, a finisher.
 *
 * Damage multipliers climb gently (roughly 1.6 to 6 across the ladder) because attack itself
 * already grows about a thousandfold: a technique's multiplier is how much better it is than
 * swinging, not how strong you are.
 */

/**
 * What the second technique of a rank does, which is where a path's character lives. Most spend the
 * path's own resource (the owner's choice, 2026-11-11): every path builds one from its blows, and no
 * ladder art ever spent it, so a poison signature called Detonation detonated nothing.
 */
type Form =
  | 'stance'
  | 'guard'
  | 'control'
  | 'finisher'
  | 'momentum'
  | 'pierce'
  | 'bind'
  | 'counter'
  | 'rootGuard'
  | 'gale'
  | 'blood'
  | 'soulFinisher'
  | 'chain'
  | 'lay'
  | 'detonate'
  | 'seal'
  | 'sanctum'
  | 'judgement';

interface PathLadder {
  /** Adjectives, in ascending grandeur. One per rank, so eighteen. */
  epithets: string[];
  /** Nouns for the strike at each rank; cycled, so fewer than eighteen is fine. */
  strikes: string[];
  /** Nouns for the signature at each rank; cycled. */
  signatures: string[];
  /** What each signature noun does, in the same order: the name says what the art is. */
  forms: Form[];
  /** Strikes land more than once for paths built that way. */
  hits?: (realm: number) => number;
  element?: (realm: number) => BaseElement;
}

/** Grade tracks the rank, on the one ladder (data/grades.ts). */
function gradeFor(realm: number): TechniqueGrade {
  return gradeForRealm(realm);
}

const ELEMENT_CYCLE: BaseElement[] = ['wood', 'fire', 'earth', 'metal', 'water'];

const LADDERS: Record<PathId, PathLadder> = {
  jian: {
    epithets: ['Cloud-Parting', 'Frost-Edged', 'Autumn Water', 'Falling Star', 'Hidden Edge', 'Moonlit', 'Nine-Fold', 'Heaven-Parting', 'Void-Splitting', 'Ten-Thousand Li', 'Sky-Severing', 'Dragon-Tailed', 'Silent Dao', 'Immortal-Slaying', 'Origin-Cutting', 'Formless', 'World-Ending', 'Ancestral'],
    strikes: ['Thrust', 'Crescent', 'Rain', 'Arc', 'Flourish', 'Stroke'],
    signatures: ['Sword Heart', 'Sword Intent', 'Sword Domain', 'Sword Will', 'Sword Truth'],
    forms: ['stance', 'finisher', 'control', 'finisher', 'finisher'],
  },
  dao: {
    epithets: ['Hill-Splitting', 'Wind-Chasing', 'Blood-Drinking', 'Iron Tide', 'Rolling Thunder', 'Unbroken', 'Crimson Wave', 'Heaven-Toppling', 'Endless Advance', 'Tyrant', 'Ruin-Bringing', 'Star-Quenching', 'Godslaying', 'Boundless', 'Calamity', 'Eternal Charge', 'World-Cleaving', 'Ancestral'],
    strikes: ['Cut', 'Cleave', 'Sweep', 'Slash', 'Carve', 'Rend'],
    signatures: ['Stance', 'Momentum', 'Fury', 'Onslaught', 'Rampage'],
    forms: ['stance', 'momentum', 'momentum', 'momentum', 'momentum'],
  },
  qiang: {
    epithets: ['Coiling Serpent', 'Hundred Birds', 'Halting', 'Piercing Frost', 'Serpent Tongue', 'Starfall', 'Nine Dragons', 'Heaven-Threading', 'Void-Piercing', 'Unerring', 'Abyss-Reaching', 'Sky-Nailing', 'Fate-Piercing', 'Endless Reach', 'Origin-Spearing', 'Absolute', 'World-Threading', 'Ancestral'],
    strikes: ['Thrust', 'Lunge', 'Volley', 'Pierce', 'Skewer', 'Bore'],
    signatures: ['Reach', 'Guard', 'Line', 'Stance', 'Dominion'],
    forms: ['pierce', 'guard', 'pierce', 'stance', 'pierce'],
    hits: (r) => (r % 3 === 1 ? 3 + Math.floor(r / 6) : 1),
  },
  gun: {
    epithets: ['Sweeping', 'Iron Gate', 'As-You-Will', 'Mountain-Rooted', 'Thousand Armies', 'Unmoving', 'Earth-Anchored', 'Heaven-Propping', 'Immovable', 'World-Bearing', 'Adamant', 'Unyielding', 'Origin-Rooted', 'Eternal Mountain', 'Boundless Stone', 'Absolute Ward', 'World-Holding', 'Ancestral'],
    strikes: ['Sweep', 'Strike', 'Blow', 'Crash', 'Smash', 'Toll'],
    signatures: ['Stance', 'Bulwark', 'Aegis', 'Root', 'Bastion'],
    forms: ['counter', 'rootGuard', 'rootGuard', 'counter', 'rootGuard'],
  },
  bian: {
    epithets: ['Seven-Section', 'Binding', 'Serpent Storm', 'Coiling Shadow', 'Whistling', 'Thunder Serpent', 'Hundred Coils', 'Heaven-Binding', 'Void-Lashing', 'Unseen', 'Chain of Ruin', 'Sky-Snaring', 'Fate-Binding', 'Endless Coil', 'Origin-Lashing', 'Formless Chain', 'World-Snaring', 'Ancestral'],
    strikes: ['Lash', 'Storm', 'Flurry', 'Whip', 'Scourge', 'Cascade'],
    signatures: ['Snare', 'Coil', 'Bind', 'Tangle', 'Noose'],
    forms: ['bind', 'bind', 'bind', 'bind', 'bind'],
    hits: (r) => 3 + Math.floor(r / 4),
  },
  shan: {
    epithets: ['Scattering Petal', 'Folding Mountain', 'White Crane', 'Gathered Wind', 'Cloud-Turning', 'Frost Cloud', 'Nine Winds', 'Heaven-Fanning', 'Void-Stirring', 'Weatherless', 'Storm-Calling', 'Sky-Turning', 'Breath of Dao', 'Endless Gale', 'Origin-Stirring', 'Formless Wind', 'World-Turning', 'Ancestral'],
    strikes: ['Fan', 'Gale', 'Gust', 'Squall', 'Tempest', 'Zephyr'],
    signatures: ['Veil', 'Breath', 'Drift', 'Stillness', 'Weather'],
    forms: ['gale', 'gale', 'gale', 'gale', 'gale'],
    hits: (r) => (r % 2 === 0 ? 3 : 1),
  },
  // The bow (roadmap stage 41): every few ranks a volley; its signatures pierce or are a full draw.
  gong: {
    epithets: ['Willow-Leaf', 'Hawk-Eyed', 'Far-Seeing', 'Wind-Reading', 'Moon-Drawn', 'Frost-Fletched', 'Nine Suns', 'Heaven-Piercing', 'Void-Seeking', 'Unerring', 'Star-Falling', 'Sky-Nailing', 'Arrow of Dao', 'Endless Quiver', 'Origin-Seeking', 'Formless String', 'World-Piercing', 'Ancestral'],
    strikes: ['Arrow', 'Shot', 'Volley', 'Shaft', 'Bolt', 'Loosing'],
    signatures: ['Piercing', 'Full Draw', 'Heartseeker', 'Steady Aim', 'Last Arrow'],
    forms: ['pierce', 'finisher', 'pierce', 'stance', 'finisher'],
    hits: (r) => (r % 3 === 2 ? 3 : 1),
  },
  // The puppeteer (roadmap stage 41): its puppets strike in numbers; its signatures bind, guard or overrun.
  // The painter (roadmap stage 41): what it paints fights; its signatures bind, guard or overwhelm.
  // The calligrapher (roadmap stage 41): its blows write; its signatures bind, guard or read out.
  shu: {
    epithets: ['Regular-Script', 'Running-Hand', 'Seal-Script', 'Cinnabar', 'Grass-Script', 'Spirit-Ink', 'Nine Characters', 'Heaven-Written', 'Void-Written', 'Unfading', 'Star-Inked', 'Sky-Scroll', 'Word of Dao', 'Endless Text', 'Origin-Script', 'Formless Hand', 'World-Writing', 'Ancestral'],
    strikes: ['Stroke', 'Dot', 'Hook', 'Sweep', 'Character', 'Verse'],
    signatures: ['Binding Word', 'Ward Script', 'Reading', 'Wall of Text', 'Final Sentence'],
    forms: ['bind', 'guard', 'finisher', 'guard', 'finisher'],
    hits: (r) => (r % 2 === 1 ? 2 : 1),
  },
  hua: {
    epithets: ['Ink-Wash', 'Rice-Paper', 'Mountain-and-Water', 'Cinnabar', 'Living Ink', 'Spirit-Brush', 'Nine Scrolls', 'Heaven-Painted', 'Void-Washed', 'Unfading', 'Star-Inked', 'Sky-Scroll', 'Painting of Dao', 'Endless Scroll', 'Origin-Ink', 'Formless Stroke', 'World-Painting', 'Ancestral'],
    strikes: ['Stroke', 'Sketch', 'Wash', 'Flourish', 'Scroll', 'Splash'],
    signatures: ['Snare', 'Screen', 'Deluge', 'Painted Wall', 'Last Stroke'],
    forms: ['bind', 'guard', 'finisher', 'guard', 'finisher'],
    hits: (r) => (r % 2 === 0 ? 2 : 1),
  },
  kuilei: {
    epithets: ['Hempen', 'Jointed', 'Many-Handed', 'Lacquered', 'Iron-Limbed', 'Jade-Cored', 'Nine Threads', 'Heaven-Strung', 'Void-Strung', 'Tireless', 'Star-Jointed', 'Sky-Strung', 'Puppet of Dao', 'Endless Hands', 'Origin-Strung', 'Formless Thread', 'World-Moving', 'Ancestral'],
    strikes: ['Strike', 'Rush', 'Onslaught', 'Swarm', 'Assault', 'Charge'],
    signatures: ['Snare', 'Bulwark', 'Overrun', 'Puppet Wall', 'Last Command'],
    forms: ['bind', 'guard', 'finisher', 'guard', 'finisher'],
    hits: (r) => (r % 2 === 1 ? 2 : 1),
  },
  quan: {
    epithets: ['Hammering', 'Iron Mountain', 'Hundred-Step', 'Bronze Body', 'Blood-Boiling', 'Vajra', 'Nine Heavens', 'Heaven-Shattering', 'Void-Breaking', 'Undying', 'Divine Iron', 'Sky-Cracking', 'Marrow of Dao', 'Eternal Flesh', 'Origin-Breaking', 'Indestructible', 'World-Breaking', 'Ancestral'],
    strikes: ['Fist', 'Palm', 'Elbow', 'Lean', 'Hammer', 'Strike'],
    signatures: ['Body', 'Tempering', 'Surge', 'Forging', 'Bulwark'],
    forms: ['guard', 'blood', 'blood', 'guard', 'blood'],
  },
  soul: {
    epithets: ['First Thought', 'Mind-Shattering', 'Warding', 'Spirit-Piercing', 'Silent Thought', 'Nine Souls', 'Heaven-Reading', 'Void-Whispering', 'Nameless', 'Thought-Severing', 'Sky-Listening', 'Fate-Reading', 'Endless Mind', 'Origin-Touching', 'Formless Will', 'World-Knowing', 'Ancestral', 'Primordial'],
    strikes: ['Needle', 'Lance', 'Shatter', 'Pierce', 'Echo', 'Whisper'],
    signatures: ['Ward', 'Suppression', 'Dominion', 'Veil', 'Judgement'],
    forms: ['guard', 'soulFinisher', 'soulFinisher', 'guard', 'soulFinisher'],
  },
  spell: {
    epithets: ['Kindling', 'Rooted', 'Stone-Wrought', 'Golden', 'Tidal', 'Verdant', 'Nine Elements', 'Heaven-Cycling', 'Void-Weaving', 'Primordial', 'Cycle-Turning', 'Sky-Weaving', 'Dao of Five', 'Endless Cycle', 'Origin-Weaving', 'Formless Element', 'World-Cycling', 'Ancestral'],
    strikes: ['Bolt', 'Spike', 'Storm', 'Wave', 'Bloom', 'Lance'],
    signatures: ['Cataclysm', 'Convergence', 'Cycle', 'Confluence', 'Reckoning'],
    forms: ['chain', 'control', 'control', 'chain', 'chain'],
    element: (r) => ELEMENT_CYCLE[r % ELEMENT_CYCLE.length],
  },
  poison: {
    epithets: ['Green Venom', 'Choking', 'Corrosive', 'Creeping', 'Rotting', 'Myriad Venom', 'Nine Poisons', 'Heaven-Rotting', 'Void-Corroding', 'Plagueborn', 'Bane of Ten', 'Sky-Withering', 'Dao of Rot', 'Endless Blight', 'Origin-Corroding', 'Formless Plague', 'World-Rotting', 'Ancestral'],
    strikes: ['Palm', 'Cloud', 'Touch', 'Mist', 'Bite', 'Bloom'],
    signatures: ['Gu', 'Blight', 'Detonation', 'Contagion', 'Reckoning'],
    forms: ['lay', 'lay', 'detonate', 'lay', 'detonate'],
  },
  formation: {
    epithets: ['Snaring', 'Sword Qi', 'Heaven-Locking', 'Myriad Killing', 'Binding', 'Nine Palace', 'Star-Chained', 'Heaven-Sealing', 'Void-Anchoring', 'Worldbound', 'Array of Ruin', 'Sky-Sealing', 'Dao of Arrays', 'Endless Lattice', 'Origin-Sealing', 'Formless Array', 'World-Sealing', 'Ancestral'],
    strikes: ['Array', 'Lattice', 'Grid', 'Circle', 'Net', 'Field'],
    signatures: ['Seal', 'Prison', 'Sanctum', 'Bastion', 'Judgement'],
    forms: ['seal', 'seal', 'sanctum', 'sanctum', 'judgement'],
  },
};

const pick = <T,>(pool: T[], i: number) => pool[i % pool.length];

/**
 * The realms past Dao Ancestor (data/realms.ts, BEYOND): their arts take their epithet from the
 * realm and their path's own word, so each is named for where it is learned and nothing repeats.
 */
const BEYOND_EPITHETS = ['Dao-Ruling', 'Dao-Commanding', 'Dao-Crowning', 'Heaven-Defying', 'Fate-Severing', 'Timeless', 'Primordial', 'Primeval', 'Chaos-Ruling', 'Chaos-Ordering', 'Chaos-Surpassing', 'Origin-Finding', 'Origin-Writing', 'Origin-Crowned', 'Genesis', 'Boundless', 'Ever-Springing', 'Nameless', 'Gap-Walking', 'Abyss-Drawn', 'Rule-Breaking', 'World-Shaping', 'Draft-Striking', 'Everlasting'];
const PATH_WORD: Record<PathId, string> = {
  jian: 'Sword', dao: 'Saber', qiang: 'Spear', gun: 'Staff', bian: 'Whip', shan: 'Fan', quan: 'Fist', gong: 'Arrow', kuilei: 'Puppet', hua: 'Ink', shu: 'Word', soul: 'Soul', spell: 'Spell', poison: 'Venom', formation: 'Array',
};
/** The rank the ladder's numbers stop climbing at: past Dao Ancestor, strength is the realm's own. */
export const LADDER_TOP = 17;

function epithetFor(path: PathId, realm: number, l: PathLadder): string {
  if (realm <= LADDER_TOP) return pick(l.epithets, realm);
  return `${BEYOND_EPITHETS[(realm - LADDER_TOP - 1) % BEYOND_EPITHETS.length]} ${PATH_WORD[path]}`;
}

/**
 * An epithet and a noun, without the word they share: “Dao-Ruling Sword” and “Sword Will” made
 * “Dao-Ruling Sword Sword Will”, forty-four times over (2026-11-11).
 */
function artName(epithet: string, noun: string): string {
  const e = epithet.split(' ');
  const n = noun.split(' ');
  return (e[e.length - 1].toLowerCase() === n[0].toLowerCase() ? [...e, ...n.slice(1)] : [...e, ...n]).join(' ');
}

/** Two significant figures. The shape of the curve matters; the exact value does not. */
const round2 = (n: number) => {
  if (n < 10) return Math.round(n * 10) / 10;
  const mag = Math.pow(10, Math.floor(Math.log10(n)) - 1);
  return Math.round(n / mag) * mag;
};

const asPct = (mult: number) => `${Math.round(mult * 100)}%`;

/**
 * How far past Dao Ancestor a realm's arts have grown: ×1 there, ×2 at the last realm. Their damage
 * had stopped at Dao Ancestor, so every later art did what the Dao Ancestor's did at many times the
 * cost, and the older one was simply better (the owner chose this, 2026-11-11).
 */
export function lateGrowth(realm: number): number {
  return 1 + Math.max(0, realm - LADDER_TOP) / Math.max(1, REALMS.length - 1 - LADDER_TOP);
}

/**
 * What a weapon-resource move is raised by, measured against a plain damage art of its path and realm
 * (docs/COMBAT-DAO-SIM.md, "Weapon-resource moves"; the owner approved it, 2026-12-10). A stance gave
 * a seventh to a quarter of what a strike did, so its buff is doubled. A stun gave a third to a half,
 * so it also lands most of a strike of its realm. A finisher gave half to two-thirds up to True
 * Immortal and nearly caught up by Immortal Venerate, so its pay per point spent is raised there.
 * Past True Immortal the pay holds where it reached until the curve climbs past it, so no later
 * finisher pays less a point than an earlier one.
 */
export const STANCE_BOOST = 2;
/** The share of a strike of its realm a stun lands on top of its own damage: less than a strike, so a stun is not simply better. */
export const STUN_STRIKE_SHARE = 0.7;
/**
 * The share of a finisher's budget the fan's finisher (a gale: it also heals and gives evasion)
 * spends in damage. At 0.6 it reached only two-thirds to three-quarters of a plain fan art at every
 * realm (docs/COMBAT-DAO-SIM.md, 2026-12-10); this brings it near nine-tenths, still under a strike.
 */
export const GALE_SHARE = 1.3;
/** The last realm a finisher's full raise holds at (True Immortal). */
const FINISHER_BOOST_TOP = 11;
export function finisherBoost(realm: number): number {
  return realm <= FINISHER_BOOST_TOP ? 1.4 : Math.max(1, (signatureBudget(FINISHER_BOOST_TOP) * 1.4) / signatureBudget(realm));
}
/** What a signature is worth in damage at full resource (signatureFor, `budget`). */
function signatureBudget(realm: number): number {
  return (2.4 + Math.min(realm, LADDER_TOP) * 0.42) * lateGrowth(realm);
}
/** A strike of a realm at the average cooldown, as a multiplier: what a stun adds (STUN_STRIKE_SHARE). */
export function realmStrike(realm: number): number {
  return (1.6 + Math.min(realm, LADDER_TOP) * 0.26) * lateGrowth(realm);
}

/** A strike's cooldown at a rank, and the average the damage is measured against. */
const strikeCooldown = (realm: number) => 6 + (realm % 4) * 2;
const STRIKE_COOLDOWN_MEAN = 9;

function strikeFor(path: PathId, realm: number, l: PathLadder): TechniqueDef {
  // A multiplier is how much better this is than swinging, not how strong you are: attack already
  // grows a thousandfold across the ladder, so this climbs from about 1.6 to 6 at Dao Ancestor, and
  // to 12 at the last realm. It follows the cooldown too, so a strike you wait twelve seconds for
  // hits twice as hard as one you wait six for, and none is simply worse; qi follows it the same way.
  const r = Math.min(realm, LADDER_TOP);
  const hits = l.hits?.(r) ?? 1;
  const cooldownSec = strikeCooldown(realm);
  const pace = cooldownSec / STRIKE_COOLDOWN_MEAN;
  const mult = Math.round((((1.6 + r * 0.26) * lateGrowth(realm) * pace) / hits) * 100) / 100;
  const maxQi = REALMS[realm].stats.maxQi;
  return {
    id: `lad_${path}_${realm}_s`,
    path,
    realm,
    innate: true,
    name: artName(epithetFor(path, realm, l), pick(l.strikes, realm)),
    grade: gradeFor(realm),
    pathLevel: 1 + (realm % 3) * 6,
    cooldownSec,
    qiCost: Math.round(maxQi * 0.09 * pace),
    damageMult: mult,
    ...(hits > 1 ? { hits } : {}),
    ...(l.element ? { element: l.element(realm) } : {}),
    description:
      hits > 1
        ? `${hits} strikes, ${asPct(mult)} each — ${asPct(mult * hits)} in all.`
        : `${asPct(mult)} damage.`,
  };
}

/**
 * The second technique of a rank, which is where a path's character lives: most spend the path's
 * own resource, which the path builds from its blows (data/combat.ts, PATHS).
 *
 * Every branch builds the effect FIRST and writes its description from the values it just used.
 * Writing the sentence separately is how a technique ends up promising 15% and delivering 280%,
 * which is exactly what the first version of this file did on four of six shapes.
 *
 * `budget` is what a signature is worth in damage at full resource: the old burst signature's
 * number, grown past Dao Ancestor like the strikes. A spender pays part of it whatever it holds and
 * the rest by how much it spends, so one cast at a full pool is worth about the budget.
 */
function signatureFor(path: PathId, realm: number, l: PathLadder, resourceMax: number, resourceName: string): TechniqueDef {
  const form = pick(l.forms, realm % l.signatures.length);
  const name = artName(epithetFor(path, realm, l), pick(l.signatures, realm));
  const maxQi = REALMS[realm].stats.maxQi;
  // The utility numbers stop at Dao Ancestor (a percentage of attack needs no more); damage grows on.
  const lr = Math.min(realm, LADDER_TOP);
  const value = Math.round(12 + lr * 2.5);
  const durationSec = 12 + lr;
  const budget = signatureBudget(realm);
  const stunSec = Math.round((1 + Math.min(3, lr * 0.15)) * 10) / 10;
  const def = REALMS[realm].stats.defense;
  const round3 = (n: number) => Math.round(n * 1000) / 1000;
  // Paid whatever the pool holds, and per point spent: a full pool is the whole budget.
  const spend = (share: number) => ({
    damageMult: round2(budget * share * 0.4),
    damagePerResource: round3((budget * share * 0.6 * finisherBoost(realm)) / resourceMax),
    resourceCost: 'all' as const,
  });
  const spendLine = (d: { damageMult: number; damagePerResource: number }, hits = 1) =>
    `${hits > 1 ? `${hits} strikes of ` : ''}${asPct(d.damageMult)} damage${hits > 1 ? ' each' : ''}, and ${asPct(d.damagePerResource)} more for each point of ${resourceName} spent (it spends all of it, and needs at least half)`;

  const base = {
    id: `lad_${path}_${realm}_g`,
    path,
    realm,
    innate: true,
    name,
    grade: gradeFor(realm),
    pathLevel: 4 + (realm % 3) * 6,
    cooldownSec: 18 + (realm % 3) * 6,
    qiCost: Math.round(maxQi * 0.14),
  };
  const guardNumbers = (scale: number) => ({
    physique: round2(Math.max(value * 3, def * (0.25 + lr * 0.01)) * scale),
    shield: round2(Math.max(value * 5, def * (0.4 + lr * 0.015)) * scale),
  });

  switch (form) {
    case 'stance': {
      const attack = value * STANCE_BOOST;
      const crit = Math.round(value / 2) * STANCE_BOOST;
      const gain = Math.max(1, Math.round(resourceMax * 0.3));
      return {
        ...base,
        resourceGain: gain,
        buff: { id: base.id, name, durationSec, modifiers: [{ key: 'attackPct', value: attack }, { key: 'critChancePct', value: crit }] },
        description: `+${attack}% attack and +${crit}% critical chance for ${durationSec}s, and +${gain} ${resourceName}.`,
      };
    }
    case 'guard': {
      // A share of the rank's own defence, so a late guard is worth what an early one was.
      const { physique, shield } = guardNumbers(1);
      const gain = Math.max(1, Math.round(resourceMax * 0.3));
      return {
        ...base,
        resourceGain: gain,
        buff: { id: base.id, name, durationSec, modifiers: [{ key: 'physiqueFlat', value: physique }, { key: 'qiShieldFlat', value: shield }] },
        description: `+${amount(physique)} physique and +${amount(shield)} qi shield for ${durationSec}s, and +${gain} ${resourceName}.`,
      };
    }
    case 'control': {
      const mult = round2(budget * 0.55 + realmStrike(realm) * STUN_STRIKE_SHARE);
      const element = l.element?.(realm);
      return {
        ...base,
        damageMult: mult,
        stunSec,
        cannotMiss: true,
        ...(element ? { element } : {}),
        description: `${asPct(mult)} damage and a ${stunSec}s stun. Cannot miss.${element ? ' It carries the element chain on.' : ''}`,
      };
    }
    case 'finisher': {
      const d = spend(1);
      return { ...base, ...d, cannotMiss: true, description: `A finisher: ${spendLine(d)}. Cannot miss.` };
    }
    case 'momentum': {
      // Three cuts and a bleed: the saber's pressure, paid for with what it has built.
      const per = spend(0.8);
      const d = { ...per, damageMult: round2(per.damageMult / 3), damagePerResource: round3(per.damagePerResource / 3) };
      const bleed = round3((budget * 0.2) / 6);
      return { ...base, ...d, hits: 3, dot: { mult: bleed, sec: 6 }, description: `${spendLine(d, 3)}, then a bleed of ${asPct(bleed)} a second for 6s.` };
    }
    case 'pierce': {
      const d = spend(0.85);
      const pct = Math.min(60, 20 + lr);
      return { ...base, ...d, shred: { pct, sec: 8 }, cannotMiss: true, description: `${spendLine(d)}, and the foe loses ${pct}% of its defence for 8s. Cannot miss.` };
    }
    case 'bind': {
      const d = spend(0.8);
      return { ...base, ...d, stunSec, cannotMiss: true, description: `${spendLine(d)}, and binds the foe for ${stunSec}s. Cannot miss.` };
    }
    case 'counter': {
      const d = spend(0.75);
      const pct = Math.min(50, 15 + lr);
      return { ...base, ...d, suppress: { pct, sec: 10 }, cannotMiss: true, description: `${spendLine(d)}, and the foe hits ${pct}% softer for 10s. Cannot miss.` };
    }
    case 'rootGuard': {
      const { physique, shield } = guardNumbers(1.5);
      const cost = Math.round(resourceMax * 0.4);
      return {
        ...base,
        resourceCost: cost,
        buff: { id: base.id, name, durationSec, modifiers: [{ key: 'physiqueFlat', value: physique }, { key: 'qiShieldFlat', value: shield }] },
        description: `Spends ${cost} ${resourceName}: +${amount(physique)} physique and +${amount(shield)} qi shield for ${durationSec}s.`,
      };
    }
    case 'gale': {
      const d = spend(GALE_SHARE);
      const heal = Math.min(30, 10 + Math.round(lr / 2));
      const evade = Math.round(value / 2);
      return {
        ...base,
        ...d,
        healPctMaxHp: heal,
        buff: { id: base.id, name, durationSec: 8, modifiers: [{ key: 'evasionPct', value: evade }] },
        description: `${spendLine(d)}; restores ${heal}% of your vitality and gives +${evade}% evasion for 8s.`,
      };
    }
    case 'blood': {
      // Vitality traded for force: more than a plain finisher, paid in your own blood.
      const d = spend(1.2);
      return { ...base, ...d, hpCostPct: 6, cannotMiss: true, description: `Costs 6% of your vitality: ${spendLine(d)}. Cannot miss.` };
    }
    case 'soulFinisher': {
      const d = spend(0.85);
      const pct = Math.min(50, 15 + lr);
      return { ...base, ...d, suppress: { pct, sec: 8 }, cannotMiss: true, description: `${spendLine(d)}, and the foe hits ${pct}% softer for 8s. Cannot miss.` };
    }
    case 'chain': {
      const mult = round2(budget * 0.5);
      const perLink = round3(budget * 0.25);
      return { ...base, damageMult: mult, chainDamagePerLink: perLink, cannotMiss: true, description: `${asPct(mult)} damage, and ${asPct(perLink)} more for each link of the element chain, which it spends. Cannot miss.` };
    }
    case 'lay': {
      const mult = round2(budget * 0.3);
      const stacks = Math.min(resourceMax, 4 + Math.floor(lr / 2));
      const rot = round3((budget * 0.25) / 8);
      return { ...base, damageMult: mult, venomStacks: stacks, dot: { mult: rot, sec: 8 }, description: `${asPct(mult)} damage, ${stacks} venom on the foe, and a rot of ${asPct(rot)} a second for 8s.` };
    }
    case 'detonate': {
      const mult = round2(budget * 0.3);
      // Venom ticks on for the rest of the fight, so a burst has to be worth more than what it stops:
      // about the venom of the next half-minute, at the stacks a detonation is usually cast at.
      const per = round3((budget * 2) / 15);
      // Only a full brood, and half of it is left festering: venom ticks on for the rest of the fight
      // and past armour, so a burst that took it all cost more than it gave (measured 2026-11-11).
      // For poison the resource is the venom on the foe (systems/combat.ts, resourceValue), so the
      // cost is a requirement and takes nothing; the detonation itself takes the venom.
      return {
        ...base,
        damageMult: mult,
        detonatePerStack: per,
        detonateKeeps: 0.5,
        resourceCost: resourceMax,
        cannotMiss: true,
        description: `Waits for ${resourceMax} venom on the foe, then bursts it: ${asPct(mult)} damage and ${asPct(per)} more for each venom, and half the venom stays. Cannot miss.`,
      };
    }
    case 'seal': {
      const mult = round2(budget * 0.6);
      return {
        ...base,
        damageMult: mult,
        stunSec,
        resourceCost: 2,
        flagCost: { itemId: flagFor(realm), qty: 1 },
        cannotMiss: true,
        description: `Spends 2 ${resourceName} and a flag: ${asPct(mult)} damage and a ${stunSec}s seal. Cannot miss.`,
      };
    }
    case 'sanctum': {
      const { physique, shield } = guardNumbers(1.5);
      return {
        ...base,
        resourceCost: 2,
        flagCost: { itemId: flagFor(realm), qty: 1 },
        buff: { id: base.id, name, durationSec, modifiers: [{ key: 'physiqueFlat', value: physique }, { key: 'qiShieldFlat', value: shield }] },
        description: `Spends 2 ${resourceName} and a flag: +${amount(physique)} physique and +${amount(shield)} qi shield for ${durationSec}s.`,
      };
    }
    case 'judgement': {
      const d = spend(0.9);
      return {
        ...base,
        ...d,
        bossMult: 1.5,
        flagCost: { itemId: flagFor(realm), qty: 2 },
        cannotMiss: true,
        description: `Spends 2 flags: ${spendLine(d)}; half as much again against a boss. Cannot miss.`,
      };
    }
  }
}

/** The array flag a rank's arrays are planted with. */
function flagFor(realm: number): string {
  return realm < 3 ? 'array_flag' : realm < 6 ? 'jade_array_flag' : realm < 12 ? 'starsilver_array_flag' : 'jianmu_array_flag';
}

/** Every generated technique, in ladder order. `paths` gives each path's resource (data/combat.ts, PATHS). */
export function ladderTechniques(paths: Record<PathId, { resourceMax: number; resourceName: string }>): TechniqueDef[] {
  const out: TechniqueDef[] = [];
  for (const path of Object.keys(LADDERS) as PathId[]) {
    const l = LADDERS[path];
    for (let realm = 0; realm < REALMS.length; realm++) {
      out.push(strikeFor(path, realm, l), signatureFor(path, realm, l, paths[path].resourceMax, paths[path].resourceName));
    }
  }
  return out;
}

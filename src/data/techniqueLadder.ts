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

/** What the second technique of a rank does, which is where a path's character lives. */
type Signature = 'stance' | 'control' | 'drain' | 'guard' | 'burst' | 'mend';

interface PathLadder {
  /** Adjectives, in ascending grandeur. One per rank, so eighteen. */
  epithets: string[];
  /** Nouns for the strike at each rank; cycled, so fewer than eighteen is fine. */
  strikes: string[];
  /** Nouns for the signature at each rank; cycled. */
  signatures: string[];
  /** The signature's shape at each rank; cycled. */
  shape: Signature[];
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
    shape: ['stance', 'burst', 'control', 'stance', 'burst', 'guard'],
  },
  dao: {
    epithets: ['Hill-Splitting', 'Wind-Chasing', 'Blood-Drinking', 'Iron Tide', 'Rolling Thunder', 'Unbroken', 'Crimson Wave', 'Heaven-Toppling', 'Endless Advance', 'Tyrant', 'Ruin-Bringing', 'Star-Quenching', 'Godslaying', 'Boundless', 'Calamity', 'Eternal Charge', 'World-Cleaving', 'Ancestral'],
    strikes: ['Cut', 'Cleave', 'Sweep', 'Slash', 'Carve', 'Rend'],
    signatures: ['Stance', 'Momentum', 'Fury', 'Onslaught', 'Rampage'],
    shape: ['drain', 'stance', 'burst', 'drain', 'stance', 'burst'],
  },
  qiang: {
    epithets: ['Coiling Serpent', 'Hundred Birds', 'Halting', 'Piercing Frost', 'Serpent Tongue', 'Starfall', 'Nine Dragons', 'Heaven-Threading', 'Void-Piercing', 'Unerring', 'Abyss-Reaching', 'Sky-Nailing', 'Fate-Piercing', 'Endless Reach', 'Origin-Spearing', 'Absolute', 'World-Threading', 'Ancestral'],
    strikes: ['Thrust', 'Lunge', 'Volley', 'Pierce', 'Skewer', 'Bore'],
    signatures: ['Reach', 'Guard', 'Line', 'Stance', 'Dominion'],
    shape: ['control', 'stance', 'burst', 'control', 'guard', 'burst'],
    hits: (r) => (r % 3 === 1 ? 3 + Math.floor(r / 6) : 1),
  },
  gun: {
    epithets: ['Sweeping', 'Iron Gate', 'As-You-Will', 'Mountain-Rooted', 'Thousand Armies', 'Unmoving', 'Earth-Anchored', 'Heaven-Propping', 'Immovable', 'World-Bearing', 'Adamant', 'Unyielding', 'Origin-Rooted', 'Eternal Mountain', 'Boundless Stone', 'Absolute Ward', 'World-Holding', 'Ancestral'],
    strikes: ['Sweep', 'Strike', 'Blow', 'Crash', 'Smash', 'Toll'],
    signatures: ['Stance', 'Bulwark', 'Aegis', 'Root', 'Bastion'],
    shape: ['guard', 'control', 'guard', 'stance', 'control', 'guard'],
  },
  bian: {
    epithets: ['Seven-Section', 'Binding', 'Serpent Storm', 'Coiling Shadow', 'Whistling', 'Thunder Serpent', 'Hundred Coils', 'Heaven-Binding', 'Void-Lashing', 'Unseen', 'Chain of Ruin', 'Sky-Snaring', 'Fate-Binding', 'Endless Coil', 'Origin-Lashing', 'Formless Chain', 'World-Snaring', 'Ancestral'],
    strikes: ['Lash', 'Storm', 'Flurry', 'Whip', 'Scourge', 'Cascade'],
    signatures: ['Snare', 'Coil', 'Bind', 'Tangle', 'Noose'],
    shape: ['control', 'burst', 'control', 'stance', 'burst', 'control'],
    hits: (r) => 3 + Math.floor(r / 4),
  },
  shan: {
    epithets: ['Scattering Petal', 'Folding Mountain', 'White Crane', 'Gathered Wind', 'Cloud-Turning', 'Frost Cloud', 'Nine Winds', 'Heaven-Fanning', 'Void-Stirring', 'Weatherless', 'Storm-Calling', 'Sky-Turning', 'Breath of Dao', 'Endless Gale', 'Origin-Stirring', 'Formless Wind', 'World-Turning', 'Ancestral'],
    strikes: ['Fan', 'Gale', 'Gust', 'Squall', 'Tempest', 'Zephyr'],
    signatures: ['Veil', 'Breath', 'Drift', 'Stillness', 'Weather'],
    shape: ['mend', 'guard', 'stance', 'mend', 'control', 'guard'],
    hits: (r) => (r % 2 === 0 ? 3 : 1),
  },
  quan: {
    epithets: ['Hammering', 'Iron Mountain', 'Hundred-Step', 'Bronze Body', 'Blood-Boiling', 'Vajra', 'Nine Heavens', 'Heaven-Shattering', 'Void-Breaking', 'Undying', 'Divine Iron', 'Sky-Cracking', 'Marrow of Dao', 'Eternal Flesh', 'Origin-Breaking', 'Indestructible', 'World-Breaking', 'Ancestral'],
    strikes: ['Fist', 'Palm', 'Elbow', 'Lean', 'Hammer', 'Strike'],
    signatures: ['Body', 'Tempering', 'Surge', 'Forging', 'Bulwark'],
    shape: ['guard', 'drain', 'mend', 'stance', 'guard', 'drain'],
  },
  soul: {
    epithets: ['First Thought', 'Mind-Shattering', 'Warding', 'Spirit-Piercing', 'Silent Thought', 'Nine Souls', 'Heaven-Reading', 'Void-Whispering', 'Nameless', 'Thought-Severing', 'Sky-Listening', 'Fate-Reading', 'Endless Mind', 'Origin-Touching', 'Formless Will', 'World-Knowing', 'Ancestral', 'Primordial'],
    strikes: ['Needle', 'Lance', 'Shatter', 'Pierce', 'Echo', 'Whisper'],
    signatures: ['Ward', 'Suppression', 'Dominion', 'Veil', 'Judgement'],
    shape: ['control', 'guard', 'burst', 'control', 'stance', 'guard'],
  },
  spell: {
    epithets: ['Kindling', 'Rooted', 'Stone-Wrought', 'Golden', 'Tidal', 'Verdant', 'Nine Elements', 'Heaven-Cycling', 'Void-Weaving', 'Primordial', 'Cycle-Turning', 'Sky-Weaving', 'Dao of Five', 'Endless Cycle', 'Origin-Weaving', 'Formless Element', 'World-Cycling', 'Ancestral'],
    strikes: ['Bolt', 'Spike', 'Storm', 'Wave', 'Bloom', 'Lance'],
    signatures: ['Cataclysm', 'Convergence', 'Cycle', 'Confluence', 'Reckoning'],
    shape: ['burst', 'control', 'burst', 'stance', 'burst', 'control'],
    element: (r) => ELEMENT_CYCLE[r % ELEMENT_CYCLE.length],
  },
  poison: {
    epithets: ['Green Venom', 'Choking', 'Corrosive', 'Creeping', 'Rotting', 'Myriad Venom', 'Nine Poisons', 'Heaven-Rotting', 'Void-Corroding', 'Plagueborn', 'Bane of Ten', 'Sky-Withering', 'Dao of Rot', 'Endless Blight', 'Origin-Corroding', 'Formless Plague', 'World-Rotting', 'Ancestral'],
    strikes: ['Palm', 'Cloud', 'Touch', 'Mist', 'Bite', 'Bloom'],
    signatures: ['Gu', 'Blight', 'Detonation', 'Contagion', 'Reckoning'],
    shape: ['drain', 'control', 'burst', 'drain', 'control', 'burst'],
  },
  formation: {
    epithets: ['Snaring', 'Sword Qi', 'Heaven-Locking', 'Myriad Killing', 'Binding', 'Nine Palace', 'Star-Chained', 'Heaven-Sealing', 'Void-Anchoring', 'Worldbound', 'Array of Ruin', 'Sky-Sealing', 'Dao of Arrays', 'Endless Lattice', 'Origin-Sealing', 'Formless Array', 'World-Sealing', 'Ancestral'],
    strikes: ['Array', 'Lattice', 'Grid', 'Circle', 'Net', 'Field'],
    signatures: ['Seal', 'Prison', 'Sanctum', 'Bastion', 'Judgement'],
    shape: ['control', 'burst', 'guard', 'control', 'burst', 'stance'],
  },
};

const pick = <T,>(pool: T[], i: number) => pool[i % pool.length];

/**
 * The realms past Dao Ancestor (data/realms.ts, BEYOND): their arts take their epithet from the
 * realm and their path's own word, so each is named for where it is learned and nothing repeats.
 */
const BEYOND_EPITHETS = ['Dao-Ruling', 'Dao-Commanding', 'Dao-Crowning', 'Heaven-Defying', 'Fate-Severing', 'Timeless', 'Primordial', 'Primeval', 'Chaos-Ruling', 'Chaos-Ordering', 'Chaos-Surpassing', 'Origin-Finding', 'Origin-Writing', 'Origin-Crowned', 'Genesis', 'Boundless', 'Ever-Springing', 'Nameless', 'Gap-Walking', 'Abyss-Drawn', 'Rule-Breaking', 'World-Shaping', 'Draft-Striking', 'Everlasting'];
const PATH_WORD: Record<PathId, string> = {
  jian: 'Sword', dao: 'Saber', qiang: 'Spear', gun: 'Staff', bian: 'Whip', shan: 'Fan', quan: 'Fist', soul: 'Soul', spell: 'Spell', poison: 'Venom', formation: 'Array',
};
/** The rank the ladder's numbers stop climbing at: past Dao Ancestor, strength is the realm's own. */
const LADDER_TOP = 17;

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

function strikeFor(path: PathId, realm: number, l: PathLadder): TechniqueDef {
  // A multiplier is how much better this is than swinging, not how strong you are: attack already
  // grows a thousandfold across the ladder, so this climbs from about 1.6 to 6 and no further, and
  // stops at Dao Ancestor however high the ladder goes.
  const r = Math.min(realm, LADDER_TOP);
  const hits = l.hits?.(r) ?? 1;
  const mult = Math.round(((1.6 + r * 0.26) / hits) * 100) / 100;
  const maxQi = REALMS[realm].stats.maxQi;
  return {
    id: `lad_${path}_${realm}_s`,
    path,
    realm,
    innate: true,
    name: artName(epithetFor(path, realm, l), pick(l.strikes, realm)),
    grade: gradeFor(realm),
    pathLevel: 1 + (realm % 3) * 6,
    cooldownSec: 6 + (realm % 4) * 2,
    qiCost: Math.round(maxQi * 0.09),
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
 * The second technique of a rank, which is where a path's character lives.
 *
 * Every branch builds the effect FIRST and writes its description from the values it just used.
 * Writing the sentence separately is how a technique ends up promising 15% and delivering 280%,
 * which is exactly what the first version of this file did on four of six shapes.
 */
function signatureFor(path: PathId, realm: number, l: PathLadder): TechniqueDef {
  const shape = pick(l.shape, realm);
  const name = artName(epithetFor(path, realm, l), pick(l.signatures, realm));
  const maxQi = REALMS[realm].stats.maxQi;
  // The shape's own numbers stop at Dao Ancestor too (strikeFor).
  const lr = Math.min(realm, LADDER_TOP);
  const value = Math.round(12 + lr * 2.5);
  const durationSec = 12 + lr;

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

  switch (shape) {
    case 'stance': {
      const crit = Math.round(value / 2);
      return {
        ...base,
        buff: { id: base.id, name, durationSec, modifiers: [{ key: 'attackPct', value }, { key: 'critChancePct', value: crit }] },
        description: `+${value}% attack and +${crit}% critical chance for ${durationSec}s.`,
      };
    }
    case 'guard': {
      // A share of the rank's own defence, so a late guard is worth what an early one was. They were
      // flat numbers once, a few hundred at every rank, which made the Dao Ancestor's guard arts
      // nothing at all against a defence of twenty billion.
      const def = REALMS[realm].stats.defense;
      const physique = round2(Math.max(value * 3, def * (0.25 + lr * 0.01)));
      const shield = round2(Math.max(value * 5, def * (0.4 + lr * 0.015)));
      return {
        ...base,
        buff: { id: base.id, name, durationSec, modifiers: [{ key: 'physiqueFlat', value: physique }, { key: 'qiShieldFlat', value: shield }] },
        description: `+${physique} physique and +${shield} qi shield for ${durationSec}s.`,
      };
    }
    case 'control': {
      const mult = round2(1 + lr * 0.14);
      const stunSec = Math.round((1 + Math.min(3, lr * 0.15)) * 10) / 10;
      return { ...base, damageMult: mult, stunSec, cannotMiss: true, description: `${asPct(mult)} damage and a ${stunSec}s stun. Cannot miss.` };
    }
    case 'drain': {
      const mult = round2(1.4 + lr * 0.2);
      return {
        ...base,
        damageMult: mult,
        buff: { id: base.id, name, durationSec, modifiers: [{ key: 'lifestealPct', value }] },
        description: `${asPct(mult)} damage, and ${value}% lifesteal for ${durationSec}s.`,
      };
    }
    case 'burst': {
      const mult = round2(2.4 + lr * 0.42);
      return { ...base, damageMult: mult, cannotMiss: true, description: `${asPct(mult)} damage. Cannot miss.` };
    }
    case 'mend': {
      const heal = Math.min(45, 18 + lr);
      return { ...base, healPctMaxHp: heal, description: `Restores ${heal}% of your vitality.` };
    }
  }
}

/** Every generated technique, in ladder order. */
export function ladderTechniques(): TechniqueDef[] {
  const out: TechniqueDef[] = [];
  for (const path of Object.keys(LADDERS) as PathId[]) {
    const l = LADDERS[path];
    for (let realm = 0; realm < REALMS.length; realm++) {
      out.push(strikeFor(path, realm, l), signatureFor(path, realm, l));
    }
  }
  return out;
}

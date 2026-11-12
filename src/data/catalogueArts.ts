import { gradeForRealm, type OldGrade } from './grades';
import { REALMS } from './realms';
import type { BaseElement, CultivationManualDef, ItemDef, MonsterDef, PathId, TechniqueDef } from './types';

/**
 * The owner's technique catalogue (docs/TECHNIQUES.md, 2026-10-16), made into the game: hand-written
 * arts for every combat path from Mortal to Primordial grade, and twelve cultivation methods.
 *
 * The ladder (techniqueLadder.ts) teaches two arts a rank and is generated; these are taught by
 * scrolls, found on the bosses of their realm and, up to Heaven grade, in a sect's Scripture
 * Pavilion. Each is a little stronger than the ladder's art of its rank, because somebody thought
 * about it, and each does what its line in the catalogue says it does, as near as a fight allows.
 *
 * Numbers follow the ladder's own curve at the art's realm, so they never fall behind: a multiplier
 * says how much better an art is than swinging, not how strong you are.
 */

type Kind = 'strike' | 'multi' | 'pierce' | 'burst' | 'control' | 'drain' | 'stance' | 'guard' | 'mend' | 'shred' | 'suppress' | 'dot' | 'venom' | 'detonate' | 'chain' | 'speed';

interface Row {
  name: string;
  /**
   * The grade the catalogue gave it on the old twelve-step ladder. History only: an art's grade is
   * now its realm's band (data/grades.ts, 2026-11-11).
   */
  grade: OldGrade;
  kind: Kind;
  hits?: number;
  element?: BaseElement;
  /** The catalogue's line, which is what the art is. */
  text: string;
  /** The realm it opens at. */
  realm?: number;
}

const P = (name: string, grade: OldGrade, kind: Kind, text: string, extra: Partial<Row> = {}): Row => ({ name, grade, kind, text, ...extra });
/**
 * The realm an art opens at, written beside it (2026-11-11). It was worked out from its grade and
 * its place in the list, so adding or regrading one moved the others.
 */
const at = (realm: number, row: Row): Row => ({ ...row, realm });

const ARTS: Record<PathId, Row[]> = {
  soul: [
    at(0, P('Still Pond Meditation', 'mortal', 'stance', 'Settles distracting thoughts and improves concentration.')),
    at(1, P('Spirit Lantern Visualization', 'spiritual', 'pierce', 'Forms an inner light that sharpens spiritual perception.')),
    at(3, P('Seven Bells Soul Guard', 'earth', 'guard', 'Raises successive mental barriers against spiritual attacks.')),
    at(4, P('Thousand Threads Spirit Sense', 'heaven', 'multi', 'Divides perception into fine strands for tracking multiple targets.', { hits: 4 })),
    at(5, P('Dream-Walking Butterfly Art', 'heaven', 'control', 'Sends awareness into dreams while leaving the body vulnerable.')),
    at(6, P('Soul Needle Scripture', 'king', 'pierce', 'Compresses spiritual force into precise piercing attacks.')),
    at(8, P('Mirror Palace Soul Canon', 'emperor', 'suppress', 'Creates false spiritual signatures that confuse hostile perception.')),
    at(9, P('Ninefold Soul Lotus', 'saint', 'mend', 'Builds layered soul defenses that can recover independently.')),
    at(11, P('Undying Ember Soul Scripture', 'immortal', 'drain', 'Preserves a surviving spark of consciousness after severe soul damage.')),
    at(15, P('Primordial True-Self Canon', 'primordial', 'burst', 'Anchors personal identity against possession, illusions, and corruption.')),
  ],
  quan: [
    at(0, P('Iron Reed Conditioning', 'mortal', 'guard', 'Develops a body that bends under impact without breaking.')),
    at(1, P('Bronze Bell Body Art', 'spiritual', 'guard', 'Uses qi vibrations to reinforce skin and muscle.')),
    at(3, P('Jade Marrow Washing Scripture', 'earth', 'mend', 'Purifies marrow and strengthens the body’s recovery.')),
    at(3, P('Hundred Beasts Sinew Canon', 'earth', 'multi', 'Adapts movement patterns from spiritual beasts.', { hits: 3 })),
    at(4, P('Mountain-Carrying Titan Art', 'heaven', 'stance', 'Builds immense strength and a stable fighting stance.')),
    at(6, P('Thunder-Forged Meridian Body', 'king', 'burst', 'Tempers the body with controlled spiritual lightning.')),
    at(8, P('Crimson Furnace Blood Scripture', 'emperor', 'drain', 'Refines blood into a powerful reserve of vitality.')),
    at(9, P('Diamond Lotus Saint Body', 'saint', 'guard', 'Combines hardened defenses with flexible internal qi circulation.')),
    at(11, P('Ash-Rebirth Body Canon', 'immortal', 'mend', 'Rebuilds damaged flesh by consuming stored vitality.')),
    at(15, P('World-Bearing Primordial Frame', 'primordial', 'stance', 'Develops a body capable of bearing extraordinary spiritual pressure.')),
  ],
  jian: [
    at(0, P('Willow Leaf Sword Forms', 'mortal', 'multi', 'Light cuts, deflections, and economical footwork.', { hits: 2 })),
    at(1, P('Returning Swallow Sword', 'spiritual', 'drain', 'Links retreating cuts into sudden counterattacks.')),
    at(3, P('Rain-on-Jade Sword Scripture', 'earth', 'shred', 'Repeated precise strikes steadily erode defenses.')),
    at(4, P('Moon Beneath the Water', 'heaven', 'pierce', 'Conceals the true blade among reflected sword images.')),
    at(6, P('One Thread Severing Art', 'king', 'burst', 'Concentrates sword qi onto a single narrow cutting line.')),
    at(8, P('Thousand Peaks Flying Sword Canon', 'emperor', 'multi', 'Coordinates flying swords as an advancing mountain range.', { hits: 5 })),
    at(9, P('Sword Without Sound', 'saint', 'control', 'Suppresses the spiritual disturbance preceding a strike.')),
    at(11, P('Horizon-Parting Sword Scripture', 'immortal', 'strike', 'Extends a cut across great distances through spatial insight.')),
    at(13, P('Heaven’s Verdict Sword', 'divine', 'shred', 'Marks an opponent before delivering a concentrated descending strike.')),
    at(15, P('Origin-Severing Sword Canon', 'primordial', 'suppress', 'Cuts the energy structure sustaining a technique or manifestation.')),
  ],
  dao: [
    at(0, P('Hidden Sleeve Knife', 'mortal', 'pierce', 'Conceals a short blade within ordinary hand movements.')),
    at(1, P('Butcher’s Clean Cut', 'spiritual', 'shred', 'Targets openings with minimal wasted motion.')),
    at(3, P('Twin Fang Knife Dance', 'earth', 'multi', 'Uses paired knives for trapping and rapid counterattacks.', { hits: 2 })),
    at(3, P('Red Sand Saber Scripture', 'earth', 'control', 'Sweeping cuts obscure the timing of the next attack.')),
    at(4, P('Returning Crescent Blade', 'heaven', 'pierce', 'Sends curved blade qi around shields and obstacles.')),
    at(6, P('Night Ferry Assassination Art', 'king', 'burst', 'Masks killing intent until the final approach.')),
    at(8, P('Mountain-Splitting Tyrant Saber', 'emperor', 'strike', 'Sacrifices subtlety for overwhelming downward strikes.')),
    at(9, P('Empty Scabbard Execution', 'saint', 'burst', 'Stores blade intent in the sheath for a single explosive draw.')),
    at(11, P('Nine Horizons Severing Saber', 'immortal', 'multi', 'Chains long-reaching cuts through successive retreat routes.', { hits: 3 })),
    at(13, P('Dusk That Ends the Heavens', 'divine', 'suppress', 'Forms a vast dark blade arc that suppresses opposing light and qi.')),
  ],
  qiang: [
    at(0, P('Gatekeeper’s Six Thrusts', 'mortal', 'multi', 'Reliable thrusts and guards for holding a narrow position.', { hits: 6 })),
    at(1, P('Coiling Reed Spear', 'spiritual', 'drain', 'Flexible movements redirect attacks into immediate thrusts.')),
    at(3, P('Hundred-Pace Heartseeker', 'earth', 'pierce', 'Delivers accurate spear qi at medium range.')),
    at(4, P('Flood Dragon Spear Scripture', 'heaven', 'multi', 'Builds pressure through continuous spiraling attacks.', { hits: 4 })),
    at(6, P('Returning Tide Spear', 'king', 'multi', 'Draws back an attack’s remaining force for a second impact.', { hits: 2 })),
    at(8, P('Army-Breaking Banner Spear', 'emperor', 'shred', 'Splits coordinated defenses and disrupts battle lines.')),
    at(9, P('Still Point Saint Spear', 'saint', 'control', 'Holds a precise threat that punishes entry into its range.')),
    at(11, P('Star-Nailing Spear Canon', 'immortal', 'suppress', 'Pins spiritual manifestations or spatial escape points.')),
    at(13, P('Heavenly Pillar Overturning Art', 'divine', 'burst', 'Converts a planted spear into the pivot of a devastating strike.')),
    at(15, P('First Light Pierces Chaos', 'primordial', 'pierce', 'Concentrates immense power into a single advancing point.')),
  ],
  gun: [
    at(0, P('Traveling Monk’s Staff', 'mortal', 'control', 'Practical guards, sweeps, and disarming strikes.')),
    at(1, P('Bamboo in the Wind', 'spiritual', 'guard', 'Redirects force through flexible circular movements.')),
    at(3, P('Stone Bridge Guardian Art', 'earth', 'guard', 'Holds ground against multiple attackers.')),
    at(4, P('Eight Directions Sweeping Staff', 'heaven', 'multi', 'Covers surrounding space with linked strikes.', { hits: 4 })),
    at(6, P('River-Turning Dragon Pole', 'king', 'control', 'Uses spiraling force to upset balance and deflect projectiles.')),
    at(8, P('Mountain Bell Resonance Staff', 'emperor', 'dot', 'Transmits repeated vibrations through an opponent’s guard.')),
    at(9, P('Empty Circle Saint Staff', 'saint', 'guard', 'Establishes a defensive circle that redirects incoming force.')),
    at(11, P('Cloud-Walking Immortal Staff', 'immortal', 'speed', 'Combines aerial movement with changing staff length.')),
    at(13, P('Heaven-Supporting Pillar Art', 'divine', 'burst', 'Manifests an enormous staff to brace, block, or crush.')),
    at(15, P('World-Axis Turning Canon', 'primordial', 'suppress', 'Rotates a local field of force around the planted staff.')),
  ],
  bian: [
    at(0, P('Shepherd’s Returning Lash', 'mortal', 'strike', 'Controls distance with quick strikes and withdrawals.')),
    at(1, P('Silver Snake Whip', 'spiritual', 'pierce', 'Changes direction around a defender’s weapon.')),
    at(3, P('Thorn-Vine Binding Art', 'earth', 'control', 'Wraps limbs and weapons with constricting qi.')),
    at(4, P('Nine Bends River Lash', 'heaven', 'multi', 'Delivers attacks through several abrupt changes of direction.', { hits: 3 })),
    at(6, P('Thunderclap Chain Whip', 'king', 'burst', 'Releases stored lightning when its segments snap into alignment.')),
    at(8, P('Dragon Tendon Capturing Art', 'emperor', 'control', 'Restrains powerful targets through shifting tension.')),
    at(9, P('Thousand Knots Sealing Whip', 'saint', 'suppress', 'Creates qi knots that hinder circulation where they attach.')),
    at(11, P('Horizon-Coiling Immortal Lash', 'immortal', 'pierce', 'Extends through short spatial folds to strike unusual angles.')),
    at(13, P('Star-Herding Divine Whip', 'divine', 'shred', 'Redirects powerful projectiles and summoned manifestations.')),
    at(15, P('Heaven-Binding Primordial Cord', 'primordial', 'control', 'Anchors enormous spiritual entities to prepared binding points.')),
  ],
  shan: [
    at(0, P('Scholar’s Iron Fan', 'mortal', 'strike', 'Uses the closed fan for strikes and the open fan for deflection.')),
    at(1, P('Falling Petal Fan Dance', 'spiritual', 'multi', 'Hides small projectiles behind flowing movements.', { hits: 4 })),
    at(3, P('Autumn Gale Scripture', 'earth', 'shred', 'Produces cutting gusts and sudden pressure changes.')),
    at(4, P('Painted Landscape Fan', 'heaven', 'suppress', 'Projects illusory terrain across the battlefield.')),
    at(6, P('Nine Embers Phoenix Fan', 'king', 'dot', 'Releases successive waves of flame from its ribs.')),
    at(8, P('Winter Palace Folding Art', 'emperor', 'control', 'Compresses cold qi into the fan before opening a freezing field.')),
    at(9, P('Mountain-and-River Saint Fan', 'saint', 'guard', 'Shapes nearby terrain using a landscape inscribed on the fan.')),
    at(11, P('Thousand Li Within a Fold', 'immortal', 'burst', 'Stores objects and prepared attacks inside a spatial fan.')),
    at(13, P('Sun-Eclipsing Divine Fan', 'divine', 'suppress', 'Casts a moving shadow field that weakens solar techniques.')),
    at(15, P('First Wind of Creation', 'primordial', 'pierce', 'Separates mixed energies with a single controlled sweep.')),
  ],
  spell: [
    at(1, P('Ember Seed Spell', 'spiritual', 'dot', 'Plants small embers that ignite on command.', { element: 'fire' })),
    at(2, P('Coiling Root Snare', 'spiritual', 'control', 'Grows roots that bind and sense movement.', { element: 'wood' })),
    at(2, P('Flowing Water Shield', 'spiritual', 'guard', 'Spreads an impact across a moving water barrier.', { element: 'water' })),
    at(2, P('Earthen Rampart Seal', 'spiritual', 'guard', 'Raises walls and stabilizes loose ground.', { element: 'earth' })),
    at(2, P('Golden Needle Rain', 'spiritual', 'multi', 'Forms a volley of fine piercing needles.', { element: 'metal', hits: 5 })),
    at(3, P('Azure Forest Renewal', 'earth', 'mend', 'Restores living plants and supports gradual healing.', { element: 'wood' })),
    at(3, P('Furnace Lotus Bloom', 'earth', 'multi', 'Opens layered petals of flame around a target.', { element: 'fire', hits: 3 })),
    at(3, P('Deep River Crushing Sphere', 'earth', 'strike', 'Encloses a target in rotating, pressurized water.', { element: 'water' })),
    at(4, P('Walking Mountain Mantle', 'heaven', 'guard', 'Forms mobile stone armor around the caster.', { element: 'earth' })),
    at(5, P('Ten Thousand Blades Edict', 'heaven', 'multi', 'Shapes nearby metal into controlled weapons.', { element: 'metal', hits: 5 })),
    at(6, P('Five Elements Generating Wheel', 'king', 'chain', 'Cycles compatible elements to reinforce successive spells.')),
    at(8, P('Five Elements Overcoming Seal', 'emperor', 'suppress', 'Selects an opposing element to disrupt an enemy spell.')),
    at(9, P('Five Palaces Harmonization', 'saint', 'stance', 'Maintains five elemental manifestations without mutual interference.')),
    at(11, P('World-Weaving Five Elements Canon', 'immortal', 'dot', 'Builds a sustained battlefield environment from all five elements.')),
    at(15, P('Primordial Fivefold Return', 'primordial', 'chain', 'Recombines the five elements into origin qi for one powerful release.')),
  ],
  poison: [
    at(1, P('Spirit Venom Sensing Method', 'spiritual', 'venom', 'Detects supernatural toxins through changes in qi.')),
    at(2, P('Jade Cocoon Nurturing Art', 'spiritual', 'mend', 'Safely raises a bonded Gu within a protective cocoon.')),
    at(3, P('Hundred Venoms Vessel Scripture', 'earth', 'guard', 'Develops resistance by refining fictional spiritual venoms.')),
    at(3, P('Emerald Miasma Mantle', 'earth', 'venom', 'Surrounds the user with a drifting, qi-corroding mist.')),
    at(4, P('Seven-Colored Dream Moth', 'heaven', 'control', 'Uses Gu wing dust to induce spiritual illusions.')),
    at(5, P('Iron-Eating Gu Swarm', 'heaven', 'shred', 'Commands insects that consume enchanted metal and armor qi.')),
    at(6, P('Heartbound Twin Gu Covenant', 'king', 'drain', 'Links a willing cultivator and Gu so they share senses and vitality.')),
    at(7, P('Hollow Meridian Venom Art', 'king', 'suppress', 'Temporarily disrupts an opponent’s qi circulation.')),
    at(8, P('Thousand Brood Sovereign Scripture', 'emperor', 'venom', 'Coordinates several specialized Gu colonies.')),
    at(9, P('Calamity Cocoon Rebirth', 'saint', 'mend', 'Enters a vulnerable cocoon to transform and purge accumulated corruption.')),
    at(11, P('Fate-Gnawing Cicada Art', 'immortal', 'detonate', 'Uses a rare Gu to interfere with tracking marks and fate-based bindings.')),
    at(15, P('Primordial Myriad Gu Ancestor Canon', 'primordial', 'detonate', 'Cultivates a progenitor Gu capable of producing divergent spiritual broods.')),
  ],
  formation: [
    at(0, P('Three Stakes Guarding Array', 'mortal', 'guard', 'Creates a basic defensive boundary using prepared anchors.')),
    at(1, P('Four Corners Spirit Ward', 'spiritual', 'suppress', 'Detects intrusion and slows passage across its edges.')),
    at(3, P('Seven Steps Hidden Formation', 'earth', 'dot', 'Places array marks through deliberate footwork.')),
    at(4, P('Eight Gates Shifting Battlefield', 'heaven', 'control', 'Redirects movement through changing paths and false openings.')),
    at(5, P('Five Elements Suppression Array', 'heaven', 'suppress', 'Uses elemental nodes to weaken matching enemy techniques.')),
    at(6, P('Roaming Banner Battle Scripture', 'king', 'dot', 'Moves a formation’s boundaries by repositioning its banners.')),
    at(8, P('Nine Palaces Siege Formation', 'emperor', 'dot', 'Divides a battlefield into independently controlled zones.')),
    at(9, P('Formation Within Formation', 'saint', 'burst', 'Conceals secondary arrays inside the structure of a visible one.')),
    at(10, P('Mountain-and-River Grand Array', 'saint', 'guard', 'Uses natural terrain as the formation’s supporting framework.')),
    at(11, P('Hundred Allies, One Breath', 'immortal', 'stance', 'Synchronizes willing allies’ qi into coordinated defense and attacks.')),
    at(13, P('Walking Heavenly Formation', 'divine', 'dot', 'Carries a complex formation around the cultivator as its living center.')),
    at(15, P('World-as-Array Primordial Canon', 'primordial', 'burst', 'Treats a vast territory’s natural energy flows as formation lines.')),
  ],
};

/** A hand-written art is this much better than the ladder's art of its rank. */
const HAND = 1.15;

const round2 = (n: number) => {
  if (n < 10) return Math.round(n * 10) / 10;
  const mag = Math.pow(10, Math.floor(Math.log10(n)) - 1);
  return Math.round(n / mag) * mag;
};
const asPct = (mult: number) => `${Math.round(mult * 100)}%`;
const slug = (s: string) =>
  s
    .replace(/[’']/g, '')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()))
    .join('');

/** The path level an art of this realm asks for: well into the realm's own range. */
function levelFor(realm: number): number {
  const cap = REALMS[realm].skillCap;
  return realm <= 5 ? Math.max(1, Math.round(cap * 0.6)) : Math.min(cap, 60 + 2 * (realm - 6));
}

function build(path: PathId, row: Row, realm: number): TechniqueDef {
  const maxQi = REALMS[realm].stats.maxQi;
  const def = REALMS[realm].stats.defense;
  const value = Math.round((12 + realm * 2.5) * HAND);
  const durationSec = 12 + realm;
  const strike = round2((1.6 + realm * 0.26) * HAND);
  const base = {
    id: `cat_${path}_${slug(row.name)}`,
    path,
    name: row.name,
    grade: gradeForRealm(realm),
    realm,
    pathLevel: levelFor(realm),
    qiCost: Math.round(maxQi * 0.12),
    ...(row.element ? { element: row.element } : {}),
  };
  const say = (what: string) => `${row.text} ${what}`;
  switch (row.kind) {
    case 'strike':
      return { ...base, cooldownSec: 8, damageMult: round2(strike * 1.1), description: say(`${asPct(round2(strike * 1.1))} damage.`) };
    case 'multi': {
      const hits = row.hits ?? 3;
      const each = Math.round(((strike * 1.15) / hits) * 100) / 100;
      return { ...base, cooldownSec: 9, damageMult: each, hits, description: say(`${hits} strikes, ${asPct(each)} each.`) };
    }
    case 'pierce':
      return { ...base, cooldownSec: 9, damageMult: strike, cannotMiss: true, description: say(`${asPct(strike)} damage. Cannot miss.`) };
    case 'burst': {
      const mult = round2((2.4 + realm * 0.42) * HAND);
      return { ...base, cooldownSec: 28, qiCost: Math.round(maxQi * 0.16), damageMult: mult, cannotMiss: true, description: say(`${asPct(mult)} damage. Cannot miss.`) };
    }
    case 'control': {
      const mult = round2((1 + realm * 0.14) * HAND);
      const stunSec = Math.round((1.2 + Math.min(3, realm * 0.16)) * 10) / 10;
      return { ...base, cooldownSec: 22, damageMult: mult, stunSec, cannotMiss: true, description: say(`${asPct(mult)} damage and a ${stunSec}s stun. Cannot miss.`) };
    }
    case 'drain': {
      const mult = round2((1.4 + realm * 0.2) * HAND);
      return {
        ...base,
        cooldownSec: 20,
        damageMult: mult,
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'lifestealPct', value }] },
        description: say(`${asPct(mult)} damage, and ${value}% lifesteal for ${durationSec}s.`),
      };
    }
    case 'stance': {
      const crit = Math.round(value / 2);
      return {
        ...base,
        cooldownSec: 26,
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'attackPct', value }, { key: 'critChancePct', value: crit }] },
        description: say(`+${value}% attack and +${crit}% critical chance for ${durationSec}s.`),
      };
    }
    case 'speed':
      return {
        ...base,
        cooldownSec: 26,
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'attackSpeedPct', value: Math.round(value * 0.8) }, { key: 'evasionFlat', value: round2(REALMS[realm].stats.evasion * 0.3) }] },
        description: say(`+${Math.round(value * 0.8)}% attack speed and +${round2(REALMS[realm].stats.evasion * 0.3)} evasion for ${durationSec}s.`),
      };
    case 'guard': {
      const physique = round2(Math.max(value * 3, def * (0.25 + realm * 0.01) * HAND));
      const shield = round2(Math.max(value * 5, def * (0.4 + realm * 0.015) * HAND));
      return {
        ...base,
        cooldownSec: 26,
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'physiqueFlat', value: physique }, { key: 'qiShieldFlat', value: shield }] },
        description: say(`+${physique} physique and +${shield} qi shield for ${durationSec}s.`),
      };
    }
    case 'mend': {
      const heal = Math.min(50, 20 + realm);
      return { ...base, cooldownSec: 30, healPctMaxHp: heal, description: say(`Restores ${heal}% of your vitality.`) };
    }
    case 'shred': {
      const pct = Math.min(60, 15 + Math.round(realm * 1.5));
      return { ...base, cooldownSec: 16, damageMult: strike, shred: { pct, sec: 10 }, description: say(`${asPct(strike)} damage, and the foe is ${pct}% easier to wound for 10s.`) };
    }
    case 'suppress': {
      const pct = Math.min(60, 15 + Math.round(realm * 1.5));
      return { ...base, cooldownSec: 18, damageMult: round2(strike * 0.8), suppress: { pct, sec: 10 }, description: say(`${asPct(round2(strike * 0.8))} damage, and the foe strikes ${pct}% weaker for 10s.`) };
    }
    case 'dot': {
      const mult = Math.round((0.25 + realm * 0.04) * HAND * 100) / 100;
      return { ...base, cooldownSec: 14, damageMult: round2(strike * 0.6), dot: { mult, sec: 8 }, description: say(`${asPct(round2(strike * 0.6))} damage, then ${asPct(mult)} a second for 8s.`) };
    }
    case 'venom': {
      const stacks = 3 + Math.round(realm / 3);
      return { ...base, cooldownSec: 10, damageMult: round2(strike * 0.7), venomStacks: stacks, description: say(`${asPct(round2(strike * 0.7))} damage and ${stacks} venom.`) };
    }
    case 'detonate': {
      const per = Math.round((0.3 + realm * 0.03) * 100) / 100;
      return { ...base, cooldownSec: 24, damageMult: strike, detonatePerStack: per, description: say(`${asPct(strike)} damage, and +${asPct(per)} for every venom it bursts.`) };
    }
    case 'chain': {
      const per = Math.round((0.4 + realm * 0.04) * 100) / 100;
      return { ...base, cooldownSec: 24, damageMult: round2(strike * 1.2), chainDamagePerLink: per, cannotMiss: true, description: say(`${asPct(round2(strike * 1.2))} damage, +${asPct(per)} for each link of the elemental chain it spends. Cannot miss.`) };
    }
  }
}

/** Every catalogue art, path by path. */
export function catalogueTechniques(): TechniqueDef[] {
  const out: TechniqueDef[] = [];
  for (const [path, rows] of Object.entries(ARTS) as [PathId, Row[]][]) {
    rows.forEach((row) => out.push(build(path, row, row.realm!)));
  }
  return out;
}

// ── The cultivation methods ─────────────────────────────────────────

/**
 * The catalogue's twelve methods. Most are neutral, held by any root at ×1, and stronger for it
 * than the elemental methods of their grade are unmatched; an elemental one is better on its own
 * root, as every method is. None outruns a matched method of the grade above it by much: a method
 * is a choice of what to grow beside the qi, not a way past the realm.
 */
export const CATALOGUE_MANUALS: CultivationManualDef[] = [
  { id: 'returningBreathScripture', name: 'Returning Breath Scripture', grade: 'mortal', realm: 0, element: null, cultivationMult: 1.4, modifiers: [{ key: 'stabilityPct', value: 8 }], description: 'Steady breathing gathers qi and builds a reliable foundation.' },
  { id: 'dewGatheringLotusMethod', name: 'Dew-Gathering Lotus Method', grade: 'spiritual', realm: 1, element: 'water', cultivationMult: 1.55, modifiers: [{ key: 'acupointChancePct', value: 10 }, { key: 'hpRegenFlat', value: 2 }], description: 'Collects gentle dawn qi to nourish damaged meridians.' },
  { id: 'jadeRiverCirculation', name: 'Jade River Circulation', grade: 'spiritual', realm: 1, element: null, cultivationMult: 1.7, modifiers: [{ key: 'turbulenceDecayPct', value: 15 }, { key: 'purityCapFlat', value: 3 }], description: 'Keeps qi flowing smoothly, reducing waste during cultivation.' },
  { id: 'mountainRootFoundationSutra', name: 'Mountain Root Foundation Sutra', grade: 'earth', realm: 3, element: 'earth', cultivationMult: 1.85, modifiers: [{ key: 'stabilityPct', value: 20 }, { key: 'maxHpPct', value: 8 }], description: 'Compresses the foundation for exceptional stability and endurance.' },
  { id: 'fourSeasonsRenewalScripture', name: 'Four Seasons Renewal Scripture', grade: 'earth', realm: 3, element: 'wood', cultivationMult: 1.85, modifiers: [{ key: 'farmingSpeedPct', value: 15 }, { key: 'lifespanFlat', value: 15 }], description: 'Cycles through growth, flourishing, harvest, and recovery.' },
  { id: 'fiveElementsReturningCycle', name: 'Five Elements Returning Cycle', grade: 'earth', realm: 4, element: null, cultivationMult: 2.2, modifiers: [{ key: 'insightPct', value: 10 }, { key: 'attackPct', value: 6 }], description: 'Refines five elemental qi types through a balanced generating cycle, so no root is left out of it.' },
  { id: 'nineFurnaceDantianArt', name: 'Nine Furnace Dantian Art', grade: 'heaven', realm: 6, element: 'fire', cultivationMult: 2.25, modifiers: [{ key: 'craftQualityFlat', value: 3 }, { key: 'maxHpPct', value: 6 }], description: 'Creates auxiliary qi furnaces that refine energy in stages.' },
  { id: 'sunMoonConfluenceScripture', name: 'Sun–Moon Confluence Scripture', grade: 'heaven', realm: 8, element: null, elements: ['fire', 'water'], cultivationMult: 3.0, modifiers: [{ key: 'attackPct', value: 10 }, { key: 'stabilityPct', value: 15 }], description: 'Alternates solar and lunar cultivation to balance opposing forces. It asks for fire and water both.' },
  { id: 'silentHeavenCommunion', name: 'Silent Heaven Communion', grade: 'immortal', realm: 9, element: null, cultivationMult: 2.55, modifiers: [{ key: 'insightPct', value: 25 }], description: 'Deep meditation strengthens comprehension of a chosen Dao.' },
  { id: 'tenThousandStreamsReturningScripture', name: 'Ten Thousand Streams Returning Scripture', grade: 'immortal', realm: 11, element: null, cultivationMult: 2.7, modifiers: [{ key: 'purityCapFlat', value: 6 }, { key: 'maxHpPct', value: 10 }], description: 'Purifies different compatible energies into a unified reserve.' },
  { id: 'primordialBreathOfOrigin', name: 'Primordial Breath of Origin', grade: 'divine', realm: 15, element: null, cultivationMult: 2.9, modifiers: [{ key: 'stabilityPct', value: 20 }, { key: 'insightPct', value: 12 }], description: 'Refines qi toward an undifferentiated state before elemental division.' },
  { id: 'boundlessChaosCrucible', name: 'Boundless Chaos Crucible', grade: 'ancestral', realm: 17, element: null, cultivationMult: 3.1, modifiers: [{ key: 'turbulenceDecayPct', value: 30 }, { key: 'attackPct', value: 10 }], description: 'Slowly converts chaotic energy into usable cultivation power.' },
];

// ── Scrolls, and where they fall ─────────────────────────────────────

const scrollPrice = (realm: number) => {
  const n = 120 * Math.pow(3, realm);
  const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1));
  return Math.round(n / mag) * mag;
};

/** A scroll for every catalogue art and method. */
export function catalogueScrolls(): ItemDef[] {
  const arts: ItemDef[] = catalogueTechniques().map((t) => ({
    id: `scroll_${t.id}`,
    name: `Martial Scroll: ${t.name}`,
    category: 'manual',
    icon: '📘',
    sellPrice: scrollPrice(t.realm ?? 0),
    description: `Teaches a ${t.grade[0].toUpperCase()}${t.grade.slice(1)}-grade technique of the ${t.path === 'quan' ? 'fist' : t.path} path.`,
    teaches: { kind: 'technique', id: t.id },
  }));
  const methods: ItemDef[] = CATALOGUE_MANUALS.map((m) => ({
    id: `scroll_${m.id}`,
    name: `Scroll: ${m.name}`,
    category: 'manual',
    icon: '📗',
    sellPrice: scrollPrice(m.realm),
    description: `A ${m.grade[0].toUpperCase()}${m.grade.slice(1)}-grade cultivation method.`,
    teaches: { kind: 'manual', id: m.id },
  }));
  return [...arts, ...methods];
}

/**
 * Where each scroll falls: on the bosses of its realm, or the first realm above it that has any.
 * Added to the monsters once, when combat.ts builds them.
 */
export function addCatalogueDrops(monsters: Record<string, MonsterDef>): void {
  const bossesAt = (realm: number) => {
    for (let r = realm; r < REALMS.length; r++) {
      const list = Object.values(monsters).filter((m) => m.boss && m.realm === r);
      if (list.length) return list;
    }
    return [];
  };
  // Round the realm's bosses, so each carries a few scrolls rather than two carrying them all.
  const turn = new Map<number, number>();
  const drop = (itemId: string, realm: number) => {
    const list = bossesAt(realm);
    if (!list.length) return;
    const i = turn.get(realm) ?? 0;
    turn.set(realm, i + 1);
    list[i % list.length].loot.push({ itemId, min: 1, max: 1, chance: 0.06 });
  };
  for (const t of catalogueTechniques()) drop(`scroll_${t.id}`, t.realm ?? 0);
  for (const m of CATALOGUE_MANUALS) drop(`scroll_${m.id}`, m.realm);
}

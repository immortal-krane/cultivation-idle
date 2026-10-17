import { gradeForRealm, realmForGrade } from './grades';
import { REALMS } from './realms';
import type { BaseElement, CultivationManualDef, ItemDef, MonsterDef, PathId, TechniqueDef, TechniqueGrade } from './types';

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
  grade: TechniqueGrade;
  kind: Kind;
  hits?: number;
  element?: BaseElement;
  /** The catalogue's line, which is what the art is. */
  text: string;
}

const P = (name: string, grade: TechniqueGrade, kind: Kind, text: string, extra: Partial<Row> = {}): Row => ({ name, grade, kind, text, ...extra });

const ARTS: Record<PathId, Row[]> = {
  soul: [
    P('Still Pond Meditation', 'mortal', 'stance', 'Settles distracting thoughts and improves concentration.'),
    P('Spirit Lantern Visualization', 'spiritual', 'pierce', 'Forms an inner light that sharpens spiritual perception.'),
    P('Seven Bells Soul Guard', 'earth', 'guard', 'Raises successive mental barriers against spiritual attacks.'),
    P('Thousand Threads Spirit Sense', 'heaven', 'multi', 'Divides perception into fine strands for tracking multiple targets.', { hits: 4 }),
    P('Dream-Walking Butterfly Art', 'heaven', 'control', 'Sends awareness into dreams while leaving the body vulnerable.'),
    P('Soul Needle Scripture', 'king', 'pierce', 'Compresses spiritual force into precise piercing attacks.'),
    P('Mirror Palace Soul Canon', 'emperor', 'suppress', 'Creates false spiritual signatures that confuse hostile perception.'),
    P('Ninefold Soul Lotus', 'saint', 'mend', 'Builds layered soul defenses that can recover independently.'),
    P('Undying Ember Soul Scripture', 'immortal', 'drain', 'Preserves a surviving spark of consciousness after severe soul damage.'),
    P('Primordial True-Self Canon', 'primordial', 'burst', 'Anchors personal identity against possession, illusions, and corruption.'),
  ],
  quan: [
    P('Iron Reed Conditioning', 'mortal', 'guard', 'Develops a body that bends under impact without breaking.'),
    P('Bronze Bell Body Art', 'spiritual', 'guard', 'Uses qi vibrations to reinforce skin and muscle.'),
    P('Jade Marrow Washing Scripture', 'earth', 'mend', 'Purifies marrow and strengthens the body’s recovery.'),
    P('Hundred Beasts Sinew Canon', 'earth', 'multi', 'Adapts movement patterns from spiritual beasts.', { hits: 3 }),
    P('Mountain-Carrying Titan Art', 'heaven', 'stance', 'Builds immense strength and a stable fighting stance.'),
    P('Thunder-Forged Meridian Body', 'king', 'burst', 'Tempers the body with controlled spiritual lightning.'),
    P('Crimson Furnace Blood Scripture', 'emperor', 'drain', 'Refines blood into a powerful reserve of vitality.'),
    P('Diamond Lotus Saint Body', 'saint', 'guard', 'Combines hardened defenses with flexible internal qi circulation.'),
    P('Ash-Rebirth Body Canon', 'immortal', 'mend', 'Rebuilds damaged flesh by consuming stored vitality.'),
    P('World-Bearing Primordial Frame', 'primordial', 'stance', 'Develops a body capable of bearing extraordinary spiritual pressure.'),
  ],
  jian: [
    P('Willow Leaf Sword Forms', 'mortal', 'multi', 'Light cuts, deflections, and economical footwork.', { hits: 2 }),
    P('Returning Swallow Sword', 'spiritual', 'drain', 'Links retreating cuts into sudden counterattacks.'),
    P('Rain-on-Jade Sword Scripture', 'earth', 'shred', 'Repeated precise strikes steadily erode defenses.'),
    P('Moon Beneath the Water', 'heaven', 'pierce', 'Conceals the true blade among reflected sword images.'),
    P('One Thread Severing Art', 'king', 'burst', 'Concentrates sword qi onto a single narrow cutting line.'),
    P('Thousand Peaks Flying Sword Canon', 'emperor', 'multi', 'Coordinates flying swords as an advancing mountain range.', { hits: 5 }),
    P('Sword Without Sound', 'saint', 'control', 'Suppresses the spiritual disturbance preceding a strike.'),
    P('Horizon-Parting Sword Scripture', 'immortal', 'strike', 'Extends a cut across great distances through spatial insight.'),
    P('Heaven’s Verdict Sword', 'divine', 'shred', 'Marks an opponent before delivering a concentrated descending strike.'),
    P('Origin-Severing Sword Canon', 'primordial', 'suppress', 'Cuts the energy structure sustaining a technique or manifestation.'),
  ],
  dao: [
    P('Hidden Sleeve Knife', 'mortal', 'pierce', 'Conceals a short blade within ordinary hand movements.'),
    P('Butcher’s Clean Cut', 'spiritual', 'shred', 'Targets openings with minimal wasted motion.'),
    P('Twin Fang Knife Dance', 'earth', 'multi', 'Uses paired knives for trapping and rapid counterattacks.', { hits: 2 }),
    P('Red Sand Saber Scripture', 'earth', 'control', 'Sweeping cuts obscure the timing of the next attack.'),
    P('Returning Crescent Blade', 'heaven', 'pierce', 'Sends curved blade qi around shields and obstacles.'),
    P('Night Ferry Assassination Art', 'king', 'burst', 'Masks killing intent until the final approach.'),
    P('Mountain-Splitting Tyrant Saber', 'emperor', 'strike', 'Sacrifices subtlety for overwhelming downward strikes.'),
    P('Empty Scabbard Execution', 'saint', 'burst', 'Stores blade intent in the sheath for a single explosive draw.'),
    P('Nine Horizons Severing Saber', 'immortal', 'multi', 'Chains long-reaching cuts through successive retreat routes.', { hits: 3 }),
    P('Dusk That Ends the Heavens', 'divine', 'suppress', 'Forms a vast dark blade arc that suppresses opposing light and qi.'),
  ],
  qiang: [
    P('Gatekeeper’s Six Thrusts', 'mortal', 'multi', 'Reliable thrusts and guards for holding a narrow position.', { hits: 6 }),
    P('Coiling Reed Spear', 'spiritual', 'drain', 'Flexible movements redirect attacks into immediate thrusts.'),
    P('Hundred-Pace Heartseeker', 'earth', 'pierce', 'Delivers accurate spear qi at medium range.'),
    P('Flood Dragon Spear Scripture', 'heaven', 'multi', 'Builds pressure through continuous spiraling attacks.', { hits: 4 }),
    P('Returning Tide Spear', 'king', 'multi', 'Draws back an attack’s remaining force for a second impact.', { hits: 2 }),
    P('Army-Breaking Banner Spear', 'emperor', 'shred', 'Splits coordinated defenses and disrupts battle lines.'),
    P('Still Point Saint Spear', 'saint', 'control', 'Holds a precise threat that punishes entry into its range.'),
    P('Star-Nailing Spear Canon', 'immortal', 'suppress', 'Pins spiritual manifestations or spatial escape points.'),
    P('Heavenly Pillar Overturning Art', 'divine', 'burst', 'Converts a planted spear into the pivot of a devastating strike.'),
    P('First Light Pierces Chaos', 'primordial', 'pierce', 'Concentrates immense power into a single advancing point.'),
  ],
  gun: [
    P('Traveling Monk’s Staff', 'mortal', 'control', 'Practical guards, sweeps, and disarming strikes.'),
    P('Bamboo in the Wind', 'spiritual', 'guard', 'Redirects force through flexible circular movements.'),
    P('Stone Bridge Guardian Art', 'earth', 'guard', 'Holds ground against multiple attackers.'),
    P('Eight Directions Sweeping Staff', 'heaven', 'multi', 'Covers surrounding space with linked strikes.', { hits: 4 }),
    P('River-Turning Dragon Pole', 'king', 'control', 'Uses spiraling force to upset balance and deflect projectiles.'),
    P('Mountain Bell Resonance Staff', 'emperor', 'dot', 'Transmits repeated vibrations through an opponent’s guard.'),
    P('Empty Circle Saint Staff', 'saint', 'guard', 'Establishes a defensive circle that redirects incoming force.'),
    P('Cloud-Walking Immortal Staff', 'immortal', 'speed', 'Combines aerial movement with changing staff length.'),
    P('Heaven-Supporting Pillar Art', 'divine', 'burst', 'Manifests an enormous staff to brace, block, or crush.'),
    P('World-Axis Turning Canon', 'primordial', 'suppress', 'Rotates a local field of force around the planted staff.'),
  ],
  bian: [
    P('Shepherd’s Returning Lash', 'mortal', 'strike', 'Controls distance with quick strikes and withdrawals.'),
    P('Silver Snake Whip', 'spiritual', 'pierce', 'Changes direction around a defender’s weapon.'),
    P('Thorn-Vine Binding Art', 'earth', 'control', 'Wraps limbs and weapons with constricting qi.'),
    P('Nine Bends River Lash', 'heaven', 'multi', 'Delivers attacks through several abrupt changes of direction.', { hits: 3 }),
    P('Thunderclap Chain Whip', 'king', 'burst', 'Releases stored lightning when its segments snap into alignment.'),
    P('Dragon Tendon Capturing Art', 'emperor', 'control', 'Restrains powerful targets through shifting tension.'),
    P('Thousand Knots Sealing Whip', 'saint', 'suppress', 'Creates qi knots that hinder circulation where they attach.'),
    P('Horizon-Coiling Immortal Lash', 'immortal', 'pierce', 'Extends through short spatial folds to strike unusual angles.'),
    P('Star-Herding Divine Whip', 'divine', 'shred', 'Redirects powerful projectiles and summoned manifestations.'),
    P('Heaven-Binding Primordial Cord', 'primordial', 'control', 'Anchors enormous spiritual entities to prepared binding points.'),
  ],
  shan: [
    P('Scholar’s Iron Fan', 'mortal', 'strike', 'Uses the closed fan for strikes and the open fan for deflection.'),
    P('Falling Petal Fan Dance', 'spiritual', 'multi', 'Hides small projectiles behind flowing movements.', { hits: 4 }),
    P('Autumn Gale Scripture', 'earth', 'shred', 'Produces cutting gusts and sudden pressure changes.'),
    P('Painted Landscape Fan', 'heaven', 'suppress', 'Projects illusory terrain across the battlefield.'),
    P('Nine Embers Phoenix Fan', 'king', 'dot', 'Releases successive waves of flame from its ribs.'),
    P('Winter Palace Folding Art', 'emperor', 'control', 'Compresses cold qi into the fan before opening a freezing field.'),
    P('Mountain-and-River Saint Fan', 'saint', 'guard', 'Shapes nearby terrain using a landscape inscribed on the fan.'),
    P('Thousand Li Within a Fold', 'immortal', 'burst', 'Stores objects and prepared attacks inside a spatial fan.'),
    P('Sun-Eclipsing Divine Fan', 'divine', 'suppress', 'Casts a moving shadow field that weakens solar techniques.'),
    P('First Wind of Creation', 'primordial', 'pierce', 'Separates mixed energies with a single controlled sweep.'),
  ],
  spell: [
    P('Ember Seed Spell', 'spiritual', 'dot', 'Plants small embers that ignite on command.', { element: 'fire' }),
    P('Coiling Root Snare', 'spiritual', 'control', 'Grows roots that bind and sense movement.', { element: 'wood' }),
    P('Flowing Water Shield', 'spiritual', 'guard', 'Spreads an impact across a moving water barrier.', { element: 'water' }),
    P('Earthen Rampart Seal', 'spiritual', 'guard', 'Raises walls and stabilizes loose ground.', { element: 'earth' }),
    P('Golden Needle Rain', 'spiritual', 'multi', 'Forms a volley of fine piercing needles.', { element: 'metal', hits: 5 }),
    P('Azure Forest Renewal', 'earth', 'mend', 'Restores living plants and supports gradual healing.', { element: 'wood' }),
    P('Furnace Lotus Bloom', 'earth', 'multi', 'Opens layered petals of flame around a target.', { element: 'fire', hits: 3 }),
    P('Deep River Crushing Sphere', 'earth', 'strike', 'Encloses a target in rotating, pressurized water.', { element: 'water' }),
    P('Walking Mountain Mantle', 'heaven', 'guard', 'Forms mobile stone armor around the caster.', { element: 'earth' }),
    P('Ten Thousand Blades Edict', 'heaven', 'multi', 'Shapes nearby metal into controlled weapons.', { element: 'metal', hits: 5 }),
    P('Five Elements Generating Wheel', 'king', 'chain', 'Cycles compatible elements to reinforce successive spells.'),
    P('Five Elements Overcoming Seal', 'emperor', 'suppress', 'Selects an opposing element to disrupt an enemy spell.'),
    P('Five Palaces Harmonization', 'saint', 'stance', 'Maintains five elemental manifestations without mutual interference.'),
    P('World-Weaving Five Elements Canon', 'immortal', 'dot', 'Builds a sustained battlefield environment from all five elements.'),
    P('Primordial Fivefold Return', 'primordial', 'chain', 'Recombines the five elements into origin qi for one powerful release.'),
  ],
  poison: [
    P('Spirit Venom Sensing Method', 'spiritual', 'venom', 'Detects supernatural toxins through changes in qi.'),
    P('Jade Cocoon Nurturing Art', 'spiritual', 'mend', 'Safely raises a bonded Gu within a protective cocoon.'),
    P('Hundred Venoms Vessel Scripture', 'earth', 'guard', 'Develops resistance by refining fictional spiritual venoms.'),
    P('Emerald Miasma Mantle', 'earth', 'venom', 'Surrounds the user with a drifting, qi-corroding mist.'),
    P('Seven-Colored Dream Moth', 'heaven', 'control', 'Uses Gu wing dust to induce spiritual illusions.'),
    P('Iron-Eating Gu Swarm', 'heaven', 'shred', 'Commands insects that consume enchanted metal and armor qi.'),
    P('Heartbound Twin Gu Covenant', 'king', 'drain', 'Links a willing cultivator and Gu so they share senses and vitality.'),
    P('Hollow Meridian Venom Art', 'king', 'suppress', 'Temporarily disrupts an opponent’s qi circulation.'),
    P('Thousand Brood Sovereign Scripture', 'emperor', 'venom', 'Coordinates several specialized Gu colonies.'),
    P('Calamity Cocoon Rebirth', 'saint', 'mend', 'Enters a vulnerable cocoon to transform and purge accumulated corruption.'),
    P('Fate-Gnawing Cicada Art', 'immortal', 'detonate', 'Uses a rare Gu to interfere with tracking marks and fate-based bindings.'),
    P('Primordial Myriad Gu Ancestor Canon', 'primordial', 'detonate', 'Cultivates a progenitor Gu capable of producing divergent spiritual broods.'),
  ],
  formation: [
    P('Three Stakes Guarding Array', 'mortal', 'guard', 'Creates a basic defensive boundary using prepared anchors.'),
    P('Four Corners Spirit Ward', 'spiritual', 'suppress', 'Detects intrusion and slows passage across its edges.'),
    P('Seven Steps Hidden Formation', 'earth', 'dot', 'Places array marks through deliberate footwork.'),
    P('Eight Gates Shifting Battlefield', 'heaven', 'control', 'Redirects movement through changing paths and false openings.'),
    P('Five Elements Suppression Array', 'heaven', 'suppress', 'Uses elemental nodes to weaken matching enemy techniques.'),
    P('Roaming Banner Battle Scripture', 'king', 'dot', 'Moves a formation’s boundaries by repositioning its banners.'),
    P('Nine Palaces Siege Formation', 'emperor', 'dot', 'Divides a battlefield into independently controlled zones.'),
    P('Formation Within Formation', 'saint', 'burst', 'Conceals secondary arrays inside the structure of a visible one.'),
    P('Mountain-and-River Grand Array', 'saint', 'guard', 'Uses natural terrain as the formation’s supporting framework.'),
    P('Hundred Allies, One Breath', 'immortal', 'stance', 'Synchronizes willing allies’ qi into coordinated defense and attacks.'),
    P('Walking Heavenly Formation', 'divine', 'dot', 'Carries a complex formation around the cultivator as its living center.'),
    P('World-as-Array Primordial Canon', 'primordial', 'burst', 'Treats a vast territory’s natural energy flows as formation lines.'),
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

/** The realm each art of a list belongs to: its grade's first realm, the next for a second of the grade. */
function realmsOf(rows: Row[]): number[] {
  const seen = new Map<TechniqueGrade, number>();
  return rows.map((r) => {
    const k = seen.get(r.grade) ?? 0;
    seen.set(r.grade, k + 1);
    const base = realmForGrade(r.grade);
    const span = REALMS.map((_, i) => i).filter((i) => gradeForRealm(i) === r.grade).length || 1;
    return Math.min(REALMS.length - 1, base + Math.min(k, span - 1));
  });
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
    grade: row.grade,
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
    const realms = realmsOf(rows);
    rows.forEach((row, i) => out.push(build(path, row, realms[i])));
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
  { id: 'returningBreathScripture', name: 'Returning Breath Scripture', grade: 'mortal', element: null, cultivationMult: 1.4, modifiers: [{ key: 'stabilityPct', value: 8 }], description: 'Steady breathing gathers qi and builds a reliable foundation.' },
  { id: 'dewGatheringLotusMethod', name: 'Dew-Gathering Lotus Method', grade: 'spiritual', element: 'water', cultivationMult: 1.55, modifiers: [{ key: 'acupointChancePct', value: 10 }, { key: 'hpRegenFlat', value: 2 }], description: 'Collects gentle dawn qi to nourish damaged meridians.' },
  { id: 'jadeRiverCirculation', name: 'Jade River Circulation', grade: 'spiritual', element: null, cultivationMult: 1.7, modifiers: [{ key: 'turbulenceDecayPct', value: 15 }, { key: 'purityCapFlat', value: 3 }], description: 'Keeps qi flowing smoothly, reducing waste during cultivation.' },
  { id: 'mountainRootFoundationSutra', name: 'Mountain Root Foundation Sutra', grade: 'earth', element: 'earth', cultivationMult: 1.85, modifiers: [{ key: 'stabilityPct', value: 20 }, { key: 'maxHpPct', value: 8 }], description: 'Compresses the foundation for exceptional stability and endurance.' },
  { id: 'fourSeasonsRenewalScripture', name: 'Four Seasons Renewal Scripture', grade: 'earth', element: 'wood', cultivationMult: 1.85, modifiers: [{ key: 'farmingSpeedPct', value: 15 }, { key: 'lifespanFlat', value: 15 }], description: 'Cycles through growth, flourishing, harvest, and recovery.' },
  { id: 'fiveElementsReturningCycle', name: 'Five Elements Returning Cycle', grade: 'heaven', element: null, cultivationMult: 2.2, modifiers: [{ key: 'insightPct', value: 10 }, { key: 'attackPct', value: 6 }], description: 'Refines five elemental qi types through a balanced generating cycle, so no root is left out of it.' },
  { id: 'nineFurnaceDantianArt', name: 'Nine Furnace Dantian Art', grade: 'king', element: 'fire', cultivationMult: 2.25, modifiers: [{ key: 'craftQualityFlat', value: 3 }, { key: 'maxHpPct', value: 6 }], description: 'Creates auxiliary qi furnaces that refine energy in stages.' },
  { id: 'sunMoonConfluenceScripture', name: 'Sun–Moon Confluence Scripture', grade: 'emperor', element: null, elements: ['fire', 'water'], cultivationMult: 3.0, modifiers: [{ key: 'attackPct', value: 10 }, { key: 'stabilityPct', value: 15 }], description: 'Alternates solar and lunar cultivation to balance opposing forces. It asks for fire and water both.' },
  { id: 'silentHeavenCommunion', name: 'Silent Heaven Communion', grade: 'saint', element: null, cultivationMult: 2.55, modifiers: [{ key: 'insightPct', value: 25 }], description: 'Deep meditation strengthens comprehension of a chosen Dao.' },
  { id: 'tenThousandStreamsReturningScripture', name: 'Ten Thousand Streams Returning Scripture', grade: 'immortal', element: null, cultivationMult: 2.7, modifiers: [{ key: 'purityCapFlat', value: 6 }, { key: 'maxHpPct', value: 10 }], description: 'Purifies different compatible energies into a unified reserve.' },
  { id: 'primordialBreathOfOrigin', name: 'Primordial Breath of Origin', grade: 'primordial', element: null, cultivationMult: 2.9, modifiers: [{ key: 'stabilityPct', value: 20 }, { key: 'insightPct', value: 12 }], description: 'Refines qi toward an undifferentiated state before elemental division.' },
  { id: 'boundlessChaosCrucible', name: 'Boundless Chaos Crucible', grade: 'chaos', element: null, cultivationMult: 3.1, modifiers: [{ key: 'turbulenceDecayPct', value: 30 }, { key: 'attackPct', value: 10 }], description: 'Slowly converts chaotic energy into usable cultivation power.' },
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
    sellPrice: scrollPrice(realmForGrade(m.grade)),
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
  for (const m of CATALOGUE_MANUALS) drop(`scroll_${m.id}`, realmForGrade(m.grade));
}
